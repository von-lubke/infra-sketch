import { COLOR_THEMES, DEFAULT_NODE_WIDTH, GROUP_STYLE_MAP, ICON_PATHS, getColorTheme } from '../data/catalog';
import type {
  AnchorSide,
  ArrowHeadMode,
  ColorTheme,
  DiagramDocument,
  EdgeRouting,
  EndpointKind,
  ExportOptions,
  GroupKind,
  GroupLayoutMode,
  InfraEdge,
  InfraGroup,
  InfraNode,
  InfraText,
  Provider,
  Selection,
} from '../types/diagram';
import { sortGroupsRespectingNesting } from './diagramOps';
import {
  computeDiagramBounds,
  computeEdgeGeometry,
  getGroupDescendantIds,
  inferContainment,
  randomSeed,
} from './geometry';
import { getVisibleDiagramState, VALID_GROUP_LAYOUTS } from './groupLayout';
import {
  generateEdgeSketchPaths,
  generateGroupSketchPaths,
  generateNodeSketchPaths,
  generateNoteSketchPaths,
  getGroupHeaderLayout,
  getStackBadgeLayout,
  GROUP_HEADER_LAYOUT,
  normalizeStackCount,
  wrapSketchTextLines,
} from './roughSvg';

export { VALID_GROUP_LAYOUTS };

export const VALID_THEMES = new Set<ColorTheme>(['slate', 'indigo', 'emerald', 'amber', 'rose', 'sky', 'violet']);
export const VALID_PROVIDERS = new Set<Provider>(['generic', 'aws', 'gcp', 'azure', 'k8s', 'cloudflare']);
export const VALID_ANCHORS = new Set<AnchorSide>(['top', 'right', 'bottom', 'left']);
export const VALID_GROUP_KINDS = new Set<GroupKind>([
  'vpc',
  'subnet-public',
  'subnet-private',
  'az',
  'cluster',
  'k8s-namespace',
  'k8s-node',
  'k8s-pod-box',
]);
export const VALID_ROUTINGS = new Set<EdgeRouting>(['curved', 'straight', 'orthogonal']);
export const VALID_ARROWS = new Set<ArrowHeadMode>(['end', 'both', 'none']);

export function slugifyTitle(title: string): string {
  const cleaned = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'infrasketch-diagram';
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function unescapeXml(value: string): string {
  return value
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&');
}

function encodeUtf8Base64(text: string): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(text, 'utf8').toString('base64');
  }
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decodeUtf8Base64(b64: string): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(b64, 'base64').toString('utf8');
  }
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder('utf-8').decode(bytes);
}

export function extractDiagramJsonFromSvg(svgText: string): string | null {
  const match = svgText.match(
    /<metadata\b([^>]*)\bid=["']infrasketch-document["']([^>]*)>([\s\S]*?)<\/metadata>/i
  );
  if (!match) return null;

  const attrs = `${match[1]} ${match[2]}`;
  const rawBody = match[3].trim();
  if (!rawBody) return null;

  const isPlain = /data-encoding=["']utf8["']/i.test(attrs);
  if (isPlain) {
    return unescapeXml(rawBody);
  }
  try {
    return decodeUtf8Base64(rawBody);
  } catch {
    return null;
  }
}

export function buildSvgFontFaceCss(sketchFontDataUrl: string | null, monoFontDataUrl: string | null): string {
  const rules: string[] = [];
  if (sketchFontDataUrl) {
    rules.push(
      `@font-face{font-family:"Architects Daughter";font-style:normal;font-weight:400;src:url("${sketchFontDataUrl}") format("woff2");}`
    );
  }
  if (monoFontDataUrl) {
    rules.push(
      `@font-face{font-family:"JetBrains Mono";font-style:normal;font-weight:400;src:url("${monoFontDataUrl}") format("woff2");}`
    );
  }
  return rules.join('\n');
}

function makeUniqueId(candidate: unknown, fallbackPrefix: string, idx: number, used: Set<string>): string {
  const base = typeof candidate === 'string' && candidate.trim() ? candidate.trim() : `${fallbackPrefix}-${idx}`;
  let id = base;
  let suffix = 1;
  while (used.has(id)) {
    id = `${base}-${suffix++}`;
  }
  used.add(id);
  return id;
}

export function parseAndValidateDiagramJson(
  rawText: string
): { ok: true; doc: DiagramDocument } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'File bukan format JSON yang valid.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Struktur dokumen JSON tidak dikenali.' };
  }

  const obj = parsed as Record<string, unknown>;
  if (!Array.isArray(obj.nodes) || !Array.isArray(obj.edges)) {
    return { ok: false, error: 'File JSON harus memiliki properti "nodes" dan "edges".' };
  }

  const usedGroupIds = new Set<string>();
  const groupIdRemap = new Map<string, string>();

  const rawGroups = Array.isArray(obj.groups)
    ? obj.groups.filter((g): g is Record<string, unknown> => Boolean(g && typeof g === 'object'))
    : [];

  const groups: InfraGroup[] = rawGroups.map((g, idx) => {
    const rawId = typeof g.id === 'string' && g.id.trim() ? g.id.trim() : '';
    const id = makeUniqueId(g.id, 'grp-imp', idx, usedGroupIds);
    if (rawId && !groupIdRemap.has(rawId)) groupIdRemap.set(rawId, id);
    const stackCount = normalizeStackCount(typeof g.stackCount === 'number' ? g.stackCount : undefined);
    const layout =
      VALID_GROUP_LAYOUTS.has(g.layout as GroupLayoutMode) && g.layout !== 'free'
        ? (g.layout as GroupLayoutMode)
        : undefined;
    const collapsed = g.collapsed === true ? true : undefined;
    const rawPool = g.replicaPool;
    const replicaPool =
      rawPool &&
      typeof rawPool === 'object' &&
      ((rawPool as Record<string, unknown>).sourceKind === 'node' ||
        (rawPool as Record<string, unknown>).sourceKind === 'group')
        ? { sourceKind: (rawPool as Record<string, unknown>).sourceKind as 'node' | 'group' }
        : undefined;

    return {
      id,
      kind: VALID_GROUP_KINDS.has(g.kind as GroupKind) ? (g.kind as GroupKind) : 'vpc',
      label: typeof g.label === 'string' ? g.label : 'VPC Network',
      meta: typeof g.meta === 'string' ? g.meta : '',
      x: typeof g.x === 'number' && Number.isFinite(g.x) ? g.x : 100,
      y: typeof g.y === 'number' && Number.isFinite(g.y) ? g.y : 100,
      width: typeof g.width === 'number' && Number.isFinite(g.width) && g.width >= 160 ? g.width : 360,
      height: typeof g.height === 'number' && Number.isFinite(g.height) && g.height >= 120 ? g.height : 240,
      colorTheme: VALID_THEMES.has(g.colorTheme as ColorTheme) ? (g.colorTheme as ColorTheme) : 'indigo',
      seed: typeof g.seed === 'number' && Number.isFinite(g.seed) ? g.seed : randomSeed(),
      ...(stackCount > 1 ? { stackCount } : {}),
      ...(layout ? { layout } : {}),
      ...(collapsed ? { collapsed } : {}),
      ...(replicaPool ? { replicaPool } : {}),
      parentId: typeof g.parentId === 'string' ? g.parentId : undefined,
      locked: Boolean(g.locked),
    };
  });

  // Remap group parentIds and validate against group IDs
  const validGroupIds = new Set(groups.map((g) => g.id));
  for (const g of groups) {
    if (g.parentId) {
      const mapped = groupIdRemap.get(g.parentId) ?? g.parentId;
      g.parentId = mapped !== g.id && validGroupIds.has(mapped) ? mapped : undefined;
    }
  }
  const sortedGroups = sortGroupsRespectingNesting(groups);

  const usedNodeIds = new Set<string>();
  const nodeIdRemap = new Map<string, string>();

  const nodes: InfraNode[] = obj.nodes
    .filter((n): n is Record<string, unknown> => Boolean(n && typeof n === 'object'))
    .map((n, idx) => {
      const rawId = typeof n.id === 'string' && n.id.trim() ? n.id.trim() : '';
      const id = makeUniqueId(n.id, 'node-imp', idx, usedNodeIds);
      if (rawId && !nodeIdRemap.has(rawId)) nodeIdRemap.set(rawId, id);

      const rawParent = typeof n.parentId === 'string' ? groupIdRemap.get(n.parentId) ?? n.parentId : undefined;
      const stackCount = normalizeStackCount(typeof n.stackCount === 'number' ? n.stackCount : undefined);
      return {
        id,
        type: typeof n.type === 'string' ? n.type : 'server',
        provider: VALID_PROVIDERS.has(n.provider as Provider) ? (n.provider as Provider) : 'generic',
        label: typeof n.label === 'string' ? n.label : 'Component',
        sublabel: typeof n.sublabel === 'string' ? n.sublabel : '',
        iconKey: typeof n.iconKey === 'string' && ICON_PATHS[n.iconKey] ? n.iconKey : 'server',
        x: typeof n.x === 'number' && Number.isFinite(n.x) ? n.x : 120 + idx * 40,
        y: typeof n.y === 'number' && Number.isFinite(n.y) ? n.y : 120 + idx * 30,
        width: typeof n.width === 'number' && Number.isFinite(n.width) && n.width >= 110 ? n.width : DEFAULT_NODE_WIDTH,
        height: typeof n.height === 'number' && Number.isFinite(n.height) && n.height >= 60 ? n.height : 76,
        colorTheme: VALID_THEMES.has(n.colorTheme as ColorTheme) ? (n.colorTheme as ColorTheme) : 'slate',
        seed: typeof n.seed === 'number' && Number.isFinite(n.seed) ? n.seed : randomSeed(),
        ...(stackCount > 1 ? { stackCount } : {}),
        parentId: rawParent && validGroupIds.has(rawParent) ? rawParent : undefined,
        locked: Boolean(n.locked),
      };
    });

  const usedTextIds = new Set<string>();
  const texts: InfraText[] = Array.isArray(obj.texts)
    ? obj.texts
        .filter((t): t is Record<string, unknown> => Boolean(t && typeof t === 'object'))
        .map((t, idx) => {
          const rawParent = typeof t.parentId === 'string' ? groupIdRemap.get(t.parentId) ?? t.parentId : undefined;
          return {
            id: makeUniqueId(t.id, 'txt-imp', idx, usedTextIds),
            text: typeof t.text === 'string' ? t.text : 'Catatan',
            variant: t.variant === 'text' ? 'text' : 'note',
            x: typeof t.x === 'number' && Number.isFinite(t.x) ? t.x : 120,
            y: typeof t.y === 'number' && Number.isFinite(t.y) ? t.y : 120,
            width: typeof t.width === 'number' && Number.isFinite(t.width) && t.width >= 100 ? t.width : 180,
            height: typeof t.height === 'number' && Number.isFinite(t.height) && t.height >= 44 ? t.height : 72,
            colorTheme: VALID_THEMES.has(t.colorTheme as ColorTheme) ? (t.colorTheme as ColorTheme) : 'amber',
            seed: typeof t.seed === 'number' && Number.isFinite(t.seed) ? t.seed : randomSeed(),
            parentId: rawParent && validGroupIds.has(rawParent) ? rawParent : undefined,
            locked: Boolean(t.locked),
          };
        })
    : [];

  const validNodeIds = new Set(nodes.map((n) => n.id));
  const usedEdgeIds = new Set<string>();

  const edges: InfraEdge[] = obj.edges
    .filter((e): e is Record<string, unknown> => Boolean(e && typeof e === 'object'))
    .map((e, idx) => {
      const sourceKind: EndpointKind = e.sourceKind === 'group' ? 'group' : 'node';
      const targetKind: EndpointKind = e.targetKind === 'group' ? 'group' : 'node';
      const rawSrc = typeof e.sourceId === 'string' ? e.sourceId : '';
      const rawTgt = typeof e.targetId === 'string' ? e.targetId : '';
      const sourceId = sourceKind === 'group' ? groupIdRemap.get(rawSrc) ?? rawSrc : nodeIdRemap.get(rawSrc) ?? rawSrc;
      const targetId = targetKind === 'group' ? groupIdRemap.get(rawTgt) ?? rawTgt : nodeIdRemap.get(rawTgt) ?? rawTgt;

      const srcExists = sourceKind === 'group' ? validGroupIds.has(sourceId) : validNodeIds.has(sourceId);
      const tgtExists = targetKind === 'group' ? validGroupIds.has(targetId) : validNodeIds.has(targetId);
      if (!srcExists || !tgtExists) return null;
      if (sourceKind === targetKind && sourceId === targetId) return null;

      const routing: EdgeRouting = VALID_ROUTINGS.has(e.routing as EdgeRouting)
        ? (e.routing as EdgeRouting)
        : e.curveType === 'straight'
          ? 'straight'
          : 'curved';

      const arrowHead: ArrowHeadMode = VALID_ARROWS.has(e.arrowHead as ArrowHeadMode)
        ? (e.arrowHead as ArrowHeadMode)
        : e.bidirectional
          ? 'both'
          : 'end';

      const edge: InfraEdge = {
        id: makeUniqueId(e.id, 'edge-imp', idx, usedEdgeIds),
        sourceId,
        sourceKind,
        sourceAnchor: VALID_ANCHORS.has(e.sourceAnchor as AnchorSide) ? (e.sourceAnchor as AnchorSide) : 'right',
        targetId,
        targetKind,
        targetAnchor: VALID_ANCHORS.has(e.targetAnchor as AnchorSide) ? (e.targetAnchor as AnchorSide) : 'left',
        label: typeof e.label === 'string' ? e.label : '',
        lineStyle: e.lineStyle === 'dashed' ? 'dashed' : 'solid',
        routing,
        arrowHead,
        colorTheme: VALID_THEMES.has(e.colorTheme as ColorTheme) ? (e.colorTheme as ColorTheme) : 'slate',
        seed: typeof e.seed === 'number' && Number.isFinite(e.seed) ? e.seed : randomSeed(),
        ...(e.animated === true ? { animated: true } : {}),
      };
      return edge;
    })
    .filter((e): e is InfraEdge => e !== null);

  let doc: DiagramDocument = {
    version: 2,
    title: typeof obj.title === 'string' && obj.title.trim() ? obj.title.trim() : 'Imported Architecture',
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
    groups: sortedGroups,
    nodes,
    texts,
    edges,
  };

  const incomingVersion = typeof obj.version === 'number' ? obj.version : 1;
  const hasAnyParent = sortedGroups.some((g) => g.parentId) || nodes.some((n) => n.parentId);
  if (incomingVersion < 2 && !hasAnyParent && sortedGroups.length > 0) {
    doc = inferContainment(doc);
    doc = { ...doc, groups: sortGroupsRespectingNesting(doc.groups) };
  }

  return { ok: true, doc };
}

export function getExportElements(doc: DiagramDocument, selection?: Selection, selectionOnly = false) {
  if (!selectionOnly || !selection || selection.length === 0) {
    return doc;
  }

  const selectedGroupIds = selection.filter((s) => s.kind === 'group').map((s) => s.id);
  const descendants = getGroupDescendantIds(doc, selectedGroupIds);

  const groupIds = new Set<string>([...selectedGroupIds, ...descendants.groupIds]);
  const nodeIds = new Set<string>([
    ...selection.filter((s) => s.kind === 'node').map((s) => s.id),
    ...descendants.nodeIds,
  ]);
  const textIds = new Set<string>([
    ...selection.filter((s) => s.kind === 'text').map((s) => s.id),
    ...descendants.textIds,
  ]);
  const selectedEdgeIds = new Set(selection.filter((s) => s.kind === 'edge').map((s) => s.id));

  // If the user selected only edges (no shapes), pull in their endpoints so the export stays valid
  if (groupIds.size === 0 && nodeIds.size === 0 && textIds.size === 0 && selectedEdgeIds.size > 0) {
    for (const edge of doc.edges) {
      if (!selectedEdgeIds.has(edge.id)) continue;
      if ((edge.sourceKind ?? 'node') === 'group') groupIds.add(edge.sourceId);
      else nodeIds.add(edge.sourceId);
      if ((edge.targetKind ?? 'node') === 'group') groupIds.add(edge.targetId);
      else nodeIds.add(edge.targetId);
    }
  }

  const hasEndpoint = (id: string, kind: EndpointKind = 'node') =>
    kind === 'group' ? groupIds.has(id) : nodeIds.has(id);

  // Strip parentId references pointing outside the exported subset so embedded metadata has no dangling parents
  const groups = doc.groups
    .filter((g) => groupIds.has(g.id))
    .map((g) => (g.parentId && !groupIds.has(g.parentId) ? { ...g, parentId: undefined } : g));
  const nodes = doc.nodes
    .filter((n) => nodeIds.has(n.id))
    .map((n) => (n.parentId && !groupIds.has(n.parentId) ? { ...n, parentId: undefined } : n));
  const texts = doc.texts
    .filter((t) => textIds.has(t.id))
    .map((t) => (t.parentId && !groupIds.has(t.parentId) ? { ...t, parentId: undefined } : t));
  const edges = doc.edges.filter(
    (e) => hasEndpoint(e.sourceId, e.sourceKind) && hasEndpoint(e.targetId, e.targetKind)
  );
  return { ...doc, groups, nodes, texts, edges };
}

export function buildDiagramSvgString(
  doc: DiagramDocument,
  options: Pick<ExportOptions, 'background' | 'padding' | 'selectionOnly' | 'embedDocument' | 'theme'>,
  selection?: Selection,
  embeddedFontCss = ''
): { svg: string; width: number; height: number } | null {
  const filteredDoc = getExportElements(doc, selection, options.selectionOnly);
  const bounds = computeDiagramBounds(filteredDoc);
  if (!bounds) return null;

  const exportTheme = options.theme === 'dark' ? 'dark' : 'light';
  const isDark = exportTheme === 'dark';
  const surfaceBg = isDark ? '#1e2636' : '#ffffff';
  const mutedText = isDark ? '#e2e8f0' : '#64748b';
  const padding = options.padding;
  const width = Math.ceil(bounds.width + padding * 2);
  const height = Math.ceil(bounds.height + padding * 2);
  const offsetX = -bounds.minX + padding;
  const offsetY = -bounds.minY + padding;

  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`
  );

  if (options.embedDocument !== false) {
    const canonicalDoc: DiagramDocument = {
      version: 2,
      title: filteredDoc.title,
      updatedAt: filteredDoc.updatedAt,
      groups: filteredDoc.groups.map((g) => ({
        id: g.id,
        kind: g.kind,
        label: g.label,
        meta: g.meta,
        x: g.x,
        y: g.y,
        width: g.width,
        height: g.height,
        colorTheme: g.colorTheme,
        seed: g.seed,
        ...(g.stackCount && g.stackCount > 1 ? { stackCount: g.stackCount } : {}),
        ...(g.layout && g.layout !== 'free' ? { layout: g.layout } : {}),
        ...(g.collapsed ? { collapsed: true } : {}),
        ...(g.replicaPool ? { replicaPool: g.replicaPool } : {}),
        parentId: g.parentId,
        locked: Boolean(g.locked),
      })),
      nodes: filteredDoc.nodes.map((n) => ({
        id: n.id,
        type: n.type,
        provider: n.provider,
        label: n.label,
        sublabel: n.sublabel,
        iconKey: n.iconKey,
        x: n.x,
        y: n.y,
        width: n.width,
        height: n.height,
        colorTheme: n.colorTheme,
        seed: n.seed,
        ...(n.stackCount && n.stackCount > 1 ? { stackCount: n.stackCount } : {}),
        parentId: n.parentId,
        locked: Boolean(n.locked),
      })),
      texts: filteredDoc.texts.map((t) => ({
        id: t.id,
        text: t.text,
        variant: t.variant,
        x: t.x,
        y: t.y,
        width: t.width,
        height: t.height,
        colorTheme: t.colorTheme,
        seed: t.seed,
        parentId: t.parentId,
        locked: Boolean(t.locked),
      })),
      edges: filteredDoc.edges.map((e) => ({
        id: e.id,
        sourceId: e.sourceId,
        sourceKind: e.sourceKind ?? 'node',
        sourceAnchor: e.sourceAnchor,
        targetId: e.targetId,
        targetKind: e.targetKind ?? 'node',
        targetAnchor: e.targetAnchor,
        label: e.label,
        lineStyle: e.lineStyle,
        routing: e.routing,
        arrowHead: e.arrowHead,
        colorTheme: e.colorTheme,
        seed: e.seed,
        ...(e.animated ? { animated: true } : {}),
      })),
    };
    const encoded = encodeUtf8Base64(JSON.stringify(canonicalDoc));
    parts.push(
      `<metadata id="infrasketch-document" data-format="infrasketch-v2" data-encoding="base64">${encoded}</metadata>`
    );
  }

  if (embeddedFontCss) {
    parts.push(`<defs><style><![CDATA[${embeddedFontCss}]]></style></defs>`);
  }

  if (options.background === 'white') {
    parts.push(`<rect x="0" y="0" width="${width}" height="${height}" fill="${isDark ? '#131924' : '#ffffff'}"/>`);
  }

  parts.push(`<g transform="translate(${offsetX}, ${offsetY})">`);

  const visible = getVisibleDiagramState(filteredDoc, doc);

  // Layer 1: Groups
  for (const group of visible.visibleGroups) {
    const box = visible.effectiveGroupBoxes.get(group.id) ?? group;
    const lightTheme = COLOR_THEMES[group.colorTheme] ?? COLOR_THEMES.indigo;
    const theme = getColorTheme(group.colorTheme, exportTheme);
    const styleMeta = GROUP_STYLE_MAP[group.kind] ?? GROUP_STYLE_MAP.vpc;
    const paths = generateGroupSketchPaths(
      box.width,
      box.height,
      theme.groupFill,
      theme.groupStroke,
      group.seed,
      styleMeta.dashed,
      group.stackCount,
      styleMeta.strokeDash
    );
    const header = getGroupHeaderLayout(box.width, group.label, group.meta, group.stackCount);
    const headerIconPaths = ICON_PATHS[styleMeta.iconKey] ?? ICON_PATHS.server;
    const headerClipId = `svg-grp-clip-${escapeXml(group.id)}`;
    const badge = getStackBadgeLayout(box.width, group.stackCount);

    parts.push(`<g transform="translate(${box.x}, ${box.y})">`);
    for (const p of paths) {
      const dashAttr = p.strokeLineDash ? ` stroke-dasharray="${p.strokeLineDash.join(' ')}"` : '';
      parts.push(
        `<path d="${p.d}" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"${dashAttr}/>`
      );
    }

    parts.push(
      `<rect x="${header.x}" y="${header.y}" width="${header.width}" height="${header.height}" rx="7" fill="${surfaceBg}" fill-opacity="${isDark ? '0.94' : '0.92'}" stroke="${theme.groupStroke}" stroke-opacity="${isDark ? '0.78' : '0.35'}" stroke-width="1"/>`
    );
    parts.push(
      `<g transform="translate(${header.x + GROUP_HEADER_LAYOUT.paddingX}, ${header.y + (header.height - header.iconSize) / 2}) scale(${header.iconSize / 24})" fill="none" stroke="${theme.stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">`
    );
    for (const d of headerIconPaths) {
      parts.push(`<path d="${d}"/>`);
    }
    parts.push('</g>');

    const metaPart = group.meta
      ? `<tspan dx="6" fill="${mutedText}" font-size="10.5" font-weight="400" font-family="'JetBrains Mono', monospace">· ${escapeXml(group.meta)}</tspan>`
      : '';
    parts.push(
      `<clipPath id="${headerClipId}"><rect x="${header.textX}" y="${header.y}" width="${header.clipWidth}" height="${header.height}"/></clipPath>`
    );
    parts.push(`<g clip-path="url(#${headerClipId})">`);
    parts.push(
      `<text x="${header.textX}" y="${header.y + header.height / 2 + 0.5}" dominant-baseline="middle" fill="${theme.stroke}" font-size="13" font-weight="600" font-family="'Architects Daughter', cursive, sans-serif">${escapeXml(group.label)}${metaPart}</text>`
    );
    parts.push('</g>');

    if (group.collapsed) {
      const summaryLabel = visible.groupSummaries.get(group.id)?.label ?? 'Container kosong';
      parts.push(
        `<text x="14" y="${Math.min(box.height - 14, 48)}" dominant-baseline="middle" fill="${mutedText}" font-size="10.5" font-family="'JetBrains Mono', monospace">${escapeXml(summaryLabel)}</text>`
      );
    }

    if (badge) {
      parts.push(`<g transform="translate(${badge.x}, ${badge.y})">`);
      parts.push(
        `<rect x="0" y="0" width="${badge.width}" height="${badge.height}" rx="10" fill="${lightTheme.stroke}" stroke="${surfaceBg}" stroke-width="1.5"/>`
      );
      parts.push(
        `<text x="${badge.width / 2}" y="${badge.height / 2 + 0.5}" text-anchor="middle" dominant-baseline="middle" fill="#ffffff" font-size="11" font-weight="700" font-family="'JetBrains Mono', monospace">${escapeXml(badge.label)}</text>`
      );
      parts.push('</g>');
    }
    parts.push('</g>');
  }

  // Layer 2: Edges
  for (const item of visible.visibleEdges) {
    const { edge, sourceBox: src, targetBox: tgt } = item;
    const geom = computeEdgeGeometry(edge, src, tgt);
    const theme = getColorTheme(edge.colorTheme, exportTheme);
    const paths = generateEdgeSketchPaths(
      geom,
      theme.stroke,
      edge.seed,
      edge.lineStyle === 'dashed',
      edge.arrowHead
    );
    parts.push('<g>');
    for (const p of paths) {
      const dashAttr = p.strokeLineDash ? ` stroke-dasharray="${p.strokeLineDash.join(' ')}"` : '';
      parts.push(
        `<path d="${p.d}" fill="none" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"${dashAttr}/>`
      );
    }
    if (edge.label.trim()) {
      const labelText = edge.label.trim();
      const labelWidth = Math.max(46, labelText.length * 7.6 + 16);
      parts.push(
        `<g transform="translate(${geom.midpoint.x}, ${geom.midpoint.y})">` +
          `<rect x="${-labelWidth / 2}" y="-11" width="${labelWidth}" height="22" rx="5" fill="${surfaceBg}" fill-opacity="${isDark ? '0.96' : '0.94'}" stroke="${isDark ? '#64748b' : '#e2e8f0'}" stroke-width="0.8"/>` +
          `<text x="0" y="1" text-anchor="middle" dominant-baseline="middle" fill="${isDark ? '#ffffff' : '#1e293b'}" font-size="12.5" font-family="'Architects Daughter', cursive, sans-serif">${escapeXml(labelText)}</text>` +
          `</g>`
      );
    }
    if (edge.animated) {
      parts.push(
        `<path d="${geom.svgPath}" fill="none" stroke="${theme.stroke}" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="0.1 15" opacity="0.9">` +
          `<animate attributeName="stroke-dashoffset" from="0" to="-15.1" dur="0.9s" repeatCount="indefinite"/></path>`
      );
    }
    parts.push('</g>');
  }

  // Layer 3: Nodes
  for (const node of visible.visibleNodes) {
    const lightTheme = COLOR_THEMES[node.colorTheme] ?? COLOR_THEMES.slate;
    const theme = getColorTheme(node.colorTheme, exportTheme);
    const paths = generateNodeSketchPaths(
      node.width,
      node.height,
      theme.fill,
      theme.stroke,
      node.seed,
      node.stackCount
    );
    const iconPaths = ICON_PATHS[node.iconKey] ?? ICON_PATHS.server;
    const iconBoxSize = 36;
    const iconBoxX = 12;
    const iconBoxY = (node.height - iconBoxSize) / 2;
    const textX = iconBoxX + iconBoxSize + 10;
    const clipId = `svg-clip-${escapeXml(node.id)}`;
    const badge = getStackBadgeLayout(node.width, node.stackCount);

    parts.push(`<g transform="translate(${node.x}, ${node.y})">`);
    for (const p of paths) {
      parts.push(
        `<path d="${p.d}" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"/>`
      );
    }
    parts.push(`<rect x="${iconBoxX}" y="${iconBoxY}" width="${iconBoxSize}" height="${iconBoxSize}" rx="8" fill="${theme.iconBg}"/>`);
    parts.push(
      `<g transform="translate(${iconBoxX + 7}, ${iconBoxY + 7}) scale(${22 / 24})" fill="none" stroke="${theme.iconColor}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">`
    );
    for (const d of iconPaths) {
      parts.push(`<path d="${d}"/>`);
    }
    parts.push('</g>');
    parts.push(`<clipPath id="${clipId}"><rect x="${textX}" y="6" width="${Math.max(20, node.width - textX - 10)}" height="${node.height - 12}"/></clipPath>`);
    parts.push(`<g clip-path="url(#${clipId})">`);
    parts.push(
      `<text x="${textX}" y="${node.sublabel ? node.height / 2 - 7 : node.height / 2 + 1}" dominant-baseline="middle" fill="${isDark ? '#ffffff' : '#0f172a'}" font-size="13" font-weight="600" font-family="'Architects Daughter', cursive, sans-serif">${escapeXml(node.label)}</text>`
    );
    if (node.sublabel) {
      parts.push(
        `<text x="${textX}" y="${node.height / 2 + 13}" dominant-baseline="middle" fill="${mutedText}" font-size="10.5" font-family="'JetBrains Mono', monospace">${escapeXml(node.sublabel)}</text>`
      );
    }
    parts.push('</g>');
    if (badge) {
      parts.push(`<g transform="translate(${badge.x}, ${badge.y})">`);
      parts.push(
        `<rect x="0" y="0" width="${badge.width}" height="${badge.height}" rx="10" fill="${lightTheme.stroke}" stroke="${surfaceBg}" stroke-width="1.5"/>`
      );
      parts.push(
        `<text x="${badge.width / 2}" y="${badge.height / 2 + 0.5}" text-anchor="middle" dominant-baseline="middle" fill="#ffffff" font-size="11" font-weight="700" font-family="'JetBrains Mono', monospace">${escapeXml(badge.label)}</text>`
      );
      parts.push('</g>');
    }
    parts.push('</g>');
  }

  // Layer 4: Texts / Sticky Notes
  for (const item of visible.visibleTexts) {
    const theme = getColorTheme(item.colorTheme, exportTheme);
    const textClipId = `svg-txt-clip-${escapeXml(item.id)}`;
    parts.push(`<g transform="translate(${item.x}, ${item.y})">`);
    if (item.variant === 'note') {
      const notePaths = generateNoteSketchPaths(item.width, item.height, theme.fill, theme.stroke, item.seed);
      for (const p of notePaths) {
        parts.push(
          `<path d="${p.d}" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"/>`
        );
      }
    }
    const padX = item.variant === 'note' ? 12 : 4;
    const padY = item.variant === 'note' ? 10 : 4;
    const textColor = item.variant === 'note' ? (isDark ? '#fef3c7' : '#0f172a') : theme.stroke;
    const lines = wrapSketchTextLines(item.text, Math.max(24, item.width - padX * 2));
    parts.push(
      `<clipPath id="${textClipId}"><rect x="4" y="4" width="${Math.max(20, item.width - 8)}" height="${Math.max(20, item.height - 8)}"/></clipPath>`
    );
    parts.push(`<g clip-path="url(#${textClipId})">`);
    lines.forEach((line, idx) => {
      parts.push(
        `<text x="${padX}" y="${padY + 12 + idx * 18}" fill="${textColor}" font-size="13" font-family="'Architects Daughter', cursive, sans-serif">${escapeXml(line || ' ')}</text>`
      );
    });
    parts.push('</g>');
    parts.push('</g>');
  }

  parts.push('</g></svg>');
  return { svg: parts.join(''), width, height };
}
