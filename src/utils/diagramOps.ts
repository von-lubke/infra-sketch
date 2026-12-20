import type {
  CopiedStyle,
  DiagramDocument,
  InfraEdge,
  InfraGroup,
  InfraNode,
  InfraText,
  Selection,
  SelectionItem,
  SelectionKind,
} from '../types/diagram';
import {
  findSmallestContainingGroup,
  generateId,
  getGroupDescendantIds,
  randomSeed,
} from './geometry';
import { applyGroupStackLayouts } from './groupLayout';
import { normalizeStackCount } from './roughSvg';

export interface ClipboardEnvelope {
  app: 'infrasketch-clipboard';
  version: 2;
  groups: InfraGroup[];
  nodes: InfraNode[];
  texts: InfraText[];
  edges: InfraEdge[];
}

export function selectionHas(selection: Selection, kind: SelectionKind, id: string): boolean {
  return selection.some((s) => s.kind === kind && s.id === id);
}

export function toggleSelectionItem(selection: Selection, item: SelectionItem): Selection {
  if (selectionHas(selection, item.kind, item.id)) {
    return selection.filter((s) => !(s.kind === item.kind && s.id === item.id));
  }
  return [...selection, item];
}

export function deleteSelection(doc: DiagramDocument, selection: Selection): DiagramDocument {
  if (selection.length === 0) return doc;
  const lockedGroupIds = new Set(doc.groups.filter((g) => g.locked).map((g) => g.id));
  const lockedNodeIds = new Set(doc.nodes.filter((n) => n.locked).map((n) => n.id));
  const lockedTextIds = new Set(doc.texts.filter((t) => t.locked).map((t) => t.id));

  const delNodes = new Set(
    selection.filter((s) => s.kind === 'node' && !lockedNodeIds.has(s.id)).map((s) => s.id)
  );
  const delGroups = new Set(
    selection.filter((s) => s.kind === 'group' && !lockedGroupIds.has(s.id)).map((s) => s.id)
  );
  const delTexts = new Set(
    selection.filter((s) => s.kind === 'text' && !lockedTextIds.has(s.id)).map((s) => s.id)
  );
  const delEdges = new Set(selection.filter((s) => s.kind === 'edge').map((s) => s.id));

  if (delNodes.size === 0 && delGroups.size === 0 && delTexts.size === 0 && delEdges.size === 0) {
    return doc;
  }

  const remainingGroups = doc.groups
    .filter((g) => !delGroups.has(g.id))
    .map((g) => (g.parentId && delGroups.has(g.parentId) ? { ...g, parentId: undefined } : g));

  const remainingNodes = doc.nodes
    .filter((n) => !delNodes.has(n.id))
    .map((n) => (n.parentId && delGroups.has(n.parentId) ? { ...n, parentId: undefined } : n));

  const remainingTexts = doc.texts
    .filter((t) => !delTexts.has(t.id))
    .map((t) => (t.parentId && delGroups.has(t.parentId) ? { ...t, parentId: undefined } : t));

  const remainingEdges = doc.edges.filter((e) => {
    if (delEdges.has(e.id)) return false;
    const srcDeleted =
      (e.sourceKind ?? 'node') === 'group' ? delGroups.has(e.sourceId) : delNodes.has(e.sourceId);
    const tgtDeleted =
      (e.targetKind ?? 'node') === 'group' ? delGroups.has(e.targetId) : delNodes.has(e.targetId);
    return !srcDeleted && !tgtDeleted;
  });

  return applyGroupStackLayouts({
    ...doc,
    groups: remainingGroups,
    nodes: remainingNodes,
    texts: remainingTexts,
    edges: remainingEdges,
  });
}

/**
 * Clones selected nodes, groups (including their nested descendants), texts, and any edges
 * connecting endpoints within the cloned set. Used identically by Ctrl+Drag, Ctrl+D, and Paste.
 */
export function cloneElements(
  doc: DiagramDocument,
  selection: Selection,
  offset: { x: number; y: number }
): { nextDoc: DiagramDocument; clonedSelection: Selection } {
  const selectedGroupIds = selection.filter((s) => s.kind === 'group').map((s) => s.id);
  const descendants = getGroupDescendantIds(doc, selectedGroupIds);

  const sourceGroupIds = new Set<string>([...selectedGroupIds, ...descendants.groupIds]);
  const sourceNodeIds = new Set<string>([
    ...selection.filter((s) => s.kind === 'node').map((s) => s.id),
    ...descendants.nodeIds,
  ]);
  const sourceTextIds = new Set<string>([
    ...selection.filter((s) => s.kind === 'text').map((s) => s.id),
    ...descendants.textIds,
  ]);

  if (sourceGroupIds.size === 0 && sourceNodeIds.size === 0 && sourceTextIds.size === 0) {
    return { nextDoc: doc, clonedSelection: [] };
  }

  const groupIdMap = new Map<string, string>();
  const nodeIdMap = new Map<string, string>();

  for (const gid of sourceGroupIds) groupIdMap.set(gid, generateId('grp'));
  for (const nid of sourceNodeIds) nodeIdMap.set(nid, generateId('node'));

  const clonedGroups: InfraGroup[] = doc.groups
    .filter((g) => sourceGroupIds.has(g.id))
    .map((g) => ({
      ...g,
      id: groupIdMap.get(g.id)!,
      x: g.x + offset.x,
      y: g.y + offset.y,
      seed: randomSeed(),
      locked: false,
      parentId: g.parentId && groupIdMap.has(g.parentId) ? groupIdMap.get(g.parentId) : g.parentId,
    }));

  const clonedNodes: InfraNode[] = doc.nodes
    .filter((n) => sourceNodeIds.has(n.id))
    .map((n) => ({
      ...n,
      id: nodeIdMap.get(n.id)!,
      x: n.x + offset.x,
      y: n.y + offset.y,
      seed: randomSeed(),
      locked: false,
      parentId: n.parentId && groupIdMap.has(n.parentId) ? groupIdMap.get(n.parentId) : n.parentId,
    }));

  const clonedTexts: InfraText[] = doc.texts
    .filter((t) => sourceTextIds.has(t.id))
    .map((t) => ({
      ...t,
      id: generateId('txt'),
      x: t.x + offset.x,
      y: t.y + offset.y,
      seed: randomSeed(),
      locked: false,
      parentId: t.parentId && groupIdMap.has(t.parentId) ? groupIdMap.get(t.parentId) : t.parentId,
    }));

  const clonedEdges: InfraEdge[] = doc.edges
    .filter((e) => {
      const srcIncluded =
        (e.sourceKind ?? 'node') === 'group' ? groupIdMap.has(e.sourceId) : nodeIdMap.has(e.sourceId);
      const tgtIncluded =
        (e.targetKind ?? 'node') === 'group' ? groupIdMap.has(e.targetId) : nodeIdMap.has(e.targetId);
      return srcIncluded && tgtIncluded;
    })
    .map((e) => ({
      ...e,
      id: generateId('edge'),
      sourceId:
        (e.sourceKind ?? 'node') === 'group'
          ? groupIdMap.get(e.sourceId)!
          : nodeIdMap.get(e.sourceId)!,
      targetId:
        (e.targetKind ?? 'node') === 'group'
          ? groupIdMap.get(e.targetId)!
          : nodeIdMap.get(e.targetId)!,
      seed: randomSeed(),
    }));

  const clonedSelection: Selection = [
    ...clonedGroups
      .filter((g) => !g.parentId || !clonedGroups.some((pg) => pg.id === g.parentId))
      .map((g) => ({ kind: 'group' as const, id: g.id })),
    ...clonedNodes
      .filter((n) => !n.parentId || !clonedGroups.some((pg) => pg.id === n.parentId))
      .map((n) => ({ kind: 'node' as const, id: n.id })),
    ...clonedTexts
      .filter((t) => !t.parentId || !clonedGroups.some((pg) => pg.id === t.parentId))
      .map((t) => ({ kind: 'text' as const, id: t.id })),
  ];

  // Fallback if everything had an internal parent cycle (shouldn't happen)
  const finalSelection =
    clonedSelection.length > 0
      ? clonedSelection
      : [
          ...clonedGroups.map((g) => ({ kind: 'group' as const, id: g.id })),
          ...clonedNodes.map((n) => ({ kind: 'node' as const, id: n.id })),
          ...clonedTexts.map((t) => ({ kind: 'text' as const, id: t.id })),
        ];

  return {
    nextDoc: {
      ...doc,
      groups: [...doc.groups, ...clonedGroups],
      nodes: [...doc.nodes, ...clonedNodes],
      texts: [...doc.texts, ...clonedTexts],
      edges: [...doc.edges, ...clonedEdges],
    },
    clonedSelection: finalSelection,
  };
}

export function buildClipboardEnvelope(doc: DiagramDocument, selection: Selection): ClipboardEnvelope | null {
  const selectedGroupIds = selection.filter((s) => s.kind === 'group').map((s) => s.id);
  const descendants = getGroupDescendantIds(doc, selectedGroupIds);

  const groupIds = new Set([...selectedGroupIds, ...descendants.groupIds]);
  const nodeIds = new Set([
    ...selection.filter((s) => s.kind === 'node').map((s) => s.id),
    ...descendants.nodeIds,
  ]);
  const textIds = new Set([
    ...selection.filter((s) => s.kind === 'text').map((s) => s.id),
    ...descendants.textIds,
  ]);

  const groups = doc.groups.filter((g) => groupIds.has(g.id));
  const nodes = doc.nodes.filter((n) => nodeIds.has(n.id));
  const texts = doc.texts.filter((t) => textIds.has(t.id));

  if (groups.length === 0 && nodes.length === 0 && texts.length === 0) return null;

  const edges = doc.edges.filter((e) => {
    const srcOk = (e.sourceKind ?? 'node') === 'group' ? groupIds.has(e.sourceId) : nodeIds.has(e.sourceId);
    const tgtOk = (e.targetKind ?? 'node') === 'group' ? groupIds.has(e.targetId) : nodeIds.has(e.targetId);
    return srcOk && tgtOk;
  });

  return {
    app: 'infrasketch-clipboard',
    version: 2,
    groups,
    nodes,
    texts,
    edges,
  };
}

export function parseClipboardEnvelope(raw: string): ClipboardEnvelope | null {
  try {
    const parsed = JSON.parse(raw) as Partial<ClipboardEnvelope>;
    if (
      !parsed ||
      parsed.app !== 'infrasketch-clipboard' ||
      !Array.isArray(parsed.groups) ||
      !Array.isArray(parsed.nodes) ||
      !Array.isArray(parsed.edges)
    ) {
      return null;
    }
    return {
      app: 'infrasketch-clipboard',
      version: 2,
      groups: parsed.groups,
      nodes: parsed.nodes,
      texts: Array.isArray(parsed.texts) ? parsed.texts : [],
      edges: parsed.edges,
    };
  } catch {
    return null;
  }
}

export function pasteClipboardEnvelope(
  doc: DiagramDocument,
  envelope: ClipboardEnvelope,
  offset = { x: 32, y: 32 }
): { nextDoc: DiagramDocument; pastedSelection: Selection } {
  const groupIdMap = new Map<string, string>();
  const nodeIdMap = new Map<string, string>();
  for (const g of envelope.groups) groupIdMap.set(g.id, generateId('grp'));
  for (const n of envelope.nodes) nodeIdMap.set(n.id, generateId('node'));

  const newGroups: InfraGroup[] = envelope.groups.map((g) => ({
    ...g,
    id: groupIdMap.get(g.id)!,
    x: g.x + offset.x,
    y: g.y + offset.y,
    seed: randomSeed(),
    locked: false,
    parentId: g.parentId && groupIdMap.has(g.parentId) ? groupIdMap.get(g.parentId) : undefined,
  }));

  const newNodes: InfraNode[] = envelope.nodes.map((n) => ({
    ...n,
    id: nodeIdMap.get(n.id)!,
    x: n.x + offset.x,
    y: n.y + offset.y,
    seed: randomSeed(),
    locked: false,
    parentId: n.parentId && groupIdMap.has(n.parentId) ? groupIdMap.get(n.parentId) : undefined,
  }));

  const newTexts: InfraText[] = envelope.texts.map((t) => ({
    ...t,
    id: generateId('txt'),
    x: t.x + offset.x,
    y: t.y + offset.y,
    seed: randomSeed(),
    locked: false,
    parentId: t.parentId && groupIdMap.has(t.parentId) ? groupIdMap.get(t.parentId) : undefined,
  }));

  const newEdges: InfraEdge[] = envelope.edges
    .filter((e) => {
      const srcOk = (e.sourceKind ?? 'node') === 'group' ? groupIdMap.has(e.sourceId) : nodeIdMap.has(e.sourceId);
      const tgtOk = (e.targetKind ?? 'node') === 'group' ? groupIdMap.has(e.targetId) : nodeIdMap.has(e.targetId);
      return srcOk && tgtOk;
    })
    .map((e) => ({
      ...e,
      id: generateId('edge'),
      sourceId:
        (e.sourceKind ?? 'node') === 'group'
          ? groupIdMap.get(e.sourceId)!
          : nodeIdMap.get(e.sourceId)!,
      targetId:
        (e.targetKind ?? 'node') === 'group'
          ? groupIdMap.get(e.targetId)!
          : nodeIdMap.get(e.targetId)!,
      seed: randomSeed(),
    }));

  const newGroupIds = new Set(newGroups.map((g) => g.id));
  const pastedSelection: Selection = [
    ...newGroups.filter((g) => !g.parentId || !newGroupIds.has(g.parentId)).map((g) => ({ kind: 'group' as const, id: g.id })),
    ...newNodes.filter((n) => !n.parentId || !newGroupIds.has(n.parentId)).map((n) => ({ kind: 'node' as const, id: n.id })),
    ...newTexts.filter((t) => !t.parentId || !newGroupIds.has(t.parentId)).map((t) => ({ kind: 'text' as const, id: t.id })),
  ];
  const finalPastedSelection =
    pastedSelection.length > 0
      ? pastedSelection
      : [
          ...newGroups.map((g) => ({ kind: 'group' as const, id: g.id })),
          ...newNodes.map((n) => ({ kind: 'node' as const, id: n.id })),
          ...newTexts.map((t) => ({ kind: 'text' as const, id: t.id })),
        ];

  const mergedDoc: DiagramDocument = {
    ...doc,
    groups: [...doc.groups, ...newGroups],
    nodes: [...doc.nodes, ...newNodes],
    texts: [...doc.texts, ...newTexts],
    edges: [...doc.edges, ...newEdges],
  };

  return {
    nextDoc: reconcileContainment(mergedDoc, finalPastedSelection),
    pastedSelection: finalPastedSelection,
  };
}

export function nudgeSelection(
  doc: DiagramDocument,
  selection: Selection,
  dx: number,
  dy: number
): DiagramDocument {
  if (selection.length === 0 || (dx === 0 && dy === 0)) return doc;

  const selectedGroups = selection.filter((s) => s.kind === 'group').map((s) => s.id);
  const descendants = getGroupDescendantIds(doc, selectedGroups);

  const moveGroups = new Set([...selectedGroups, ...descendants.groupIds]);
  const moveNodes = new Set([
    ...selection.filter((s) => s.kind === 'node').map((s) => s.id),
    ...descendants.nodeIds,
  ]);
  const moveTexts = new Set([
    ...selection.filter((s) => s.kind === 'text').map((s) => s.id),
    ...descendants.textIds,
  ]);

  let changed = false;
  const groups = doc.groups.map((g) => {
    if (!moveGroups.has(g.id) || g.locked) return g;
    changed = true;
    return { ...g, x: g.x + dx, y: g.y + dy };
  });
  const nodes = doc.nodes.map((n) => {
    if (!moveNodes.has(n.id) || n.locked) return n;
    changed = true;
    return { ...n, x: n.x + dx, y: n.y + dy };
  });
  const texts = doc.texts.map((t) => {
    if (!moveTexts.has(t.id) || t.locked) return t;
    changed = true;
    return { ...t, x: t.x + dx, y: t.y + dy };
  });

  if (!changed) return doc;
  return reconcileContainment({ ...doc, groups, nodes, texts }, selection);
}

/**
 * Updates `parentId` for moved nodes, texts, and standalone groups based on smallest enclosing
 * open (non-collapsed) container, then applies auto-stack layouts on affected containers.
 */
export function reconcileContainment(doc: DiagramDocument, moved: Selection): DiagramDocument {
  const movedGroupIds = new Set(moved.filter((s) => s.kind === 'group').map((s) => s.id));
  const movedNodeIds = new Set(moved.filter((s) => s.kind === 'node').map((s) => s.id));
  const movedTextIds = new Set(moved.filter((s) => s.kind === 'text').map((s) => s.id));

  const descendants = getGroupDescendantIds(doc, movedGroupIds);

  // Exclude collapsed containers (and anything nested inside them) as drop targets
  const collapsedRootIds = doc.groups.filter((g) => g.collapsed).map((g) => g.id);
  const blockedTargets = getGroupDescendantIds(doc, collapsedRootIds).groupIds;

  const openGroups = doc.groups.filter((g) => !blockedTargets.has(g.id));

  const groups = doc.groups.map((g) => {
    if (!movedGroupIds.has(g.id)) return g;
    const candidates = openGroups.filter(
      (other) =>
        other.id !== g.id &&
        !descendants.groupIds.has(other.id) &&
        other.width * other.height > g.width * g.height
    );
    const parent = findSmallestContainingGroup(candidates, g);
    const nextParentId = parent?.id;
    return g.parentId === nextParentId ? g : { ...g, parentId: nextParentId };
  });

  const openAfterGroups = groups.filter((g) => !blockedTargets.has(g.id));

  const nodes = doc.nodes.map((n) => {
    if (!movedNodeIds.has(n.id) || descendants.nodeIds.has(n.id)) return n;
    const parent = findSmallestContainingGroup(openAfterGroups, n);
    const nextParentId = parent?.id;
    return n.parentId === nextParentId ? n : { ...n, parentId: nextParentId };
  });

  const texts = doc.texts.map((t) => {
    if (!movedTextIds.has(t.id) || descendants.textIds.has(t.id)) return t;
    const parent = findSmallestContainingGroup(openAfterGroups, t);
    const nextParentId = parent?.id;
    return t.parentId === nextParentId ? t : { ...t, parentId: nextParentId };
  });

  return applyGroupStackLayouts({
    ...doc,
    groups: sortGroupsRespectingNesting(groups),
    nodes,
    texts,
  });
}

export function wouldCreateGroupCycle(
  doc: Pick<DiagramDocument, 'groups'>,
  groupId: string,
  targetParentId: string | undefined
): boolean {
  if (!targetParentId) return false;
  if (targetParentId === groupId) return true;
  const byId = new Map(doc.groups.map((g) => [g.id, g]));
  let cur: string | undefined = targetParentId;
  const seen = new Set<string>([groupId]);
  while (cur) {
    if (seen.has(cur)) return true;
    seen.add(cur);
    cur = byId.get(cur)?.parentId;
  }
  return false;
}

/**
 * Reparents a node, text, or group into `targetParentId` (or root when `undefined`),
 * adjusting coordinates / parent bounds when moved into a free container and applying
 * auto-stack layout when the container uses `vstack` / `hstack` / `grid`.
 */
export function reparentElement(
  doc: DiagramDocument,
  kind: 'group' | 'node' | 'text',
  id: string,
  targetParentId: string | undefined
): DiagramDocument {
  const nextParent = targetParentId && doc.groups.some((g) => g.id === targetParentId)
    ? targetParentId
    : undefined;

  if (kind === 'group' && wouldCreateGroupCycle(doc, id, nextParent)) {
    return doc;
  }

  let groups = doc.groups.map((g) => ({ ...g }));
  let nodes = doc.nodes.map((n) => ({ ...n }));
  let texts = doc.texts.map((t) => ({ ...t }));

  let itemBox: { x: number; y: number; width: number; height: number } | undefined;
  let currentParentId: string | undefined;

  if (kind === 'group') {
    const g = groups.find((it) => it.id === id);
    if (!g) return doc;
    currentParentId = g.parentId;
    if (currentParentId === nextParent) return doc;
    g.parentId = nextParent;
    itemBox = g;
  } else if (kind === 'node') {
    const n = nodes.find((it) => it.id === id);
    if (!n) return doc;
    currentParentId = n.parentId;
    if (currentParentId === nextParent) return doc;
    n.parentId = nextParent;
    itemBox = n;
  } else {
    const t = texts.find((it) => it.id === id);
    if (!t) return doc;
    currentParentId = t.parentId;
    if (currentParentId === nextParent) return doc;
    t.parentId = nextParent;
    itemBox = t;
  }

  // If moving into a free-layout parent and item lies outside, move it inside & expand parent (plus ancestors)
  if (nextParent && itemBox) {
    const parentGrp = groups.find((g) => g.id === nextParent);
    if (parentGrp && !parentGrp.locked && (!parentGrp.layout || parentGrp.layout === 'free')) {
      const padSide = 28;
      const padTop = 52;
      const padBottom = 28;
      const itemStackExtra =
        kind === 'group'
          ? normalizeStackCount((itemBox as InfraGroup).stackCount) > 1
            ? 10
            : 0
          : kind === 'node'
            ? normalizeStackCount((itemBox as InfraNode).stackCount) > 1
              ? 10
              : 0
            : 0;
      const alreadyInside =
        itemBox.x >= parentGrp.x + 12 &&
        itemBox.y >= parentGrp.y + 38 &&
        itemBox.x + itemBox.width + itemStackExtra <= parentGrp.x + parentGrp.width - 12 &&
        itemBox.y + itemBox.height + itemStackExtra <= parentGrp.y + parentGrp.height - 12;

      if (!alreadyInside) {
        const siblingBoxes = [
          ...groups.filter((g) => g.parentId === nextParent && !(kind === 'group' && g.id === id)),
          ...nodes.filter((n) => n.parentId === nextParent && !(kind === 'node' && n.id === id)),
          ...texts.filter((t) => t.parentId === nextParent && !(kind === 'text' && t.id === id)),
        ];
        const targetX = parentGrp.x + padSide;
        const targetY =
          siblingBoxes.length > 0
            ? Math.max(
                ...siblingBoxes.map((b) => {
                  const sExtra =
                    'stackCount' in b && normalizeStackCount(b.stackCount) > 1 ? 10 : 0;
                  return b.y + b.height + sExtra;
                })
              ) + 20
            : parentGrp.y + padTop;
        const dx = Math.round(targetX - itemBox.x);
        const dy = Math.round(targetY - itemBox.y);

        if (kind === 'group') {
          const desc = getGroupDescendantIds({ groups, nodes, texts }, [id]);
          groups = groups.map((g) => (desc.groupIds.has(g.id) ? { ...g, x: g.x + dx, y: g.y + dy } : g));
          nodes = nodes.map((n) => (desc.nodeIds.has(n.id) ? { ...n, x: n.x + dx, y: n.y + dy } : n));
          texts = texts.map((t) => (desc.textIds.has(t.id) ? { ...t, x: t.x + dx, y: t.y + dy } : t));
        } else if (kind === 'node') {
          nodes = nodes.map((n) => (n.id === id ? { ...n, x: n.x + dx, y: n.y + dy } : n));
        } else {
          texts = texts.map((t) => (t.id === id ? { ...t, x: t.x + dx, y: t.y + dy } : t));
        }

        const movedRight = targetX + itemBox.width + itemStackExtra + padSide;
        const movedBottom = targetY + itemBox.height + itemStackExtra + padBottom;
        groups = groups.map((g) =>
          g.id === nextParent
            ? {
                ...g,
                width: Math.max(g.width, movedRight - g.x),
                height: Math.max(g.height, movedBottom - g.y),
              }
            : g
        );

        // Expand unlocked ancestor groups if the resized parent now extends beyond them
        let childGrp = groups.find((g) => g.id === nextParent);
        const visited = new Set<string>();
        while (childGrp?.parentId && !visited.has(childGrp.parentId)) {
          visited.add(childGrp.parentId);
          const anc = groups.find((g) => g.id === childGrp!.parentId);
          if (!anc || anc.locked) break;
          const childExtra = normalizeStackCount(childGrp.stackCount) > 1 ? 10 : 0;
          const reqW = Math.max(anc.width, childGrp.x + childGrp.width + childExtra + padSide - anc.x);
          const reqH = Math.max(anc.height, childGrp.y + childGrp.height + childExtra + padBottom - anc.y);
          if (reqW === anc.width && reqH === anc.height) break;
          groups = groups.map((g) => (g.id === anc.id ? { ...g, width: reqW, height: reqH } : g));
          childGrp = groups.find((g) => g.id === anc.id);
        }
      }
    }
  }

  return applyGroupStackLayouts({
    ...doc,
    groups: sortGroupsRespectingNesting(groups),
    nodes,
    texts,
  });
}

function reorderArray<T extends { id: string }>(
  items: T[],
  selectedIds: Set<string>,
  direction: 'forward' | 'backward' | 'front' | 'back'
): T[] {
  if (selectedIds.size === 0 || items.length < 2) return items;
  const result = [...items];

  if (direction === 'front') {
    const rest = result.filter((item) => !selectedIds.has(item.id));
    const picked = result.filter((item) => selectedIds.has(item.id));
    return [...rest, ...picked];
  }
  if (direction === 'back') {
    const picked = result.filter((item) => selectedIds.has(item.id));
    const rest = result.filter((item) => !selectedIds.has(item.id));
    return [...picked, ...rest];
  }
  if (direction === 'forward') {
    for (let i = result.length - 2; i >= 0; i--) {
      if (selectedIds.has(result[i].id) && !selectedIds.has(result[i + 1].id)) {
        [result[i], result[i + 1]] = [result[i + 1], result[i]];
      }
    }
    return result;
  }
  for (let i = 1; i < result.length; i++) {
    if (selectedIds.has(result[i].id) && !selectedIds.has(result[i - 1].id)) {
      [result[i], result[i - 1]] = [result[i - 1], result[i]];
    }
  }
  return result;
}

/**
 * Ensures child groups always appear after their parent groups in render/hit order.
 */
export function sortGroupsRespectingNesting(groups: InfraGroup[]): InfraGroup[] {
  const byId = new Map(groups.map((g) => [g.id, g]));
  const depthOf = (g: InfraGroup): number => {
    let depth = 0;
    let cur: InfraGroup | undefined = g;
    const seen = new Set<string>();
    while (cur?.parentId && !seen.has(cur.id)) {
      seen.add(cur.id);
      cur = byId.get(cur.parentId);
      if (cur) depth++;
    }
    return depth;
  };
  return [...groups].sort((a, b) => depthOf(a) - depthOf(b));
}

export function reorderSelection(
  doc: DiagramDocument,
  selection: Selection,
  direction: 'forward' | 'backward' | 'front' | 'back'
): DiagramDocument {
  const nodeIds = new Set(selection.filter((s) => s.kind === 'node').map((s) => s.id));
  const groupIds = new Set(selection.filter((s) => s.kind === 'group').map((s) => s.id));
  const textIds = new Set(selection.filter((s) => s.kind === 'text').map((s) => s.id));
  const edgeIds = new Set(selection.filter((s) => s.kind === 'edge').map((s) => s.id));

  return {
    ...doc,
    groups: sortGroupsRespectingNesting(reorderArray(doc.groups, groupIds, direction)),
    nodes: reorderArray(doc.nodes, nodeIds, direction),
    texts: reorderArray(doc.texts, textIds, direction),
    edges: reorderArray(doc.edges, edgeIds, direction),
  };
}

export function extractCopiedStyle(doc: DiagramDocument, item: SelectionItem): CopiedStyle | null {
  if (item.kind === 'node') {
    const node = doc.nodes.find((n) => n.id === item.id);
    return node ? { colorTheme: node.colorTheme, width: node.width, height: node.height } : null;
  }
  if (item.kind === 'group') {
    const grp = doc.groups.find((g) => g.id === item.id);
    return grp ? { colorTheme: grp.colorTheme, width: grp.width, height: grp.height } : null;
  }
  if (item.kind === 'edge') {
    const edge = doc.edges.find((e) => e.id === item.id);
    return edge
      ? {
          colorTheme: edge.colorTheme,
          lineStyle: edge.lineStyle,
          routing: edge.routing,
          arrowHead: edge.arrowHead,
        }
      : null;
  }
  if (item.kind === 'text') {
    const txt = doc.texts.find((t) => t.id === item.id);
    return txt
      ? {
          colorTheme: txt.colorTheme,
          width: txt.width,
          height: txt.height,
          variant: txt.variant,
        }
      : null;
  }
  return null;
}

export type AlignMode = 'left' | 'center-x' | 'right' | 'top' | 'center-y' | 'bottom';
export type DistributeAxis = 'horizontal' | 'vertical';

interface MovableRectItem {
  kind: 'node' | 'group' | 'text';
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Returns unlocked top-level movable items in the selection, excluding any element
 * whose ancestor group is also part of the selection so descendants move rigidly with their parent.
 */
export function getTopLevelMovableItems(doc: DiagramDocument, selection: Selection): MovableRectItem[] {
  const selectedGroupIds = selection.filter((s) => s.kind === 'group').map((s) => s.id);
  const descendants = getGroupDescendantIds(doc, selectedGroupIds);

  const items: MovableRectItem[] = [];
  const seen = new Set<string>();

  for (const s of selection) {
    if (s.kind === 'edge') continue;
    const key = `${s.kind}:${s.id}`;
    if (seen.has(key)) continue;
    seen.add(key);

    if (s.kind === 'group') {
      const g = doc.groups.find((item) => item.id === s.id);
      if (!g || g.locked) continue;
      // Skip if an ancestor group is also selected
      const isNestedUnderSelectedGroup = Boolean(
        g.parentId &&
          (selectedGroupIds.includes(g.parentId) || descendants.groupIds.has(g.parentId))
      );
      if (isNestedUnderSelectedGroup) continue;
      items.push({ kind: 'group', id: g.id, x: g.x, y: g.y, width: g.width, height: g.height });
    } else if (s.kind === 'node') {
      const n = doc.nodes.find((item) => item.id === s.id);
      if (!n || n.locked || descendants.nodeIds.has(n.id)) continue;
      items.push({ kind: 'node', id: n.id, x: n.x, y: n.y, width: n.width, height: n.height });
    } else if (s.kind === 'text') {
      const t = doc.texts.find((item) => item.id === s.id);
      if (!t || t.locked || descendants.textIds.has(t.id)) continue;
      items.push({ kind: 'text', id: t.id, x: t.x, y: t.y, width: t.width, height: t.height });
    }
  }

  return items;
}

function applyItemDeltas(
  doc: DiagramDocument,
  selection: Selection,
  deltas: Map<string, { dx: number; dy: number }>
): DiagramDocument {
  const groupDelta = new Map<string, { dx: number; dy: number }>();
  const nodeDelta = new Map<string, { dx: number; dy: number }>();
  const textDelta = new Map<string, { dx: number; dy: number }>();

  for (const [key, delta] of deltas.entries()) {
    if (delta.dx === 0 && delta.dy === 0) continue;
    const [kind, id] = key.split(':') as ['group' | 'node' | 'text', string];
    if (kind === 'group') {
      groupDelta.set(id, delta);
      const desc = getGroupDescendantIds(doc, [id]);
      for (const gid of desc.groupIds) groupDelta.set(gid, delta);
      for (const nid of desc.nodeIds) nodeDelta.set(nid, delta);
      for (const tid of desc.textIds) textDelta.set(tid, delta);
    } else if (kind === 'node') {
      nodeDelta.set(id, delta);
    } else if (kind === 'text') {
      textDelta.set(id, delta);
    }
  }

  if (groupDelta.size === 0 && nodeDelta.size === 0 && textDelta.size === 0) {
    return doc;
  }

  const nextDoc: DiagramDocument = {
    ...doc,
    groups: doc.groups.map((g) => {
      const d = groupDelta.get(g.id);
      return d ? { ...g, x: g.x + d.dx, y: g.y + d.dy } : g;
    }),
    nodes: doc.nodes.map((n) => {
      const d = nodeDelta.get(n.id);
      return d ? { ...n, x: n.x + d.dx, y: n.y + d.dy } : n;
    }),
    texts: doc.texts.map((t) => {
      const d = textDelta.get(t.id);
      return d ? { ...t, x: t.x + d.dx, y: t.y + d.dy } : t;
    }),
  };

  return reconcileContainment(nextDoc, selection);
}

export function alignSelection(
  doc: DiagramDocument,
  selection: Selection,
  mode: AlignMode
): DiagramDocument {
  const items = getTopLevelMovableItems(doc, selection);
  if (items.length < 2) return doc;

  const minX = Math.min(...items.map((i) => i.x));
  const maxX = Math.max(...items.map((i) => i.x + i.width));
  const minY = Math.min(...items.map((i) => i.y));
  const maxY = Math.max(...items.map((i) => i.y + i.height));
  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;

  const deltas = new Map<string, { dx: number; dy: number }>();
  for (const item of items) {
    let dx = 0;
    let dy = 0;
    switch (mode) {
      case 'left':
        dx = Math.round(minX - item.x);
        break;
      case 'center-x':
        dx = Math.round(centerX - (item.x + item.width / 2));
        break;
      case 'right':
        dx = Math.round(maxX - (item.x + item.width));
        break;
      case 'top':
        dy = Math.round(minY - item.y);
        break;
      case 'center-y':
        dy = Math.round(centerY - (item.y + item.height / 2));
        break;
      case 'bottom':
        dy = Math.round(maxY - (item.y + item.height));
        break;
    }
    deltas.set(`${item.kind}:${item.id}`, { dx, dy });
  }

  return applyItemDeltas(doc, selection, deltas);
}

export function distributeSelection(
  doc: DiagramDocument,
  selection: Selection,
  axis: DistributeAxis
): DiagramDocument {
  const items = getTopLevelMovableItems(doc, selection);
  if (items.length < 3) return doc;

  const sorted = [...items].sort((a, b) =>
    axis === 'horizontal' ? a.x - b.x || a.y - b.y : a.y - b.y || a.x - b.x
  );

  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const deltas = new Map<string, { dx: number; dy: number }>();

  if (axis === 'horizontal') {
    const totalSpan = last.x + last.width - first.x;
    const sumWidths = sorted.reduce((acc, item) => acc + item.width, 0);

    if (totalSpan >= sumWidths) {
      const gap = (totalSpan - sumWidths) / (sorted.length - 1);
      let cursor = first.x + first.width + gap;
      for (let i = 1; i < sorted.length - 1; i++) {
        const item = sorted[i];
        deltas.set(`${item.kind}:${item.id}`, { dx: Math.round(cursor - item.x), dy: 0 });
        cursor += item.width + gap;
      }
    } else {
      const firstCenter = first.x + first.width / 2;
      const lastCenter = last.x + last.width / 2;
      const step = (lastCenter - firstCenter) / (sorted.length - 1);
      for (let i = 1; i < sorted.length - 1; i++) {
        const item = sorted[i];
        const targetCenter = firstCenter + step * i;
        deltas.set(`${item.kind}:${item.id}`, {
          dx: Math.round(targetCenter - (item.x + item.width / 2)),
          dy: 0,
        });
      }
    }
  } else {
    const totalSpan = last.y + last.height - first.y;
    const sumHeights = sorted.reduce((acc, item) => acc + item.height, 0);

    if (totalSpan >= sumHeights) {
      const gap = (totalSpan - sumHeights) / (sorted.length - 1);
      let cursor = first.y + first.height + gap;
      for (let i = 1; i < sorted.length - 1; i++) {
        const item = sorted[i];
        deltas.set(`${item.kind}:${item.id}`, { dx: 0, dy: Math.round(cursor - item.y) });
        cursor += item.height + gap;
      }
    } else {
      const firstCenter = first.y + first.height / 2;
      const lastCenter = last.y + last.height / 2;
      const step = (lastCenter - firstCenter) / (sorted.length - 1);
      for (let i = 1; i < sorted.length - 1; i++) {
        const item = sorted[i];
        const targetCenter = firstCenter + step * i;
        deltas.set(`${item.kind}:${item.id}`, {
          dx: 0,
          dy: Math.round(targetCenter - (item.y + item.height / 2)),
        });
      }
    }
  }

  return applyItemDeltas(doc, selection, deltas);
}

export function applyCopiedStyle(
  doc: DiagramDocument,
  selection: Selection,
  style: CopiedStyle
): DiagramDocument {
  if (selection.length === 0) return doc;
  const nodeIds = new Set(selection.filter((s) => s.kind === 'node').map((s) => s.id));
  const groupIds = new Set(selection.filter((s) => s.kind === 'group').map((s) => s.id));
  const edgeIds = new Set(selection.filter((s) => s.kind === 'edge').map((s) => s.id));
  const textIds = new Set(selection.filter((s) => s.kind === 'text').map((s) => s.id));

  return {
    ...doc,
    nodes: doc.nodes.map((n) =>
      nodeIds.has(n.id) && !n.locked
        ? {
            ...n,
            colorTheme: style.colorTheme,
            width: style.width && style.width >= 110 && style.width <= 360 ? style.width : n.width,
            height: style.height && style.height >= 60 && style.height <= 180 ? style.height : n.height,
          }
        : n
    ),
    groups: doc.groups.map((g) =>
      groupIds.has(g.id) && !g.locked ? { ...g, colorTheme: style.colorTheme } : g
    ),
    edges: doc.edges.map((e) =>
      edgeIds.has(e.id)
        ? {
            ...e,
            colorTheme: style.colorTheme,
            lineStyle: style.lineStyle ?? e.lineStyle,
            routing: style.routing ?? e.routing,
            arrowHead: style.arrowHead ?? e.arrowHead,
          }
        : e
    ),
    texts: doc.texts.map((t) =>
      textIds.has(t.id) && !t.locked
        ? {
            ...t,
            colorTheme: style.colorTheme,
            variant: style.variant ?? t.variant,
          }
        : t
    ),
  };
}
