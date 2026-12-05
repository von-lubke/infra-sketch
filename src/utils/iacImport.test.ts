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

  it('imports multi-document Kubernetes YAML with Ingress, Service selector, ConfigMap, and PVC links', () => {
    const res = importIacYaml(SAMPLE_K8S, { format: 'auto', direction: 'LR' });
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.detectedFormat).toBe('k8s');
    expect(res.doc.groups).toHaveLength(1);
    expect(res.doc.groups[0].kind).toBe('cluster');
    // Client + Ingress + Service + Deployment + ConfigMap + PVC = 6 nodes
    expect(res.doc.nodes).toHaveLength(6);
    // Client->Ingress, Ingress->Svc, Svc->Pod, Pod->PVC, Pod->ConfigMap = 5 edges
    expect(res.doc.edges).toHaveLength(5);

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
