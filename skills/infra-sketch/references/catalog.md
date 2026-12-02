# InfraSketch Catalog & JSON Reference

Reference for all built-in containers, cloud components, icon keys, color themes, and starter templates supported by InfraSketch v2 documents (`*.infrasketch.json`).

You can also query live JSON metadata from the CLI:
```bash
node <skill-dir>/scripts/infrasketch.mjs catalog --json
```

---

## Color Themes (`colorTheme`)

| Theme ID | Usage / Tone | Stroke | Fill |
| :--- | :--- | :--- | :--- |
| `slate` | Neutral / clients / DNS / configs | `#334155` | `#ffffff` |
| `indigo` | VPCs / primary databases / services | `#4338ca` | `#eef2ff` |
| `sky` | Compute / app servers / public subnets | `#0369a1` | `#f0f9ff` |
| `emerald` | Databases / storage / private subnets | `#047857` | `#ecfdf5` |
| `amber` | Queues / streams / sticky notes / compute | `#b45309` | `#fffbeb` |
| `violet` | Gateways / CDNs / load balancers / K8s clusters | `#6d28d9` | `#f5f3ff` |
| `rose` | Security / WAF / auth / caches / alerts | `#be123c` | `#fff1f2` |

---

## Container Groups (`groups[]`)

Minimum dimensions enforced on import/validation: `160 x 120`.
Containers with `kind !== "cluster"` render with a dashed hand-drawn border; `cluster` renders with a solid hand-drawn border.

| `kind` | Default Label | Default `meta` | Default `colorTheme` | Default Size (`w x h`) |
| :--- | :--- | :--- | :--- | :--- |
| `vpc` | `VPC Network` | `10.0.0.0/16` | `indigo` | `520 x 340` |
| `subnet-public` | `Public Subnet` | `10.0.1.0/24` | `sky` | `320 x 220` |
| `subnet-private` | `Private Subnet` | `10.0.2.0/24` | `emerald` | `320 x 220` |
| `cluster` | `K8s Cluster` | `us-east-1` | `violet` | `460 x 300` |

---

## Icon Keys (`iconKey`)

All 22 valid vector icon keys:
`client`, `server`, `database`, `nosql`, `loadbalancer`, `cache`, `queue`, `stream`, `notify`, `storage`, `cdn`, `firewall`, `auth`, `dns`, `compute`, `lambda`, `apigw`, `container`, `k8s`, `analytics`, `config`, `volume`

---

## Components (`nodes[]`) — 48 Catalog Entries

Default node size: `184 x 76` (minimum: `110 x 60`).

### Generic (`provider: "generic"`)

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

### AWS (`provider: "aws"`)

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

### GCP (`provider: "gcp"`)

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

### Azure (`provider: "azure"`)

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

### Kubernetes (`provider: "k8s"`)

| `type` | Default `label` | Default `sublabel` | `iconKey` | `colorTheme` |
| :--- | :--- | :--- | :--- | :--- |
| `k8s-ingress` | `K8s Ingress` | `NGINX Controller` | `apigw` | `violet` |
| `k8s-service` | `K8s Service` | `ClusterIP` | `loadbalancer` | `indigo` |
| `k8s-pod` | `K8s Pod` | `Replica x3` | `container` | `sky` |
| `k8s-config` | `ConfigMap` | `Env & Secret` | `config` | `slate` |
| `k8s-pvc` | `Persistent Vol` | `SSD 100GB` | `volume` | `emerald` |

---

## Starter Templates (`templates --id <id>`)

| Template ID | Name | Summary |
| :--- | :--- | :--- |
| `three-tier` | `3-Tier Web App` | Client, CDN, Load Balancer, VPC Public/Private Subnet, App Servers & DB |
| `microservices-k8s` | `Microservices K8s` | API Gateway, Kubernetes Cluster (Ingress + Services), Pub/Sub & Managed DB |
| `serverless-pipeline` | `Serverless Cloud Pipeline` | API Gateway, Lambda / Cloud Run, Queue, Object Storage & Data Warehouse |
| `event-driven` | `Event-Driven Streaming` | API Gateway, Kafka / Kinesis Stream, Async Consumers, NoSQL & Notifikasi |
| `multi-region-ha` | `Multi-Region Active-Active` | Global DNS & Edge WAF, Region A & B VPC with cross-region DB replication |
| `blank` | `Kanvas Kosong` | Empty v2 starter canvas |
