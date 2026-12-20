import {
  CATALOG_COMPONENTS,
  CATALOG_GROUPS,
  DEFAULT_NODE_HEIGHT,
  DEFAULT_NODE_WIDTH,
  DEFAULT_TEXT_HEIGHT,
  DEFAULT_TEXT_WIDTH,
  GRID_SIZE,
  ICON_PATHS,
} from '../data/catalog';
import type {
  AnchorSide,
  ArrowHeadMode,
  ColorTheme,
  DiagramDocument,
  EdgeRouting,
  EndpointKind,
  GroupKind,
  GroupLayoutMode,
  InfraEdge,
  InfraGroup,
  InfraNode,
  InfraText,
  Provider,
} from '../types/diagram';
import {
  VALID_ANCHORS,
  VALID_ARROWS,
  VALID_GROUP_KINDS,
  VALID_GROUP_LAYOUTS,
  VALID_PROVIDERS,
  VALID_ROUTINGS,
  VALID_THEMES,
} from './diagramCodec';
import { sortGroupsRespectingNesting } from './diagramOps';
import { pickBestAnchorPair, resolveEdgeEndpoint } from './geometry';
import { normalizeStackCount } from './roughSvg';

export type LayoutDirection = 'LR' | 'TB';

export interface AutoLayoutOptions {
  direction?: LayoutDirection;
  updateAnchors?: boolean;
  gridSize?: number;
}

const ENTRYPOINT_TYPES = new Set([
  'client',
  'dns',
  'cdn',
  'firewall',
  'load-balancer',
  'k8s-ingress',
  'aws-route53',
  'aws-cloudfront',
  'aws-apigw',
  'aws-cognito',
  'gcp-lb',
  'gcp-armor',
  'azure-frontdoor',
]);

const TERMINAL_DATA_TYPES = new Set([
  'database',
  'cache',
  'queue',
  'storage',
  'k8s-pvc',
  'k8s-config',
  'k8s-secret',
  'aws-s3',
  'aws-rds',
  'aws-dynamodb',
  'aws-elasticache',
  'aws-sqs',
  'aws-sns',
  'aws-kinesis',
  'gcp-cloudsql',
  'gcp-memorystore',
  'gcp-gcs',
  'gcp-bigquery',
  'gcp-pubsub',
  'azure-blob',
  'azure-cosmos',
  'azure-sql',
  'azure-servicebus',
]);

function ceilGrid(val: number, grid: number): number {
  if (grid <= 1) return Math.ceil(val);
  return Math.ceil(val / grid) * grid;
}

function roundGrid(val: number, grid: number): number {
  if (grid <= 1) return Math.round(val);
  return Math.round(val / grid) * grid;
}

interface ScopeItem {
  key: string; // 'group:id' | 'node:id'
  kind: 'group' | 'node';
  id: string;
  width: number;
  height: number;
  stackExtra: number;
  typeHint?: string;
}

interface RelBox {
  kind: 'group' | 'node' | 'text';
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Container-aware hierarchical DAG auto-layout.
 * Lays out nested groups bottom-up, minimizes edge crossings with barycenter sorting,
 * sizes containers cleanly with strict-validation padding, and updates edge anchors.
 */
export function autoLayoutDiagram(
  doc: DiagramDocument,
  options: AutoLayoutOptions = {}
): DiagramDocument {
  const direction: LayoutDirection = options.direction ?? 'LR';
  const updateAnchors = options.updateAnchors ?? true;
  const grid = options.gridSize ?? GRID_SIZE;

  if (doc.groups.length === 0 && doc.nodes.length === 0 && doc.texts.length === 0) {
    return doc;
  }

  const groupMap = new Map(doc.groups.map((g) => [g.id, g]));
  const nodeMap = new Map(doc.nodes.map((n) => [n.id, n]));

  // Sanitize parentId chains (avoid dangling or cyclic references)
  const validGroupParent = new Map<string, string | undefined>();
  for (const g of doc.groups) {
    let cur = g.parentId;
    const seen = new Set<string>([g.id]);
    let ok = true;
    while (cur) {
      if (seen.has(cur) || !groupMap.has(cur)) {
        ok = false;
        break;
      }
      seen.add(cur);
      cur = groupMap.get(cur)?.parentId;
    }
    validGroupParent.set(g.id, ok ? g.parentId : undefined);
  }

  const childGroupsByParent = new Map<string, InfraGroup[]>();
  const childNodesByParent = new Map<string, InfraNode[]>();
  const childTextsByParent = new Map<string, InfraText[]>();
  const ROOT_KEY = '__root__';

  const pushMap = <K, T>(map: Map<K, T[]>, key: K, item: T) => {
    const arr = map.get(key);
    if (arr) arr.push(item);
    else map.set(key, [item]);
  };

  for (const g of doc.groups) {
    const pid = validGroupParent.get(g.id) ?? ROOT_KEY;
    pushMap(childGroupsByParent, pid, g);
  }
  for (const n of doc.nodes) {
    const pid = n.parentId && groupMap.has(n.parentId) ? n.parentId : ROOT_KEY;
    pushMap(childNodesByParent, pid, n);
  }
  for (const t of doc.texts) {
    const pid = t.parentId && groupMap.has(t.parentId) ? t.parentId : ROOT_KEY;
    pushMap(childTextsByParent, pid, t);
  }

  // Maps an endpoint (node or group) up its ancestor chain to the direct child of `scopeKey`
  const resolveScopeKeyForEndpoint = (
    id: string,
    kind: EndpointKind | undefined,
    scopeKey: string,
    directKeys: Set<string>
  ): string | null => {
    const resolvedKind: EndpointKind =
      kind === 'group' || (!nodeMap.has(id) && groupMap.has(id)) ? 'group' : 'node';

    if (resolvedKind === 'node') {
      const directKey = `node:${id}`;
      if (directKeys.has(directKey)) return directKey;
      let curGroupId = nodeMap.get(id)?.parentId;
      const seen = new Set<string>();
      while (curGroupId && !seen.has(curGroupId)) {
        seen.add(curGroupId);
        const gKey = `group:${curGroupId}`;
        if (directKeys.has(gKey)) return gKey;
        curGroupId = validGroupParent.get(curGroupId);
      }
      return null;
    }

    const directKey = `group:${id}`;
    if (directKeys.has(directKey)) return directKey;
    let curGroupId = validGroupParent.get(id);
    const seen = new Set<string>([id]);
    while (curGroupId && !seen.has(curGroupId)) {
      seen.add(curGroupId);
      const gKey = `group:${curGroupId}`;
      if (directKeys.has(gKey)) return gKey;
      curGroupId = validGroupParent.get(curGroupId);
    }
    return null;
  };

  // Recursive bottom-up layout; stores relative positions inside each parent scope
  const childrenRelative = new Map<string, RelBox[]>();
  const computedGroupSize = new Map<string, { width: number; height: number }>();

  const layoutScope = (scopeKey: string): { width: number; height: number } => {
    const directGroups = childGroupsByParent.get(scopeKey) ?? [];
    const directNodes = childNodesByParent.get(scopeKey) ?? [];
    const directTexts = childTextsByParent.get(scopeKey) ?? [];

    // 1. Recursively layout nested child groups first
    for (const cg of directGroups) {
      const size = layoutScope(cg.id);
      computedGroupSize.set(cg.id, size);
    }

    const items: ScopeItem[] = [
      ...directGroups.map((g) => {
        const size = computedGroupSize.get(g.id) ?? { width: g.width, height: g.height };
        return {
          key: `group:${g.id}`,
          kind: 'group' as const,
          id: g.id,
          width: size.width,
          height: size.height,
          stackExtra: normalizeStackCount(g.stackCount) > 1 ? 10 : 0,
        };
      }),
      ...directNodes.map((n) => ({
        key: `node:${n.id}`,
        kind: 'node' as const,
        id: n.id,
        width: Math.max(110, n.width),
        height: Math.max(60, n.height),
        stackExtra: normalizeStackCount(n.stackCount) > 1 ? 10 : 0,
        typeHint: n.type,
      })),
    ];

    const directKeys = new Set(items.map((i) => i.key));
    const itemByKey = new Map(items.map((i) => [i.key, i]));

    // 2. Project edges onto direct scope items
    const adj = new Map<string, Set<string>>();
    const inDeg = new Map<string, number>();
    const outDeg = new Map<string, number>();
    for (const item of items) {
      adj.set(item.key, new Set());
      inDeg.set(item.key, 0);
      outDeg.set(item.key, 0);
    }

    for (const edge of doc.edges) {
      const srcKey = resolveScopeKeyForEndpoint(edge.sourceId, edge.sourceKind, scopeKey, directKeys);
      const tgtKey = resolveScopeKeyForEndpoint(edge.targetId, edge.targetKind, scopeKey, directKeys);
      if (!srcKey || !tgtKey || srcKey === tgtKey) continue;
      const neighbors = adj.get(srcKey)!;
      if (!neighbors.has(tgtKey)) {
        neighbors.add(tgtKey);
        outDeg.set(srcKey, (outDeg.get(srcKey) ?? 0) + 1);
        inDeg.set(tgtKey, (inDeg.get(tgtKey) ?? 0) + 1);
      }
    }

    // 3. Break cycles via DFS so longest-path ranking terminates cleanly
    const dagAdj = new Map<string, string[]>();
    for (const item of items) dagAdj.set(item.key, []);

    const visitState = new Map<string, 0 | 1 | 2>(); // 0=unvisited, 1=visiting, 2=done
    const sortedKeys = items
      .map((i) => i.key)
      .sort((a, b) => (inDeg.get(a) ?? 0) - (inDeg.get(b) ?? 0) || a.localeCompare(b));

    const dfs = (u: string) => {
      visitState.set(u, 1);
      const neighbors = [...(adj.get(u) ?? [])].sort();
      for (const v of neighbors) {
        const st = visitState.get(v) ?? 0;
        if (st === 1) {
          // Back-edge: omit from DAG for ranking
          continue;
        }
        dagAdj.get(u)!.push(v);
        if (st === 0) dfs(v);
      }
      visitState.set(u, 2);
    };

    for (const k of sortedKeys) {
      if ((visitState.get(k) ?? 0) === 0) dfs(k);
    }

    // 4. Longest-path rank assignment
    const rank = new Map<string, number>();
    const topoInDeg = new Map<string, number>();
    for (const k of items.map((i) => i.key)) {
      rank.set(k, 0);
      topoInDeg.set(k, 0);
    }
    for (const [, targets] of dagAdj.entries()) {
      for (const v of targets) {
        topoInDeg.set(v, (topoInDeg.get(v) ?? 0) + 1);
      }
    }

    const queue = items
      .map((i) => i.key)
      .filter((k) => (topoInDeg.get(k) ?? 0) === 0);

    let head = 0;
    while (head < queue.length) {
      const u = queue[head++];
      const uRank = rank.get(u) ?? 0;
      for (const v of dagAdj.get(u) ?? []) {
        rank.set(v, Math.max(rank.get(v) ?? 0, uRank + 1));
        const rem = (topoInDeg.get(v) ?? 0) - 1;
        topoInDeg.set(v, rem);
        if (rem === 0) queue.push(v);
      }
    }

    let maxRank = 0;
    for (const r of rank.values()) maxRank = Math.max(maxRank, r);

    // Gentle semantic alignment for isolated/leaf data or entrypoint nodes
    if (maxRank > 0) {
      for (const item of items) {
        const degIn = inDeg.get(item.key) ?? 0;
        const degOut = outDeg.get(item.key) ?? 0;
        if (degIn === 0 && degOut === 0 && item.typeHint) {
          if (ENTRYPOINT_TYPES.has(item.typeHint)) rank.set(item.key, 0);
          else if (TERMINAL_DATA_TYPES.has(item.typeHint)) rank.set(item.key, maxRank);
        } else if (degOut === 0 && item.typeHint && TERMINAL_DATA_TYPES.has(item.typeHint)) {
          rank.set(item.key, maxRank);
        }
      }
    }

    // Build layers
    const layers = new Map<number, ScopeItem[]>();
    for (const item of items) {
      const r = rank.get(item.key) ?? 0;
      pushMap(layers, r, item);
    }
    const rankKeys = [...layers.keys()].sort((a, b) => a - b);

    // 5. Barycenter crossing-minimization (2 forward + backward sweeps)
    const revAdj = new Map<string, string[]>();
    for (const item of items) revAdj.set(item.key, []);
    for (const [u, targets] of dagAdj.entries()) {
      for (const v of targets) revAdj.get(v)!.push(u);
    }

    for (const r of rankKeys) {
      layers.get(r)!.sort((a, b) => a.id.localeCompare(b.id));
    }

    const orderItemsByNeighbors = (
      layerItems: ScopeItem[],
      neighborIndexMap: Map<string, number>,
      getNeighbors: (k: string) => string[]
    ) => {
      return [...layerItems].sort((a, b) => {
        const na = getNeighbors(a.key).filter((k) => neighborIndexMap.has(k));
        const nb = getNeighbors(b.key).filter((k) => neighborIndexMap.has(k));
        const avgA =
          na.length > 0
            ? na.reduce((s, k) => s + neighborIndexMap.get(k)!, 0) / na.length
            : Number.MAX_SAFE_INTEGER;
        const avgB =
          nb.length > 0
            ? nb.reduce((s, k) => s + neighborIndexMap.get(k)!, 0) / nb.length
            : Number.MAX_SAFE_INTEGER;
        if (avgA !== avgB) return avgA - avgB;
        return a.id.localeCompare(b.id);
      });
    };

    for (let pass = 0; pass < 2; pass++) {
      for (let i = 1; i < rankKeys.length; i++) {
        const prevMap = new Map<string, number>();
        layers.get(rankKeys[i - 1])!.forEach((it, idx) => prevMap.set(it.key, idx));
        const r = rankKeys[i];
        layers.set(r, orderItemsByNeighbors(layers.get(r)!, prevMap, (k) => revAdj.get(k) ?? []));
      }
      for (let i = rankKeys.length - 2; i >= 0; i--) {
        const nextMap = new Map<string, number>();
        layers.get(rankKeys[i + 1])!.forEach((it, idx) => nextMap.set(it.key, idx));
        const r = rankKeys[i];
        layers.set(r, orderItemsByNeighbors(layers.get(r)!, nextMap, (k) => dagAdj.get(k) ?? []));
      }
    }

    // 6. Assign local coordinates per layer with safe gap >= 80px along flow, >= 44px across
    const placed: RelBox[] = [];
    const primaryGap = 80;
    const crossGap = direction === 'LR' ? 44 : 60;
    const scopeGroup = scopeKey === ROOT_KEY ? undefined : groupMap.get(scopeKey);
    const explicitLayout = scopeGroup?.layout;

    if (items.length > 0 && explicitLayout && explicitLayout !== 'free') {
      const stackGap = 24;
      const ordered = [...items].sort((a, b) => a.id.localeCompare(b.id));
      if (explicitLayout === 'vstack') {
        let curY = 0;
        for (const it of ordered) {
          placed.push({ kind: it.kind, id: it.id, x: 0, y: curY, width: it.width, height: it.height });
          curY = ceilGrid(curY + it.height + it.stackExtra + stackGap, grid);
        }
      } else if (explicitLayout === 'hstack') {
        let curX = 0;
        for (const it of ordered) {
          placed.push({ kind: it.kind, id: it.id, x: curX, y: 0, width: it.width, height: it.height });
          curX = ceilGrid(curX + it.width + it.stackExtra + stackGap, grid);
        }
      } else {
        const cols = Math.max(2, Math.ceil(Math.sqrt(ordered.length)));
        const colW: number[] = new Array(cols).fill(0);
        const rows = Math.ceil(ordered.length / cols);
        const rowH: number[] = new Array(rows).fill(0);
        ordered.forEach((it, i) => {
          colW[i % cols] = Math.max(colW[i % cols], it.width + it.stackExtra);
          rowH[Math.floor(i / cols)] = Math.max(rowH[Math.floor(i / cols)], it.height + it.stackExtra);
        });
        const colX: number[] = [];
        let cx = 0;
        for (let c = 0; c < cols; c++) {
          colX.push(cx);
          cx = ceilGrid(cx + colW[c] + stackGap, grid);
        }
        const rowY: number[] = [];
        let cy = 0;
        for (let r = 0; r < rows; r++) {
          rowY.push(cy);
          cy = ceilGrid(cy + rowH[r] + stackGap, grid);
        }
        ordered.forEach((it, i) => {
          placed.push({
            kind: it.kind,
            id: it.id,
            x: colX[i % cols],
            y: rowY[Math.floor(i / cols)],
            width: it.width,
            height: it.height,
          });
        });
      }
    } else if (items.length > 0) {
      if (direction === 'LR') {
        const colHeights = rankKeys.map((r) => {
          const list = layers.get(r)!;
          return (
            list.reduce((sum, it) => sum + it.height + it.stackExtra, 0) +
            Math.max(0, list.length - 1) * crossGap
          );
        });
        const maxColHeight = Math.max(...colHeights, 0);

        let curX = 0;
        rankKeys.forEach((r, idx) => {
          const list = layers.get(r)!;
          const colW = Math.max(...list.map((it) => it.width + it.stackExtra));
          const colH = colHeights[idx];
          let curY = roundGrid(Math.max(0, (maxColHeight - colH) / 2), grid);

          for (const it of list) {
            const x = roundGrid(curX + (colW - (it.width + it.stackExtra)) / 2, grid);
            const y = curY;
            placed.push({ kind: it.kind, id: it.id, x, y, width: it.width, height: it.height });
            curY = ceilGrid(y + it.height + it.stackExtra + crossGap, grid);
          }

          curX = ceilGrid(curX + colW + primaryGap, grid);
        });
      } else {
        const rowWidths = rankKeys.map((r) => {
          const list = layers.get(r)!;
          return (
            list.reduce((sum, it) => sum + it.width + it.stackExtra, 0) +
            Math.max(0, list.length - 1) * crossGap
          );
        });
        const maxRowWidth = Math.max(...rowWidths, 0);

        let curY = 0;
        rankKeys.forEach((r, idx) => {
          const list = layers.get(r)!;
          const rowH = Math.max(...list.map((it) => it.height + it.stackExtra));
          const rowW = rowWidths[idx];
          let curX = roundGrid(Math.max(0, (maxRowWidth - rowW) / 2), grid);

          for (const it of list) {
            const x = curX;
            const y = roundGrid(curY + (rowH - (it.height + it.stackExtra)) / 2, grid);
            placed.push({ kind: it.kind, id: it.id, x, y, width: it.width, height: it.height });
            curX = ceilGrid(x + it.width + it.stackExtra + crossGap, grid);
          }

          curY = ceilGrid(curY + rowH + primaryGap, grid);
        });
      }
    }

    // 7. Place direct child texts in an annotation row below items so they never overlap
    if (directTexts.length > 0) {
      const contentMaxY =
        placed.length > 0 ? Math.max(...placed.map((p) => p.y + p.height)) : -40;
      let tx = 0;
      const ty = placed.length > 0 ? ceilGrid(contentMaxY + 40, grid) : 0;
      for (const t of directTexts) {
        const tw = Math.max(100, t.width);
        const th = Math.max(44, t.height);
        placed.push({ kind: 'text', id: t.id, x: tx, y: ty, width: tw, height: th });
        tx = ceilGrid(tx + tw + 40, grid);
      }
    }

    if (placed.length === 0) {
      childrenRelative.set(scopeKey, []);
      if (scopeKey === ROOT_KEY) return { width: 0, height: 0 };
      const orig = groupMap.get(scopeKey);
      return {
        width: Math.max(200, roundGrid(orig?.width ?? 320, grid)),
        height: Math.max(140, roundGrid(orig?.height ?? 220, grid)),
      };
    }

    const stackExtraFor = (p: RelBox): number => {
      if (p.kind === 'group') {
        const g = groupMap.get(p.id);
        return g && normalizeStackCount(g.stackCount) > 1 ? 10 : 0;
      }
      if (p.kind === 'node') {
        const n = nodeMap.get(p.id);
        return n && normalizeStackCount(n.stackCount) > 1 ? 10 : 0;
      }
      return 0;
    };
    const minX = Math.min(...placed.map((p) => p.x));
    const minY = Math.min(...placed.map((p) => p.y));
    const maxX = Math.max(...placed.map((p) => p.x + p.width + stackExtraFor(p)));
    const maxY = Math.max(...placed.map((p) => p.y + p.height + stackExtraFor(p)));

    if (scopeKey === ROOT_KEY) {
      const originX = 60;
      const originY = 60;
      const shifted = placed.map((p) => ({
        ...p,
        x: roundGrid(p.x - minX + originX, grid),
        y: roundGrid(p.y - minY + originY, grid),
      }));
      childrenRelative.set(scopeKey, shifted);
      return {
        width: maxX - minX,
        height: maxY - minY,
      };
    }

    // Interior group header pills span y + 8..32, and stacked children show a badge at y - 10
    const hasChildGroups = directGroups.length > 0;
    const padTop = hasChildGroups ? 58 : 52;
    const padSide = 44;
    const padBottom = 44;

    const shifted = placed.map((p) => ({
      ...p,
      x: roundGrid(p.x - minX + padSide, grid),
      y: roundGrid(p.y - minY + padTop, grid),
    }));
    childrenRelative.set(scopeKey, shifted);

    const contentW = maxX - minX;
    const contentH = maxY - minY;
    const boxW = Math.max(200, ceilGrid(contentW + padSide * 2, grid));
    const boxH = Math.max(140, ceilGrid(contentH + padTop + padBottom, grid));
    // Keep unused variable itemByKey cleanly referenced if needed; avoid lint warning
    void itemByKey;
    return { width: boxW, height: boxH };
  };

  layoutScope(ROOT_KEY);

  // 8. Flatten recursive relative offsets to absolute world coordinates
  const absGroupPos = new Map<string, { x: number; y: number; width: number; height: number }>();
  const absNodePos = new Map<string, { x: number; y: number; width: number; height: number }>();
  const absTextPos = new Map<string, { x: number; y: number; width: number; height: number }>();

  const propagate = (scopeKey: string, offsetX: number, offsetY: number) => {
    const boxes = childrenRelative.get(scopeKey) ?? [];
    for (const box of boxes) {
      const absX = offsetX + box.x;
      const absY = offsetY + box.y;
      if (box.kind === 'group') {
        absGroupPos.set(box.id, { x: absX, y: absY, width: box.width, height: box.height });
        propagate(box.id, absX, absY);
      } else if (box.kind === 'node') {
        absNodePos.set(box.id, { x: absX, y: absY, width: box.width, height: box.height });
      } else {
        absTextPos.set(box.id, { x: absX, y: absY, width: box.width, height: box.height });
      }
    }
  };

  propagate(ROOT_KEY, 0, 0);

  const nextGroups: InfraGroup[] = sortGroupsRespectingNesting(
    doc.groups.map((g) => {
      const pos = absGroupPos.get(g.id);
      return pos ? { ...g, ...pos } : g;
    })
  );

  const nextNodes: InfraNode[] = doc.nodes.map((n) => {
    const pos = absNodePos.get(n.id);
    return pos ? { ...n, ...pos } : n;
  });

  const nextTexts: InfraText[] = doc.texts.map((t) => {
    const pos = absTextPos.get(t.id);
    return pos ? { ...t, ...pos } : t;
  });

  const laidOutDoc: DiagramDocument = {
    ...doc,
    groups: nextGroups,
    nodes: nextNodes,
    texts: nextTexts,
  };

  if (!updateAnchors) {
    return laidOutDoc;
  }

  const nextEdges: InfraEdge[] = laidOutDoc.edges.map((edge) => {
    const src = resolveEdgeEndpoint(laidOutDoc, edge.sourceId, edge.sourceKind);
    const tgt = resolveEdgeEndpoint(laidOutDoc, edge.targetId, edge.targetKind);
    if (!src || !tgt) return edge;

    const { sourceAnchor, targetAnchor } = pickBestAnchorPair(src, tgt);
    const scx = src.x + src.width / 2;
    const scy = src.y + src.height / 2;
    const tcx = tgt.x + tgt.width / 2;
    const tcy = tgt.y + tgt.height / 2;
    const alignedStraight =
      Math.abs(scy - tcy) <= 24 || Math.abs(scx - tcx) <= 24;

    return {
      ...edge,
      sourceAnchor,
      targetAnchor,
      routing: alignedStraight ? 'straight' : 'curved',
    };
  });

  return {
    ...laidOutDoc,
    edges: nextEdges,
  };
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return Boolean(val && typeof val === 'object' && !Array.isArray(val));
}

export function computeSafeNodeWidth(label: string, baseWidth = DEFAULT_NODE_WIDTH): number {
  if (label.length <= 22) return baseWidth;
  const needed = Math.ceil((label.length * 6.5 + 76) / GRID_SIZE) * GRID_SIZE;
  return Math.max(baseWidth, needed);
}

/**
 * Hydrates a semantic InfraSketch JSON (which may omit x, y, width, height, seed,
 * iconKey, provider, colorTheme, or edge anchors) using catalog defaults and runs
 * `autoLayoutDiagram` to produce a valid, strict-clean v2 document.
 */
export function hydrateAndLayoutSemanticSpec(
  raw: unknown,
  options: AutoLayoutOptions = {}
): { ok: true; doc: DiagramDocument } | { ok: false; error: string } {
  if (!isPlainObject(raw)) {
    return { ok: false, error: 'Input must be a JSON object.' };
  }
  if (!Array.isArray(raw.nodes) || !Array.isArray(raw.edges)) {
    return { ok: false, error: 'Input JSON must include "nodes" and "edges" arrays.' };
  }

  const catalogCompById = new Map(CATALOG_COMPONENTS.map((c) => [c.id, c]));
  const catalogGrpByKind = new Map(CATALOG_GROUPS.map((g) => [g.kind, g]));
  let seedCounter = 1001;

  const rawGroups = Array.isArray(raw.groups) ? raw.groups.filter(isPlainObject) : [];
  const groups: InfraGroup[] = rawGroups.map((g, idx) => {
    const kind: GroupKind = VALID_GROUP_KINDS.has(g.kind as GroupKind)
      ? (g.kind as GroupKind)
      : 'vpc';
    const def = catalogGrpByKind.get(kind);
    const stackCount = normalizeStackCount(typeof g.stackCount === 'number' ? g.stackCount : undefined);
    const layout =
      VALID_GROUP_LAYOUTS.has(g.layout as GroupLayoutMode) && g.layout !== 'free'
        ? (g.layout as GroupLayoutMode)
        : undefined;
    const collapsed = g.collapsed === true ? true : undefined;
    return {
      id: typeof g.id === 'string' && g.id.trim() ? g.id.trim() : `grp-${idx + 1}`,
      kind,
      label: typeof g.label === 'string' && g.label.trim() ? g.label.trim() : (def?.label ?? 'VPC Network'),
      meta: typeof g.meta === 'string' ? g.meta : '',
      x: typeof g.x === 'number' && Number.isFinite(g.x) ? g.x : 0,
      y: typeof g.y === 'number' && Number.isFinite(g.y) ? g.y : 0,
      width:
        typeof g.width === 'number' && Number.isFinite(g.width) && g.width >= 160
          ? g.width
          : (def?.defaultWidth ?? 360),
      height:
        typeof g.height === 'number' && Number.isFinite(g.height) && g.height >= 120
          ? g.height
          : (def?.defaultHeight ?? 240),
      colorTheme: VALID_THEMES.has(g.colorTheme as ColorTheme)
        ? (g.colorTheme as ColorTheme)
        : (def?.colorTheme ?? 'indigo'),
      seed: typeof g.seed === 'number' && Number.isFinite(g.seed) ? g.seed : seedCounter++,
      ...(stackCount > 1 ? { stackCount } : {}),
      ...(layout ? { layout } : {}),
      ...(collapsed ? { collapsed } : {}),
      parentId: typeof g.parentId === 'string' && g.parentId.trim() ? g.parentId.trim() : undefined,
      locked: Boolean(g.locked),
    };
  });

  const nodes: InfraNode[] = raw.nodes.filter(isPlainObject).map((n, idx) => {
    const type = typeof n.type === 'string' && n.type.trim() ? n.type.trim() : 'server';
    const comp = catalogCompById.get(type);
    const label =
      typeof n.label === 'string' && n.label.trim() ? n.label.trim() : (comp?.label ?? type);
    const provider: Provider = VALID_PROVIDERS.has(n.provider as Provider)
      ? (n.provider as Provider)
      : (comp?.provider ?? 'generic');
    const iconKey =
      typeof n.iconKey === 'string' && ICON_PATHS[n.iconKey]
        ? n.iconKey
        : (comp?.iconKey ?? 'server');
    const colorTheme: ColorTheme = VALID_THEMES.has(n.colorTheme as ColorTheme)
      ? (n.colorTheme as ColorTheme)
      : (comp?.colorTheme ?? 'slate');
    const stackCount = normalizeStackCount(typeof n.stackCount === 'number' ? n.stackCount : undefined);

    return {
      id: typeof n.id === 'string' && n.id.trim() ? n.id.trim() : `node-${idx + 1}`,
      type,
      provider,
      label,
      sublabel: typeof n.sublabel === 'string' ? n.sublabel : (comp?.defaultSublabel ?? ''),
      iconKey,
      x: typeof n.x === 'number' && Number.isFinite(n.x) ? n.x : 0,
      y: typeof n.y === 'number' && Number.isFinite(n.y) ? n.y : 0,
      width:
        typeof n.width === 'number' && Number.isFinite(n.width) && n.width >= 110
          ? n.width
          : computeSafeNodeWidth(label, DEFAULT_NODE_WIDTH),
      height:
        typeof n.height === 'number' && Number.isFinite(n.height) && n.height >= 60
          ? n.height
          : DEFAULT_NODE_HEIGHT,
      colorTheme,
      seed: typeof n.seed === 'number' && Number.isFinite(n.seed) ? n.seed : seedCounter++,
      ...(stackCount > 1 ? { stackCount } : {}),
      parentId: typeof n.parentId === 'string' && n.parentId.trim() ? n.parentId.trim() : undefined,
      locked: Boolean(n.locked),
    };
  });

  const rawTexts = Array.isArray(raw.texts) ? raw.texts.filter(isPlainObject) : [];
  const texts: InfraText[] = rawTexts.map((t, idx) => ({
    id: typeof t.id === 'string' && t.id.trim() ? t.id.trim() : `txt-${idx + 1}`,
    text: typeof t.text === 'string' ? t.text : 'Catatan',
    variant: t.variant === 'text' ? 'text' : 'note',
    x: typeof t.x === 'number' && Number.isFinite(t.x) ? t.x : 0,
    y: typeof t.y === 'number' && Number.isFinite(t.y) ? t.y : 0,
    width:
      typeof t.width === 'number' && Number.isFinite(t.width) && t.width >= 100
        ? t.width
        : DEFAULT_TEXT_WIDTH,
    height:
      typeof t.height === 'number' && Number.isFinite(t.height) && t.height >= 44
        ? t.height
        : DEFAULT_TEXT_HEIGHT,
    colorTheme: VALID_THEMES.has(t.colorTheme as ColorTheme) ? (t.colorTheme as ColorTheme) : 'amber',
    seed: typeof t.seed === 'number' && Number.isFinite(t.seed) ? t.seed : seedCounter++,
    parentId: typeof t.parentId === 'string' && t.parentId.trim() ? t.parentId.trim() : undefined,
    locked: Boolean(t.locked),
  }));

  const groupIds = new Set(groups.map((g) => g.id));
  const nodeIds = new Set(nodes.map((n) => n.id));

  const edges: InfraEdge[] = raw.edges
    .filter(isPlainObject)
    .map((e, idx): InfraEdge | null => {
      const sourceId = typeof e.sourceId === 'string' ? e.sourceId.trim() : '';
      const targetId = typeof e.targetId === 'string' ? e.targetId.trim() : '';
      if (!sourceId || !targetId) return null;

      const sourceKind: EndpointKind =
        e.sourceKind === 'group' || (!nodeIds.has(sourceId) && groupIds.has(sourceId))
          ? 'group'
          : 'node';
      const targetKind: EndpointKind =
        e.targetKind === 'group' || (!nodeIds.has(targetId) && groupIds.has(targetId))
          ? 'group'
          : 'node';

      const srcOk = sourceKind === 'group' ? groupIds.has(sourceId) : nodeIds.has(sourceId);
      const tgtOk = targetKind === 'group' ? groupIds.has(targetId) : nodeIds.has(targetId);
      if (!srcOk || !tgtOk) return null;
      if (sourceKind === targetKind && sourceId === targetId) return null;

      return {
        id: typeof e.id === 'string' && e.id.trim() ? e.id.trim() : `edge-${idx + 1}`,
        sourceId,
        sourceKind,
        sourceAnchor: VALID_ANCHORS.has(e.sourceAnchor as AnchorSide)
          ? (e.sourceAnchor as AnchorSide)
          : 'right',
        targetId,
        targetKind,
        targetAnchor: VALID_ANCHORS.has(e.targetAnchor as AnchorSide)
          ? (e.targetAnchor as AnchorSide)
          : 'left',
        label: typeof e.label === 'string' ? e.label : '',
        lineStyle: e.lineStyle === 'dashed' ? 'dashed' : 'solid',
        routing: VALID_ROUTINGS.has(e.routing as EdgeRouting) ? (e.routing as EdgeRouting) : 'curved',
        arrowHead: VALID_ARROWS.has(e.arrowHead as ArrowHeadMode)
          ? (e.arrowHead as ArrowHeadMode)
          : 'end',
        colorTheme: VALID_THEMES.has(e.colorTheme as ColorTheme)
          ? (e.colorTheme as ColorTheme)
          : 'slate',
        seed: typeof e.seed === 'number' && Number.isFinite(e.seed) ? e.seed : seedCounter++,
        ...(e.animated === true ? { animated: true } : {}),
      };
    })
    .filter((e): e is InfraEdge => e !== null);

  const hydrated: DiagramDocument = {
    version: 2,
    title:
      typeof raw.title === 'string' && raw.title.trim()
        ? raw.title.trim()
        : 'Laid-Out Architecture',
    updatedAt:
      typeof raw.updatedAt === 'string' && raw.updatedAt.trim()
        ? raw.updatedAt
        : new Date().toISOString(),
    groups,
    nodes,
    texts,
    edges,
  };

  return { ok: true, doc: autoLayoutDiagram(hydrated, options) };
}
