import { describe, expect, it } from 'vitest';
import { ARCHITECTURE_TEMPLATES } from '../data/templates';
import type { DiagramDocument } from '../types/diagram';
import { reparentElement } from './diagramOps';
import { validateDiagramJson } from './diagramValidation';
import { computeDiagramBounds } from './geometry';
import {
  applyGroupStackLayouts,
  COLLAPSED_GROUP_HEIGHT,
  getVisibleDiagramState,
} from './groupLayout';

function makeNestedK8sDoc(): DiagramDocument {
  return {
    version: 2,
    title: 'Nested K8s Test',
    updatedAt: '2026-12-13T00:00:00.000Z',
    groups: [
      {
        id: 'g-ns',
        kind: 'k8s-namespace',
        label: 'Namespace: prod',
        meta: 'prod',
        x: 300,
        y: 60,
        width: 500,
        height: 400,
        colorTheme: 'indigo',
        seed: 1,
        layout: 'vstack',
      },
      {
        id: 'g-pod',
        kind: 'k8s-pod-box',
        label: 'Order Pod',
        meta: 'Deployment',
        x: 340,
        y: 120,
        width: 300,
        height: 200,
        colorTheme: 'sky',
        seed: 2,
        stackCount: 3,
        layout: 'hstack',
        parentId: 'g-ns',
      },
    ],
    nodes: [
      {
        id: 'n-client',
        type: 'client',
        provider: 'generic',
        label: 'Client',
        sublabel: 'HTTPS',
        iconKey: 'client',
        x: 40,
        y: 180,
        width: 184,
        height: 76,
        colorTheme: 'slate',
        seed: 3,
      },
      {
        id: 'n-app',
        type: 'k8s-container',
        provider: 'k8s',
        label: 'app',
        sublabel: 'v1',
        iconKey: 'container',
        x: 360,
        y: 160,
        width: 150,
        height: 68,
        colorTheme: 'sky',
        seed: 4,
        parentId: 'g-pod',
      },
      {
        id: 'n-sidecar',
        type: 'k8s-container',
        provider: 'k8s',
        label: 'envoy',
        sublabel: 'sidecar',
        iconKey: 'firewall',
        x: 360,
        y: 160, // intentionally overlapping before stack layout runs
        width: 150,
        height: 68,
        colorTheme: 'violet',
        seed: 5,
        parentId: 'g-pod',
      },
      {
        id: 'n-worker',
        type: 'k8s-pod',
        provider: 'k8s',
        label: 'Worker',
        sublabel: 'Async',
        iconKey: 'container',
        x: 340,
        y: 260,
        width: 184,
        height: 76,
        colorTheme: 'indigo',
        seed: 6,
        parentId: 'g-ns',
      },
    ],
    texts: [],
    edges: [
      {
        id: 'e-ext',
        sourceId: 'n-client',
        sourceKind: 'node',
        sourceAnchor: 'right',
        targetId: 'n-app',
        targetKind: 'node',
        targetAnchor: 'left',
        label: 'HTTPS',
        lineStyle: 'solid',
        routing: 'curved',
        arrowHead: 'end',
        colorTheme: 'indigo',
        seed: 10,
      },
      {
        id: 'e-internal',
        sourceId: 'n-app',
        sourceKind: 'node',
        sourceAnchor: 'right',
        targetId: 'n-sidecar',
        targetKind: 'node',
        targetAnchor: 'left',
        label: 'localhost',
        lineStyle: 'dashed',
        routing: 'straight',
        arrowHead: 'both',
        colorTheme: 'slate',
        seed: 11,
      },
    ],
  };
}

describe('groupLayout (auto-stack, collapse, reparent)', () => {
  it('arranges nested hstack inside vstack bottom-up with zero validation warnings', () => {
    const doc = makeNestedK8sDoc();
    const stacked = applyGroupStackLayouts(doc);

    const app = stacked.nodes.find((n) => n.id === 'n-app')!;
    const sidecar = stacked.nodes.find((n) => n.id === 'n-sidecar')!;
    const pod = stacked.groups.find((g) => g.id === 'g-pod')!;
    const worker = stacked.nodes.find((n) => n.id === 'n-worker')!;
    const ns = stacked.groups.find((g) => g.id === 'g-ns')!;

    // hstack inside g-pod places sidecar strictly to the right of app at same y
    expect(sidecar.x).toBeGreaterThanOrEqual(app.x + app.width + 20);
    expect(sidecar.y).toBe(app.y);
    // vstack inside g-ns places worker strictly below g-pod (including stackCount offset)
    expect(worker.y).toBeGreaterThanOrEqual(pod.y + pod.height + 20);
    // Outer ns expands cleanly to contain both g-pod and worker
    expect(ns.width).toBeGreaterThanOrEqual(pod.width + 56);
    expect(ns.height).toBeGreaterThanOrEqual(worker.y + worker.height - ns.y + 20);

    const val = validateDiagramJson(JSON.stringify(stacked));
    expect(val.ok).toBe(true);
    expect(val.errors).toEqual([]);
    expect(val.warnings).toEqual([]);
  });

  it('supports grid layout mode for 4 child nodes without overlaps', () => {
    const doc = makeNestedK8sDoc();
    doc.groups = [{ ...doc.groups[0], id: 'g-grid', layout: 'grid', parentId: undefined }];
    doc.nodes = [0, 1, 2, 3].map((i) => ({
      ...doc.nodes[1],
      id: `n-${i}`,
      label: `Pod ${i}`,
      x: 320,
      y: 120,
      parentId: 'g-grid',
    }));
    doc.edges = [];

    const laid = applyGroupStackLayouts(doc);
    // 2x2 grid: n-0 and n-1 share row 0, n-2 and n-3 share row 1
    expect(laid.nodes[0].y).toBe(laid.nodes[1].y);
    expect(laid.nodes[2].y).toBe(laid.nodes[3].y);
    expect(laid.nodes[2].y).toBeGreaterThan(laid.nodes[0].y + laid.nodes[0].height);
    expect(laid.nodes[1].x).toBeGreaterThan(laid.nodes[0].x + laid.nodes[0].width);

    const val = validateDiagramJson(JSON.stringify(laid));
    expect(val.ok).toBe(true);
    expect(val.warnings).toEqual([]);
  });

  it('hides descendants and internal edges on collapse while redirecting external edges to the collapsed group', () => {
    const doc = applyGroupStackLayouts(makeNestedK8sDoc());
    // Collapse inner g-pod
    doc.groups = doc.groups.map((g) => (g.id === 'g-pod' ? { ...g, collapsed: true } : g));

    const vis = getVisibleDiagramState(doc);
    expect(vis.hiddenNodeIds.has('n-app')).toBe(true);
    expect(vis.hiddenNodeIds.has('n-sidecar')).toBe(true);
    expect(vis.hiddenNodeIds.has('n-worker')).toBe(false);

    // Internal edge (n-app -> n-sidecar) must be hidden; external edge (n-client -> n-app) redirects to g-pod
    expect(vis.visibleEdges).toHaveLength(1);
    expect(vis.visibleEdges[0].edge.id).toBe('e-ext');
    expect(vis.visibleEdges[0].targetKind).toBe('group');
    expect(vis.visibleEdges[0].targetId).toBe('g-pod');
    expect(vis.visibleEdges[0].redirected).toBe(true);
    expect(vis.visibleEdges[0].targetBox.height).toBe(COLLAPSED_GROUP_HEIGHT);
    expect(vis.groupSummaries.get('g-pod')?.label).toBe('2 komponen');

    // Now also collapse outer g-ns -> g-pod becomes hidden and e-ext redirects to outermost g-ns
    doc.groups = doc.groups.map((g) => (g.id === 'g-ns' ? { ...g, collapsed: true } : g));
    const outerVis = getVisibleDiagramState(doc);
    expect(outerVis.hiddenGroupIds.has('g-pod')).toBe(true);
    expect(outerVis.visibleEdges).toHaveLength(1);
    expect(outerVis.visibleEdges[0].targetId).toBe('g-ns');
    expect(outerVis.groupSummaries.get('g-ns')?.label).toBe('3 komponen · 1 grup');

    // Bounds shrink to match collapsed height
    const bounds = computeDiagramBounds(doc);
    expect(bounds).not.toBeNull();
    expect(bounds!.height).toBeLessThan(260);
  });

  it('reparents elements safely, blocks cycles, and expands free containers or auto-stacks', () => {
    const doc = ARCHITECTURE_TEMPLATES[1].build(); // microservices-k8s (grp-order-pod has layout: hstack)
    // Attempt invalid cycle: move grp-k8s inside its descendant grp-order-pod -> no-op
    const cyclic = reparentElement(doc, 'group', 'grp-k8s', 'grp-order-pod');
    expect(cyclic).toBe(doc);

    // Move ms-payment into grp-order-pod (hstack) -> auto-stacks horizontally inside grp-order-pod
    const moved = reparentElement(doc, 'node', 'ms-payment', 'grp-order-pod');
    const podChildren = moved.nodes.filter((n) => n.parentId === 'grp-order-pod');
    expect(podChildren).toHaveLength(3);
    const ys = new Set(podChildren.map((n) => n.y));
    expect(ys.size).toBe(1); // all aligned on same row by hstack

    // Move ms-payment back out to root
    const unnested = reparentElement(moved, 'node', 'ms-payment', undefined);
    expect(unnested.nodes.find((n) => n.id === 'ms-payment')?.parentId).toBeUndefined();
  });
});
