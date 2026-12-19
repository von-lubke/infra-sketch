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

  it('lays out 4-level nested Kubernetes hierarchies cleanly with stackCount preserved', () => {
    const semanticK8s = {
      title: '4-Level K8s Stack',
      groups: [
        { id: 'g-cluster', kind: 'cluster', label: 'EKS Cluster', meta: '1.31' },
        { id: 'g-ns', kind: 'k8s-namespace', label: 'Namespace: billing', meta: 'prod', parentId: 'g-cluster' },
        { id: 'g-node', kind: 'k8s-node', label: 'Worker Node', meta: 'c6i.large', stackCount: 3, parentId: 'g-ns' },
        { id: 'g-pod', kind: 'k8s-pod-box', label: 'Billing Pod', meta: 'Deployment', stackCount: 4, parentId: 'g-node' },
      ],
      nodes: [
        { id: 'n-ing', type: 'k8s-ingress', label: 'Ingress', parentId: 'g-ns' },
        { id: 'n-app', type: 'k8s-container', label: 'billing-api', parentId: 'g-pod' },
        { id: 'n-sidecar', type: 'k8s-container', label: 'envoy-proxy', parentId: 'g-pod' },
        { id: 'n-db', type: 'aws-rds', label: 'Billing DB' },
      ],
      edges: [
        { id: 'e1', sourceId: 'n-ing', targetId: 'g-pod', targetKind: 'group', label: 'HTTP' },
        { id: 'e2', sourceId: 'n-app', targetId: 'n-db', label: 'SQL' },
      ],
    };

    const res = hydrateAndLayoutSemanticSpec(semanticK8s, { direction: 'LR' });
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.doc.groups.find((g) => g.id === 'g-pod')?.stackCount).toBe(4);
    const val = validateDiagramJson(JSON.stringify(res.doc));
    expect(val.ok).toBe(true);
    expect(val.errors).toEqual([]);
    expect(val.warnings).toEqual([]);
  });

  it('ranks gcp-cloudsql and gcp-gcs as terminal data nodes and reserves stackCount spacing in explicit layouts', () => {
    const spec = {
      title: 'GCP Terminal & Stacked HStack',
      groups: [
        { id: 'grp-pool', kind: 'k8s-pod-box', label: 'Pod Pool', layout: 'hstack' },
      ],
      nodes: [
        { id: 'n-api', type: 'gcp-cloudrun', label: 'API Service', stackCount: 3, parentId: 'grp-pool' },
        { id: 'n-sidecar', type: 'k8s-container', label: 'Sidecar', parentId: 'grp-pool' },
        { id: 'n-db', type: 'gcp-cloudsql', label: 'Cloud SQL' },
        { id: 'n-gcs', type: 'gcp-gcs', label: 'Cloud Storage' },
      ],
      edges: [
        { id: 'e1', sourceId: 'n-api', targetId: 'n-db', label: 'SQL' },
      ],
    };

    const res = hydrateAndLayoutSemanticSpec(spec, { direction: 'LR' });
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    const api = res.doc.nodes.find((n) => n.id === 'n-api')!;
    const sidecar = res.doc.nodes.find((n) => n.id === 'n-sidecar')!;
    const db = res.doc.nodes.find((n) => n.id === 'n-db')!;
    const gcs = res.doc.nodes.find((n) => n.id === 'n-gcs')!;

    // Isolated gcp-gcs should align with maxRank terminal column alongside gcp-cloudsql
    expect(gcs.x).toBe(db.x);
    // Stacked n-api reserves +10px extra right clearance plus >= 24px gap
    expect(sidecar.x).toBeGreaterThanOrEqual(api.x + api.width + 34);

    const val = validateDiagramJson(JSON.stringify(res.doc));
    expect(val.ok).toBe(true);
    expect(val.warnings).toEqual([]);
  });
});
