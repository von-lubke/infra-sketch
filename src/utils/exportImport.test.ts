import { describe, expect, it } from 'vitest';
import { ARCHITECTURE_TEMPLATES } from '../data/templates';
import { validateDiagramJson } from './diagramValidation';
import {
  attachDiagramMetadataToPngBlob,
  buildDiagramSvgString,
  extractDiagramJsonFromSvg,
  extractJsonFromPng,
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

  it('includes group descendants and strips dangling parents/edges for selectionOnly exports', () => {
    const doc = ARCHITECTURE_TEMPLATES[0].build(); // three-tier: grp-vpc-main contains subnets & nodes

    // 1. Selecting the VPC exports its nested subnets, nodes, and internal edges with zero validation errors
    const vpcExport = buildDiagramSvgString(
      doc,
      { background: 'white', padding: 24, selectionOnly: true },
      [{ kind: 'group', id: 'grp-vpc-main' }]
    );
    expect(vpcExport).not.toBeNull();
    const vpcJson = extractDiagramJsonFromSvg(vpcExport!.svg)!;
    const vpcVal = validateDiagramJson(vpcJson);
    expect(vpcVal.ok).toBe(true);
    expect(vpcVal.errors).toEqual([]);
    expect(vpcVal.normalizedDoc!.groups.map((g) => g.id)).toContain('grp-priv-sub');
    expect(vpcVal.normalizedDoc!.nodes.map((n) => n.id)).toContain('node-db');
    expect(vpcVal.normalizedDoc!.edges.length).toBeGreaterThan(0);

    // 2. Selecting a single nested node strips its external parentId and excludes dangling edges
    const singleNodeExport = buildDiagramSvgString(
      doc,
      { background: 'white', padding: 24, selectionOnly: true },
      [
        { kind: 'node', id: 'node-db' },
        { kind: 'edge', id: 'edge-1' },
      ]
    );
    expect(singleNodeExport).not.toBeNull();
    const singleJson = extractDiagramJsonFromSvg(singleNodeExport!.svg)!;
    const singleVal = validateDiagramJson(singleJson);
    expect(singleVal.ok).toBe(true);
    expect(singleVal.errors).toEqual([]);
    expect(singleVal.normalizedDoc!.nodes).toHaveLength(1);
    expect(singleVal.normalizedDoc!.nodes[0].parentId).toBeUndefined();
    expect(singleVal.normalizedDoc!.edges).toHaveLength(0);

    // 3. Selecting only an edge pulls in both endpoints so output stays valid
    const edgeOnly = doc.edges[0];
    const edgeExport = buildDiagramSvgString(
      doc,
      { background: 'white', padding: 24, selectionOnly: true },
      [{ kind: 'edge', id: edgeOnly.id }]
    );
    expect(edgeExport).not.toBeNull();
    const edgeJson = extractDiagramJsonFromSvg(edgeExport!.svg)!;
    const edgeVal = validateDiagramJson(edgeJson);
    expect(edgeVal.ok).toBe(true);
    expect(edgeVal.errors).toEqual([]);
    expect(edgeVal.normalizedDoc!.edges.some((e) => e.id === edgeOnly.id)).toBe(true);
  });

  it('wraps and clips long sticky notes inside SVG exports', () => {
    const doc = ARCHITECTURE_TEMPLATES[0].build();
    doc.texts = [
      {
        id: 'note-long',
        text: 'Catatan arsitektur yang sangat panjang agar otomatis terbungkus beberapa baris di dalam kotak',
        variant: 'note',
        x: 40,
        y: 40,
        width: 180,
        height: 90,
        colorTheme: 'amber',
        seed: 42,
      },
    ];
    const svgRes = buildDiagramSvgString(doc, {
      background: 'white',
      padding: 24,
      selectionOnly: true,
    }, [{ kind: 'text', id: 'note-long' }]);
    expect(svgRes).not.toBeNull();
    expect(svgRes!.svg).toContain('clipPath id="svg-txt-clip-note-long"');
    expect((svgRes!.svg.match(/<text /g) ?? []).length).toBeGreaterThanOrEqual(3);
  });

  it('embeds and omits diagram metadata on PNG blobs according to embedDocument option', async () => {
    const minimalPng = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
      0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
      0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
      0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4,
      0x89, 0x00, 0x00, 0x00, 0x0a, 0x49, 0x44, 0x41,
      0x54, 0x78, 0x9c, 0x63, 0x00, 0x01, 0x00, 0x00,
      0x05, 0x00, 0x01, 0x0d, 0x0a, 0x2d, 0xb4, 0x00,
      0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae,
      0x42, 0x60, 0x82,
    ]);
    const baseBlob = new Blob([minimalPng], { type: 'image/png' });
    const doc = ARCHITECTURE_TEMPLATES[0].build();

    const embedded = await attachDiagramMetadataToPngBlob(baseBlob, doc, {
      selectionOnly: false,
      embedDocument: true,
    });
    const extracted = extractJsonFromPng(new Uint8Array(await embedded.arrayBuffer()));
    expect(extracted).not.toBeNull();
    const reparsed = parseAndValidateDiagramJson(extracted!);
    expect(reparsed.ok).toBe(true);
    if (reparsed.ok) {
      expect(reparsed.doc.title).toBe(doc.title);
      expect(reparsed.doc.nodes).toHaveLength(doc.nodes.length);
    }

    const plain = await attachDiagramMetadataToPngBlob(baseBlob, doc, {
      selectionOnly: false,
      embedDocument: false,
    });
    expect(extractJsonFromPng(new Uint8Array(await plain.arrayBuffer()))).toBeNull();
  });

  it('renders dark mode SVG with dark canvas background and high-contrast dark palette while preserving metadata', () => {
    const doc = ARCHITECTURE_TEMPLATES[1].build();
    const darkSvg = buildDiagramSvgString(doc, {
      background: 'white',
      theme: 'dark',
      padding: 24,
      selectionOnly: false,
    });
    expect(darkSvg).not.toBeNull();
    expect(darkSvg!.svg).toContain('fill="#131924"');
    expect(darkSvg!.svg).toContain('fill="#1e2636"');
    expect(darkSvg!.svg).toContain('fill="#ffffff"');

    // Embedded metadata remains canonical and valid
    const extracted = extractDiagramJsonFromSvg(darkSvg!.svg);
    expect(extracted).not.toBeNull();
    const reparsed = parseAndValidateDiagramJson(extracted!);
    expect(reparsed.ok).toBe(true);
    if (reparsed.ok) {
      expect(reparsed.doc.title).toBe(doc.title);
    }
  });
});
