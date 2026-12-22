# InfraSketch Catalog & JSON Reference

Reference for all built-in containers, cloud components, icon keys, color themes, annotations, and starter templates supported by InfraSketch v2 documents (`*.infrasketch.json`).

Live CLI query (always authoritative):
```bash
node <skill-dir>/scripts/infrasketch.mjs catalog --json
```

---

## Color Themes (`colorTheme`)

SVG and PNG exports support both **light** (default) and **dark** palettes (`--theme light|dark` in CLI, or the **Tema** toggle in Export Modal). Light palette values:

| Theme ID | Usage / Tone | Stroke | Fill |
| :--- | :--- | :--- | :--- |
| `slate` | Neutral / clients / DNS / configs / AZs | `#334155` | `#ffffff` |
| `indigo` | VPCs / primary databases / K8s deployments & namespaces | `#4338ca` | `#eef2ff` |
| `sky` | Compute / app servers / public subnets / pods & containers | `#0369a1` | `#f0f9ff` |
| `emerald` | Databases / storage / private subnets / PVCs | `#047857` | `#ecfdf5` |
| `amber` | Queues / streams / sticky notes / AWS compute / worker nodes | `#b45309` | `#fffbeb` |
| `violet` | Gateways / CDNs / load balancers / K8s clusters / HPA | `#6d28d9` | `#f5f3ff` |
| `rose` | Security / WAF / auth / caches / secrets / alerts | `#be123c` | `#fff1f2` |

---

## Container Groups (`groups[]`) — 8 Kinds

- Minimum dimensions enforced on import/validation: `160 x 120`.
- Title pill renders **inside** top-left (`x + 10, y + 8`, height `24px`). Leave `>= 52px` top padding (`58px` with nested child groups) and `>= 28px` side/bottom padding.
- Optional properties: `stackCount` (`1..99` integer, badge at top-right `y - 10`, stacked rim `+10px` right/bottom), `layout` (`"free" | "vstack" | "hstack" | "grid"`), `collapsed` (`boolean`, folds to `220..290 x 68` card), `parentId`, `locked` (`boolean`).

| `kind` | Provider | Border (Dash) | Icon Key | Default Label | Default `meta` | Default `colorTheme` | Default Size (`w x h`) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `vpc` | — | dashed `[8, 6]` | `cdn` | `VPC Network` | `10.0.0.0/16` | `indigo` | `520 x 340` |
| `subnet-public` | — | dashed `[8, 6]` | `loadbalancer` | `Public Subnet` | `10.0.1.0/24` | `sky` | `320 x 220` |
| `subnet-private` | — | dashed `[8, 6]` | `firewall` | `Private Subnet` | `10.0.2.0/24` | `emerald` | `320 x 220` |
| `az` | — | dashed `[10, 6]` | `server` | `Availability Zone` | `ap-southeast-1a` | `slate` | `420 x 280` |
| `cluster` | `k8s` | solid | `k8s` | `K8s Cluster` | `us-east-1` | `violet` | `460 x 300` |
| `k8s-namespace` | `k8s` | dashed `[6, 5]` | `namespace` | `K8s Namespace` | `production` | `indigo` | `440 x 290` |
| `k8s-node` | `k8s` | solid | `compute` | `Worker Node` | `4 vCPU · 16GB` | `amber` | `380 x 260` |
| `k8s-pod-box` | `k8s` | solid | `podbox` | `K8s Pod Box` | `App + Sidecar` | `sky` | `260 x 220` |

---

## Annotations (`texts[]`) — 2 Variants

Default size: `180 x 72` (minimum: `100 x 44`). Default theme: `amber`. Supports multi-line `\n` text.
- `note` — sticky note with RoughJS rounded border and theme fill.
- `text` — borderless annotation text tinted with `theme.stroke`.

---

## Icon Keys (`iconKey`) — 34 Keys

`client`, `server`, `database`, `nosql`, `loadbalancer`, `cache`, `queue`, `stream`, `notify`, `storage`, `cdn`, `firewall`, `auth`, `dns`, `compute`, `lambda`, `apigw`, `container`, `k8s`, `analytics`, `config`, `volume`, `namespace`, `podbox`, `deployment`, `autoscale`, `ai`, `vector`, `observability`, `dashboard`, `pipeline`, `registry`, `vault`, `edge`

---

## Components (`nodes[]`) — 68 Catalog Entries

Default node size: `184 x 76` (minimum: `110 x 60`). Grid snap: `20px`.
Optional properties: `stackCount` (`1..99` integer), `parentId`, `locked` (`boolean`).
*Note*: `k8s-deployment` and `k8s-pod` carry `defaultStackCount: 3` in the web app catalog; CLI `layout` only applies `stackCount` when you specify it explicitly in JSON.

### Generic (`provider: "generic"`) — 21

| `type` | Default `label` | Default `sublabel` | `iconKey` | `colorTheme` |
| :--- | :--- | :--- | :--- | :--- |
| `client` | `Client / Web` | `HTTPS Browser` | `client` | `slate` |
| `load-balancer` | `Load Balancer` | `L7 HTTP/S` | `loadbalancer` | `violet` |
| `server` | `App Server` | `Node / Go API` | `server` | `sky` |
| `database` | `Database SQL` | `PostgreSQL 16` | `database` | `emerald` |
| `cache` | `Redis Cache` | `In-Memory` | `cache` | `rose` |
| `queue` | `Message Queue` | `Kafka / RabbitMQ` | `queue` | `amber` |
| `storage` | `Object Storage` | `Media & Backup` | `storage` | `amber` |
| `cdn` | `CDN Edge` | `Static Assets` | `cdn` | `violet` |
| `firewall` | `WAF / Firewall` | `DDoS & Rules` | `firewall` | `rose` |
| `dns` | `DNS Resolver` | `A / CNAME` | `dns` | `slate` |
| `reverse-proxy` | `Reverse Proxy` | `Nginx / Envoy` | `apigw` | `emerald` |
| `nosql-db` | `NoSQL / Document` | `MongoDB / ES` | `nosql` | `emerald` |
| `llm-gateway` | `LLM / AI Gateway` | `OpenAI / Gemini` | `ai` | `violet` |
| `vector-db` | `Vector DB` | `pgvector / Qdrant` | `vector` | `emerald` |
| `gpu-worker` | `ML / GPU Worker` | `vLLM / PyTorch` | `compute` | `indigo` |
| `prometheus` | `Prometheus` | `Metrics & Alert` | `observability` | `amber` |
| `grafana` | `Grafana` | `Dashboards & Logs` | `dashboard` | `amber` |
| `otel-collector` | `OpenTelemetry` | `Traces / Metrics` | `observability` | `sky` |
| `cicd-pipeline` | `CI/CD Pipeline` | `GitHub Actions` | `pipeline` | `indigo` |
| `container-registry` | `Container Reg` | `GHCR / Docker` | `registry` | `sky` |
| `secrets-vault` | `Secrets Vault` | `HashiCorp Vault` | `vault` | `rose` |

### AWS (`provider: "aws"`) — 15

| `type` | Default `label` | Default `sublabel` | `iconKey` | `colorTheme` |
| :--- | :--- | :--- | :--- | :--- |
| `aws-ec2` | `AWS EC2` | `t3.medium` | `compute` | `amber` |
| `aws-lambda` | `AWS Lambda` | `Serverless Fn` | `lambda` | `amber` |
| `aws-ecs` | `Amazon ECS` | `Fargate Task` | `container` | `amber` |
| `aws-eks` | `Amazon EKS` | `Managed K8s` | `k8s` | `amber` |
| `aws-apigw` | `API Gateway` | `REST / WS` | `apigw` | `violet` |
| `aws-cloudfront` | `CloudFront` | `Edge CDN` | `cdn` | `violet` |
| `aws-route53` | `Route 53` | `Geo / Failover DNS` | `dns` | `violet` |
| `aws-s3` | `Amazon S3` | `Bucket Storage` | `storage` | `emerald` |
| `aws-rds` | `Amazon RDS` | `Multi-AZ DB` | `database` | `indigo` |
| `aws-dynamodb` | `DynamoDB` | `NoSQL Key-Value` | `nosql` | `indigo` |
| `aws-elasticache` | `ElastiCache` | `Managed Redis` | `cache` | `rose` |
| `aws-sqs` | `Amazon SQS` | `Async Queue` | `queue` | `rose` |
| `aws-sns` | `Amazon SNS` | `Pub/Sub Topic` | `notify` | `rose` |
| `aws-kinesis` | `Kinesis Stream` | `Real-time Stream` | `stream` | `violet` |
| `aws-cognito` | `Cognito` | `OIDC / JWT Auth` | `auth` | `rose` |

### GCP (`provider: "gcp"`) — 10

| `type` | Default `label` | Default `sublabel` | `iconKey` | `colorTheme` |
| :--- | :--- | :--- | :--- | :--- |
| `gcp-cloudrun` | `Cloud Run` | `Container App` | `container` | `sky` |
| `gcp-functions` | `Cloud Functions` | `Event Trigger` | `lambda` | `sky` |
| `gcp-gke` | `Google GKE` | `Managed K8s` | `k8s` | `sky` |
| `gcp-lb` | `Cloud Load Bal` | `Global Anycast` | `loadbalancer` | `violet` |
| `gcp-armor` | `Cloud Armor` | `Edge WAF` | `firewall` | `rose` |
| `gcp-cloudsql` | `Cloud SQL` | `Managed Postgres` | `database` | `indigo` |
| `gcp-memorystore` | `Memorystore` | `Managed Redis` | `cache` | `rose` |
| `gcp-gcs` | `Cloud Storage` | `GCS Bucket` | `storage` | `emerald` |
| `gcp-bigquery` | `BigQuery` | `Data Warehouse` | `analytics` | `sky` |
| `gcp-pubsub` | `Pub/Sub` | `Event Stream` | `queue` | `amber` |

### Azure (`provider: "azure"`) — 8

| `type` | Default `label` | Default `sublabel` | `iconKey` | `colorTheme` |
| :--- | :--- | :--- | :--- | :--- |
| `azure-vm` | `Azure VM` | `Standard_D2s_v5` | `compute` | `sky` |
| `azure-functions` | `Azure Functions` | `Serverless Fn` | `lambda` | `amber` |
| `azure-aks` | `Azure AKS` | `Managed K8s` | `k8s` | `indigo` |
| `azure-frontdoor` | `Front Door` | `Global CDN + WAF` | `cdn` | `violet` |
| `azure-blob` | `Blob Storage` | `Hot / Archive` | `storage` | `emerald` |
| `azure-cosmos` | `Cosmos DB` | `Multi-Region NoSQL` | `nosql` | `indigo` |
| `azure-sql` | `Azure SQL DB` | `Managed SQL` | `database` | `sky` |
| `azure-servicebus` | `Service Bus` | `Enterprise Queue` | `queue` | `amber` |

### Kubernetes (`provider: "k8s"`) — 9

| `type` | Default `label` | Default `sublabel` | `iconKey` | `colorTheme` | Default Stack |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `k8s-ingress` | `K8s Ingress` | `NGINX Controller` | `apigw` | `violet` | — |
| `k8s-service` | `K8s Service` | `ClusterIP` | `loadbalancer` | `indigo` | — |
| `k8s-deployment` | `K8s Deployment` | `Rolling Update` | `deployment` | `indigo` | `×3` |
| `k8s-pod` | `K8s Pod` | `Replica x3` | `container` | `sky` | `×3` |
| `k8s-container` | `Container` | `App / Sidecar` | `container` | `sky` | — |
| `k8s-config` | `ConfigMap` | `Env & Config` | `config` | `slate` | — |
| `k8s-secret` | `K8s Secret` | `TLS & Credentials` | `auth` | `rose` | — |
| `k8s-hpa` | `HPA Autoscale` | `CPU 70% · 2-10` | `autoscale` | `violet` | — |
| `k8s-pvc` | `Persistent Vol` | `SSD 100GB` | `volume` | `emerald` | — |

### Cloudflare (`provider: "cloudflare"`) — 5

| `type` | Default `label` | Default `sublabel` | `iconKey` | `colorTheme` |
| :--- | :--- | :--- | :--- | :--- |
| `cf-workers` | `CF Workers` | `Edge Serverless` | `edge` | `amber` |
| `cf-r2` | `Cloudflare R2` | `Zero-Egress Obj` | `storage` | `amber` |
| `cf-d1` | `Cloudflare D1` | `Edge SQLite` | `database` | `amber` |
| `cf-kv` | `Workers KV` | `Global Edge KV` | `cache` | `amber` |
| `cf-tunnel` | `CF Tunnel / WAF` | `Zero Trust Edge` | `firewall` | `rose` |

---

## Starter Templates (`templates --id <id>`) — 5

| Template ID | Name | Highlights |
| :--- | :--- | :--- |
| `three-tier` | `3-Tier Web App` | Client, CloudFront CDN, S3, VPC (`subnet-public`/`subnet-private`), ALB, EC2 A/B, RDS & Redis |
| `microservices-k8s` | `Microservices K8s` | `cluster` → `k8s-namespace` → `k8s-pod-box ×4` (`layout: "hstack"`, App + Envoy sidecar), `stackCount: 3/2` workloads, `animated: true` hot edges, Cloud SQL & Pub/Sub |
| `serverless-pipeline` | `Serverless Cloud Pipeline` | API Gateway, Lambda, SQS Buffer, S3 Raw Data Lake & BigQuery DW |
| `event-driven` | `Event-Driven Streaming` | Event Gateway, Kinesis Stream, Fargate Consumer, DynamoDB, SNS fan-out & sticky note |
| `multi-region-ha` | `Multi-Region Active-Active` | Route 53, Front Door WAF, dual Region A/B VPCs with cross-region DB replication |
