import { describe, expect, it } from 'vitest';
import { ARCHITECTURE_TEMPLATES } from '../data/templates';
import {
  alignSelection,
  applyCopiedStyle,
  buildClipboardEnvelope,
  cloneElements,
  deleteSelection,
  distributeSelection,
  extractCopiedStyle,
  nudgeSelection,
  parseClipboardEnvelope,
  pasteClipboardEnvelope,
  reconcileContainment,
  reorderSelection,
  reparentElement,
} from './diagramOps';

describe('diagramOps', () => {
  it('clones multi-selected nodes along with connecting edges (Ctrl+Drag / Ctrl+D)', () => {
    const doc = ARCHITECTURE_TEMPLATES[0].build();
    const sel = [
      { kind: 'node' as const, id: 'node-lb' },
      { kind: 'node' as const, id: 'node-app-1' },
    ];
    const { nextDoc, clonedSelection } = cloneElements(doc, sel, { x: 40, y: 50 });

    expect(nextDoc.nodes.length).toBe(doc.nodes.length + 2);
    expect(clonedSelection).toHaveLength(2);
    // Edge between node-lb and node-app-1 (edge-4) should also be cloned
    expect(nextDoc.edges.length).toBe(doc.edges.length + 1);

    const clonedEdge = nextDoc.edges[nextDoc.edges.length - 1];
    expect(clonedEdge.sourceId).not.toBe('node-lb');
    expect(clonedEdge.targetId).not.toBe('node-app-1');
    expect(clonedSelection.some((s) => s.id === clonedEdge.sourceId)).toBe(true);
    expect(clonedSelection.some((s) => s.id === clonedEdge.targetId)).toBe(true);
  });

  it('clones group along with nested child groups, nodes, and internal edges', () => {
    const doc = ARCHITECTURE_TEMPLATES[0].build();
    const { nextDoc, clonedSelection } = cloneElements(
      doc,
      [{ kind: 'group', id: 'grp-vpc-main' }],
      { x: 100, y: 100 }
    );

    // 3 groups in three-tier (vpc + public + private) -> cloned 3 more
    expect(nextDoc.groups.length).toBe(doc.groups.length + 3);
    // 5 nodes inside VPC (lb, s3, app-1, app-2, db)
    expect(nextDoc.nodes.length).toBe(doc.nodes.length + 5);
    expect(clonedSelection).toHaveLength(1);
    expect(clonedSelection[0].kind).toBe('group');
  });

  it('serializes and pastes clipboard envelope with fresh IDs', () => {
    const doc = ARCHITECTURE_TEMPLATES[0].build();
    const env = buildClipboardEnvelope(doc, [{ kind: 'node', id: 'node-client' }]);
    expect(env).not.toBeNull();
    const parsed = parseClipboardEnvelope(JSON.stringify(env));
    expect(parsed).not.toBeNull();
    const { nextDoc, pastedSelection } = pasteClipboardEnvelope(doc, parsed!, { x: 20, y: 20 });
    expect(nextDoc.nodes.length).toBe(doc.nodes.length + 1);
    expect(pastedSelection[0].id).not.toBe('node-client');
  });

  it('nudges unlocked elements and skips locked ones', () => {
    const doc = ARCHITECTURE_TEMPLATES[0].build();
    doc.nodes[0].locked = true;
    const origX = doc.nodes[0].x;
    const nudged = nudgeSelection(doc, [{ kind: 'node', id: doc.nodes[0].id }], 20, 0);
    expect(nudged.nodes[0].x).toBe(origX);

    const moved = nudgeSelection(doc, [{ kind: 'node', id: doc.nodes[1].id }], 20, -10);
    expect(moved.nodes[1].x).toBe(doc.nodes[1].x + 20);
    expect(moved.nodes[1].y).toBe(doc.nodes[1].y - 10);
  });

  it('keeps child groups above parent groups when reordering', () => {
    const doc = ARCHITECTURE_TEMPLATES[0].build();
    const reordered = reorderSelection(doc, [{ kind: 'group', id: 'grp-vpc-main' }], 'front');
    const vpcIdx = reordered.groups.findIndex((g) => g.id === 'grp-vpc-main');
    const pubIdx = reordered.groups.findIndex((g) => g.id === 'grp-pub-sub');
    expect(vpcIdx).toBeLessThan(pubIdx);
  });

  it('copies and applies style properties across nodes', () => {
    const doc = ARCHITECTURE_TEMPLATES[0].build();
    const style = extractCopiedStyle(doc, { kind: 'node', id: 'node-cache' });
    expect(style?.colorTheme).toBe('rose');
    const updated = applyCopiedStyle(doc, [{ kind: 'node', id: 'node-client' }], style!);
    expect(updated.nodes.find((n) => n.id === 'node-client')?.colorTheme).toBe('rose');
  });

  it('aligns multi-selected items across modes, skips locked items, and moves group children without double-shift', () => {
    const doc = ARCHITECTURE_TEMPLATES[0].build();
    const sel = [
      { kind: 'node' as const, id: 'node-client' },
      { kind: 'group' as const, id: 'grp-pub-sub' },
      { kind: 'node' as const, id: 'node-lb' }, // child of grp-pub-sub -> must move rigidly with group
    ];

    const origGroup = doc.groups.find((g) => g.id === 'grp-pub-sub')!;
    const origLb = doc.nodes.find((n) => n.id === 'node-lb')!;
    const relOffsetY = origLb.y - origGroup.y;

    const alignedTop = alignSelection(doc, sel, 'top');
    const clientAfter = alignedTop.nodes.find((n) => n.id === 'node-client')!;
    const groupAfter = alignedTop.groups.find((g) => g.id === 'grp-pub-sub')!;
    const lbAfter = alignedTop.nodes.find((n) => n.id === 'node-lb')!;

    expect(clientAfter.y).toBe(groupAfter.y);
    expect(lbAfter.y - groupAfter.y).toBe(relOffsetY);

    // Locked items stay untouched
    const lockedDoc = ARCHITECTURE_TEMPLATES[0].build();
    lockedDoc.nodes[0].locked = true;
    const origLockedX = lockedDoc.nodes[0].x;
    const alignedLeft = alignSelection(
      lockedDoc,
      [
        { kind: 'node', id: lockedDoc.nodes[0].id },
        { kind: 'node', id: lockedDoc.nodes[1].id },
      ],
      'left'
    );
    expect(alignedLeft.nodes[0].x).toBe(origLockedX);
  });

  it('distributes 3 or more items evenly and no-ops for fewer than 3', () => {
    const doc = ARCHITECTURE_TEMPLATES[0].build();
    const n1 = { ...doc.nodes[0], id: 'd1', x: 0, y: 100, width: 100, height: 60, parentId: undefined };
    const n2 = { ...doc.nodes[0], id: 'd2', x: 140, y: 100, width: 100, height: 60, parentId: undefined };
    const n3 = { ...doc.nodes[0], id: 'd3', x: 400, y: 100, width: 100, height: 60, parentId: undefined };
    const testDoc = { ...doc, groups: [], nodes: [n1, n2, n3], edges: [], texts: [] };

    const noop = distributeSelection(
      testDoc,
      [
        { kind: 'node', id: 'd1' },
        { kind: 'node', id: 'd3' },
      ],
      'horizontal'
    );
    expect(noop).toBe(testDoc);

    const dist = distributeSelection(
      testDoc,
      [
        { kind: 'node', id: 'd1' },
        { kind: 'node', id: 'd2' },
        { kind: 'node', id: 'd3' },
      ],
      'horizontal'
    );
    expect(dist.nodes.find((n) => n.id === 'd1')!.x).toBe(0);
    expect(dist.nodes.find((n) => n.id === 'd2')!.x).toBe(200);
    expect(dist.nodes.find((n) => n.id === 'd3')!.x).toBe(400);
  });

  it('sorts parent groups before child groups when reconcileContainment nests an existing group and preserves stackCount on clone', () => {
    const doc = ARCHITECTURE_TEMPLATES[1].build(); // microservices-k8s with nested groups + stackCount
    const podGroup = doc.groups.find((g) => g.id === 'grp-order-pod')!;
    const nsGroup = doc.groups.find((g) => g.id === 'grp-k8s-ns')!;
    const clusterGroup = doc.groups.find((g) => g.id === 'grp-k8s')!;

    // Deliberately reverse group order and clear child parentId, then reconcile
    const reversed = {
      ...doc,
      groups: [
        { ...podGroup, parentId: undefined },
        nsGroup,
        clusterGroup,
      ],
    };
    const reconciled = reconcileContainment(reversed, [{ kind: 'group', id: 'grp-order-pod' }]);
    expect(reconciled.groups.find((g) => g.id === 'grp-order-pod')?.parentId).toBe('grp-k8s-ns');

    const clusterIdx = reconciled.groups.findIndex((g) => g.id === 'grp-k8s');
    const nsIdx = reconciled.groups.findIndex((g) => g.id === 'grp-k8s-ns');
    const podIdx = reconciled.groups.findIndex((g) => g.id === 'grp-order-pod');
    expect(clusterIdx).toBeLessThan(nsIdx);
    expect(nsIdx).toBeLessThan(podIdx);

    const { nextDoc } = cloneElements(doc, [{ kind: 'group', id: 'grp-order-pod' }], { x: 40, y: 40 });
    const clonedPodGroups = nextDoc.groups.filter((g) => g.kind === 'k8s-pod-box');
    expect(clonedPodGroups).toHaveLength(2);
    expect(clonedPodGroups.every((g) => g.stackCount === 4)).toBe(true);
  });

  it('skips locked elements on delete, selects top-level only on paste, and expands ancestors on reparent', () => {
    const doc = ARCHITECTURE_TEMPLATES[0].build();
    doc.nodes[0].locked = true;
    const afterDelete = deleteSelection(doc, [
      { kind: 'node', id: doc.nodes[0].id },
      { kind: 'node', id: doc.nodes[1].id },
    ]);
    expect(afterDelete.nodes.some((n) => n.id === doc.nodes[0].id)).toBe(true);
    expect(afterDelete.nodes.some((n) => n.id === doc.nodes[1].id)).toBe(false);

    // Pasting a VPC with nested children selects only the top-level VPC
    const vpcEnv = buildClipboardEnvelope(ARCHITECTURE_TEMPLATES[0].build(), [
      { kind: 'group', id: 'grp-vpc-main' },
    ]);
    const pasted = pasteClipboardEnvelope(ARCHITECTURE_TEMPLATES[0].build(), vpcEnv!, { x: 40, y: 40 });
    expect(pasted.pastedSelection).toHaveLength(1);
    expect(pasted.pastedSelection[0].kind).toBe('group');

    // Reparenting a tall stacked node into a nested subnet expands both subnet and outer VPC
    const k8sDoc = ARCHITECTURE_TEMPLATES[1].build();
    const tallStacked = {
      ...k8sDoc.nodes.find((n) => n.id === 'ms-payment')!,
      height: 400,
      stackCount: 3,
      parentId: undefined,
    };
    const prepDoc = {
      ...k8sDoc,
      nodes: k8sDoc.nodes.map((n) => (n.id === 'ms-payment' ? tallStacked : n)),
    };
    const moved = reparentElement(prepDoc, 'node', 'ms-payment', 'grp-k8s-ns');
    const ns = moved.groups.find((g) => g.id === 'grp-k8s-ns')!;
    const cluster = moved.groups.find((g) => g.id === 'grp-k8s')!;
    const movedNode = moved.nodes.find((n) => n.id === 'ms-payment')!;
    expect(ns.y + ns.height).toBeGreaterThanOrEqual(movedNode.y + movedNode.height + 10);
    expect(cluster.y + cluster.height).toBeGreaterThanOrEqual(ns.y + ns.height);
  });
});
