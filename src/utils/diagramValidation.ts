import { CATALOG_COMPONENTS, ICON_PATHS } from '../data/catalog';
import type {
  AnchorSide,
  ArrowHeadMode,
  ColorTheme,
  DiagramDocument,
  EdgeRouting,
  EndpointKind,
  GroupKind,
  GroupLayoutMode,
  Provider,
} from '../types/diagram';
import {
  parseAndValidateDiagramJson,
  VALID_ANCHORS,
  VALID_ARROWS,
  VALID_GROUP_KINDS,
  VALID_GROUP_LAYOUTS,
  VALID_PROVIDERS,
  VALID_ROUTINGS,
  VALID_THEMES,
} from './diagramCodec';
import {
  type BoundingBox,
  computeDiagramBounds,
  findSmallestContainingGroup,
  inferContainment,
} from './geometry';
import { getGroupHeaderLayout, GROUP_HEADER_LAYOUT, normalizeStackCount, wrapSketchTextLines } from './roughSvg';

export interface ValidationIssue {
  severity: 'error' | 'warning';
  code: string;
  message: string;
  elementKind?: 'document' | 'group' | 'node' | 'text' | 'edge';
  elementId?: string;
}

export interface DiagramSummary {
  title: string;
  version: number;
  groups: number;
  nodes: number;
  texts: number;
  edges: number;
  bounds: BoundingBox | null;
}

export interface ValidationResult {
  ok: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  summary: DiagramSummary | null;
  normalizedDoc: DiagramDocument | null;
}

interface BoxItem {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  stackExtra?: number;
  parentId?: string;
}

const KNOWN_COMPONENT_TYPES = new Set(CATALOG_COMPONENTS.map((c) => c.id));

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return Boolean(val && typeof val === 'object' && !Array.isArray(val));
}

function isFiniteNum(val: unknown): val is number {
  return typeof val === 'number' && Number.isFinite(val);
}

function strictOverlap(
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number }
): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

function isInsideParent(
  child: { x: number; y: number; width: number; height: number },
  parent: { x: number; y: number; width: number; height: number }
): boolean {
  return (
    child.x >= parent.x &&
    child.y >= parent.y &&
    child.x + child.width <= parent.x + parent.width &&
    child.y + child.height <= parent.y + parent.height
  );
}

function checkBoxGeometry(
  item: Record<string, unknown>,
  kind: 'group' | 'node' | 'text',
  id: string,
  minW: number,
  minH: number,
  errors: ValidationIssue[]
): BoxItem | null {
  const { x, y, width, height } = item;
  if (!isFiniteNum(x) || !isFiniteNum(y)) {
    errors.push({
      severity: 'error',
      code: 'INVALID_COORDS',
      message: `${kind} "${id}" must have finite numeric x and y coordinates.`,
      elementKind: kind,
      elementId: id,
    });
    return null;
  }
  if (!isFiniteNum(width) || !isFiniteNum(height) || width < minW || height < minH) {
    errors.push({
      severity: 'error',
      code: 'INVALID_DIMENSIONS',
      message: `${kind} "${id}" must have width >= ${minW} and height >= ${minH} (got ${String(width)}x${String(height)}).`,
      elementKind: kind,
      elementId: id,
    });
    return null;
  }
  return {
    id,
    x,
    y,
    width,
    height,
    parentId: typeof item.parentId === 'string' && item.parentId.trim() ? item.parentId.trim() : undefined,
  };
}

function checkUniqueId(
  raw: Record<string, unknown>,
  kind: 'group' | 'node' | 'text' | 'edge',
  index: number,
  seen: Set<string>,
  errors: ValidationIssue[]
): { id: string; unique: boolean } {
  const rawId = typeof raw.id === 'string' ? raw.id.trim() : '';
  if (!rawId) {
    errors.push({
      severity: 'error',
      code: 'MISSING_ID',
      message: `${kind} at index ${index} is missing a non-empty string "id".`,
      elementKind: kind,
    });
    return { id: `${kind}[${index}]`, unique: false };
  }
  if (seen.has(rawId)) {
    errors.push({
      severity: 'error',
      code: 'DUPLICATE_ID',
      message: `Duplicate ${kind} id "${rawId}".`,
      elementKind: kind,
      elementId: rawId,
    });
    return { id: rawId, unique: false };
  }
  seen.add(rawId);
  return { id: rawId, unique: true };
}

function checkColorTheme(
  raw: Record<string, unknown>,
  kind: 'group' | 'node' | 'text' | 'edge',
  id: string,
  errors: ValidationIssue[]
): void {
  if (raw.colorTheme !== undefined && !VALID_THEMES.has(raw.colorTheme as ColorTheme)) {
    errors.push({
      severity: 'error',
      code: 'INVALID_COLOR_THEME',
      message: `${kind} "${id}" has unknown colorTheme "${String(raw.colorTheme)}". Valid themes: ${[...VALID_THEMES].join(', ')}.`,
      elementKind: kind,
      elementId: id,
    });
  }
}

function checkLocked(
  raw: Record<string, unknown>,
  kind: 'group' | 'node' | 'text',
  id: string,
  errors: ValidationIssue[]
): void {
  if (raw.locked !== undefined && typeof raw.locked !== 'boolean') {
    errors.push({
      severity: 'error',
      code: 'INVALID_LOCKED',
      message: `${kind} "${id}" has invalid locked value "${String(raw.locked)}". Expected a boolean.`,
      elementKind: kind,
      elementId: id,
    });
  }
}

function checkStackCount(
  raw: Record<string, unknown>,
  kind: 'group' | 'node',
  id: string,
  errors: ValidationIssue[]
): void {
  if (raw.stackCount === undefined) return;
  if (
    typeof raw.stackCount !== 'number' ||
    !Number.isFinite(raw.stackCount) ||
    !Number.isInteger(raw.stackCount) ||
    raw.stackCount < 1 ||
    raw.stackCount > 99
  ) {
    errors.push({
      severity: 'error',
      code: 'INVALID_STACK_COUNT',
      message: `${kind} "${id}" has invalid stackCount "${String(raw.stackCount)}". Expected an integer between 1 and 99.`,
      elementKind: kind,
      elementId: id,
    });
  }
}

export function validateDiagramJson(
  rawText: string,
  options: { autoFixContainment?: boolean } = {}
): ValidationResult {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch (err) {
    errors.push({
      severity: 'error',
      code: 'INVALID_JSON',
      message: `Invalid JSON: ${err instanceof Error ? err.message : 'parse error'}.`,
      elementKind: 'document',
    });
    return { ok: false, errors, warnings, summary: null, normalizedDoc: null };
  }

  if (!isPlainObject(parsed)) {
    errors.push({
      severity: 'error',
      code: 'INVALID_ROOT',
      message: 'Document root must be a JSON object.',
      elementKind: 'document',
    });
    return { ok: false, errors, warnings, summary: null, normalizedDoc: null };
  }

  if (!Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) {
    errors.push({
      severity: 'error',
      code: 'MISSING_ARRAYS',
      message: 'Document must contain "nodes" and "edges" arrays.',
      elementKind: 'document',
    });
    return { ok: false, errors, warnings, summary: null, normalizedDoc: null };
  }

  if (parsed.groups !== undefined && !Array.isArray(parsed.groups)) {
    errors.push({
      severity: 'error',
      code: 'INVALID_GROUPS_ARRAY',
      message: '"groups" must be an array when provided.',
      elementKind: 'document',
    });
    return { ok: false, errors, warnings, summary: null, normalizedDoc: null };
  }

  if (parsed.texts !== undefined && !Array.isArray(parsed.texts)) {
    errors.push({
      severity: 'error',
      code: 'INVALID_TEXTS_ARRAY',
      message: '"texts" must be an array when provided.',
      elementKind: 'document',
    });
    return { ok: false, errors, warnings, summary: null, normalizedDoc: null };
  }

  if (typeof parsed.version === 'number' && parsed.version < 2) {
    warnings.push({
      severity: 'warning',
      code: 'LEGACY_VERSION',
      message: `Document uses legacy version ${parsed.version}; version 2 is recommended.`,
      elementKind: 'document',
    });
  }

  if (typeof parsed.title !== 'string' || !parsed.title.trim()) {
    warnings.push({
      severity: 'warning',
      code: 'MISSING_TITLE',
      message: 'Document has no non-empty "title"; default title will be used on import.',
      elementKind: 'document',
    });
  }

  const groupIds = new Set<string>();
  const groupBoxes: BoxItem[] = [];
  const rawGroups = Array.isArray(parsed.groups) ? parsed.groups : [];

  rawGroups.forEach((entry, idx) => {
    if (!isPlainObject(entry)) {
      errors.push({ severity: 'error', code: 'INVALID_ELEMENT', message: `groups[${idx}] must be an object.`, elementKind: 'group' });
      return;
    }
    const { id, unique } = checkUniqueId(entry, 'group', idx, groupIds, errors);

    if (!VALID_GROUP_KINDS.has(entry.kind as GroupKind)) {
      errors.push({
        severity: 'error',
        code: 'INVALID_GROUP_KIND',
        message: `group "${id}" has invalid kind "${String(entry.kind)}". Valid kinds: ${[...VALID_GROUP_KINDS].join(', ')}.`,
        elementKind: 'group',
        elementId: id,
      });
    }
    if (typeof entry.label !== 'string' || !entry.label.trim()) {
      warnings.push({
        severity: 'warning',
        code: 'EMPTY_LABEL',
        message: `group "${id}" has an empty label.`,
        elementKind: 'group',
        elementId: id,
      });
    }
    checkColorTheme(entry, 'group', id, errors);
    checkStackCount(entry, 'group', id, errors);
    checkLocked(entry, 'group', id, errors);
    if (entry.layout !== undefined && !VALID_GROUP_LAYOUTS.has(entry.layout as GroupLayoutMode)) {
      errors.push({
        severity: 'error',
        code: 'INVALID_GROUP_LAYOUT',
        message: `group "${id}" has invalid layout "${String(entry.layout)}". Valid layouts: ${[...VALID_GROUP_LAYOUTS].join(', ')}.`,
        elementKind: 'group',
        elementId: id,
      });
    }
    if (entry.collapsed !== undefined && typeof entry.collapsed !== 'boolean') {
      errors.push({
        severity: 'error',
        code: 'INVALID_GROUP_COLLAPSED',
        message: `group "${id}" has invalid collapsed value "${String(entry.collapsed)}". Expected a boolean.`,
        elementKind: 'group',
        elementId: id,
      });
    }
    const box = checkBoxGeometry(entry, 'group', id, 160, 120, errors);
    if (box && unique) {
      box.stackExtra =
        typeof entry.stackCount === 'number' && normalizeStackCount(entry.stackCount) > 1 ? 10 : 0;
      groupBoxes.push(box);
    }
  });

  // Validate group parentId references and cycles
  const groupParentMap = new Map<string, string | undefined>();
  for (const g of groupBoxes) groupParentMap.set(g.id, g.parentId);

  for (const g of groupBoxes) {
    if (!g.parentId) continue;
    if (g.parentId === g.id) {
      errors.push({
        severity: 'error',
        code: 'SELF_PARENT',
        message: `group "${g.id}" cannot set parentId to itself.`,
        elementKind: 'group',
        elementId: g.id,
      });
    } else if (!groupIds.has(g.parentId)) {
      errors.push({
        severity: 'error',
        code: 'DANGLING_PARENT',
        message: `group "${g.id}" references non-existent parentId "${g.parentId}".`,
        elementKind: 'group',
        elementId: g.id,
      });
    } else {
      const visited = new Set<string>([g.id]);
      let cur: string | undefined = g.parentId;
      while (cur) {
        if (visited.has(cur)) {
          errors.push({
            severity: 'error',
            code: 'PARENT_CYCLE',
            message: `group "${g.id}" is part of a parentId cycle.`,
            elementKind: 'group',
            elementId: g.id,
          });
          break;
        }
        visited.add(cur);
        cur = groupParentMap.get(cur);
      }
    }
  }

  const nodeIds = new Set<string>();
  const nodeBoxes: BoxItem[] = [];

  parsed.nodes.forEach((entry, idx) => {
    if (!isPlainObject(entry)) {
      errors.push({ severity: 'error', code: 'INVALID_ELEMENT', message: `nodes[${idx}] must be an object.`, elementKind: 'node' });
      return;
    }
    const { id, unique } = checkUniqueId(entry, 'node', idx, nodeIds, errors);

    if (entry.provider !== undefined && !VALID_PROVIDERS.has(entry.provider as Provider)) {
      errors.push({
        severity: 'error',
        code: 'INVALID_PROVIDER',
        message: `node "${id}" has unknown provider "${String(entry.provider)}". Valid providers: ${[...VALID_PROVIDERS].join(', ')}.`,
        elementKind: 'node',
        elementId: id,
      });
    }
    if (entry.iconKey !== undefined && (typeof entry.iconKey !== 'string' || !ICON_PATHS[entry.iconKey])) {
      errors.push({
        severity: 'error',
        code: 'INVALID_ICON_KEY',
        message: `node "${id}" has unknown iconKey "${String(entry.iconKey)}". Valid icons: ${Object.keys(ICON_PATHS).join(', ')}.`,
        elementKind: 'node',
        elementId: id,
      });
    }
    if (typeof entry.type === 'string' && entry.type.trim() && !KNOWN_COMPONENT_TYPES.has(entry.type)) {
      warnings.push({
        severity: 'warning',
        code: 'UNKNOWN_NODE_TYPE',
        message: `node "${id}" uses custom/unlisted type "${entry.type}" (not one of the ${CATALOG_COMPONENTS.length} catalog component IDs).`,
        elementKind: 'node',
        elementId: id,
      });
    }
    if (typeof entry.label !== 'string' || !entry.label.trim()) {
      warnings.push({
        severity: 'warning',
        code: 'EMPTY_LABEL',
        message: `node "${id}" has an empty label.`,
        elementKind: 'node',
        elementId: id,
      });
    }
    checkColorTheme(entry, 'node', id, errors);
    checkStackCount(entry, 'node', id, errors);
    checkLocked(entry, 'node', id, errors);
    const box = checkBoxGeometry(entry, 'node', id, 110, 60, errors);
    if (box && unique) {
      box.stackExtra =
        typeof entry.stackCount === 'number' && normalizeStackCount(entry.stackCount) > 1 ? 10 : 0;
      nodeBoxes.push(box);
      if (typeof entry.label === 'string' && entry.label.length * 6.5 > Math.max(20, box.width - 68) && entry.label.length > 22) {
        warnings.push({
          severity: 'warning',
          code: 'LABEL_MAY_CLIP',
          message: `node "${id}" label "${entry.label}" (${entry.label.length} chars) may clip inside width ${box.width}px; shorten label or increase width.`,
          elementKind: 'node',
          elementId: id,
        });
      }
    }
    if (typeof entry.parentId === 'string' && entry.parentId.trim() && !groupIds.has(entry.parentId.trim())) {
      errors.push({
        severity: 'error',
        code: 'DANGLING_PARENT',
        message: `node "${id}" references non-existent parentId "${entry.parentId}".`,
        elementKind: 'node',
        elementId: id,
      });
    }
  });

  const textIds = new Set<string>();
  const textBoxes: BoxItem[] = [];
  const rawTexts = Array.isArray(parsed.texts) ? parsed.texts : [];

  rawTexts.forEach((entry, idx) => {
    if (!isPlainObject(entry)) {
      errors.push({ severity: 'error', code: 'INVALID_ELEMENT', message: `texts[${idx}] must be an object.`, elementKind: 'text' });
      return;
    }
    const { id, unique } = checkUniqueId(entry, 'text', idx, textIds, errors);

    if (entry.variant !== undefined && entry.variant !== 'note' && entry.variant !== 'text') {
      errors.push({
        severity: 'error',
        code: 'INVALID_TEXT_VARIANT',
        message: `text "${id}" has invalid variant "${String(entry.variant)}". Expected "note" or "text".`,
        elementKind: 'text',
        elementId: id,
      });
    }
    checkColorTheme(entry, 'text', id, errors);
    checkLocked(entry, 'text', id, errors);
    const box = checkBoxGeometry(entry, 'text', id, 100, 44, errors);
    if (box && unique) {
      textBoxes.push(box);
      if (typeof entry.text === 'string' && entry.text.trim()) {
        const padX = entry.variant === 'text' ? 4 : 12;
        const padY = entry.variant === 'text' ? 4 : 10;
        const wrapped = wrapSketchTextLines(entry.text, Math.max(24, box.width - padX * 2));
        if (padY + wrapped.length * 18 > box.height + 6) {
          warnings.push({
            severity: 'warning',
            code: 'TEXT_MAY_OVERFLOW',
            message: `text "${id}" wraps to ${wrapped.length} lines and may clip inside height ${box.height}px; increase height or shorten text.`,
            elementKind: 'text',
            elementId: id,
          });
        }
      }
    }
    if (typeof entry.parentId === 'string' && entry.parentId.trim() && !groupIds.has(entry.parentId.trim())) {
      errors.push({
        severity: 'error',
        code: 'DANGLING_PARENT',
        message: `text "${id}" references non-existent parentId "${entry.parentId}".`,
        elementKind: 'text',
        elementId: id,
      });
    }
  });

  const edgeIds = new Set<string>();
  const seenEdgePairs = new Set<string>();
  parsed.edges.forEach((entry, idx) => {
    if (!isPlainObject(entry)) {
      errors.push({ severity: 'error', code: 'INVALID_ELEMENT', message: `edges[${idx}] must be an object.`, elementKind: 'edge' });
      return;
    }
    const { id } = checkUniqueId(entry, 'edge', idx, edgeIds, errors);

    const srcKind: EndpointKind = entry.sourceKind === 'group' ? 'group' : 'node';
    const tgtKind: EndpointKind = entry.targetKind === 'group' ? 'group' : 'node';
    if (entry.sourceKind !== undefined && entry.sourceKind !== 'node' && entry.sourceKind !== 'group') {
      errors.push({
        severity: 'error',
        code: 'INVALID_ENDPOINT_KIND',
        message: `edge "${id}" has invalid sourceKind "${String(entry.sourceKind)}". Expected "node" or "group".`,
        elementKind: 'edge',
        elementId: id,
      });
    }
    if (entry.targetKind !== undefined && entry.targetKind !== 'node' && entry.targetKind !== 'group') {
      errors.push({
        severity: 'error',
        code: 'INVALID_ENDPOINT_KIND',
        message: `edge "${id}" has invalid targetKind "${String(entry.targetKind)}". Expected "node" or "group".`,
        elementKind: 'edge',
        elementId: id,
      });
    }

    const srcId = typeof entry.sourceId === 'string' ? entry.sourceId.trim() : '';
    const tgtId = typeof entry.targetId === 'string' ? entry.targetId.trim() : '';
    const srcValid = srcKind === 'group' ? groupIds.has(srcId) : nodeIds.has(srcId);
    const tgtValid = tgtKind === 'group' ? groupIds.has(tgtId) : nodeIds.has(tgtId);

    if (!srcId || !srcValid) {
      const hint = srcKind === 'node' && groupIds.has(srcId) ? ' (hint: set "sourceKind": "group")' : '';
      errors.push({
        severity: 'error',
        code: 'DANGLING_EDGE_ENDPOINT',
        message: `edge "${id}" sourceId "${srcId}" does not match any ${srcKind}.${hint}`,
        elementKind: 'edge',
        elementId: id,
      });
    }
    if (!tgtId || !tgtValid) {
      const hint = tgtKind === 'node' && groupIds.has(tgtId) ? ' (hint: set "targetKind": "group")' : '';
      errors.push({
        severity: 'error',
        code: 'DANGLING_EDGE_ENDPOINT',
        message: `edge "${id}" targetId "${tgtId}" does not match any ${tgtKind}.${hint}`,
        elementKind: 'edge',
        elementId: id,
      });
    }
    if (srcId && tgtId && srcKind === tgtKind && srcId === tgtId) {
      errors.push({
        severity: 'error',
        code: 'SELF_LOOP_EDGE',
        message: `edge "${id}" connects "${srcId}" to itself.`,
        elementKind: 'edge',
        elementId: id,
      });
    } else if (srcId && tgtId && srcValid && tgtValid) {
      const pairKey = `${srcKind}:${srcId}->${tgtKind}:${tgtId}`;
      if (seenEdgePairs.has(pairKey)) {
        warnings.push({
          severity: 'warning',
          code: 'DUPLICATE_EDGE',
          message: `edge "${id}" duplicates an existing connection from "${srcId}" to "${tgtId}".`,
          elementKind: 'edge',
          elementId: id,
        });
      } else {
        seenEdgePairs.add(pairKey);
      }
    }

    if (entry.sourceAnchor !== undefined && !VALID_ANCHORS.has(entry.sourceAnchor as AnchorSide)) {
      errors.push({
        severity: 'error',
        code: 'INVALID_ANCHOR',
        message: `edge "${id}" has invalid sourceAnchor "${String(entry.sourceAnchor)}". Valid: ${[...VALID_ANCHORS].join(', ')}.`,
        elementKind: 'edge',
        elementId: id,
      });
    }
    if (entry.targetAnchor !== undefined && !VALID_ANCHORS.has(entry.targetAnchor as AnchorSide)) {
      errors.push({
        severity: 'error',
        code: 'INVALID_ANCHOR',
        message: `edge "${id}" has invalid targetAnchor "${String(entry.targetAnchor)}". Valid: ${[...VALID_ANCHORS].join(', ')}.`,
        elementKind: 'edge',
        elementId: id,
      });
    }
    if (entry.routing !== undefined && !VALID_ROUTINGS.has(entry.routing as EdgeRouting)) {
      errors.push({
        severity: 'error',
        code: 'INVALID_ROUTING',
        message: `edge "${id}" has invalid routing "${String(entry.routing)}". Valid: ${[...VALID_ROUTINGS].join(', ')}.`,
        elementKind: 'edge',
        elementId: id,
      });
    }
    if (entry.arrowHead !== undefined && !VALID_ARROWS.has(entry.arrowHead as ArrowHeadMode)) {
      errors.push({
        severity: 'error',
        code: 'INVALID_ARROW_HEAD',
        message: `edge "${id}" has invalid arrowHead "${String(entry.arrowHead)}". Valid: ${[...VALID_ARROWS].join(', ')}.`,
        elementKind: 'edge',
        elementId: id,
      });
    }
    if (entry.lineStyle !== undefined && entry.lineStyle !== 'solid' && entry.lineStyle !== 'dashed') {
      errors.push({
        severity: 'error',
        code: 'INVALID_LINE_STYLE',
        message: `edge "${id}" has invalid lineStyle "${String(entry.lineStyle)}". Valid: solid, dashed.`,
        elementKind: 'edge',
        elementId: id,
      });
    }
    if (entry.animated !== undefined && typeof entry.animated !== 'boolean') {
      errors.push({
        severity: 'error',
        code: 'INVALID_EDGE_ANIMATED',
        message: `edge "${id}" has invalid animated "${String(entry.animated)}". Must be a boolean.`,
        elementKind: 'edge',
        elementId: id,
      });
    }
    checkColorTheme(entry, 'edge', id, errors);
  });

  // Layout checks (warnings)
  for (let i = 0; i < nodeBoxes.length; i++) {
    for (let j = i + 1; j < nodeBoxes.length; j++) {
      if (strictOverlap(nodeBoxes[i], nodeBoxes[j])) {
        warnings.push({
          severity: 'warning',
          code: 'NODE_OVERLAP',
          message: `Nodes "${nodeBoxes[i].id}" and "${nodeBoxes[j].id}" overlap visually.`,
          elementKind: 'node',
          elementId: nodeBoxes[i].id,
        });
      }
    }
  }

  const groupBoxMap = new Map(groupBoxes.map((g) => [g.id, g]));
  const isAncestor = (ancestorId: string, childId: string): boolean => {
    const seen = new Set<string>();
    let cur = groupParentMap.get(childId);
    while (cur && !seen.has(cur)) {
      if (cur === ancestorId) return true;
      seen.add(cur);
      cur = groupParentMap.get(cur);
    }
    return false;
  };

  for (let i = 0; i < groupBoxes.length; i++) {
    for (let j = i + 1; j < groupBoxes.length; j++) {
      const a = groupBoxes[i];
      const b = groupBoxes[j];
      if (!isAncestor(a.id, b.id) && !isAncestor(b.id, a.id) && strictOverlap(a, b)) {
        warnings.push({
          severity: 'warning',
          code: 'SIBLING_GROUP_OVERLAP',
          message: `Sibling groups "${a.id}" and "${b.id}" overlap without a parent/child relationship.`,
          elementKind: 'group',
          elementId: a.id,
        });
      }
    }
  }

  const checkContainment = (item: BoxItem, kind: 'group' | 'node' | 'text', parsedGroups: DiagramDocument['groups']) => {
    if (item.parentId) {
      const parent = groupBoxMap.get(item.parentId);
      const effectiveItem = item.stackExtra
        ? { ...item, width: item.width + item.stackExtra, height: item.height + item.stackExtra }
        : item;
      if (parent && !isInsideParent(effectiveItem, parent)) {
        warnings.push({
          severity: 'warning',
          code: 'OUTSIDE_PARENT_BOUNDS',
          message: `${kind} "${item.id}"${item.stackExtra ? ' (including stack card offset)' : ''} extends outside its parent group "${parent.id}" bounds.`,
          elementKind: kind,
          elementId: item.id,
        });
      }
    } else if (parsedGroups.length > 0) {
      const candidates =
        kind === 'group'
          ? parsedGroups.filter((g) => g.id !== item.id && g.width * g.height > item.width * item.height)
          : parsedGroups;
      const enclosing = findSmallestContainingGroup(candidates, item);
      if (enclosing) {
        warnings.push({
          severity: 'warning',
          code: 'MISSING_PARENT_ID',
          message: `${kind} "${item.id}" is positioned inside group "${enclosing.id}" but omits "parentId": "${enclosing.id}".`,
          elementKind: kind,
          elementId: item.id,
        });
      }
    }
  };

  const codecResult = parseAndValidateDiagramJson(rawText);
  let normalizedDoc = codecResult.ok ? codecResult.doc : null;
  if (normalizedDoc && options.autoFixContainment && normalizedDoc.groups.length > 0) {
    normalizedDoc = inferContainment(normalizedDoc);
    const fixedGroupParents = new Map(normalizedDoc.groups.map((g) => [g.id, g.parentId]));
    const fixedNodeParents = new Map(normalizedDoc.nodes.map((n) => [n.id, n.parentId]));
    const fixedTextParents = new Map(normalizedDoc.texts.map((t) => [t.id, t.parentId]));
    for (const g of groupBoxes) g.parentId = fixedGroupParents.get(g.id);
    for (const n of nodeBoxes) n.parentId = fixedNodeParents.get(n.id);
    for (const t of textBoxes) t.parentId = fixedTextParents.get(t.id);
  }

  if (normalizedDoc) {
    const parsedGroupById = new Map(normalizedDoc.groups.map((g) => [g.id, g]));
    const checkHeaderPillOverlap = (item: BoxItem, kind: 'group' | 'node' | 'text') => {
      if (!item.parentId) return;
      const parent = parsedGroupById.get(item.parentId);
      if (!parent) return;
      const header = getGroupHeaderLayout(parent.width, parent.label, parent.meta, parent.stackCount);
      const pillRect = {
        x: parent.x + header.x,
        y: parent.y + header.y,
        width: header.width,
        height: header.height,
      };
      if (isInsideParent(item, parent) && strictOverlap(item, pillRect)) {
        warnings.push({
          severity: 'warning',
          code: 'CHILD_OVERLAPS_GROUP_HEADER',
          message: `${kind} "${item.id}" overlaps the interior header pill of parent group "${parent.id}"; leave at least 48-52px top padding.`,
          elementKind: kind,
          elementId: item.id,
        });
      }
    };

    groupBoxes.forEach((g) => {
      checkContainment(g, 'group', normalizedDoc.groups);
      checkHeaderPillOverlap(g, 'group');
      const grpDoc = parsedGroupById.get(g.id);
      if (grpDoc) {
        const header = getGroupHeaderLayout(grpDoc.width, grpDoc.label, grpDoc.meta, grpDoc.stackCount);
        const estTextWidth =
          GROUP_HEADER_LAYOUT.paddingX * 2 +
          GROUP_HEADER_LAYOUT.iconSize +
          GROUP_HEADER_LAYOUT.iconGap +
          grpDoc.label.length * 7.6 +
          (grpDoc.meta.trim() ? 14 + grpDoc.meta.trim().length * 6.5 : 0);
        if (estTextWidth > header.width + 18) {
          warnings.push({
            severity: 'warning',
            code: 'GROUP_HEADER_MAY_CLIP',
            message: `group "${grpDoc.id}" header "${grpDoc.label}" may clip inside width ${grpDoc.width}px; shorten label/meta or widen group.`,
            elementKind: 'group',
            elementId: grpDoc.id,
          });
        }
      }
    });
    nodeBoxes.forEach((n) => {
      checkContainment(n, 'node', normalizedDoc.groups);
      checkHeaderPillOverlap(n, 'node');
    });
    textBoxes.forEach((t) => {
      checkContainment(t, 'text', normalizedDoc.groups);
      checkHeaderPillOverlap(t, 'text');
    });
  }

  const summary: DiagramSummary | null = normalizedDoc
    ? {
        title: normalizedDoc.title,
        version: normalizedDoc.version,
        groups: normalizedDoc.groups.length,
        nodes: normalizedDoc.nodes.length,
        texts: normalizedDoc.texts.length,
        edges: normalizedDoc.edges.length,
        bounds: computeDiagramBounds(normalizedDoc),
      }
    : null;

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    summary,
    normalizedDoc,
  };
}
