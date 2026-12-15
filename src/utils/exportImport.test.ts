import { describe, expect, it } from 'vitest';
import { ARCHITECTURE_TEMPLATES } from '../data/templates';
import {
  buildDiagramSvgString,
  extractDiagramJsonFromSvg,
  parseAndValidateDiagramJson,
} from './exportImport';

describe('exportImport', () => {
  it('migrates v1 JSON documents to v2, infers containment, deduplicates IDs, and removes self-loops', () => {
    const legacyV1 = JSON.stringify({
      version: 1,
      title: 'Legacy <Diagram> & Co',
      groups: [
        { id: 'dup', kind: 'vpc', label: 'VPC', meta: '10.0.0.0/16', x: 0, y: 0, width: 400, height: 300 },
      ],
      nodes: [
        { id: 'dup-node', type: 'server', provider: 'aws', label: 'App 1', x: 50, y: 50, width: 168, height: 76 },
        { id: 'dup-node', type: 'database', provider: 'aws', label: 'App 2', x: 500, y: 50, width: 168, height: 76 },
      ],
      edges: [
        {
          id: 'e1',
          sourceId: 'dup-node',
          targetId: 'dup-node',
          curveType: 'straight',
          bidirectional: true,
          label: 'self-loop',
        },
        {
          id: 'e2',
          sourceId: 'dup-node',
          targetId: 'missing',
          label: 'dangling',
        },
      ],
    });

    const parsed = parseAndValidateDiagramJson(legacyV1);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    expect(parsed.doc.version).toBe(2);
    expect(parsed.doc.nodes).toHaveLength(2);
    expect(new Set(parsed.doc.nodes.map((n) => n.id)).size).toBe(2);
    expect(parsed.doc.nodes[0].parentId).toBe('dup');
    expect(parsed.doc.nodes[1].parentId).toBeUndefined();
    expect(parsed.doc.edges).toHaveLength(0);
  });

  it('rejects malformed JSON cleanly', () => {
    const bad = parseAndValidateDiagramJson('{invalid');
    expect(bad.ok).toBe(false);
  });

  it('builds valid standalone SVG with XML-escaped labels', () => {
    const doc = ARCHITECTURE_TEMPLATES[0].build();
    doc.nodes[0].label = 'Auth & <Gateway>';
    const res = buildDiagramSvgString(doc, { background: 'white', padding: 24, selectionOnly: false });
    expect(res).not.toBeNull();
    expect(res!.svg.startsWith('<svg ')).toBe(true);
    expect(res!.svg).toContain('Auth &amp; &lt;Gateway&gt;');
    expect(res!.svg.endsWith('</svg>')).toBe(true);

    // Embedded editable metadata round-trip
    const extracted = extractDiagramJsonFromSvg(res!.svg);
    expect(extracted).not.toBeNull();
    const reparsed = parseAndValidateDiagramJson(extracted!);
    expect(reparsed.ok).toBe(true);
    if (reparsed.ok) {
      expect(reparsed.doc.title).toBe(doc.title);
      expect(reparsed.doc.nodes).toHaveLength(doc.nodes.length);
      expect(reparsed.doc.nodes[0].label).toBe('Auth & <Gateway>');
    }
  });

  it('omits SVG metadata when embedDocument is false', () => {
    const doc = ARCHITECTURE_TEMPLATES[0].build();
    const res = buildDiagramSvgString(doc, {
      background: 'white',
      padding: 24,
      selectionOnly: false,
      embedDocument: false,
    });
    expect(res).not.toBeNull();
    expect(extractDiagramJsonFromSvg(res!.svg)).toBeNull();
  });

  it('renders stack badges and preserves stackCount & new group kinds across SVG metadata round-trip', () => {
    const doc = ARCHITECTURE_TEMPLATES[1].build(); // microservices-k8s
    const res = buildDiagramSvgString(doc, { background: 'white', padding: 24, selectionOnly: false });
    expect(res).not.toBeNull();
    expect(res!.svg).toContain('×3');
    expect(res!.svg).toContain('×4');
    expect(res!.svg).toContain('×2');

    const extracted = extractDiagramJsonFromSvg(res!.svg);
    expect(extracted).not.toBeNull();
    const reparsed = parseAndValidateDiagramJson(extracted!);
    expect(reparsed.ok).toBe(true);
    if (reparsed.ok) {
      expect(reparsed.doc.groups.some((g) => g.kind === 'k8s-namespace')).toBe(true);
      expect(reparsed.doc.groups.find((g) => g.id === 'grp-order-pod')?.stackCount).toBe(4);
      expect(reparsed.doc.groups.find((g) => g.id === 'grp-order-pod')?.layout).toBe('hstack');
      expect(reparsed.doc.nodes.find((n) => n.id === 'ms-auth')?.stackCount).toBe(3);
    }

    // Collapsed container renders summary, hides children in SVG, and preserves collapsed flag in metadata
    const collapsedDoc = ARCHITECTURE_TEMPLATES[1].build();
    collapsedDoc.groups = collapsedDoc.groups.map((g) =>
      g.id === 'grp-order-pod' ? { ...g, collapsed: true } : g
    );
    const collapsedSvg = buildDiagramSvgString(collapsedDoc, {
      background: 'white',
      padding: 24,
      selectionOnly: false,
    });
    expect(collapsedSvg).not.toBeNull();
    expect(collapsedSvg!.svg).toContain('2 komponen');
    expect(collapsedSvg!.svg).not.toContain('>order-api<');
    const extractedCollapsed = extractDiagramJsonFromSvg(collapsedSvg!.svg);
    const reparsedCollapsed = parseAndValidateDiagramJson(extractedCollapsed!);
    expect(reparsedCollapsed.ok).toBe(true);
    if (reparsedCollapsed.ok) {
      expect(reparsedCollapsed.doc.groups.find((g) => g.id === 'grp-order-pod')?.collapsed).toBe(true);
    }
  });

  it('animates flagged edges in SVG export and preserves the flag through metadata', () => {
    const doc = ARCHITECTURE_TEMPLATES[1].build();
    expect(doc.edges.filter((e) => e.animated)).toHaveLength(2);
    const res = buildDiagramSvgString(doc, { background: 'white', padding: 24, selectionOnly: false });
    expect(res).not.toBeNull();
    expect(res!.svg.match(/attributeName="stroke-dashoffset"/g)).toHaveLength(2);

    const reparsed = parseAndValidateDiagramJson(extractDiagramJsonFromSvg(res!.svg)!);
    expect(reparsed.ok).toBe(true);
    if (reparsed.ok) {
      expect(reparsed.doc.edges.filter((e) => e.animated).map((e) => e.id).sort()).toEqual(['ms-e5', 'ms-e6']);
    }
  });
});
