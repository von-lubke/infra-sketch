import { describe, expect, it } from 'vitest';
import { ARCHITECTURE_TEMPLATES } from '../data/templates';
import { autoLayoutDiagram, hydrateAndLayoutSemanticSpec } from './autoLayout';
import { validateDiagramJson } from './diagramValidation';

describe('autoLayout', () => {
  it('lays out nested VPC -> Subnet -> Node + Text hierarchies cleanly with zero strict validation warnings', () => {
    // Scramble coordinates on the 3-tier template
    const doc = ARCHITECTURE_TEMPLATES[0].build();
    for (const g of doc.groups) {
      g.x = 10;
      g.y = 10;
      g.width = 200;
      g.height = 140;
    }
    for (const n of doc.nodes) {
      n.x = 15;
      n.y = 15;
    }

    const lr = autoLayoutDiagram(doc, { direction: 'LR', updateAnchors: true });
    const valLr = validateDiagramJson(JSON.stringify(lr));
    expect(valLr.ok).toBe(true);
    expect(valLr.errors).toEqual([]);
    expect(valLr.warnings).toEqual([]);

    const tb = autoLayoutDiagram(doc, { direction: 'TB', updateAnchors: true });
    const valTb = validateDiagramJson(JSON.stringify(tb));
    expect(valTb.ok).toBe(true);
    expect(valTb.errors).toEqual([]);
    expect(valTb.warnings).toEqual([]);
  });

  it('handles cyclic edges without hanging and hydrates semantic-only JSON specs', () => {
    const semanticSpec = {
      title: 'Semantic Cyclic Service Graph',
      groups: [
        { id: 'grp-vpc', kind: 'vpc', label: 'Core VPC', meta: '10.0.0.0/16' },
      ],
      nodes: [
        { id: 'n-client', type: 'client', label: 'Web Browser' },
        {
          id: 'n-api',
          type: 'aws-ecs',
          label: 'Very Long Microservice API Gateway Name',
          parentId: 'grp-vpc',
        },
        { id: 'n-worker', type: 'server', label: 'Worker', parentId: 'grp-vpc' },
        { id: 'n-db', type: 'database', label: 'Postgres Primary', parentId: 'grp-vpc' },
      ],
      edges: [
        { id: 'e1', sourceId: 'n-client', targetId: 'n-api', label: 'HTTPS' },
        { id: 'e2', sourceId: 'n-api', targetId: 'n-worker', label: 'RPC' },
        { id: 'e3', sourceId: 'n-worker', targetId: 'n-api', label: 'Callback' },
        { id: 'e4', sourceId: 'n-worker', targetId: 'n-db', label: 'SQL' },
      ],
    };

    const res = hydrateAndLayoutSemanticSpec(semanticSpec, { direction: 'LR' });
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    const val = validateDiagramJson(JSON.stringify(res.doc));
    expect(val.ok).toBe(true);
    expect(val.errors).toEqual([]);
    expect(val.warnings).toEqual([]);
  });
});
