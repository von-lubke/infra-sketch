import { GRID_SIZE } from '../data/catalog';
import type {
  DiagramDocument,
  EndpointKind,
  GroupLayoutMode,
  InfraEdge,
  InfraGroup,
  InfraNode,
  InfraText,
} from '../types/diagram';
import {
  COLLAPSED_GROUP_HEIGHT,
  COLLAPSED_GROUP_MAX_WIDTH,
  COLLAPSED_GROUP_MIN_WIDTH,
  getCollapsedGroupBox,
  getEffectiveGroupBox,
  getGroupDescendantIds,
  type RectBox,
} from './geometry';
import { normalizeStackCount } from './roughSvg';

export {
  COLLAPSED_GROUP_HEIGHT,
  COLLAPSED_GROUP_MAX_WIDTH,
  COLLAPSED_GROUP_MIN_WIDTH,
  getCollapsedGroupBox,
  getEffectiveGroupBox,
};

export const VALID_GROUP_LAYOUTS = new Set<GroupLayoutMode>(['free', 'vstack', 'hstack', 'grid']);

export const GROUP_LAYOUT_LABELS: Record<GroupLayoutMode, string> = {
  free: 'Bebas',
  vstack: 'Vertikal',
  hstack: 'Horizontal',
  grid: 'Grid',
};

export interface GroupSummary {
  nodeCount: number;
  groupCount: number;
  textCount: number;
  totalCount: number;
  label: string;
}

export interface VisibleEdgeItem {
  edge: InfraEdge;
  sourceBox: RectBox;
  targetBox: RectBox;
  sourceId: string;
  sourceKind: EndpointKind;
  targetId: string;
  targetKind: EndpointKind;
  redirected: boolean;
}

export interface VisibleDiagramState {
  collapsedGroupIds: Set<string>;
  hiddenGroupIds: Set<string>;
  hiddenNodeIds: Set<string>;
  hiddenTextIds: Set<string>;
  visibleGroups: InfraGroup[];
  visibleNodes: InfraNode[];
  visibleTexts: InfraText[];
  effectiveGroupBoxes: Map<string, RectBox>;
  groupSummaries: Map<string, GroupSummary>;
  visibleEdges: VisibleEdgeItem[];
  resolveVisibleEndpoint: (
    id: string,
    kind?: EndpointKind
  ) => { id: string; kind: EndpointKind; box: RectBox; redirected: boolean } | null;
}

export function computeGroupSummary(
  doc: Pick<DiagramDocument, 'groups' | 'nodes' | 'texts'>,
  groupId: string
): GroupSummary {
  const desc = getGroupDescendantIds(doc, [groupId]);
  desc.groupIds.delete(groupId);
  const nodeCount = desc.nodeIds.size;
  const groupCount = desc.groupIds.size;
  const textCount = desc.textIds.size;
  const totalCount = nodeCount + groupCount + textCount;

  if (totalCount === 0) {
    return { nodeCount: 0, groupCount: 0, textCount: 0, totalCount: 0, label: 'Container kosong' };
  }

  const parts: string[] = [];
  if (nodeCount > 0) parts.push(`${nodeCount} komponen`);
  if (groupCount > 0) parts.push(`${groupCount} grup`);
  if (textCount > 0) parts.push(`${textCount} catatan`);

  return {
    nodeCount,
    groupCount,
    textCount,
    totalCount,
    label: parts.join(' · '),
  };
}

/**
 * Computes visibility, collapsed group dimensions, child summaries, and redirected edges
 * without mutating the underlying expanded geometry of the diagram.
 */
export function getVisibleDiagramState(
  doc: Pick<DiagramDocument, 'groups' | 'nodes' | 'texts' | 'edges'>,
  endpointDoc?: Pick<DiagramDocument, 'groups' | 'nodes'>
): VisibleDiagramState {
  const groupById = new Map(doc.groups.map((g) => [g.id, g]));
  const nodeById = new Map(doc.nodes.map((n) => [n.id, n]));
  const collapsedGroupIds = new Set(doc.groups.filter((g) => g.collapsed).map((g) => g.id));

  // Finds the outermost collapsed ancestor strictly above `startParentId` (or inclusive when `includeSelf`)
  const findOutermostCollapsedAncestor = (startGroupId: string | undefined): InfraGroup | null => {
    let curId = startGroupId;
    const seen = new Set<string>();
    let outermost: InfraGroup | null = null;
    while (curId && !seen.has(curId)) {
      seen.add(curId);
      const grp = groupById.get(curId);
      if (!grp) break;
      if (grp.collapsed) outermost = grp;
      curId = grp.parentId;
    }
    return outermost;
  };

  const hiddenGroupIds = new Set<string>();
  for (const g of doc.groups) {
    if (findOutermostCollapsedAncestor(g.parentId)) {
      hiddenGroupIds.add(g.id);
    }
  }

  const hiddenNodeIds = new Set<string>();
  for (const n of doc.nodes) {
    if (findOutermostCollapsedAncestor(n.parentId)) {
      hiddenNodeIds.add(n.id);
    }
  }

  const hiddenTextIds = new Set<string>();
  for (const t of doc.texts) {
    if (findOutermostCollapsedAncestor(t.parentId)) {
      hiddenTextIds.add(t.id);
    }
  }

  const visibleGroups = doc.groups.filter((g) => !hiddenGroupIds.has(g.id));
  const visibleNodes = doc.nodes.filter((n) => !hiddenNodeIds.has(n.id));
  const visibleTexts = doc.texts.filter((t) => !hiddenTextIds.has(t.id));

  const effectiveGroupBoxes = new Map<string, RectBox>();
  for (const g of doc.groups) {
    effectiveGroupBoxes.set(g.id, getEffectiveGroupBox(g));
  }

  const groupSummaries = new Map<string, GroupSummary>();
  for (const g of doc.groups) {
    groupSummaries.set(g.id, computeGroupSummary(doc, g.id));
  }

  const fallbackGroupById = endpointDoc
    ? new Map(endpointDoc.groups.map((g) => [g.id, g]))
    : groupById;
  const fallbackNodeById = endpointDoc
    ? new Map(endpointDoc.nodes.map((n) => [n.id, n]))
    : nodeById;

  const resolveVisibleEndpoint = (
    id: string,
    kind: EndpointKind = 'node'
  ): { id: string; kind: EndpointKind; box: RectBox; redirected: boolean } | null => {
    const resolvedKind: EndpointKind =
      kind === 'group' || (!fallbackNodeById.has(id) && fallbackGroupById.has(id))
        ? 'group'
        : 'node';

    if (resolvedKind === 'group') {
      const grp = fallbackGroupById.get(id);
      if (!grp) return null;
      const collapsedAncestor = findOutermostCollapsedAncestor(grp.parentId);
      if (collapsedAncestor) {
        return {
          id: collapsedAncestor.id,
          kind: 'group',
          box: effectiveGroupBoxes.get(collapsedAncestor.id) ?? getEffectiveGroupBox(collapsedAncestor),
          redirected: true,
        };
      }
      return {
        id: grp.id,
        kind: 'group',
        box: effectiveGroupBoxes.get(grp.id) ?? getEffectiveGroupBox(grp),
        redirected: false,
      };
    }

    const node = fallbackNodeById.get(id);
    if (!node) return null;
    const collapsedAncestor = findOutermostCollapsedAncestor(node.parentId);
    if (collapsedAncestor) {
      return {
        id: collapsedAncestor.id,
        kind: 'group',
        box: effectiveGroupBoxes.get(collapsedAncestor.id) ?? getEffectiveGroupBox(collapsedAncestor),
        redirected: true,
      };
    }
    return {
      id: node.id,
      kind: 'node',
      box: node,
      redirected: false,
    };
  };

  const visibleEdges: VisibleEdgeItem[] = [];
  for (const edge of doc.edges) {
    const src = resolveVisibleEndpoint(edge.sourceId, edge.sourceKind);
    const tgt = resolveVisibleEndpoint(edge.targetId, edge.targetKind);
    if (!src || !tgt) continue;
    // Hide edges whose endpoints both live inside the same collapsed container
    if (src.kind === tgt.kind && src.id === tgt.id) continue;
    visibleEdges.push({
      edge,
      sourceBox: src.box,
      targetBox: tgt.box,
      sourceId: src.id,
      sourceKind: src.kind,
      targetId: tgt.id,
      targetKind: tgt.kind,
      redirected: src.redirected || tgt.redirected,
    });
  }

  return {
    collapsedGroupIds,
    hiddenGroupIds,
    hiddenNodeIds,
    hiddenTextIds,
    visibleGroups,
    visibleNodes,
    visibleTexts,
    effectiveGroupBoxes,
    groupSummaries,
    visibleEdges,
    resolveVisibleEndpoint,
  };
}

interface ChildLayoutItem {
  kind: 'group' | 'node' | 'text';
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  stackExtra: number;
}

function snapCeil(val: number, grid = GRID_SIZE): number {
  return Math.ceil(val / grid) * grid;
}

/**
 * Recursively arranges direct children of containers with `layout` set to `'vstack'`, `'hstack'`,
 * or `'grid'` bottom-up, shifting nested descendants rigidly and resizing containers to fit.
 */
export function applyGroupStackLayouts(
  doc: DiagramDocument,
  options: { onlyGroupIds?: Set<string>; gridSize?: number } = {}
): DiagramDocument {
  const autoGroups = doc.groups.filter((g) => g.layout && g.layout !== 'free' && !g.locked);
  if (autoGroups.length === 0) return doc;

  const grid = options.gridSize ?? GRID_SIZE;
  const groups = doc.groups.map((g) => ({ ...g }));
  const nodes = doc.nodes.map((n) => ({ ...n }));
  const texts = doc.texts.map((t) => ({ ...t }));

  const groupMap = new Map(groups.map((g) => [g.id, g]));
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const textMap = new Map(texts.map((t) => [t.id, t]));

  const depthOf = (g: InfraGroup): number => {
    let depth = 0;
    let cur: InfraGroup | undefined = g;
    const seen = new Set<string>();
    while (cur?.parentId && !seen.has(cur.id)) {
      seen.add(cur.id);
      cur = groupMap.get(cur.parentId);
      if (cur) depth++;
    }
    return depth;
  };

  // Process deepest groups first so outer stacked containers wrap updated inner group sizes
  const orderedGroups = [...groups].sort((a, b) => depthOf(b) - depthOf(a));

  const shiftGroupSubtree = (rootGroupId: string, dx: number, dy: number) => {
    if (dx === 0 && dy === 0) return;
    const desc = getGroupDescendantIds({ groups, nodes, texts }, [rootGroupId]);
    for (const gid of desc.groupIds) {
      const g = groupMap.get(gid);
      if (g) {
        g.x += dx;
        g.y += dy;
      }
    }
    for (const nid of desc.nodeIds) {
      const n = nodeMap.get(nid);
      if (n) {
        n.x += dx;
        n.y += dy;
      }
    }
    for (const tid of desc.textIds) {
      const t = textMap.get(tid);
      if (t) {
        t.x += dx;
        t.y += dy;
      }
    }
  };

  let anyChanged = false;

  for (const grp of orderedGroups) {
    const mode = grp.layout;
    if (!mode || mode === 'free' || grp.locked) continue;
    if (options.onlyGroupIds && !options.onlyGroupIds.has(grp.id)) continue;

    const children: ChildLayoutItem[] = [
      ...groups
        .filter((g) => g.parentId === grp.id)
        .map((g) => ({
          kind: 'group' as const,
          id: g.id,
          x: g.x,
          y: g.y,
          width: g.width,
          height: g.height,
          stackExtra: normalizeStackCount(g.stackCount) > 1 ? 10 : 0,
        })),
      ...nodes
        .filter((n) => n.parentId === grp.id)
        .map((n) => ({
          kind: 'node' as const,
          id: n.id,
          x: n.x,
          y: n.y,
          width: n.width,
          height: n.height,
          stackExtra: normalizeStackCount(n.stackCount) > 1 ? 10 : 0,
        })),
      ...texts
        .filter((t) => t.parentId === grp.id)
        .map((t) => ({
          kind: 'text' as const,
          id: t.id,
          x: t.x,
          y: t.y,
          width: t.width,
          height: t.height,
          stackExtra: 0,
        })),
    ];

    if (children.length === 0) continue;

    if (mode === 'vstack') {
      children.sort((a, b) => a.y - b.y || a.x - b.x || a.id.localeCompare(b.id));
    } else if (mode === 'hstack') {
      children.sort((a, b) => a.x - b.x || a.y - b.y || a.id.localeCompare(b.id));
    } else {
      children.sort(
        (a, b) =>
          Math.round(a.y / 60) - Math.round(b.y / 60) || a.x - b.x || a.id.localeCompare(b.id)
      );
    }

    const padTop = 52;
    const padSide = 28;
    const padBottom = 28;
    const gap = 20;

    const placements = new Map<string, { x: number; y: number }>();
    let maxRight = grp.x + padSide;
    let maxBottom = grp.y + padTop;

    if (mode === 'vstack') {
      let curY = grp.y + padTop;
      const colX = grp.x + padSide;
      for (const ch of children) {
        placements.set(`${ch.kind}:${ch.id}`, { x: colX, y: curY });
        maxRight = Math.max(maxRight, colX + ch.width + ch.stackExtra);
        maxBottom = Math.max(maxBottom, curY + ch.height + ch.stackExtra);
        curY += ch.height + gap + ch.stackExtra;
      }
    } else if (mode === 'hstack') {
      let curX = grp.x + padSide;
      const rowY = grp.y + padTop;
      for (const ch of children) {
        placements.set(`${ch.kind}:${ch.id}`, { x: curX, y: rowY });
        maxRight = Math.max(maxRight, curX + ch.width + ch.stackExtra);
        maxBottom = Math.max(maxBottom, rowY + ch.height + ch.stackExtra);
        curX += ch.width + gap + ch.stackExtra;
      }
    } else {
      const cols = Math.max(2, Math.ceil(Math.sqrt(children.length)));
      const colWidths: number[] = new Array(cols).fill(0);
      const rowCount = Math.ceil(children.length / cols);
      const rowHeights: number[] = new Array(rowCount).fill(0);

      children.forEach((ch, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        colWidths[col] = Math.max(colWidths[col], ch.width + ch.stackExtra);
        rowHeights[row] = Math.max(rowHeights[row], ch.height + ch.stackExtra);
      });

      const colStarts: number[] = [];
      let cx = grp.x + padSide;
      for (let c = 0; c < cols; c++) {
        colStarts.push(cx);
        cx += colWidths[c] + gap;
      }

      const rowStarts: number[] = [];
      let cy = grp.y + padTop;
      for (let r = 0; r < rowCount; r++) {
        rowStarts.push(cy);
        cy += rowHeights[r] + gap;
      }

      children.forEach((ch, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const nx = colStarts[col];
        const ny = rowStarts[row];
        placements.set(`${ch.kind}:${ch.id}`, { x: nx, y: ny });
        maxRight = Math.max(maxRight, nx + ch.width + ch.stackExtra);
        maxBottom = Math.max(maxBottom, ny + ch.height + ch.stackExtra);
      });
    }

    for (const ch of children) {
      const next = placements.get(`${ch.kind}:${ch.id}`);
      if (!next) continue;
      const dx = Math.round(next.x - ch.x);
      const dy = Math.round(next.y - ch.y);
      if (dx === 0 && dy === 0) continue;
      anyChanged = true;
      if (ch.kind === 'group') {
        shiftGroupSubtree(ch.id, dx, dy);
      } else if (ch.kind === 'node') {
        const n = nodeMap.get(ch.id);
        if (n) {
          n.x += dx;
          n.y += dy;
        }
      } else {
        const t = textMap.get(ch.id);
        if (t) {
          t.x += dx;
          t.y += dy;
        }
      }
    }

    const nextW = Math.max(160, snapCeil(maxRight - grp.x + padSide, grid));
    const nextH = Math.max(120, snapCeil(maxBottom - grp.y + padBottom, grid));
    if (grp.width !== nextW || grp.height !== nextH) {
      grp.width = nextW;
      grp.height = nextH;
      anyChanged = true;
    }
  }

  if (!anyChanged) return doc;
  return {
    ...doc,
    groups,
    nodes,
    texts,
  };
}
