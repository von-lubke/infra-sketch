import { describe, expect, it } from 'vitest';
import { ARCHITECTURE_TEMPLATES } from '../data/templates';
import { buildClipboardEnvelope, pasteClipboardEnvelope } from '../utils/diagramOps';
import { buildStencil, parseStencils } from './stencilStorage';

describe('stencil storage', () => {
  it('round-trips a nested K8s pod selection and re-inserts it with fresh ids', () => {
    const doc = ARCHITECTURE_TEMPLATES[1].build();
    const envelope = buildClipboardEnvelope(doc, [{ kind: 'group', id: 'grp-order-pod' }])!;
    const stencil = buildStencil('  Pod + Sidecar  ', envelope);
    expect(stencil.name).toBe('Pod + Sidecar');
    expect(stencil.groupCount).toBe(1);
    expect(stencil.nodeCount).toBe(2);

    const restored = parseStencils(JSON.stringify([stencil]));
    expect(restored).toHaveLength(1);
    expect(restored[0].envelope.groups[0].stackCount).toBe(4);
    expect(restored[0].envelope.groups[0].layout).toBe('hstack');

    const empty = { ...doc, groups: [], nodes: [], edges: [], texts: [] };
    const { nextDoc, pastedSelection } = pasteClipboardEnvelope(empty, restored[0].envelope, { x: 0, y: 0 });
    expect(nextDoc.groups).toHaveLength(1);
    expect(nextDoc.nodes).toHaveLength(2);
    expect(nextDoc.groups[0].id).not.toBe('grp-order-pod');
    expect(nextDoc.nodes.every((n) => n.parentId === nextDoc.groups[0].id)).toBe(true);
    expect(pastedSelection).toHaveLength(3);
  });

  it('ignores malformed storage payloads', () => {
    expect(parseStencils(null)).toEqual([]);
    expect(parseStencils('not json')).toEqual([]);
    expect(parseStencils('[{"id":1}]')).toEqual([]);
  });
});
