import { DEFAULT_NODE_WIDTH, GRID_SIZE } from '../data/catalog';
import type {
  DiagramDocument,
  EndpointKind,
  GroupKind,
  GroupLayoutMode,
  InfraEdge,
  InfraGroup,
  InfraNode,
  InfraText,
} from '../types/diagram';
import { computeSafeNodeWidth } from './autoLayout';
import { sortGroupsRespectingNesting } from './diagramOps';
import { getGroupDescendantIds, rectIntersects } from './geometry';
import { applyGroupStackLayouts } from './groupLayout';
import { normalizeStackCount } from './roughSvg';

export const MAX_EXPANDED_REPLICAS = 12;

export type ReplicaOpResult =
  | {
      ok: true;
      doc: DiagramDocument;
      focusKind: 'node' | 'group';
      focusId: string;
      count: number;
      clamped?: boolean;
      originalCount?: number;
    }
  | {
      ok: false;
      reason: string;
    };

function makeUniqueId(base: string, used: Set<string>): string {
  if (!used.has(base)) {
    used.add(base);
    return base;
  }
  let idx = 2;
  while (used.has(`${base}-${idx}`)) idx++;
  const next = `${base}-${idx}`;
  used.add(next);
  return next;
}

function snapCeil(val: number, grid = GRID_SIZE): number {
  return Math.ceil(val / grid) * grid;
}

function stripReplicaSuffix(label: string): string {
  const cleaned = label.replace(/\s+#\d+$/, '').trim();
  return cleaned || label;
}

/**
 * Counts direct replicas currently inside an expanded `replicaPool` group.
 */
export function getReplicaPoolCount(
  doc: Pick<DiagramDocument, 'groups' | 'nodes'>,
  group: InfraGroup
): number {
  if (!group.replicaPool) return 0;
  if (group.replicaPool.sourceKind === 'node') {
    return doc.nodes.filter((n) => n.parentId === group.id).length;
  }
  return doc.groups.filter((g) => g.parentId === group.id).length;
}

function dedupeEdges(edges: InfraEdge[]): InfraEdge[] {
  const seen = new Set<string>();
  const out: InfraEdge[] = [];
  for (const e of edges) {
    const sk: EndpointKind = e.sourceKind ?? 'node';
    const tk: EndpointKind = e.targetKind ?? 'node';
    if (sk === tk && e.sourceId === e.targetId) continue;
    const sig = `${sk}:${e.sourceId}->${tk}:${e.targetId}|${e.label.trim()}`;
    if (seen.has(sig)) continue;
    seen.add(sig);
    out.push(e);
  }
  return out;
}

function shiftSubtreeInPlace(
  groups: InfraGroup[],
  nodes: InfraNode[],
  texts: InfraText[],
  rootGroupId: string,
  dx: number,
  dy: number
): void {
  if (dx === 0 && dy === 0) return;
  const desc = getGroupDescendantIds({ groups, nodes, texts }, [rootGroupId]);
  for (const g of groups) {
    if (desc.groupIds.has(g.id)) {
      g.x += dx;
      g.y += dy;
    }
  }
  for (const n of nodes) {
    if (desc.nodeIds.has(n.id)) {
      n.x += dx;
      n.y += dy;
    }
  }
  for (const t of texts) {
    if (desc.textIds.has(t.id)) {
      t.x += dx;
      t.y += dy;
    }
  }
}

/**
 * After a group expands in size, pushes overlapping siblings out of the way and expands
 * ancestor containers bottom-up so the diagram stays free of overlaps and clipping.
 */
function reflowAfterGroupGrowth(
  doc: DiagramDocument,
  grownGroupId: string,
  oldBox: { x: number; y: number; width: number; height: number }
): DiagramDocument {
  let currentDoc = doc;
  const groups = currentDoc.groups.map((g) => ({ ...g }));
  const nodes = currentDoc.nodes.map((n) => ({ ...n }));
  const texts = currentDoc.texts.map((t) => ({ ...t }));
  const gap = 20;

  let curId: string | undefined = grownGroupId;
  let prevBox = oldBox;
  const visited = new Set<string>();

  while (curId && !visited.has(curId)) {
    visited.add(curId);
    const curGrp = groups.find((g) => g.id === curId);
    if (!curGrp) break;

    const parentId = curGrp.parentId;
    const parentGrp = parentId ? groups.find((g) => g.id === parentId) : undefined;

    // If parent uses auto-stack layout, let applyGroupStackLayouts rearrange all siblings cleanly
    if (parentGrp && parentGrp.layout && parentGrp.layout !== 'free' && !parentGrp.locked) {
      const parentOldBox = {
        x: parentGrp.x,
        y: parentGrp.y,
        width: parentGrp.width,
        height: parentGrp.height,
      };
      const packed = applyGroupStackLayouts(
        { ...currentDoc, groups, nodes, texts },
        { onlyGroupIds: new Set([parentGrp.id]) }
      );
      groups.splice(0, groups.length, ...packed.groups.map((g) => ({ ...g })));
      nodes.splice(0, nodes.length, ...packed.nodes.map((n) => ({ ...n })));
      texts.splice(0, texts.length, ...packed.texts.map((t) => ({ ...t })));
      curId = parentGrp.id;
      prevBox = parentOldBox;
      continue;
    }

    // Free-layout parent or top-level canvas: push overlapping siblings cleanly out of the way
    const expandedWithGap = {
      x: curGrp.x - gap,
      y: curGrp.y - gap,
      width: curGrp.width + gap * 2,
      height: curGrp.height + gap * 2,
    };

    const pushItem = (
      box: { x: number; y: number; width: number; height: number },
      applyDelta: (dx: number, dy: number) => void
    ) => {
      if (!rectIntersects(expandedWithGap, box)) return;
      const oldBottom = prevBox.y + prevBox.height;
      const oldRight = prevBox.x + prevBox.width;
      const sibCenterX = box.x + box.width / 2;
      const sibCenterY = box.y + box.height / 2;

      if (sibCenterY >= oldBottom - 8 && box.y >= prevBox.y) {
        const dy = snapCeil(curGrp.y + curGrp.height + gap - box.y);
        if (dy > 0) applyDelta(0, dy);
      } else if (sibCenterX >= oldRight - 16) {
        const dx = snapCeil(curGrp.x + curGrp.width + gap - box.x);
        if (dx > 0) applyDelta(dx, 0);
      } else {
        const dy = snapCeil(curGrp.y + curGrp.height + gap - box.y);
        if (dy > 0) applyDelta(0, dy);
      }
    };

    for (const sib of groups) {
      if (sib.id === curGrp.id || sib.parentId !== parentId || sib.locked) continue;
      pushItem(sib, (dx, dy) => shiftSubtreeInPlace(groups, nodes, texts, sib.id, dx, dy));
    }
    for (const sib of nodes) {
      if (sib.parentId !== parentId || sib.locked) continue;
      pushItem(sib, (dx, dy) => {
        sib.x += dx;
        sib.y += dy;
      });
    }
    for (const sib of texts) {
      if (sib.parentId !== parentId || sib.locked) continue;
      pushItem(sib, (dx, dy) => {
        sib.x += dx;
        sib.y += dy;
      });
    }

    if (!parentGrp) break;

    const parentOldBox = {
      x: parentGrp.x,
      y: parentGrp.y,
      width: parentGrp.width,
      height: parentGrp.height,
    };

    // Expand parent container to wrap all direct children safely
    const directChildren: Array<{ x: number; y: number; right: number; bottom: number }> = [
      ...groups
        .filter((g) => g.parentId === parentGrp.id)
        .map((g) => {
          const extra = normalizeStackCount(g.stackCount) > 1 ? 10 : 0;
          return { x: g.x, y: g.y, right: g.x + g.width + extra, bottom: g.y + g.height + extra };
        }),
      ...nodes
        .filter((n) => n.parentId === parentGrp.id)
        .map((n) => {
          const extra = normalizeStackCount(n.stackCount) > 1 ? 10 : 0;
          return { x: n.x, y: n.y, right: n.x + n.width + extra, bottom: n.y + n.height + extra };
        }),
      ...texts
        .filter((t) => t.parentId === parentGrp.id)
        .map((t) => ({ x: t.x, y: t.y, right: t.x + t.width, bottom: t.y + t.height })),
    ];

    if (directChildren.length === 0) break;

    const maxRight = Math.max(...directChildren.map((c) => c.right));
    const maxBottom = Math.max(...directChildren.map((c) => c.bottom));
    const neededW = snapCeil(maxRight - parentGrp.x + 28);
    const neededH = snapCeil(maxBottom - parentGrp.y + 28);
    const grew = neededW > parentGrp.width || neededH > parentGrp.height;
    if (neededW > parentGrp.width) parentGrp.width = neededW;
    if (neededH > parentGrp.height) parentGrp.height = neededH;

    if (!grew) break;
    curId = parentGrp.id;
    prevBox = parentOldBox;
  }

  currentDoc = {
    ...currentDoc,
    groups: sortGroupsRespectingNesting(groups),
    nodes,
    texts,
  };
  return currentDoc;
}

/**
 * Expands a stacked node (`stackCount > 1`) into a neatly arranged Replica Pool container
 * holding individual editable replica nodes (`#1..#N`).
 */
export function expandNodeReplicas(doc: DiagramDocument, nodeId: string): ReplicaOpResult {
  const node = doc.nodes.find((n) => n.id === nodeId);
  if (!node) return { ok: false, reason: 'Komponen tidak ditemukan.' };
  if (node.locked) return { ok: false, reason: 'Buka kunci komponen terlebih dahulu.' };

  const rawCount = normalizeStackCount(node.stackCount);
  if (rawCount <= 1) {
    return { ok: false, reason: 'Komponen tidak memiliki tumpukan replika.' };
  }

  const count = Math.min(MAX_EXPANDED_REPLICAS, rawCount);
  const clamped = rawCount > MAX_EXPANDED_REPLICAS;

  const usedGroupIds = new Set(doc.groups.map((g) => g.id));
  const usedNodeIds = new Set(doc.nodes.map((n) => n.id));
  const poolId = makeUniqueId(`grp-pool-${node.id}`, usedGroupIds);
  const poolLayout: GroupLayoutMode = count >= 4 ? 'grid' : 'hstack';
  const poolKind: GroupKind = node.provider === 'k8s' ? 'k8s-node' : 'az';

  const poolGroup: InfraGroup = {
    id: poolId,
    kind: poolKind,
    label: node.label,
    meta: `×${count} Replika`,
    x: node.x,
    y: node.y,
    width: 260,
    height: 160,
    colorTheme: node.colorTheme,
    seed: node.seed + 53,
    layout: poolLayout,
    replicaPool: { sourceKind: 'node' },
    ...(node.parentId ? { parentId: node.parentId } : {}),
  };

  const replicas: InfraNode[] = [];
  for (let i = 1; i <= count; i++) {
    const replicaLabel = `${node.label} #${i}`;
    replicas.push({
      ...node,
      id: makeUniqueId(`${node.id}-r${i}`, usedNodeIds),
      label: replicaLabel,
      width: Math.max(node.width, computeSafeNodeWidth(replicaLabel, DEFAULT_NODE_WIDTH)),
      x: node.x + 28 + (i - 1) * 20,
      y: node.y + 52,
      seed: node.seed + i * 97,
      stackCount: undefined,
      parentId: poolId,
      locked: false,
    });
  }

  const nextEdges = dedupeEdges(
    doc.edges.map((e) => {
      const sk: EndpointKind = e.sourceKind ?? 'node';
      const tk: EndpointKind = e.targetKind ?? 'node';
      let next = e;
      if (sk === 'node' && e.sourceId === node.id) {
        next = { ...next, sourceId: poolId, sourceKind: 'group' };
      }
      if (tk === 'node' && e.targetId === node.id) {
        next = { ...next, targetId: poolId, targetKind: 'group' };
      }
      return next;
    })
  );

  let nextDoc: DiagramDocument = {
    ...doc,
    groups: sortGroupsRespectingNesting([...doc.groups, poolGroup]),
    nodes: [...doc.nodes.filter((n) => n.id !== node.id), ...replicas],
    edges: nextEdges,
  };

  nextDoc = applyGroupStackLayouts(nextDoc, { onlyGroupIds: new Set([poolId]) });
  nextDoc = reflowAfterGroupGrowth(nextDoc, poolId, {
    x: node.x,
    y: node.y,
    width: node.width + 10,
    height: node.height + 10,
  });

  return {
    ok: true,
    doc: nextDoc,
    focusKind: 'group',
    focusId: poolId,
    count,
    clamped,
    originalCount: rawCount,
  };
}

/**
 * Expands a stacked container group (`stackCount > 1`, e.g. `k8s-pod-box ×4`) into a neatly
 * arranged Replica Pool container holding cloned replica containers (`#1..#N`) with all their
 * internal components & edges intact.
 */
export function expandGroupReplicas(doc: DiagramDocument, groupId: string): ReplicaOpResult {
  const group = doc.groups.find((g) => g.id === groupId);
  if (!group) return { ok: false, reason: 'Container tidak ditemukan.' };
  if (group.locked) return { ok: false, reason: 'Buka kunci container terlebih dahulu.' };
  if (group.replicaPool) return { ok: false, reason: 'Container ini sudah dibentangkan.' };

  const rawCount = normalizeStackCount(group.stackCount);
  if (rawCount <= 1) {
    return { ok: false, reason: 'Container tidak memiliki tumpukan replika.' };
  }

  const count = Math.min(MAX_EXPANDED_REPLICAS, rawCount);
  const clamped = rawCount > MAX_EXPANDED_REPLICAS;

  const desc = getGroupDescendantIds(doc, [group.id]);
  const descGroups = doc.groups.filter((g) => desc.groupIds.has(g.id));
  const descNodes = doc.nodes.filter((n) => desc.nodeIds.has(n.id));
  const descTexts = doc.texts.filter((t) => desc.textIds.has(t.id));

  const isEndpointInDesc = (id: string, kind: EndpointKind = 'node') =>
    kind === 'group' ? desc.groupIds.has(id) : desc.nodeIds.has(id);

  const internalEdges = doc.edges.filter(
    (e) => isEndpointInDesc(e.sourceId, e.sourceKind) && isEndpointInDesc(e.targetId, e.targetKind)
  );
  const remainingEdges = doc.edges.filter(
    (e) => !(isEndpointInDesc(e.sourceId, e.sourceKind) && isEndpointInDesc(e.targetId, e.targetKind))
  );

  const usedGroupIds = new Set(doc.groups.map((g) => g.id));
  const usedNodeIds = new Set(doc.nodes.map((n) => n.id));
  const usedTextIds = new Set(doc.texts.map((t) => t.id));
  const usedEdgeIds = new Set(doc.edges.map((e) => e.id));

  const poolId = makeUniqueId(`grp-pool-${group.id}`, usedGroupIds);
  const poolLayout: GroupLayoutMode = count >= 4 ? 'grid' : 'hstack';
  const poolKind: GroupKind = group.kind === 'k8s-pod-box' ? 'k8s-node' : group.kind;

  const poolGroup: InfraGroup = {
    id: poolId,
    kind: poolKind,
    label: group.label,
    meta: `×${count} Replika`,
    x: group.x,
    y: group.y,
    width: Math.max(260, group.width + 56),
    height: Math.max(180, group.height + 80),
    colorTheme: group.colorTheme,
    seed: group.seed + 53,
    layout: poolLayout,
    replicaPool: { sourceKind: 'group' },
    ...(group.parentId ? { parentId: group.parentId } : {}),
  };

  const clonedGroups: InfraGroup[] = [];
  const clonedNodes: InfraNode[] = [];
  const clonedTexts: InfraText[] = [];
  const clonedInternalEdges: InfraEdge[] = [];

  for (let i = 1; i <= count; i++) {
    const groupIdMap = new Map<string, string>();
    const nodeIdMap = new Map<string, string>();

    for (const dg of descGroups) {
      groupIdMap.set(dg.id, makeUniqueId(`${dg.id}-r${i}`, usedGroupIds));
    }
    for (const dn of descNodes) {
      nodeIdMap.set(dn.id, makeUniqueId(`${dn.id}-r${i}`, usedNodeIds));
    }

    // Offset initial placement slightly by index so applyGroupStackLayouts preserves #1..#N order
    const initDx = 28 + (i - 1) * 24;
    const initDy = 52;

    for (const dg of descGroups) {
      const isRoot = dg.id === group.id;
      const newId = groupIdMap.get(dg.id)!;
      const newParent = isRoot
        ? poolId
        : dg.parentId
          ? (groupIdMap.get(dg.parentId) ?? poolId)
          : poolId;
      clonedGroups.push({
        ...dg,
        id: newId,
        label: isRoot ? `${dg.label} #${i}` : dg.label,
        x: dg.x + initDx,
        y: dg.y + initDy,
        seed: dg.seed + i * 131,
        stackCount: isRoot ? undefined : dg.stackCount,
        collapsed: isRoot ? false : dg.collapsed,
        parentId: newParent,
        locked: false,
      });
    }

    for (const dn of descNodes) {
      clonedNodes.push({
        ...dn,
        id: nodeIdMap.get(dn.id)!,
        x: dn.x + initDx,
        y: dn.y + initDy,
        seed: dn.seed + i * 131,
        parentId: dn.parentId ? (groupIdMap.get(dn.parentId) ?? poolId) : poolId,
        locked: false,
      });
    }

    for (const dt of descTexts) {
      clonedTexts.push({
        ...dt,
        id: makeUniqueId(`${dt.id}-r${i}`, usedTextIds),
        x: dt.x + initDx,
        y: dt.y + initDy,
        seed: dt.seed + i * 131,
        parentId: dt.parentId ? (groupIdMap.get(dt.parentId) ?? poolId) : poolId,
        locked: false,
      });
    }

    for (const ie of internalEdges) {
      const sk: EndpointKind = ie.sourceKind ?? 'node';
      const tk: EndpointKind = ie.targetKind ?? 'node';
      const newSrc = sk === 'group' ? groupIdMap.get(ie.sourceId) : nodeIdMap.get(ie.sourceId);
      const newTgt = tk === 'group' ? groupIdMap.get(ie.targetId) : nodeIdMap.get(ie.targetId);
      if (!newSrc || !newTgt) continue;
      clonedInternalEdges.push({
        ...ie,
        id: makeUniqueId(`${ie.id}-r${i}`, usedEdgeIds),
        sourceId: newSrc,
        targetId: newTgt,
        seed: ie.seed + i * 131,
      });
    }
  }

  // Redirect external edges pointing to the stacked group or its descendants to the pool group
  const redirectedExternalEdges = remainingEdges.map((e) => {
    const sk: EndpointKind = e.sourceKind ?? 'node';
    const tk: EndpointKind = e.targetKind ?? 'node';
    let next = e;
    if (isEndpointInDesc(e.sourceId, sk)) {
      next = { ...next, sourceId: poolId, sourceKind: 'group' };
    }
    if (isEndpointInDesc(e.targetId, tk)) {
      next = { ...next, targetId: poolId, targetKind: 'group' };
    }
    return next;
  });

  let nextDoc: DiagramDocument = {
    ...doc,
    groups: sortGroupsRespectingNesting([
      ...doc.groups.filter((g) => !desc.groupIds.has(g.id)),
      poolGroup,
      ...clonedGroups,
    ]),
    nodes: [...doc.nodes.filter((n) => !desc.nodeIds.has(n.id)), ...clonedNodes],
    texts: [...doc.texts.filter((t) => !desc.textIds.has(t.id)), ...clonedTexts],
    edges: dedupeEdges([...redirectedExternalEdges, ...clonedInternalEdges]),
  };

  nextDoc = applyGroupStackLayouts(nextDoc, { onlyGroupIds: new Set([poolId]) });
  nextDoc = reflowAfterGroupGrowth(nextDoc, poolId, {
    x: group.x,
    y: group.y,
    width: group.width + 10,
    height: group.height + 10,
  });

  return {
    ok: true,
    doc: nextDoc,
    focusKind: 'group',
    focusId: poolId,
    count,
    clamped,
    originalCount: rawCount,
  };
}

/**
 * Packs an expanded `replicaPool` container back into a single stacked node or group (`×N`),
 * preserving edits made to replica #1 and reflecting the current replica count.
 */
export function collapseReplicaPool(doc: DiagramDocument, poolGroupId: string): ReplicaOpResult {
  const pool = doc.groups.find((g) => g.id === poolGroupId);
  if (!pool || !pool.replicaPool) {
    return { ok: false, reason: 'Container ini bukan hasil bentangan replika.' };
  }
  if (pool.locked) {
    return { ok: false, reason: 'Buka kunci container terlebih dahulu.' };
  }

  const poolDesc = getGroupDescendantIds(doc, [pool.id]);
  const isEndpointInPool = (id: string, kind: EndpointKind = 'node') =>
    kind === 'group' ? poolDesc.groupIds.has(id) : poolDesc.nodeIds.has(id);

  if (pool.replicaPool.sourceKind === 'node') {
    const childNodes = doc.nodes
      .filter((n) => n.parentId === pool.id)
      .sort((a, b) => a.y - b.y || a.x - b.x || a.id.localeCompare(b.id));
    if (childNodes.length === 0) {
      return { ok: false, reason: 'Tidak ada komponen replika di dalam container ini.' };
    }

    const first = childNodes[0];
    const count = Math.min(99, childNodes.length);
    const baseLabel = stripReplicaSuffix(first.label);
    const restoredNode: InfraNode = {
      ...first,
      label: baseLabel,
      x: pool.x,
      y: pool.y,
      width: computeSafeNodeWidth(baseLabel, DEFAULT_NODE_WIDTH),
      stackCount: count > 1 ? count : undefined,
      parentId: pool.parentId,
      locked: false,
    };

    const nextEdges = dedupeEdges(
      doc.edges
        .filter((e) => !(isEndpointInPool(e.sourceId, e.sourceKind) && isEndpointInPool(e.targetId, e.targetKind)))
        .map((e) => {
          const sk: EndpointKind = e.sourceKind ?? 'node';
          const tk: EndpointKind = e.targetKind ?? 'node';
          let next = e;
          if (isEndpointInPool(e.sourceId, sk)) {
            next = { ...next, sourceId: restoredNode.id, sourceKind: 'node' };
          }
          if (isEndpointInPool(e.targetId, tk)) {
            next = { ...next, targetId: restoredNode.id, targetKind: 'node' };
          }
          return next;
        })
    );

    let nextDoc: DiagramDocument = {
      ...doc,
      groups: doc.groups.filter((g) => !poolDesc.groupIds.has(g.id)),
      nodes: [...doc.nodes.filter((n) => !poolDesc.nodeIds.has(n.id)), restoredNode],
      texts: doc.texts.filter((t) => !poolDesc.textIds.has(t.id)),
      edges: nextEdges,
    };

    if (pool.parentId) {
      nextDoc = applyGroupStackLayouts(nextDoc, { onlyGroupIds: new Set([pool.parentId]) });
    }

    return {
      ok: true,
      doc: nextDoc,
      focusKind: 'node',
      focusId: restoredNode.id,
      count,
    };
  }

  // sourceKind === 'group'
  const childGroups = doc.groups
    .filter((g) => g.parentId === pool.id)
    .sort((a, b) => a.y - b.y || a.x - b.x || a.id.localeCompare(b.id));
  if (childGroups.length === 0) {
    return { ok: false, reason: 'Tidak ada container replika di dalam pool ini.' };
  }

  const first = childGroups[0];
  const count = Math.min(99, childGroups.length);
  const firstDesc = getGroupDescendantIds(doc, [first.id]);
  const dx = pool.x - first.x;
  const dy = pool.y - first.y;

  const isEndpointInFirst = (id: string, kind: EndpointKind = 'node') =>
    kind === 'group' ? firstDesc.groupIds.has(id) : firstDesc.nodeIds.has(id);

  const nextGroups = doc.groups
    .filter((g) => !poolDesc.groupIds.has(g.id) || firstDesc.groupIds.has(g.id))
    .map((g) => {
      if (!firstDesc.groupIds.has(g.id)) return g;
      if (g.id === first.id) {
        return {
          ...g,
          label: stripReplicaSuffix(g.label),
          x: g.x + dx,
          y: g.y + dy,
          stackCount: count > 1 ? count : undefined,
          parentId: pool.parentId,
        };
      }
      return { ...g, x: g.x + dx, y: g.y + dy };
    });

  const nextNodes = doc.nodes
    .filter((n) => !poolDesc.nodeIds.has(n.id) || firstDesc.nodeIds.has(n.id))
    .map((n) => (firstDesc.nodeIds.has(n.id) ? { ...n, x: n.x + dx, y: n.y + dy } : n));

  const nextTexts = doc.texts
    .filter((t) => !poolDesc.textIds.has(t.id) || firstDesc.textIds.has(t.id))
    .map((t) => (firstDesc.textIds.has(t.id) ? { ...t, x: t.x + dx, y: t.y + dy } : t));

  const nextEdges = dedupeEdges(
    doc.edges
      .filter((e) => {
        const srcInPool = isEndpointInPool(e.sourceId, e.sourceKind);
        const tgtInPool = isEndpointInPool(e.targetId, e.targetKind);
        if (srcInPool && tgtInPool) {
          // Keep only edges strictly internal to replica #1
          return isEndpointInFirst(e.sourceId, e.sourceKind) && isEndpointInFirst(e.targetId, e.targetKind);
        }
        return true;
      })
      .map((e) => {
        const sk: EndpointKind = e.sourceKind ?? 'node';
        const tk: EndpointKind = e.targetKind ?? 'node';
        const srcInPool = isEndpointInPool(e.sourceId, sk);
        const tgtInPool = isEndpointInPool(e.targetId, tk);
        // Leave edges strictly inside replica #1 untouched
        if (srcInPool && tgtInPool) return e;

        let next = e;
        if (srcInPool && !isEndpointInFirst(e.sourceId, sk)) {
          next = { ...next, sourceId: first.id, sourceKind: 'group' };
        }
        if (tgtInPool && !isEndpointInFirst(e.targetId, tk)) {
          next = { ...next, targetId: first.id, targetKind: 'group' };
        }
        return next;
      })
  );

  let nextDoc: DiagramDocument = {
    ...doc,
    groups: sortGroupsRespectingNesting(nextGroups),
    nodes: nextNodes,
    texts: nextTexts,
    edges: nextEdges,
  };

  if (pool.parentId) {
    nextDoc = applyGroupStackLayouts(nextDoc, { onlyGroupIds: new Set([pool.parentId]) });
  }

  return {
    ok: true,
    doc: nextDoc,
    focusKind: 'group',
    focusId: first.id,
    count,
  };
}
