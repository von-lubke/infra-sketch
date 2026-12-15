import { describe, expect, it } from 'vitest';
import { validateDiagramJson } from './diagramValidation';
import { importIacYaml } from './iacImport';

const SAMPLE_COMPOSE = `
name: ecommerce-stack
services:
  nginx:
    image: nginx:1.27-alpine
    ports:
      - "80:80"
    depends_on:
      - api
    networks:
      - frontend
      - backend

  api:
    image: ghcr.io/acme/order-api:v2.1
    ports:
      - "3000:3000"
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_started
      rabbitmq:
        condition: service_started
    networks:
      - backend

  postgres:
    image: postgres:16
    volumes:
      - pgdata:/var/lib/postgresql/data
    networks:
      - backend

  redis:
    image: redis:7-alpine
    networks:
      - backend

  rabbitmq:
    image: rabbitmq:3-management
    networks:
      - backend

networks:
  frontend: {}
  backend:
    internal: true

volumes:
  pgdata: {}
`;

const SAMPLE_K8S = `
apiVersion: v1
kind: Namespace
metadata:
  name: production
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: web-ingress
  namespace: production
spec:
  rules:
    - host: api.example.com
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: api-svc
                port:
                  number: 80
---
apiVersion: v1
kind: Service
metadata:
  name: api-svc
  namespace: production
spec:
  type: ClusterIP
  ports:
    - port: 80
      targetPort: 8080
  selector:
    app: order-api
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: order-api
  namespace: production
spec:
  replicas: 3
  template:
    metadata:
      labels:
        app: order-api
    spec:
      containers:
        - name: api
          image: ghcr.io/acme/order-api:1.4.0
          envFrom:
            - configMapRef:
                name: api-config
      volumes:
        - name: data
          persistentVolumeClaim:
            claimName: api-pvc
---
apiVersion: v1
kind: ConfigMap
metadata:
  name: api-config
  namespace: production
data:
  LOG_LEVEL: info
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: api-pvc
  namespace: production
spec:
  resources:
    requests:
      storage: 20Gi
`;

describe('iacImport', () => {
  it('imports Docker Compose YAML into a strict-valid InfraSketch diagram', () => {
    const res = importIacYaml(SAMPLE_COMPOSE, { format: 'auto', direction: 'LR' });
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.detectedFormat).toBe('compose');
    expect(res.doc.title).toBe('ecommerce-stack');
    expect(res.doc.groups.length).toBeGreaterThanOrEqual(2);
    expect(res.doc.nodes.some((n) => n.type === 'client')).toBe(true);
    expect(res.doc.nodes.some((n) => n.type === 'database')).toBe(true);
    expect(res.doc.nodes.some((n) => n.type === 'cache')).toBe(true);
    expect(res.doc.nodes.some((n) => n.type === 'queue')).toBe(true);
    expect(res.doc.nodes.some((n) => n.type === 'storage')).toBe(true);

    const val = validateDiagramJson(JSON.stringify(res.doc));
    expect(val.ok).toBe(true);
    expect(val.errors).toEqual([]);
    expect(val.warnings).toEqual([]);
  });

  it('imports multi-document Kubernetes YAML with k8s-namespace, replica stackCount, Ingress, Service selector, ConfigMap, and PVC links', () => {
    const res = importIacYaml(SAMPLE_K8S, { format: 'auto', direction: 'LR' });
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.detectedFormat).toBe('k8s');
    expect(res.doc.groups).toHaveLength(1);
    expect(res.doc.groups[0].kind).toBe('k8s-namespace');
    // Client + Ingress + Service + Deployment + ConfigMap + PVC = 6 nodes
    expect(res.doc.nodes).toHaveLength(6);
    const deployNode = res.doc.nodes.find((n) => n.label === 'order-api');
    expect(deployNode?.type).toBe('k8s-deployment');
    expect(deployNode?.stackCount).toBe(3);
    // Client->Ingress, Ingress->Svc, Svc->Pod, Pod->PVC, Pod->ConfigMap = 5 edges
    expect(res.doc.edges).toHaveLength(5);

    const val = validateDiagramJson(JSON.stringify(res.doc));
    expect(val.ok).toBe(true);
    expect(val.errors).toEqual([]);
    expect(val.warnings).toEqual([]);
  });

  it('wraps multi-container K8s Pods inside a stacked k8s-pod-box group with HPA & Secret links', () => {
    const multiContainerK8s = `
apiVersion: v1
kind: Service
metadata:
  name: checkout-svc
  namespace: shop
spec:
  ports:
    - port: 8080
  selector:
    app: checkout
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: checkout-api
  namespace: shop
spec:
  replicas: 4
  template:
    metadata:
      labels:
        app: checkout
    spec:
      initContainers:
        - name: db-migrate
          image: ghcr.io/acme/migrate:1.0
      containers:
        - name: app
          image: ghcr.io/acme/checkout:2.0
          envFrom:
            - secretRef:
                name: checkout-secret
        - name: envoy-sidecar
          image: envoyproxy/envoy:v1.30
---
apiVersion: v1
kind: Secret
metadata:
  name: checkout-secret
  namespace: shop
type: Opaque
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: checkout-hpa
  namespace: shop
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: checkout-api
  minReplicas: 2
  maxReplicas: 10
`;
    const res = importIacYaml(multiContainerK8s, { format: 'k8s', direction: 'LR' });
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    const nsGroup = res.doc.groups.find((g) => g.kind === 'k8s-namespace');
    const podBox = res.doc.groups.find((g) => g.kind === 'k8s-pod-box');
    expect(nsGroup).toBeDefined();
    expect(podBox).toBeDefined();
    expect(podBox?.parentId).toBe(nsGroup?.id);
    expect(podBox?.stackCount).toBe(4);

    const podContainers = res.doc.nodes.filter((n) => n.parentId === podBox?.id);
    expect(podContainers).toHaveLength(3);
    expect(podContainers.every((n) => n.type === 'k8s-container')).toBe(true);
    expect(res.doc.edges.some((e) => e.targetKind === 'group' && e.targetId === podBox?.id)).toBe(true);
    expect(res.doc.edges.some((e) => e.sourceKind === 'group' && e.sourceId === podBox?.id)).toBe(true);

    const val = validateDiagramJson(JSON.stringify(res.doc));
    expect(val.ok).toBe(true);
    expect(val.errors).toEqual([]);
    expect(val.warnings).toEqual([]);
  });

  it('returns clear error for unrecognized or empty YAML', () => {
    expect(importIacYaml('').ok).toBe(false);
    expect(importIacYaml('foo: bar\nbaz: 123\n').ok).toBe(false);
  });
});
