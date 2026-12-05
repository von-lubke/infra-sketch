import rough from 'roughjs';
import { COLOR_THEMES, ICON_PATHS } from '../data/catalog';
import type { DiagramDocument, ExportOptions, Selection } from '../types/diagram';
import {
  buildDiagramSvgString,
  extractDiagramJsonFromSvg,
  getExportElements,
  parseAndValidateDiagramJson,
  slugifyTitle,
} from './diagramCodec';
import { getEmbeddedSvgFontStyle } from './fonts';
import {
  computeDiagramBounds,
  computeEdgeGeometry,
  getArrowheadPoints,
  resolveEdgeEndpoint,
} from './geometry';
import { importIacYaml } from './iacImport';
import { embedJsonInPng, extractJsonFromPng } from './pngMetadata';
import { buildRoundedRectPath } from './roughSvg';

export {
  buildDiagramSvgString,
  embedJsonInPng,
  extractDiagramJsonFromSvg,
  extractJsonFromPng,
  parseAndValidateDiagramJson,
};

export function exportDiagramToJson(doc: DiagramDocument): void {
  const payload: DiagramDocument = {
    ...doc,
    version: 2,
    updatedAt: new Date().toISOString(),
  };
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${slugifyTitle(doc.title)}.infrasketch.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function drawTruncatedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number
): void {
  if (!text) return;
  let display = text;
  if (ctx.measureText(display).width > maxWidth) {
    while (display.length > 1 && ctx.measureText(`${display}…`).width > maxWidth) {
      display = display.slice(0, -1);
    }
    display = `${display}…`;
  }
  ctx.fillText(display, x, y);
}

/**
 * Renders the sketch diagram onto an HTML5 Canvas 2D context for crisp Retina-ready PNG export
 * and clipboard copy.
 */
export async function renderDiagramToCanvas(
  doc: DiagramDocument,
  options: Pick<ExportOptions, 'background' | 'scale' | 'padding' | 'selectionOnly'>,
  selection?: Selection
): Promise<{ canvas: HTMLCanvasElement; width: number; height: number } | null> {
  const filteredDoc = getExportElements(doc, selection, options.selectionOnly);
  const bounds = computeDiagramBounds(filteredDoc);
  if (!bounds) return null;

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const padding = options.padding;
  const logicalWidth = Math.ceil(bounds.width + padding * 2);
  const logicalHeight = Math.ceil(bounds.height + padding * 2);

  const canvas = document.createElement('canvas');
  canvas.width = logicalWidth * options.scale;
  canvas.height = logicalHeight * options.scale;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.scale(options.scale, options.scale);

  if (options.background === 'white') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, logicalWidth, logicalHeight);
  } else {
    ctx.clearRect(0, 0, logicalWidth, logicalHeight);
  }

  ctx.save();
  ctx.translate(-bounds.minX + padding, -bounds.minY + padding);

  const rc = rough.canvas(canvas);

  // Layer 1: VPC / Subnet / Cluster Groups
  for (const group of filteredDoc.groups) {
    const theme = COLOR_THEMES[group.colorTheme] ?? COLOR_THEMES.indigo;
    const isDashed = group.kind !== 'cluster';
    const rectPath = buildRoundedRectPath(group.x, group.y, group.width, group.height, 14);

    rc.path(rectPath, {
      seed: group.seed,
      roughness: 1.15,
      bowing: 0.85,
      stroke: theme.groupStroke,
      strokeWidth: 1.65,
      fill: theme.groupFill,
      fillStyle: 'solid',
      strokeLineDash: isDashed ? [8, 6] : undefined,
    });

    ctx.font = '600 14px "Architects Daughter", cursive, sans-serif';
    ctx.fillStyle = theme.stroke;
    ctx.textBaseline = 'bottom';
    ctx.textAlign = 'left';
    ctx.fillText(group.label, group.x + 12, group.y - 6);

    if (group.meta) {
      const labelWidth = ctx.measureText(group.label).width;
      ctx.font = '400 11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#64748b';
      ctx.fillText(`· ${group.meta}`, group.x + 18 + labelWidth, group.y - 7);
    }
  }

  // Layer 2: Labeled Connector Edges
  for (const edge of filteredDoc.edges) {
    const src = resolveEdgeEndpoint(doc, edge.sourceId, edge.sourceKind);
    const tgt = resolveEdgeEndpoint(doc, edge.targetId, edge.targetKind);
    if (!src || !tgt) continue;

    const geom = computeEdgeGeometry(edge, src, tgt);
    const theme = COLOR_THEMES[edge.colorTheme] ?? COLOR_THEMES.slate;
    const dash = edge.lineStyle === 'dashed' ? [7, 5] : undefined;

    rc.path(geom.svgPath, {
      seed: edge.seed,
      roughness: 0.95,
      bowing: 0.9,
      stroke: theme.stroke,
      strokeWidth: 1.85,
      strokeLineDash: dash,
    });

    if (edge.arrowHead === 'end' || edge.arrowHead === 'both') {
      const [ep1, ep2] = getArrowheadPoints(geom.end, geom.endAngle, 12, 0.45);
      rc.path(`M ${ep1.x} ${ep1.y} L ${geom.end.x} ${geom.end.y} L ${ep2.x} ${ep2.y}`, {
        seed: edge.seed + 17,
        roughness: 0.8,
        bowing: 0.6,
        stroke: theme.stroke,
        strokeWidth: 1.85,
      });
    }

    if (edge.arrowHead === 'both') {
      const [sp1, sp2] = getArrowheadPoints(geom.start, geom.startAngle, 12, 0.45);
      rc.path(`M ${sp1.x} ${sp1.y} L ${geom.start.x} ${geom.start.y} L ${sp2.x} ${sp2.y}`, {
        seed: edge.seed + 31,
        roughness: 0.8,
        bowing: 0.6,
        stroke: theme.stroke,
        strokeWidth: 1.85,
      });
    }

    if (edge.label.trim()) {
      ctx.font = '400 12.5px "Architects Daughter", cursive, sans-serif';
      const metrics = ctx.measureText(edge.label);
      const boxW = metrics.width + 14;
      const boxH = 22;

      ctx.save();
      ctx.fillStyle = options.background === 'white' ? '#ffffff' : 'rgba(255, 255, 255, 0.94)';
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.roundRect(geom.midpoint.x - boxW / 2, geom.midpoint.y - boxH / 2, boxW, boxH, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(edge.label, geom.midpoint.x, geom.midpoint.y + 1);
      ctx.restore();
    }
  }

  // Layer 3: Cloud Service Nodes
  for (const node of filteredDoc.nodes) {
    const theme = COLOR_THEMES[node.colorTheme] ?? COLOR_THEMES.slate;
    const rectPath = buildRoundedRectPath(node.x, node.y, node.width, node.height, 12);

    rc.path(rectPath, {
      seed: node.seed,
      roughness: 1.05,
      bowing: 0.9,
      stroke: theme.stroke,
      strokeWidth: 1.75,
      fill: theme.fill,
      fillStyle: 'solid',
    });

    const iconBoxSize = 36;
    const iconBoxX = node.x + 12;
    const iconBoxY = node.y + (node.height - iconBoxSize) / 2;

    ctx.save();
    ctx.fillStyle = theme.iconBg;
    ctx.beginPath();
    ctx.roundRect(iconBoxX, iconBoxY, iconBoxSize, iconBoxSize, 8);
    ctx.fill();

    const paths = ICON_PATHS[node.iconKey] ?? ICON_PATHS.server;
    ctx.translate(iconBoxX + 7, iconBoxY + 7);
    ctx.scale(22 / 24, 22 / 24);
    ctx.strokeStyle = theme.iconColor;
    ctx.lineWidth = 1.9;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const d of paths) {
      ctx.stroke(new Path2D(d));
    }
    ctx.restore();

    const textX = iconBoxX + iconBoxSize + 10;
    const maxTextW = node.width - (iconBoxSize + 30);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = '600 13px "Architects Daughter", cursive, sans-serif';
    ctx.fillStyle = '#0f172a';
    const labelY = node.sublabel ? node.y + node.height / 2 - 8 : node.y + node.height / 2;
    drawTruncatedText(ctx, node.label, textX, labelY, maxTextW);

    if (node.sublabel) {
      ctx.font = '400 10.5px "JetBrains Mono", monospace';
      ctx.fillStyle = '#64748b';
      drawTruncatedText(ctx, node.sublabel, textX, node.y + node.height / 2 + 12, maxTextW);
    }
  }

  // Layer 4: Sticky Notes & Free Text Annotations
  for (const item of filteredDoc.texts) {
    const theme = COLOR_THEMES[item.colorTheme] ?? COLOR_THEMES.amber;
    if (item.variant === 'note') {
      const rectPath = buildRoundedRectPath(item.x, item.y, item.width, item.height, 8);
      rc.path(rectPath, {
        seed: item.seed,
        roughness: 0.95,
        bowing: 0.8,
        stroke: theme.stroke,
        strokeWidth: 1.45,
        fill: theme.fill,
        fillStyle: 'solid',
      });
    }

    ctx.save();
    ctx.font = '400 13px "Architects Daughter", cursive, sans-serif';
    ctx.fillStyle = item.variant === 'note' ? '#0f172a' : theme.stroke;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const lines = item.text.split('\n');
    const padX = item.variant === 'note' ? 12 : 4;
    const padY = item.variant === 'note' ? 10 : 4;
    lines.forEach((line, idx) => {
      const ly = item.y + padY + idx * 18;
      if (ly + 16 <= item.y + item.height) {
        drawTruncatedText(ctx, line, item.x + padX, ly, item.width - padX * 2);
      }
    });
    ctx.restore();
  }

  ctx.restore();

  return { canvas, width: logicalWidth, height: logicalHeight };
}

export async function downloadDiagramAsPng(
  doc: DiagramDocument,
  options: ExportOptions,
  selection?: Selection
): Promise<boolean> {
  const rendered = await renderDiagramToCanvas(doc, options, selection);
  if (!rendered) return false;

  return new Promise((resolve) => {
    rendered.canvas.toBlob(async (blob) => {
      if (!blob) {
        resolve(false);
        return;
      }

      let finalBlob = blob;
      if (options.embedDocument !== false) {
        try {
          const exportDoc: DiagramDocument = {
            ...getExportElements(doc, selection, options.selectionOnly),
            version: 2,
            updatedAt: new Date().toISOString(),
          };
          const bytes = new Uint8Array(await blob.arrayBuffer());
          const patched = embedJsonInPng(bytes, JSON.stringify(exportDoc));
          finalBlob = new Blob([new Uint8Array(patched)], { type: 'image/png' });
        } catch {
          // Fall back to plain PNG if metadata embedding fails
        }
      }

      const url = URL.createObjectURL(finalBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${slugifyTitle(doc.title)}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      resolve(true);
    }, 'image/png');
  });
}

function stripFileExtension(name: string): string {
  return name.replace(/\.(infrasketch\.json|json|png|svg|ya?ml)$/i, '').trim();
}

export async function parseImportedFile(
  file: File
): Promise<
  | { ok: true; doc: DiagramDocument; sourceLabel: string; warnings?: string[] }
  | { ok: false; error: string }
> {
  const lower = file.name.toLowerCase();
  const mime = (file.type || '').toLowerCase();

  if (lower.endsWith('.png') || mime === 'image/png') {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const rawJson = extractJsonFromPng(bytes);
    if (!rawJson) {
      return {
        ok: false,
        error: 'File PNG ini tidak mengandung data diagram InfraSketch yang dapat diedit.',
      };
    }
    const parsed = parseAndValidateDiagramJson(rawJson);
    if (!parsed.ok) return parsed;
    return { ok: true, doc: parsed.doc, sourceLabel: 'PNG' };
  }

  if (lower.endsWith('.svg') || mime === 'image/svg+xml') {
    const svgText = await file.text();
    const rawJson = extractDiagramJsonFromSvg(svgText);
    if (!rawJson) {
      return {
        ok: false,
        error: 'File SVG ini tidak mengandung metadata diagram InfraSketch.',
      };
    }
    const parsed = parseAndValidateDiagramJson(rawJson);
    if (!parsed.ok) return parsed;
    return { ok: true, doc: parsed.doc, sourceLabel: 'SVG' };
  }

  if (lower.endsWith('.yml') || lower.endsWith('.yaml') || mime.includes('yaml')) {
    const yamlText = await file.text();
    const imported = importIacYaml(yamlText, {
      format: 'auto',
      title: stripFileExtension(file.name) || undefined,
    });
    if (!imported.ok) return imported;
    return {
      ok: true,
      doc: imported.doc,
      sourceLabel: imported.detectedFormat === 'k8s' ? 'Kubernetes YAML' : 'Docker Compose',
      warnings: imported.warnings,
    };
  }

  const text = await file.text();
  const parsed = parseAndValidateDiagramJson(text);
  if (!parsed.ok) return parsed;
  return { ok: true, doc: parsed.doc, sourceLabel: 'JSON' };
}

export async function copyDiagramPngToClipboard(
  doc: DiagramDocument,
  options: ExportOptions,
  selection?: Selection
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (typeof navigator === 'undefined' || !navigator.clipboard || typeof ClipboardItem === 'undefined') {
    return { ok: false, error: 'Browser tidak mendukung salin gambar ke clipboard.' };
  }
  const rendered = await renderDiagramToCanvas(doc, options, selection);
  if (!rendered) {
    return { ok: false, error: 'Tidak ada elemen untuk disalin.' };
  }

  const blob = await new Promise<Blob | null>((resolve) => rendered.canvas.toBlob(resolve, 'image/png'));
  if (!blob) {
    return { ok: false, error: 'Gagal membuat gambar PNG.' };
  }

  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    return { ok: true };
  } catch {
    return { ok: false, error: 'Izin clipboard ditolak browser. Gunakan Unduh PNG.' };
  }
}

export async function downloadDiagramAsSvg(
  doc: DiagramDocument,
  options: ExportOptions,
  selection?: Selection
): Promise<boolean> {
  const fontCss = await getEmbeddedSvgFontStyle();
  const built = buildDiagramSvgString(doc, options, selection, fontCss);
  if (!built) return false;

  const blob = new Blob([built.svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${slugifyTitle(doc.title)}.svg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
}
