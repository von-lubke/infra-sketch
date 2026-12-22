import { describe, expect, it } from 'vitest';
import { ARCHITECTURE_TEMPLATES } from '../data/templates';
import { validateDiagramJson } from './diagramValidation';
import {
  collapseReplicaPool,
  expandGroupReplicas,
  expandNodeReplicas,
  getReplicaPoolCount,
  MAX_EXPANDED_REPLICAS,
} from './replicaExpand';

describe('replicaExpand', () => {
  it('expands a stacked node (Auth Service ×3) into neatly arranged replicas and packs it back cleanly', () => {
    const doc = ARCHITECTURE_TEMPLATES[1].build(); // microservices-k8s: ms-auth has stackCount: 3
    const expanded = expandNodeReplicas(doc, 'ms-auth');
    expect(expanded.ok).toBe(true);
    if (!expanded.ok) return;

    expect(expanded.count).toBe(3);
    expect(expanded.focusKind).toBe('group');
    const pool = expanded.doc.groups.find((g) => g.id === expanded.focusId)!;
    expect(pool.replicaPool).toEqual({ sourceKind: 'node' });
    expect(pool.layout).toBe('hstack');
    expect(pool.parentId).toBe('grp-k8s-ns');
    expect(getReplicaPoolCount(expanded.doc, pool)).toBe(3);

    const replicas = expanded.doc.nodes.filter((n) => n.parentId === pool.id);
    expect(replicas).toHaveLength(3);
    expect(replicas.map((r) => r.label)).toEqual([
      'Auth Service #1',
      'Auth Service #2',
      'Auth Service #3',
    ]);
    // Replicas must be placed side-by-side without overlapping
    expect(replicas[1].x).toBeGreaterThanOrEqual(replicas[0].x + replicas[0].width + 20);
    expect(replicas[2].x).toBeGreaterThanOrEqual(replicas[1].x + replicas[1].width + 20);

    // Incoming edge from K8s Ingress is redirected to the pool group
    expect(
      expanded.doc.edges.some((e) => e.targetKind === 'group' && e.targetId === pool.id)
    ).toBe(true);

    // Expanded document validates with zero errors
    const valExpanded = validateDiagramJson(JSON.stringify(expanded.doc));
    expect(valExpanded.ok).toBe(true);
    expect(valExpanded.errors).toEqual([]);

    // Now pack back into a single stacked node
    const collapsed = collapseReplicaPool(expanded.doc, pool.id);
    expect(collapsed.ok).toBe(true);
    if (!collapsed.ok) return;

    expect(collapsed.focusKind).toBe('node');
    expect(collapsed.count).toBe(3);
    const restored = collapsed.doc.nodes.find((n) => n.id === collapsed.focusId)!;
    expect(restored.label).toBe('Auth Service');
    expect(restored.stackCount).toBe(3);
    expect(restored.parentId).toBe('grp-k8s-ns');
    expect(collapsed.doc.groups.find((g) => g.id === pool.id)).toBeUndefined();
    expect(
      collapsed.doc.edges.some((e) => e.targetKind === 'node' && e.targetId === restored.id)
    ).toBe(true);
  });

  it('expands a stacked multi-container pod group (Order Pod ×4) into a 2x2 grid of pod boxes and packs it back', () => {
    const doc = ARCHITECTURE_TEMPLATES[1].build(); // grp-order-pod has stackCount: 4, contains order-api & envoy-proxy
    const expanded = expandGroupReplicas(doc, 'grp-order-pod');
    expect(expanded.ok).toBe(true);
    if (!expanded.ok) return;

    expect(expanded.count).toBe(4);
    const pool = expanded.doc.groups.find((g) => g.id === expanded.focusId)!;
    expect(pool.replicaPool).toEqual({ sourceKind: 'group' });
    expect(pool.layout).toBe('grid');
    expect(getReplicaPoolCount(expanded.doc, pool)).toBe(4);

    const podReplicas = expanded.doc.groups.filter((g) => g.parentId === pool.id);
    expect(podReplicas).toHaveLength(4);
    expect(podReplicas.map((g) => g.label)).toEqual([
      'Order Pod #1',
      'Order Pod #2',
      'Order Pod #3',
      'Order Pod #4',
    ]);

    // Each cloned pod box retains its 2 internal containers (order-api + envoy-proxy)
    for (const pod of podReplicas) {
      const innerNodes = expanded.doc.nodes.filter((n) => n.parentId === pod.id);
      expect(innerNodes).toHaveLength(2);
    }

    // Expanded document validates with zero errors and zero overlaps/containment issues
    const valExpanded = validateDiagramJson(JSON.stringify(expanded.doc));
    expect(valExpanded.ok).toBe(true);
    expect(valExpanded.errors).toEqual([]);

    // Collapse back to a single stacked Order Pod ×4 with its 2 internal containers intact
    const collapsed = collapseReplicaPool(expanded.doc, pool.id);
    expect(collapsed.ok).toBe(true);
    if (!collapsed.ok) return;

    expect(collapsed.focusKind).toBe('group');
    expect(collapsed.count).toBe(4);
    const restoredPod = collapsed.doc.groups.find((g) => g.id === collapsed.focusId)!;
    expect(restoredPod.label).toBe('Order Pod');
    expect(restoredPod.stackCount).toBe(4);
    expect(restoredPod.parentId).toBe('grp-k8s-ns');
    expect(collapsed.doc.nodes.filter((n) => n.parentId === restoredPod.id)).toHaveLength(2);
    expect(collapsed.doc.groups.find((g) => g.id === pool.id)).toBeUndefined();
  });

  it('clamps huge stackCount safely to MAX_EXPANDED_REPLICAS', () => {
    const doc = ARCHITECTURE_TEMPLATES[1].build();
    doc.nodes = doc.nodes.map((n) => (n.id === 'ms-auth' ? { ...n, stackCount: 25 } : n));
    const res = expandNodeReplicas(doc, 'ms-auth');
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.count).toBe(MAX_EXPANDED_REPLICAS);
    expect(res.clamped).toBe(true);
    expect(res.originalCount).toBe(25);
  });
});
