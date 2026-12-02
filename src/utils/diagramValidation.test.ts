import { describe, expect, it } from 'vitest';
import { ARCHITECTURE_TEMPLATES } from '../data/templates';
import { validateDiagramJson } from './diagramValidation';

describe('diagramValidation', () => {
  it('validates all built-in architecture templates with zero errors and zero warnings', () => {
    for (const tpl of ARCHITECTURE_TEMPLATES) {
      const raw = JSON.stringify(tpl.build());
      const res = validateDiagramJson(raw);
      expect(res.ok, `Template ${tpl.id} errors: ${JSON.stringify(res.errors)}`).toBe(true);
      expect(res.warnings, `Template ${tpl.id} warnings: ${JSON.stringify(res.warnings)}`).toEqual([]);
    }
  });

  it('rejects malformed JSON and missing required arrays', () => {
    const malformed = validateDiagramJson('{bad');
    expect(malformed.ok).toBe(false);
    expect(malformed.errors[0]?.code).toBe('INVALID_JSON');

    const missingArrays = validateDiagramJson(JSON.stringify({ title: 'Only Title' }));
    expect(missingArrays.ok).toBe(false);
    expect(missingArrays.errors[0]?.code).toBe('MISSING_ARRAYS');
  });

  it('reports duplicate IDs, invalid enums, parent cycles, and group edge hints', () => {
    const badDoc = {
      version: 2,
      title: 'Broken',
      groups: [
        { id: 'g1', kind: 'vpc', label: 'A', meta: '', x: 0, y: 0, width: 300, height: 200, colorTheme: 'indigo', parentId: 'g2' },
        { id: 'g2', kind: 'invalid-kind', label: 'B', meta: '', x: 20, y: 40, width: 200, height: 140, colorTheme: 'neon', parentId: 'g1' },
      ],
      nodes: [
        { id: 'n1', type: 'aws-ec2', provider: 'aws', label: 'N1', sublabel: '', iconKey: 'missing-icon', x: 10, y: 10, width: 184, height: 76, colorTheme: 'slate' },
        { id: 'n1', type: 'server', provider: 'oracle', label: 'N1 dup', sublabel: '', iconKey: 'server', x: 300, y: 10, width: 80, height: 40, colorTheme: 'slate' },
      ],
      edges: [
        { id: 'e1', sourceId: 'n1', targetId: 'g1', sourceAnchor: 'right', targetAnchor: 'left', routing: 'curved', arrowHead: 'end', lineStyle: 'solid', colorTheme: 'slate' },
        { id: 'e2', sourceId: 'n1', targetId: 'n1', sourceAnchor: 'right', targetAnchor: 'left', routing: 'curved', arrowHead: 'end', lineStyle: 'solid', colorTheme: 'slate' },
      ],
    };

    const res = validateDiagramJson(JSON.stringify(badDoc));
    expect(res.ok).toBe(false);
    const codes = new Set(res.errors.map((e) => e.code));
    expect(codes.has('INVALID_GROUP_KIND')).toBe(true);
    expect(codes.has('INVALID_COLOR_THEME')).toBe(true);
    expect(codes.has('PARENT_CYCLE')).toBe(true);
    expect(codes.has('DUPLICATE_ID')).toBe(true);
    expect(codes.has('INVALID_ICON_KEY')).toBe(true);
    expect(codes.has('INVALID_PROVIDER')).toBe(true);
    expect(codes.has('INVALID_DIMENSIONS')).toBe(true);
    expect(codes.has('SELF_LOOP_EDGE')).toBe(true);

    const groupEdgeErr = res.errors.find((e) => e.elementId === 'e1' && e.code === 'DANGLING_EDGE_ENDPOINT');
    expect(groupEdgeErr?.message).toContain('targetKind');
  });

  it('detects layout overlaps, out-of-bounds children, and missing parentId warnings', () => {
    const messyDoc = {
      version: 2,
      title: 'Messy Layout',
      groups: [
        { id: 'g1', kind: 'vpc', label: 'VPC', meta: '', x: 100, y: 100, width: 320, height: 220, colorTheme: 'indigo', seed: 1 },
        { id: 'g2', kind: 'vpc', label: 'VPC 2', meta: '', x: 350, y: 100, width: 320, height: 220, colorTheme: 'sky', seed: 2 },
      ],
      nodes: [
        { id: 'n1', type: 'server', provider: 'generic', label: 'API', sublabel: '', iconKey: 'server', x: 120, y: 140, width: 184, height: 76, colorTheme: 'sky', seed: 3 },
        { id: 'n2', type: 'database', provider: 'generic', label: 'DB', sublabel: '', iconKey: 'database', x: 200, y: 160, width: 184, height: 76, colorTheme: 'emerald', seed: 4, parentId: 'g1' },
        { id: 'n3', type: 'aws-ec2', provider: 'aws', label: 'Outside', sublabel: '', iconKey: 'compute', x: 500, y: 400, width: 184, height: 76, colorTheme: 'amber', seed: 5, parentId: 'g1' },
      ],
      texts: [],
      edges: [],
    };

    const res = validateDiagramJson(JSON.stringify(messyDoc));
    expect(res.ok).toBe(true);
    const warnCodes = new Set(res.warnings.map((w) => w.code));
    expect(warnCodes.has('SIBLING_GROUP_OVERLAP')).toBe(true);
    expect(warnCodes.has('NODE_OVERLAP')).toBe(true);
    expect(warnCodes.has('MISSING_PARENT_ID')).toBe(true);
    expect(warnCodes.has('OUTSIDE_PARENT_BOUNDS')).toBe(true);

    const fixed = validateDiagramJson(JSON.stringify(messyDoc), { autoFixContainment: true });
    expect(fixed.normalizedDoc?.nodes.find((n) => n.id === 'n1')?.parentId).toBe('g1');
  });
});
