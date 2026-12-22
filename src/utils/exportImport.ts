import rough from 'roughjs';
import { COLOR_THEMES, GROUP_STYLE_MAP, ICON_PATHS, getColorTheme } from '../data/catalog';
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
} from './geometry';
import { getVisibleDiagramState } from './groupLayout';
import { importIacYaml } from './iacImport';
import { embedJsonInPng, extractJsonFromPng } from './pngMetadata';
import {
  buildGroupStackRimPath,
  buildRoundedRectPath,
  getStackBadgeLayout,
  getStackLayerOffsets,
  GROUP_HEADER_LAYOUT,
  wrapSketchTextLines,
} from './roughSvg';

export const MAX_CANVAS_DIMENSION = 16384;
export const MAX_CANVAS_AREA = 67_108_864; // ~67M px safeguard across desktop/mobile browsers

export function exceedsCanvasLimits(width: number, height: number, scale: number): boolean {
  const pw = Math.ceil(width) * scale;
  const ph = Math.ceil(height) * scale;
  return pw > MAX_CANVAS_DIMENSION || ph > MAX_CANVAS_DIMENSION || pw * ph > MAX_CANVAS_AREA;
}

function scheduleRevokeUrl(url: string): void {
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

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
  scheduleRevokeUrl(url);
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

function drawCanvasStackBadge(
  ctx: CanvasRenderingContext2D,
  boxX: number,
  boxY: number,
  boxWidth: number,
  fillColor: string,
  borderColor: string,
  stackCount?: number
): void {
  const badge = getStackBadgeLayout(boxWidth, stackCount);
  if (!badge) return;
  ctx.save();
  ctx.fillStyle = fillColor;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(boxX + badge.x, boxY + badge.y, badge.width, badge.height, 10);
  ctx.fill();
  ctx.stroke();
  ctx.font = '700 11px "JetBrains Mono", monospace';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badge.label, boxX + badge.x + badge.width / 2, boxY + badge.y + badge.height / 2 + 0.5);
  ctx.restore();
}

/**
 * Renders the sketch diagram onto an HTML5 Canvas 2D context for crisp Retina-ready PNG export
 * and clipboard copy.
 */
export async function renderDiagramToCanvas(
  doc: DiagramDocument,
  options: Pick<ExportOptions, 'background' | 'scale' | 'padding' | 'selectionOnly' | 'theme'>,
  selection?: Selection
): Promise<{ canvas: HTMLCanvasElement; width: number; height: number } | null> {
  const filteredDoc = getExportElements(doc, selection, options.selectionOnly);
  const bounds = computeDiagramBounds(filteredDoc);
  if (!bounds) return null;

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const exportTheme = options.theme === 'dark' ? 'dark' : 'light';
  const isDark = exportTheme === 'dark';
  const surfaceBg = isDark ? '#1e2636' : '#ffffff';
  const mutedText = isDark ? '#e2e8f0' : '#64748b';

  const padding = options.padding;
  const logicalWidth = Math.ceil(bounds.width + padding * 2);
  const logicalHeight = Math.ceil(bounds.height + padding * 2);
  if (exceedsCanvasLimits(logicalWidth, logicalHeight, options.scale)) {
    return null;
  }

  const canvas = document.createElement('canvas');
  canvas.width = logicalWidth * options.scale;
  canvas.height = logicalHeight * options.scale;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.scale(options.scale, options.scale);

  if (options.background === 'white') {
    ctx.fillStyle = isDark ? '#131924' : '#ffffff';
    ctx.fillRect(0, 0, logicalWidth, logicalHeight);
  } else {
    ctx.clearRect(0, 0, logicalWidth, logicalHeight);
  }

  ctx.save();
  ctx.translate(-bounds.minX + padding, -bounds.minY + padding);

  const rc = rough.canvas(canvas);
  const visible = getVisibleDiagramState(filteredDoc, doc);

  // Layer 1: VPC / Subnet / Cluster / K8s Groups
  for (const group of visible.visibleGroups) {
    const box = visible.effectiveGroupBoxes.get(group.id) ?? group;
    const lightTheme = COLOR_THEMES[group.colorTheme] ?? COLOR_THEMES.indigo;
    const theme = getColorTheme(group.colorTheme, exportTheme);
    const styleMeta = GROUP_STYLE_MAP[group.kind] ?? GROUP_STYLE_MAP.vpc;
    const dash = styleMeta.dashed ? (styleMeta.strokeDash ?? [8, 6]) : undefined;
    const offsets = getStackLayerOffsets(group.stackCount);

    offsets.forEach((offset, idx) => {
      const nextCloser = offsets[idx + 1] ?? { dx: 0, dy: 0 };
      const rimPath = buildGroupStackRimPath(
        box.width,
        box.height,
        offset.dx,
        offset.dy,
        nextCloser.dx,
        nextCloser.dy,
        14
      );
      ctx.save();
      ctx.translate(box.x, box.y);
      rc.path(rimPath, {
        seed: group.seed + (idx + 1) * 131,
        roughness: 1.05,
        bowing: 0.8,
        stroke: theme.groupStroke,
        strokeWidth: 1.45,
        strokeLineDash: dash,
      });
      ctx.restore();
    });

    const rectPath = buildRoundedRectPath(box.x, box.y, box.width, box.height, 14);
    rc.path(rectPath, {
      seed: group.seed,
      roughness: 1.15,
      bowing: 0.85,
      stroke: theme.groupStroke,
      strokeWidth: 1.65,
      fill: theme.groupFill,
      fillStyle: 'solid',
      strokeLineDash: dash,
    });

    const badge = getStackBadgeLayout(box.width, group.stackCount);
    const hx = box.x + GROUP_HEADER_LAYOUT.x;
    const hy = box.y + GROUP_HEADER_LAYOUT.y;
    const hHeight = GROUP_HEADER_LAYOUT.height;
    const rightReserve = badge ? badge.width + 18 : 14;
    const maxPillW = Math.max(80, box.width - GROUP_HEADER_LAYOUT.x - rightReserve);

    ctx.font = '600 13px "Architects Daughter", cursive, sans-serif';
    const labelW = ctx.measureText(group.label).width;
    let metaW = 0;
    if (group.meta) {
      ctx.font = '400 10.5px "JetBrains Mono", monospace';
      metaW = 6 + ctx.measureText(`· ${group.meta}`).width;
    }

    const textStartOffset =
      GROUP_HEADER_LAYOUT.paddingX + GROUP_HEADER_LAYOUT.iconSize + GROUP_HEADER_LAYOUT.iconGap;
    const pillW = Math.min(maxPillW, Math.max(76, textStartOffset + labelW + metaW + 10));

    ctx.save();
    ctx.fillStyle = isDark ? 'rgba(30, 38, 54, 0.94)' : 'rgba(255, 255, 255, 0.92)';
    ctx.strokeStyle = theme.groupStroke;
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.roundRect(hx, hy, pillW, hHeight, 7);
    ctx.fill();
    ctx.save();
    ctx.globalAlpha = isDark ? 0.78 : 0.35;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    const iconX = hx + GROUP_HEADER_LAYOUT.paddingX;
    const iconY = hy + (hHeight - GROUP_HEADER_LAYOUT.iconSize) / 2;
    const iconPaths = ICON_PATHS[styleMeta.iconKey] ?? ICON_PATHS.server;
    ctx.save();
    ctx.translate(iconX, iconY);
    ctx.scale(GROUP_HEADER_LAYOUT.iconSize / 24, GROUP_HEADER_LAYOUT.iconSize / 24);
    ctx.strokeStyle = theme.stroke;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const d of iconPaths) {
      ctx.stroke(new Path2D(d));
    }
    ctx.restore();

    const textX = hx + textStartOffset;
    const maxTextW = Math.max(24, hx + pillW - textX - 6);
    ctx.beginPath();
    ctx.rect(textX, hy, maxTextW, hHeight);
    ctx.clip();

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.font = '600 13px "Architects Daughter", cursive, sans-serif';
    ctx.fillStyle = theme.stroke;
    ctx.fillText(group.label, textX, hy + hHeight / 2 + 0.5);

    if (group.meta) {
      ctx.font = '400 10.5px "JetBrains Mono", monospace';
      ctx.fillStyle = mutedText;
      ctx.fillText(`· ${group.meta}`, textX + labelW + 6, hy + hHeight / 2 + 0.5);
    }
    ctx.restore();

    if (group.collapsed) {
      const summaryLabel = visible.groupSummaries.get(group.id)?.label ?? 'Container kosong';
      ctx.save();
      ctx.font = '400 10.5px "JetBrains Mono", monospace';
      ctx.fillStyle = mutedText;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      drawTruncatedText(ctx, summaryLabel, box.x + 14, box.y + Math.min(box.height - 14, 48), box.width - 28);
      ctx.restore();
    }

    drawCanvasStackBadge(ctx, box.x, box.y, box.width, lightTheme.stroke, surfaceBg, group.stackCount);
  }

  // Layer 2: Labeled Connector Edges
  for (const item of visible.visibleEdges) {
    const { edge, sourceBox: src, targetBox: tgt } = item;
    const geom = computeEdgeGeometry(edge, src, tgt);
    const theme = getColorTheme(edge.colorTheme, exportTheme);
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
      ctx.fillStyle = isDark
        ? 'rgba(30, 38, 54, 0.96)'
        : options.background === 'white'
          ? '#ffffff'
          : 'rgba(255, 255, 255, 0.94)';
      ctx.strokeStyle = isDark ? '#64748b' : '#e2e8f0';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.roundRect(geom.midpoint.x - boxW / 2, geom.midpoint.y - boxH / 2, boxW, boxH, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isDark ? '#ffffff' : '#1e293b';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(edge.label, geom.midpoint.x, geom.midpoint.y + 1);
      ctx.restore();
    }
  }

  // Layer 3: Cloud Service Nodes
  for (const node of visible.visibleNodes) {
    const lightTheme = COLOR_THEMES[node.colorTheme] ?? COLOR_THEMES.slate;
    const theme = getColorTheme(node.colorTheme, exportTheme);
    const offsets = getStackLayerOffsets(node.stackCount);

    offsets.forEach((offset, idx) => {
      const backPath = buildRoundedRectPath(
        node.x + offset.dx,
        node.y + offset.dy,
        node.width,
        node.height,
        12
      );
      rc.path(backPath, {
        seed: node.seed + (idx + 1) * 101,
        roughness: 1.0,
        bowing: 0.85,
        stroke: theme.stroke,
        strokeWidth: 1.5,
        fill: theme.fill,
        fillStyle: 'solid',
      });
    });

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
    ctx.fillStyle = isDark ? '#ffffff' : '#0f172a';
    const labelY = node.sublabel ? node.y + node.height / 2 - 8 : node.y + node.height / 2;
    drawTruncatedText(ctx, node.label, textX, labelY, maxTextW);

    if (node.sublabel) {
      ctx.font = '400 10.5px "JetBrains Mono", monospace';
      ctx.fillStyle = mutedText;
      drawTruncatedText(ctx, node.sublabel, textX, node.y + node.height / 2 + 12, maxTextW);
    }

    drawCanvasStackBadge(ctx, node.x, node.y, node.width, lightTheme.stroke, surfaceBg, node.stackCount);
  }

  // Layer 4: Sticky Notes & Free Text Annotations
  for (const item of visible.visibleTexts) {
    const theme = getColorTheme(item.colorTheme, exportTheme);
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
    ctx.beginPath();
    ctx.rect(item.x + 4, item.y + 4, Math.max(20, item.width - 8), Math.max(20, item.height - 8));
    ctx.clip();
    ctx.font = '400 13px "Architects Daughter", cursive, sans-serif';
    ctx.fillStyle = item.variant === 'note' ? (isDark ? '#fef3c7' : '#0f172a') : theme.stroke;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const padX = item.variant === 'note' ? 12 : 4;
    const padY = item.variant === 'note' ? 10 : 4;
    const lines = wrapSketchTextLines(item.text, Math.max(24, item.width - padX * 2));
    lines.forEach((line, idx) => {
      const ly = item.y + padY + idx * 18;
      if (ly <= item.y + item.height - 4) {
        ctx.fillText(line || ' ', item.x + padX, ly);
      }
    });
    ctx.restore();
  }

  ctx.restore();

  return { canvas, width: logicalWidth, height: logicalHeight };
}

export async function attachDiagramMetadataToPngBlob(
  blob: Blob,
  doc: DiagramDocument,
  options: Pick<ExportOptions, 'selectionOnly' | 'embedDocument'>,
  selection?: Selection
): Promise<Blob> {
  if (options.embedDocument === false) return blob;
  try {
    const exportDoc: DiagramDocument = {
      ...getExportElements(doc, selection, options.selectionOnly),
      version: 2,
      updatedAt: new Date().toISOString(),
    };
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const patched = embedJsonInPng(bytes, JSON.stringify(exportDoc));
    return new Blob([new Uint8Array(patched)], { type: 'image/png' });
  } catch {
    // Fall back to plain PNG if metadata embedding fails
    return blob;
  }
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

      const finalBlob = await attachDiagramMetadataToPngBlob(blob, doc, options, selection);

      const url = URL.createObjectURL(finalBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${slugifyTitle(doc.title)}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      scheduleRevokeUrl(url);
      resolve(true);
    }, 'image/png');
  });
}

function stripFileExtension(name: string): string {
  return name.replace(/\.(infrasketch\.json|json|png|svg|ya?ml|tf|hcl)$/i, '').trim();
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

  if (lower.endsWith('.tf') || lower.endsWith('.hcl')) {
    const hclText = await file.text();
    const imported = importIacYaml(hclText, {
      format: 'terraform',
      title: stripFileExtension(file.name) || undefined,
    });
    if (!imported.ok) return imported;
    return {
      ok: true,
      doc: imported.doc,
      sourceLabel: 'Terraform HCL',
      warnings: imported.warnings,
    };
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

  const finalBlob = await attachDiagramMetadataToPngBlob(blob, doc, options, selection);

  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': finalBlob })]);
    return { ok: true };
  } catch {
    return { ok: false, error: 'Izin clipboard ditolak browser. Gunakan Unduh PNG.' };
  }
}

export async function copyDiagramSvgToClipboard(
  doc: DiagramDocument,
  options: ExportOptions,
  selection?: Selection
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
    return { ok: false, error: 'Browser tidak mendukung salin SVG ke clipboard.' };
  }
  const fontCss = await getEmbeddedSvgFontStyle();
  const built = buildDiagramSvgString(doc, options, selection, fontCss);
  if (!built) {
    return { ok: false, error: 'Tidak ada elemen untuk disalin.' };
  }
  try {
    await navigator.clipboard.writeText(built.svg);
    return { ok: true };
  } catch {
    return { ok: false, error: 'Izin clipboard ditolak browser. Gunakan Unduh SVG.' };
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
  scheduleRevokeUrl(url);
  return true;
}
