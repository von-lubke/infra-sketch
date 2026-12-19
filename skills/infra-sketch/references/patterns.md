# InfraSketch Semantic Patterns & Recipes

Copy-ready semantic JSON patterns designed to be piped through:

```bash
node <skill-dir>/scripts/infrasketch.mjs layout pattern.json -o arch.infrasketch.json --direction LR
node <skill-dir>/scripts/infrasketch.mjs render arch.infrasketch.json -o arch.svg --strict
```

Omitting `x`, `y`, `width`, `height`, `seed`, `iconKey`, `provider`, `colorTheme`, and edge anchors lets `layout` hydrate catalog defaults, compute safe widths for long labels, size nested containers bottom-up with header-pill clearance, and produce strict-clean v2 output.

---

## 1. Nested Kubernetes Stack (4 Levels + Pod Box + Hot Path Animation)

Use `cluster` → `k8s-namespace` → `k8s-node` (`stackCount`) → `k8s-pod-box` (`stackCount` + `layout: "hstack"`).
Prefix container IDs inside `hstack`/`vstack`/`grid` (`ctr-1-*`, `ctr-2-*`) so `layout --mode full` orders them deterministically left-to-right or top-to-bottom.

```json
{
  "title": "Checkout Kubernetes Platform",
  "groups": [
    { "id": "grp-cluster", "kind": "cluster", "label": "EKS Production", "meta": "v1.31 · ap-southeast-1" },
    { "id": "grp-ns", "kind": "k8s-namespace", "label": "Namespace: shop", "meta": "prod", "parentId": "grp-cluster" },
    { "id": "grp-workers", "kind": "k8s-node", "label": "Worker Nodes", "meta": "c6i.xlarge", "stackCount": 3, "parentId": "grp-ns" },
    { "id": "grp-pod-api", "kind": "k8s-pod-box", "label": "Checkout Pod", "meta": "Deployment", "stackCount": 4, "layout": "hstack", "parentId": "grp-workers" }
  ],
  "nodes": [
    { "id": "n-client", "type": "client", "label": "Web / Mobile", "sublabel": "HTTPS" },
    { "id": "n-ing", "type": "k8s-ingress", "label": "NGINX Ingress", "sublabel": "TLS 1.3", "parentId": "grp-ns" },
    { "id": "n-ctr-1-app", "type": "k8s-container", "label": "checkout-api", "sublabel": "Go :8080", "parentId": "grp-pod-api" },
    { "id": "n-ctr-2-envoy", "type": "k8s-container", "label": "envoy-sidecar", "sublabel": "mTLS Proxy", "iconKey": "firewall", "colorTheme": "violet", "parentId": "grp-pod-api" },
    { "id": "n-hpa", "type": "k8s-hpa", "label": "Checkout HPA", "sublabel": "CPU 70% · 2-10", "parentId": "grp-ns" },
    { "id": "n-rds", "type": "aws-rds", "label": "Orders RDS", "sublabel": "PostgreSQL 16" },
    { "id": "n-sqs", "type": "aws-sqs", "label": "Events SQS", "sublabel": "DLQ Enabled" }
  ],
  "texts": [
    { "id": "txt-1", "variant": "note", "text": "mTLS enforced via Envoy\nsidecar across pods", "parentId": "grp-ns" }
  ],
  "edges": [
    { "id": "e1", "sourceId": "n-client", "targetId": "n-ing", "label": "HTTPS", "animated": true, "colorTheme": "violet" },
    { "id": "e2", "sourceId": "n-ing", "targetId": "grp-pod-api", "targetKind": "group", "label": "/checkout", "animated": true, "colorTheme": "indigo" },
    { "id": "e3", "sourceId": "n-hpa", "targetId": "grp-pod-api", "targetKind": "group", "label": "Autoscale", "lineStyle": "dashed", "colorTheme": "violet" },
    { "id": "e4", "sourceId": "grp-pod-api", "sourceKind": "group", "targetId": "n-rds", "label": "TCP 5432", "arrowHead": "both", "colorTheme": "emerald" },
    { "id": "e5", "sourceId": "grp-pod-api", "sourceKind": "group", "targetId": "n-sqs", "label": "Publish", "lineStyle": "dashed", "colorTheme": "amber" }
  ]
}
```

---

## 2. Multi-AZ VPC with Grid Worker Pool

Combine `vpc` → `az` → `subnet-public` / `subnet-private` with `layout: "grid"` for homogeneous workers (`>= 4` items automatically form a balanced grid).

```json
{
  "title": "Multi-AZ High Availability VPC",
  "groups": [
    { "id": "grp-vpc", "kind": "vpc", "label": "Core VPC", "meta": "10.0.0.0/16" },
    { "id": "grp-az-a", "kind": "az", "label": "AZ-a", "meta": "ap-southeast-1a", "parentId": "grp-vpc" },
    { "id": "grp-pub-a", "kind": "subnet-public", "label": "Public Subnet", "meta": "10.0.1.0/24", "parentId": "grp-az-a" },
    { "id": "grp-priv-a", "kind": "subnet-private", "label": "Worker Pool", "meta": "10.0.2.0/24", "layout": "grid", "parentId": "grp-az-a" }
  ],
  "nodes": [
    { "id": "n-cf", "type": "aws-cloudfront", "label": "CloudFront", "sublabel": "Edge WAF" },
    { "id": "n-alb", "type": "load-balancer", "label": "App ALB", "sublabel": "HTTPS :443", "parentId": "grp-pub-a" },
    { "id": "n-w1", "type": "aws-ecs", "label": "Worker 1", "sublabel": "Fargate", "parentId": "grp-priv-a" },
    { "id": "n-w2", "type": "aws-ecs", "label": "Worker 2", "sublabel": "Fargate", "parentId": "grp-priv-a" },
    { "id": "n-w3", "type": "aws-ecs", "label": "Worker 3", "sublabel": "Fargate", "parentId": "grp-priv-a" },
    { "id": "n-w4", "type": "aws-ecs", "label": "Worker 4", "sublabel": "Fargate", "parentId": "grp-priv-a" },
    { "id": "n-db", "type": "gcp-cloudsql", "label": "Primary SQL", "sublabel": "Postgres HA" }
  ],
  "edges": [
    { "id": "e1", "sourceId": "n-cf", "targetId": "n-alb", "label": "HTTPS" },
    { "id": "e2", "sourceId": "n-alb", "targetId": "grp-priv-a", "targetKind": "group", "label": "Route", "colorTheme": "sky" },
    { "id": "e3", "sourceId": "grp-priv-a", "sourceKind": "group", "targetId": "n-db", "label": "SQL Pool", "arrowHead": "both", "colorTheme": "emerald" }
  ]
}
```

---

## 3. Collapsed Subsystem Overview (`collapsed: true`)

Mark complex internal groups `"collapsed": true` when generating an executive overview. SVG/PNG exports fold the group into a compact summary card (`220..290 x 68`), hide internal edges, and redirect external edges to the collapsed group — while preserving every internal node inside the saved JSON/SVG metadata so users can expand it interactively in the web app.

```json
{
  "title": "System Overview (Collapsed Billing)",
  "groups": [
    { "id": "grp-billing", "kind": "k8s-namespace", "label": "Billing Subsystem", "meta": "prod", "collapsed": true }
  ],
  "nodes": [
    { "id": "n-gw", "type": "aws-apigw", "label": "API Gateway" },
    { "id": "n-bill-api", "type": "k8s-deployment", "label": "Billing API", "stackCount": 3, "parentId": "grp-billing" },
    { "id": "n-bill-db", "type": "database", "label": "Ledger DB", "parentId": "grp-billing" },
    { "id": "n-notify", "type": "aws-sns", "label": "Billing Alerts" }
  ],
  "edges": [
    { "id": "e1", "sourceId": "n-gw", "targetId": "n-bill-api", "label": "/billing", "animated": true },
    { "id": "e2", "sourceId": "n-bill-api", "targetId": "n-bill-db", "label": "SQL" },
    { "id": "e3", "sourceId": "n-bill-api", "targetId": "n-notify", "label": "Publish", "lineStyle": "dashed" }
  ]
}
```

---

## 4. IaC Import Reference (Compose & Kubernetes YAML)

Direct one-liner conversion:
```bash
node <skill-dir>/scripts/infrasketch.mjs import docker-compose.yml --direction LR -o stack.infrasketch.json && \
  node <skill-dir>/scripts/infrasketch.mjs render stack.infrasketch.json -o stack.svg --strict
```

### Auto-Detection Rules
- **Docker Compose (`--format compose`)**:
  - SQL DBs (`postgres`, `pgvector`, `postgis`, `mysql`, `mariadb`, `cockroach`, `timescale`, `clickhouse`, `mssql`, `oracle`) → `database`
  - NoSQL (`mongo`, `cassandra`, `scylla`, `couchdb`, `dynamo`, `arangodb`) → `database` (`iconKey: "nosql"`, `indigo`)
  - Cache (`redis`, `valkey`, `memcached`, `dragonfly`, `keydb`) → `cache`
  - Queues (`rabbit`, `kafka`, `redpanda`, `nats`, `activemq`, `pulsar`, `mosquitto`, `emqx`) → `queue`
  - Proxies (`nginx`, `traefik`, `caddy`, `haproxy`, `envoy`, `kong`, `apisix`, `ingress`, `proxy`) → `load-balancer`
  - Object Storage (`minio`, `localstack`, `garage`, `seaweedfs`) → `storage`
  - Networks: `internal: true` → `subnet-private`; otherwise `vpc`. Named volumes → `storage` (`iconKey: "volume"`).
- **Kubernetes (`--format k8s`)**:
  - Supported kinds: `List`, `Namespace`, `Ingress`, `Service`, `Deployment`, `StatefulSet`, `DaemonSet`, `ReplicaSet`, `Pod`, `Job`, `CronJob`, `HorizontalPodAutoscaler`, `ConfigMap`, `Secret`, `PersistentVolumeClaim`.
  - Multi-container workloads (incl. `initContainers`) automatically wrap into a `k8s-pod-box` (`layout: "vstack"`, `stackCount: replicas`).
  - Unsupported kinds (e.g., CRDs, `NetworkPolicy`) emit warnings; add them as custom nodes or sticky notes manually if important.

---

## 5. Round-Trip Editing from `.svg` or `.png`

Both exported `.svg` and `.png` files carry the full v2 document inside metadata:

```bash
# Inspect an exported PNG or SVG directly
node <skill-dir>/scripts/infrasketch.mjs inspect architecture.png --json

# Extract a clean JSON copy (and auto-fix missing parentId if any)
node <skill-dir>/scripts/infrasketch.mjs validate architecture.svg --fix -o architecture.infrasketch.json

# After adding/removing items inside a vstack/hstack/grid container, re-pack only those groups
node <skill-dir>/scripts/infrasketch.mjs layout architecture.infrasketch.json --mode stacks -o architecture.infrasketch.json

# Re-render updated SVG
node <skill-dir>/scripts/infrasketch.mjs render architecture.infrasketch.json -o architecture.svg --strict
```
