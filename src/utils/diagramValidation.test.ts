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
    expect(fixed.warnings.some((w) => w.code === 'MISSING_PARENT_ID' && w.elementId === 'n1')).toBe(false);
  });

  it('validates new K8s group kinds and stackCount ranges (1..99)', () => {
    const validStacked = {
      version: 2,
      title: 'K8s Stacked',
      groups: [
        {
          id: 'g-ns',
          kind: 'k8s-namespace',
          label: 'Namespace: prod',
          meta: 'prod',
          x: 40,
          y: 40,
          width: 400,
          height: 300,
          colorTheme: 'indigo',
          seed: 1,
        },
        {
          id: 'g-pod',
          kind: 'k8s-pod-box',
          label: 'API Pod',
          meta: 'Deployment',
          x: 68,
          y: 96,
          width: 260,
          height: 180,
          colorTheme: 'sky',
          seed: 2,
          stackCount: 3,
          parentId: 'g-ns',
        },
      ],
      nodes: [
        {
          id: 'n-ctr',
          type: 'k8s-container',
          provider: 'k8s',
          label: 'app',
          sublabel: 'v1.2',
          iconKey: 'container',
          x: 96,
          y: 148,
          width: 184,
          height: 76,
          colorTheme: 'sky',
          seed: 3,
          stackCount: 2,
          parentId: 'g-pod',
        },
      ],
      texts: [],
      edges: [],
    };
    const okRes = validateDiagramJson(JSON.stringify(validStacked));
    expect(okRes.ok).toBe(true);
    expect(okRes.errors).toEqual([]);
    expect(okRes.warnings).toEqual([]);

    const invalidStack = {
      version: 2,
      title: 'Bad Stack',
      groups: [
        {
          id: 'g1',
          kind: 'k8s-node',
          label: 'Worker',
          meta: '',
          x: 0,
          y: 0,
          width: 220,
          height: 160,
          colorTheme: 'amber',
          stackCount: 0,
        },
      ],
      nodes: [
        {
          id: 'n1',
          type: 'k8s-deployment',
          provider: 'k8s',
          label: 'API',
          sublabel: '',
          iconKey: 'deployment',
          x: 40,
          y: 60,
          width: 184,
          height: 76,
          colorTheme: 'indigo',
          stackCount: 150,
        },
      ],
      edges: [],
    };
    const badRes = validateDiagramJson(JSON.stringify(invalidStack));
    expect(badRes.ok).toBe(false);
    expect(badRes.errors.filter((e) => e.code === 'INVALID_STACK_COUNT')).toHaveLength(2);

    const invalidGroupProps = {
      version: 2,
      title: 'Bad Group Layout',
      groups: [
        {
          id: 'g1',
          kind: 'k8s-pod-box',
          label: 'Pod',
          meta: '',
          x: 0,
          y: 0,
          width: 220,
          height: 160,
          colorTheme: 'sky',
          layout: 'diagonal',
          collapsed: 'yes',
        },
      ],
      nodes: [],
      edges: [],
    };
    const badGroupRes = validateDiagramJson(JSON.stringify(invalidGroupProps));
    expect(badGroupRes.ok).toBe(false);
    const codes = new Set(badGroupRes.errors.map((e) => e.code));
    expect(codes.has('INVALID_GROUP_LAYOUT')).toBe(true);
    expect(codes.has('INVALID_GROUP_COLLAPSED')).toBe(true);
  });

  it('rejects non-boolean edge animated flag', () => {
    const doc = {
      version: 2,
      title: 'Bad Animated',
      groups: [],
      nodes: [
        { id: 'a', type: 'server', provider: 'generic', label: 'A', x: 0, y: 0, width: 160, height: 72, colorTheme: 'slate' },
        { id: 'b', type: 'server', provider: 'generic', label: 'B', x: 300, y: 0, width: 160, height: 72, colorTheme: 'slate' },
      ],
      edges: [{ id: 'e1', sourceId: 'a', targetId: 'b', animated: 'yes' }],
    };
    const res = validateDiagramJson(JSON.stringify(doc));
    expect(res.errors.some((e) => e.code === 'INVALID_EDGE_ANIMATED')).toBe(true);
  });

  it('rejects non-boolean locked fields and warns when a child overlaps parent header pill', () => {
    const doc = {
      version: 2,
      title: 'Header Overlap & Bad Locked',
      groups: [
        {
          id: 'g1',
          kind: 'vpc',
          label: 'Production VPC',
          meta: '10.0.0.0/16',
          x: 40,
          y: 40,
          width: 400,
          height: 240,
          colorTheme: 'indigo',
          locked: 'yes',
        },
      ],
      nodes: [
        {
          id: 'n1',
          type: 'server',
          provider: 'generic',
          label: 'API',
          sublabel: '',
          iconKey: 'server',
          x: 60,
          y: 56, // overlaps parent interior header pill (y=48..72)
          width: 184,
          height: 76,
          colorTheme: 'sky',
          parentId: 'g1',
        },
      ],
      texts: [],
      edges: [],
    };
    const res = validateDiagramJson(JSON.stringify(doc));
    expect(res.ok).toBe(false);
    expect(res.errors.some((e) => e.code === 'INVALID_LOCKED')).toBe(true);
    expect(res.warnings.some((w) => w.code === 'CHILD_OVERLAPS_GROUP_HEADER' && w.elementId === 'n1')).toBe(true);
  });

  it('flags stacked child shadow overflow, duplicate edges, clipped group headers, and overflowing notes', () => {
    const doc = {
      version: 2,
      title: 'Extra Validation Rules',
      groups: [
        {
          id: 'g1',
          kind: 'vpc',
          label: 'Very Long Production VPC Network Title That Definitely Clips',
          meta: '10.0.0.0/16 · ap-southeast-1',
          x: 40,
          y: 40,
          width: 240,
          height: 160,
          colorTheme: 'indigo',
        },
      ],
      nodes: [
        {
          id: 'n1',
          type: 'k8s-pod',
          provider: 'k8s',
          label: 'Pod A',
          sublabel: '',
          iconKey: 'container',
          x: 92,
          y: 120,
          width: 184,
          height: 76,
          colorTheme: 'sky',
          stackCount: 3, // base ends at 276, 196; shadow reaches 286, 206 (> 280, 200)
          parentId: 'g1',
        },
        {
          id: 'n2',
          type: 'server',
          provider: 'generic',
          label: 'API',
          sublabel: '',
          iconKey: 'server',
          x: 340,
          y: 100,
          width: 184,
          height: 76,
          colorTheme: 'slate',
        },
      ],
      texts: [
        {
          id: 't1',
          text: 'Line 1\nLine 2\nLine 3\nLine 4\nLine 5',
          variant: 'note',
          x: 340,
          y: 220,
          width: 180,
          height: 54,
          colorTheme: 'amber',
        },
      ],
      edges: [
        { id: 'e1', sourceId: 'n1', targetId: 'n2', sourceAnchor: 'right', targetAnchor: 'left', routing: 'curved', arrowHead: 'end', lineStyle: 'solid', colorTheme: 'slate' },
        { id: 'e2', sourceId: 'n1', targetId: 'n2', sourceAnchor: 'right', targetAnchor: 'left', routing: 'curved', arrowHead: 'end', lineStyle: 'solid', colorTheme: 'slate' },
      ],
    };
    const res = validateDiagramJson(JSON.stringify(doc));
    expect(res.ok).toBe(true);
    const codes = new Set(res.warnings.map((w) => w.code));
    expect(codes.has('OUTSIDE_PARENT_BOUNDS')).toBe(true);
    expect(codes.has('DUPLICATE_EDGE')).toBe(true);
    expect(codes.has('GROUP_HEADER_MAY_CLIP')).toBe(true);
    expect(codes.has('TEXT_MAY_OVERFLOW')).toBe(true);
  });
});
