import {
  CATALOG_COMPONENTS,
  DEFAULT_NODE_HEIGHT,
  DEFAULT_NODE_WIDTH,
} from '../data/catalog';
import type {
  ColorTheme,
  DiagramDocument,
  EndpointKind,
  GroupKind,
  InfraEdge,
  InfraGroup,
  InfraNode,
  Provider,
} from '../types/diagram';
import {
  autoLayoutDiagram,
  computeSafeNodeWidth,
  type LayoutDirection,
} from './autoLayout';
import { normalizeStackCount } from './roughSvg';

export interface TerraformImportOptions {
  title?: string;
  direction?: LayoutDirection;
}

export type TerraformImportResult =
  | {
      ok: true;
      doc: DiagramDocument;
      detectedFormat: 'terraform';
      warnings: string[];
    }
  | {
      ok: false;
      error: string;
    };

interface HclBlock {
  keyword: string;
  labels: string[];
  body: string;
}

interface ResourceSpec {
  catalogId: string;
  providerOverride?: Provider;
  defaultSublabel?: string;
  tier: number;
  isPublicEntry?: boolean;
  isAsyncTarget?: boolean;
}

const COMP_BY_ID = new Map(CATALOG_COMPONENTS.map((c) => [c.id, c]));

// Tier order drives clean left-to-right / top-to-bottom traffic arrow direction:
// 10 DNS/Edge -> 20 CDN/WAF -> 30 LB/APIGW -> 40 Compute/K8s -> 50 Queue/Stream -> 60 DB/Cache/Storage/Vault
const RESOURCE_MAP: Record<string, ResourceSpec> = {
  // AWS
  aws_route53_zone: { catalogId: 'aws-route53', tier: 10, isPublicEntry: true },
  aws_route53_record: { catalogId: 'aws-route53', tier: 10, isPublicEntry: true },
  aws_cloudfront_distribution: { catalogId: 'aws-cloudfront', tier: 20, isPublicEntry: true },
  aws_wafv2_web_acl: { catalogId: 'firewall', providerOverride: 'aws', defaultSublabel: 'AWS WAFv2', tier: 20 },
  aws_waf_web_acl: { catalogId: 'firewall', providerOverride: 'aws', defaultSublabel: 'AWS WAF', tier: 20 },
  aws_lb: { catalogId: 'load-balancer', providerOverride: 'aws', defaultSublabel: 'AWS ALB / NLB', tier: 30, isPublicEntry: true },
  aws_alb: { catalogId: 'load-balancer', providerOverride: 'aws', defaultSublabel: 'AWS ALB', tier: 30, isPublicEntry: true },
  aws_elb: { catalogId: 'load-balancer', providerOverride: 'aws', defaultSublabel: 'Classic ELB', tier: 30, isPublicEntry: true },
  aws_apigatewayv2_api: { catalogId: 'aws-apigw', tier: 30, isPublicEntry: true },
  aws_api_gateway_rest_api: { catalogId: 'aws-apigw', tier: 30, isPublicEntry: true },
  aws_cognito_user_pool: { catalogId: 'aws-cognito', tier: 35, isAsyncTarget: true },
  aws_instance: { catalogId: 'aws-ec2', tier: 40 },
  aws_launch_template: { catalogId: 'aws-ec2', defaultSublabel: 'Launch Template', tier: 40 },
  aws_autoscaling_group: { catalogId: 'aws-ec2', defaultSublabel: 'Auto Scaling', tier: 40 },
  aws_lambda_function: { catalogId: 'aws-lambda', tier: 40 },
  aws_ecs_cluster: { catalogId: 'aws-ecs', defaultSublabel: 'ECS Cluster', tier: 40 },
  aws_ecs_service: { catalogId: 'aws-ecs', defaultSublabel: 'ECS Service', tier: 40 },
  aws_eks_cluster: { catalogId: 'aws-eks', tier: 40 },
  aws_eks_node_group: { catalogId: 'aws-eks', defaultSublabel: 'EKS Node Group', tier: 42 },
  aws_sqs_queue: { catalogId: 'aws-sqs', tier: 50, isAsyncTarget: true },
  aws_sns_topic: { catalogId: 'aws-sns', tier: 50, isAsyncTarget: true },
  aws_kinesis_stream: { catalogId: 'aws-kinesis', tier: 50, isAsyncTarget: true },
  aws_kinesis_firehose_delivery_stream: { catalogId: 'aws-kinesis', defaultSublabel: 'Firehose', tier: 50, isAsyncTarget: true },
  aws_elasticache_cluster: { catalogId: 'aws-elasticache', tier: 60, isAsyncTarget: true },
  aws_elasticache_replication_group: { catalogId: 'aws-elasticache', tier: 60, isAsyncTarget: true },
  aws_db_instance: { catalogId: 'aws-rds', tier: 60 },
  aws_rds_cluster: { catalogId: 'aws-rds', defaultSublabel: 'Aurora Cluster', tier: 60 },
  aws_dynamodb_table: { catalogId: 'aws-dynamodb', tier: 60 },
  aws_s3_bucket: { catalogId: 'aws-s3', tier: 60 },
  aws_ecr_repository: { catalogId: 'container-registry', providerOverride: 'aws', defaultSublabel: 'Amazon ECR', tier: 65, isAsyncTarget: true },
  aws_secretsmanager_secret: { catalogId: 'secrets-vault', providerOverride: 'aws', defaultSublabel: 'Secrets Manager', tier: 65, isAsyncTarget: true },

  // GCP
  google_dns_managed_zone: { catalogId: 'dns', providerOverride: 'gcp', defaultSublabel: 'Cloud DNS', tier: 10, isPublicEntry: true },
  google_compute_security_policy: { catalogId: 'gcp-armor', tier: 20 },
  google_compute_global_forwarding_rule: { catalogId: 'gcp-lb', tier: 30, isPublicEntry: true },
  google_compute_url_map: { catalogId: 'gcp-lb', defaultSublabel: 'URL Map LB', tier: 30, isPublicEntry: true },
  google_compute_backend_service: { catalogId: 'gcp-lb', defaultSublabel: 'Backend Service', tier: 32 },
  google_cloud_run_v2_service: { catalogId: 'gcp-cloudrun', tier: 40, isPublicEntry: true },
  google_cloud_run_service: { catalogId: 'gcp-cloudrun', tier: 40, isPublicEntry: true },
  google_cloudfunctions2_function: { catalogId: 'gcp-functions', tier: 40 },
  google_cloudfunctions_function: { catalogId: 'gcp-functions', tier: 40 },
  google_container_cluster: { catalogId: 'gcp-gke', tier: 40 },
  google_compute_instance: { catalogId: 'server', providerOverride: 'gcp', defaultSublabel: 'Compute Engine', tier: 40 },
  google_compute_instance_group_manager: { catalogId: 'server', providerOverride: 'gcp', defaultSublabel: 'Managed IG', tier: 40 },
  google_pubsub_topic: { catalogId: 'gcp-pubsub', tier: 50, isAsyncTarget: true },
  google_pubsub_subscription: { catalogId: 'gcp-pubsub', defaultSublabel: 'Pub/Sub Sub', tier: 52, isAsyncTarget: true },
  google_redis_instance: { catalogId: 'gcp-memorystore', tier: 60, isAsyncTarget: true },
  google_sql_database_instance: { catalogId: 'gcp-cloudsql', tier: 60 },
  google_storage_bucket: { catalogId: 'gcp-gcs', tier: 60 },
  google_bigquery_dataset: { catalogId: 'gcp-bigquery', tier: 60 },
  google_bigquery_table: { catalogId: 'gcp-bigquery', tier: 60 },
  google_artifact_registry_repository: { catalogId: 'container-registry', providerOverride: 'gcp', defaultSublabel: 'Artifact Registry', tier: 65, isAsyncTarget: true },
  google_secret_manager_secret: { catalogId: 'secrets-vault', providerOverride: 'gcp', defaultSublabel: 'Secret Manager', tier: 65, isAsyncTarget: true },

  // Azure
  azurerm_dns_zone: { catalogId: 'dns', providerOverride: 'azure', defaultSublabel: 'Azure DNS', tier: 10, isPublicEntry: true },
  azurerm_cdn_frontdoor_profile: { catalogId: 'azure-frontdoor', tier: 20, isPublicEntry: true },
  azurerm_frontdoor: { catalogId: 'azure-frontdoor', tier: 20, isPublicEntry: true },
  azurerm_lb: { catalogId: 'load-balancer', providerOverride: 'azure', defaultSublabel: 'Azure LB', tier: 30, isPublicEntry: true },
  azurerm_application_gateway: { catalogId: 'load-balancer', providerOverride: 'azure', defaultSublabel: 'App Gateway', tier: 30, isPublicEntry: true },
  azurerm_linux_virtual_machine: { catalogId: 'azure-vm', tier: 40 },
  azurerm_windows_virtual_machine: { catalogId: 'azure-vm', tier: 40 },
  azurerm_virtual_machine: { catalogId: 'azure-vm', tier: 40 },
  azurerm_linux_virtual_machine_scale_set: { catalogId: 'azure-vm', defaultSublabel: 'VM Scale Set', tier: 40 },
  azurerm_linux_function_app: { catalogId: 'azure-functions', tier: 40 },
  azurerm_windows_function_app: { catalogId: 'azure-functions', tier: 40 },
  azurerm_function_app: { catalogId: 'azure-functions', tier: 40 },
  azurerm_kubernetes_cluster: { catalogId: 'azure-aks', tier: 40 },
  azurerm_servicebus_namespace: { catalogId: 'azure-servicebus', tier: 50, isAsyncTarget: true },
  azurerm_servicebus_queue: { catalogId: 'azure-servicebus', tier: 50, isAsyncTarget: true },
  azurerm_servicebus_topic: { catalogId: 'azure-servicebus', tier: 50, isAsyncTarget: true },
  azurerm_redis_cache: { catalogId: 'cache', providerOverride: 'azure', defaultSublabel: 'Azure Redis', tier: 60, isAsyncTarget: true },
  azurerm_mssql_server: { catalogId: 'azure-sql', tier: 60 },
  azurerm_mssql_database: { catalogId: 'azure-sql', tier: 60 },
  azurerm_postgresql_flexible_server: { catalogId: 'azure-sql', defaultSublabel: 'Azure Postgres', tier: 60 },
  azurerm_mysql_flexible_server: { catalogId: 'azure-sql', defaultSublabel: 'Azure MySQL', tier: 60 },
  azurerm_cosmosdb_account: { catalogId: 'azure-cosmos', tier: 60 },
  azurerm_storage_account: { catalogId: 'azure-blob', tier: 60 },
  azurerm_container_registry: { catalogId: 'container-registry', providerOverride: 'azure', defaultSublabel: 'Azure ACR', tier: 65, isAsyncTarget: true },
  azurerm_key_vault: { catalogId: 'secrets-vault', providerOverride: 'azure', defaultSublabel: 'Key Vault', tier: 65, isAsyncTarget: true },

  // Cloudflare
  cloudflare_zone: { catalogId: 'dns', providerOverride: 'cloudflare', defaultSublabel: 'CF DNS Zone', tier: 10, isPublicEntry: true },
  cloudflare_record: { catalogId: 'dns', providerOverride: 'cloudflare', defaultSublabel: 'CF DNS Record', tier: 10, isPublicEntry: true },
  cloudflare_zero_trust_tunnel_cloudflared: { catalogId: 'cf-tunnel', tier: 20, isPublicEntry: true },
  cloudflare_tunnel: { catalogId: 'cf-tunnel', tier: 20, isPublicEntry: true },
  cloudflare_ruleset: { catalogId: 'cf-tunnel', defaultSublabel: 'CF WAF Rules', tier: 20 },
  cloudflare_worker_script: { catalogId: 'cf-workers', tier: 35, isPublicEntry: true },
  cloudflare_workers_script: { catalogId: 'cf-workers', tier: 35, isPublicEntry: true },
  cloudflare_r2_bucket: { catalogId: 'cf-r2', tier: 60 },
  cloudflare_d1_database: { catalogId: 'cf-d1', tier: 60 },
  cloudflare_workers_kv_namespace: { catalogId: 'cf-kv', tier: 60, isAsyncTarget: true },
};

const CONTAINER_RESOURCE_TYPES = new Set([
  'aws_vpc',
  'aws_subnet',
  'google_compute_network',
  'google_compute_subnetwork',
  'azurerm_virtual_network',
  'azurerm_subnet',
  'azurerm_resource_group',
]);

// Glue resources aren't rendered as boxes; instead their references bridge containment and edges.
const GLUE_RESOURCE_TYPES = new Set([
  'aws_lb_target_group',
  'aws_lb_listener',
  'aws_lb_listener_rule',
  'aws_lb_target_group_attachment',
  'aws_db_subnet_group',
  'aws_elasticache_subnet_group',
  'aws_security_group',
  'aws_security_group_rule',
  'aws_vpc_security_group_ingress_rule',
  'aws_vpc_security_group_egress_rule',
  'aws_route_table',
  'aws_route_table_association',
  'aws_internet_gateway',
  'aws_nat_gateway',
  'aws_eip',
  'aws_iam_role',
  'aws_iam_policy',
  'aws_iam_role_policy',
  'aws_iam_role_policy_attachment',
  'aws_iam_instance_profile',
  'aws_apigatewayv2_integration',
  'aws_apigatewayv2_route',
  'aws_apigatewayv2_stage',
  'aws_api_gateway_resource',
  'aws_api_gateway_method',
  'aws_api_gateway_integration',
  'aws_api_gateway_deployment',
  'aws_lambda_permission',
  'aws_lambda_event_source_mapping',
  'aws_sns_topic_subscription',
  'aws_s3_bucket_notification',
  'aws_s3_bucket_policy',
  'aws_s3_bucket_versioning',
  'aws_s3_bucket_public_access_block',
  'aws_s3_bucket_server_side_encryption_configuration',
  'aws_wafv2_web_acl_association',
  'aws_ecs_task_definition',
  'aws_cloudwatch_log_group',
  'aws_cloudwatch_event_rule',
  'aws_cloudwatch_event_target',
  'google_vpc_access_connector',
  'google_compute_firewall',
  'google_compute_router',
  'google_compute_router_nat',
  'google_compute_global_address',
  'google_compute_target_https_proxy',
  'google_compute_target_http_proxy',
  'google_compute_region_network_endpoint_group',
  'google_project_iam_member',
  'google_service_account',
  'google_cloud_run_service_iam_member',
  'google_cloud_run_v2_service_iam_member',
  'azurerm_network_interface',
  'azurerm_network_security_group',
  'azurerm_subnet_network_security_group_association',
  'azurerm_public_ip',
  'azurerm_service_plan',
  'azurerm_storage_container',
  'azurerm_role_assignment',
]);

const RESERVED_REF_ROOTS = new Set([
  'var',
  'local',
  'each',
  'count',
  'self',
  'path',
  'terraform',
  'data',
  'module',
  'true',
  'false',
  'null',
]);

function sanitizeId(raw: string): string {
  const slug = raw
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'item';
}

function createIdAllocator(): (preferred: string) => string {
  const used = new Set<string>();
  return (preferred: string): string => {
    if (!used.has(preferred)) {
      used.add(preferred);
      return preferred;
    }
    let suffix = 2;
    while (used.has(`${preferred}-${suffix}`)) suffix++;
    const unique = `${preferred}-${suffix}`;
    used.add(unique);
    return unique;
  };
}

function truncateText(text: string, maxLen = 36): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 1)}…`;
}

function humanizeTfName(name: string): string {
  return name
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .trim();
}

/**
 * Strips HCL comments (#, //, /* ... *\/) while preserving string literals and heredocs.
 */
function stripHclComments(input: string): string {
  let out = '';
  let i = 0;
  const len = input.length;

  while (i < len) {
    const ch = input[i];
    const next = input[i + 1];

    // Double-quoted string
    if (ch === '"') {
      out += ch;
      i++;
      while (i < len) {
        const c = input[i];
        out += c;
        if (c === '\\' && i + 1 < len) {
          out += input[i + 1];
          i += 2;
          continue;
        }
        i++;
        if (c === '"') break;
      }
      continue;
    }

    // Heredoc <<EOF or <<-EOF
    if (ch === '<' && next === '<') {
      const rest = input.slice(i);
      const hm = rest.match(/^<<-?([A-Za-z_][A-Za-z0-9_]*)[ \t]*\r?\n/);
      if (hm) {
        const marker = hm[1];
        out += hm[0];
        i += hm[0].length;
        const endRe = new RegExp(`^[ \\t]*${marker}[ \\t]*(?:\\r?\\n|$)`, 'm');
        const tail = input.slice(i);
        const endMatch = endRe.exec(tail);
        if (endMatch) {
          const sliceLen = endMatch.index + endMatch[0].length;
          out += tail.slice(0, sliceLen);
          i += sliceLen;
        } else {
          out += tail;
          i = len;
        }
        continue;
      }
    }

    // Line comment # or //
    if (ch === '#' || (ch === '/' && next === '/')) {
      while (i < len && input[i] !== '\n') i++;
      continue;
    }

    // Block comment /* ... */
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < len && !(input[i] === '*' && input[i + 1] === '/')) {
        if (input[i] === '\n') out += '\n';
        i++;
      }
      i += 2;
      continue;
    }

    out += ch;
    i++;
  }

  return out;
}

/**
 * Extracts top-level HCL blocks (resource, data, module, provider, variable, locals, terraform).
 */
function parseTopLevelHclBlocks(raw: string): HclBlock[] {
  const src = stripHclComments(raw);
  const blocks: HclBlock[] = [];
  let i = 0;
  const len = src.length;

  const skipWs = () => {
    while (i < len && /\s/.test(src[i])) i++;
  };

  const readIdent = (): string => {
    const start = i;
    while (i < len && /[A-Za-z0-9_-]/.test(src[i])) i++;
    return src.slice(start, i);
  };

  const readQuoted = (): string => {
    i++; // opening "
    let val = '';
    while (i < len) {
      const c = src[i];
      if (c === '\\' && i + 1 < len) {
        val += src[i + 1];
        i += 2;
        continue;
      }
      if (c === '"') {
        i++;
        break;
      }
      val += c;
      i++;
    }
    return val;
  };

  const readBracedBody = (): string => {
    i++; // opening {
    const start = i;
    let depth = 1;
    while (i < len && depth > 0) {
      const c = src[i];
      if (c === '"') {
        i++;
        while (i < len) {
          if (src[i] === '\\' && i + 1 < len) {
            i += 2;
            continue;
          }
          if (src[i] === '"') {
            i++;
            break;
          }
          i++;
        }
        continue;
      }
      if (c === '{') depth++;
      else if (c === '}') {
        depth--;
        if (depth === 0) {
          const body = src.slice(start, i);
          i++; // closing }
          return body;
        }
      }
      i++;
    }
    return src.slice(start, i);
  };

  while (i < len) {
    skipWs();
    if (i >= len) break;

    const keyword = readIdent();
    if (!keyword) {
      i++;
      continue;
    }

    const labels: string[] = [];
    while (i < len) {
      skipWs();
      if (src[i] === '"') {
        labels.push(readQuoted());
      } else if (src[i] === '{') {
        const body = readBracedBody();
        blocks.push({ keyword, labels, body });
        break;
      } else if (src[i] === '=') {
        // Top-level attribute assignment (rare in HCL), skip to newline
        while (i < len && src[i] !== '\n') i++;
        break;
      } else if (/[A-Za-z0-9_-]/.test(src[i])) {
        labels.push(readIdent());
      } else {
        i++;
        break;
      }
    }
  }

  return blocks;
}

function extractStringAttr(body: string, attrName: string, varDefaults: Map<string, string>): string | undefined {
  const strRe = new RegExp(`(?:^|\\n)[ \\t]*${attrName}[ \\t]*=[ \\t]*"([^"\\n]*)"`);
  const sm = body.match(strRe);
  if (sm) return sm[1].trim();

  // Check list with first string (e.g., address_space = ["10.0.0.0/16"])
  const listRe = new RegExp(`(?:^|\\n)[ \\t]*${attrName}[ \\t]*=[ \\t]*\\[[ \\t\\n]*"([^"\\n]*)"`);
  const lm = body.match(listRe);
  if (lm) return lm[1].trim();

  // Check var.xxx fallback
  const varRe = new RegExp(`(?:^|\\n)[ \\t]*${attrName}[ \\t]*=[ \\t]*var\\.([A-Za-z0-9_-]+)`);
  const vm = body.match(varRe);
  if (vm && varDefaults.has(vm[1])) {
    return varDefaults.get(vm[1]);
  }
  return undefined;
}

function extractBoolAttr(body: string, attrName: string): boolean | undefined {
  const re = new RegExp(`(?:^|\\n)[ \\t]*${attrName}[ \\t]*=[ \\t]*(true|false)\\b`);
  const m = body.match(re);
  if (!m) return undefined;
  return m[1] === 'true';
}

function extractNumberAttr(body: string, attrName: string): number | undefined {
  const re = new RegExp(`(?:^|\\n)[ \\t]*${attrName}[ \\t]*=[ \\t]*([0-9]+)\\b`);
  const m = body.match(re);
  if (!m) return undefined;
  const num = Number(m[1]);
  return Number.isFinite(num) ? num : undefined;
}

function extractTagName(body: string, varDefaults: Map<string, string>): string | undefined {
  const tagsBlock = body.match(/\btags\s*=?\s*\{([\s\S]*?)\}/);
  if (!tagsBlock) return undefined;
  return (
    extractStringAttr(tagsBlock[1], 'Name', varDefaults) ??
    extractStringAttr(tagsBlock[1], 'name', varDefaults)
  );
}

/**
 * Extracts all `<resource_type>.<resource_name>` references from an HCL block body
 * (including inside `${...}` interpolations and `data.<type>.<name>` references).
 */
function extractResourceRefs(body: string): string[] {
  const refs = new Set<string>();
  // Match data.<type>.<name>
  const dataRe = /\bdata\.([a-z][a-z0-9_]*)\.([A-Za-z0-9_-]+)\b/g;
  let m: RegExpExecArray | null;
  while ((m = dataRe.exec(body)) !== null) {
    refs.add(`data.${m[1]}.${m[2]}`);
  }
  // Match module.<name>
  const modRe = /\bmodule\.([A-Za-z0-9_-]+)\b/g;
  while ((m = modRe.exec(body)) !== null) {
    refs.add(`module.${m[1]}`);
  }
  // Match <resource_type>.<resource_name>
  const resRe = /\b([a-z][a-z0-9_]*_[a-z0-9_]+)\.([A-Za-z0-9_-]+)\b/g;
  while ((m = resRe.exec(body)) !== null) {
    if (RESERVED_REF_ROOTS.has(m[1])) continue;
    refs.add(`${m[1]}.${m[2]}`);
  }
  return [...refs];
}

function inferProviderFromType(tfType: string): Provider {
  if (tfType.startsWith('aws_')) return 'aws';
  if (tfType.startsWith('google_')) return 'gcp';
  if (tfType.startsWith('azurerm_')) return 'azure';
  if (tfType.startsWith('cloudflare_')) return 'cloudflare';
  if (tfType.startsWith('kubernetes_') || tfType.startsWith('helm_')) return 'k8s';
  return 'generic';
}

function classifyTerraformModule(source: string, name: string): {
  kind: 'group';
  groupKind: GroupKind;
  colorTheme: ColorTheme;
} | {
  kind: 'node';
  spec: ResourceSpec;
} {
  const s = `${source} ${name}`.toLowerCase();
  if (s.includes('vpc') || s.includes('network')) {
    return { kind: 'group', groupKind: 'vpc', colorTheme: 'indigo' };
  }
  if (s.includes('eks')) return { kind: 'node', spec: { catalogId: 'aws-eks', tier: 40 } };
  if (s.includes('gke')) return { kind: 'node', spec: { catalogId: 'gcp-gke', tier: 40 } };
  if (s.includes('aks')) return { kind: 'node', spec: { catalogId: 'azure-aks', tier: 40 } };
  if (s.includes('rds') || s.includes('aurora')) return { kind: 'node', spec: { catalogId: 'aws-rds', tier: 60 } };
  if (s.includes('cloudsql') || s.includes('sql')) return { kind: 'node', spec: { catalogId: 'database', tier: 60 } };
  if (s.includes('s3')) return { kind: 'node', spec: { catalogId: 'aws-s3', tier: 60 } };
  if (s.includes('gcs') || s.includes('storage')) return { kind: 'node', spec: { catalogId: 'storage', tier: 60 } };
  if (s.includes('alb') || s.includes('elb') || s.includes('load-bal')) {
    return { kind: 'node', spec: { catalogId: 'load-balancer', tier: 30, isPublicEntry: true } };
  }
  if (s.includes('cloudfront') || s.includes('cdn')) {
    return { kind: 'node', spec: { catalogId: 'aws-cloudfront', tier: 20, isPublicEntry: true } };
  }
  if (s.includes('lambda')) return { kind: 'node', spec: { catalogId: 'aws-lambda', tier: 40 } };
  if (s.includes('ecs')) return { kind: 'node', spec: { catalogId: 'aws-ecs', tier: 40 } };
  if (s.includes('redis') || s.includes('elasticache') || s.includes('cache')) {
    return { kind: 'node', spec: { catalogId: 'cache', tier: 60, isAsyncTarget: true } };
  }
  if (s.includes('sqs') || s.includes('pubsub') || s.includes('kafka') || s.includes('queue')) {
    return { kind: 'node', spec: { catalogId: 'queue', tier: 50, isAsyncTarget: true } };
  }
  return { kind: 'node', spec: { catalogId: 'server', defaultSublabel: 'Terraform Module', tier: 40 } };
}

function makeCatalogNode(params: {
  id: string;
  catalogId: string;
  label: string;
  sublabel?: string;
  seed: number;
  stackCount?: number;
  parentId?: string;
  providerOverride?: Provider;
}): InfraNode {
  const comp = COMP_BY_ID.get(params.catalogId) ?? COMP_BY_ID.get('server')!;
  const label = params.label.trim() || comp.label;
  const stackCount = normalizeStackCount(params.stackCount);
  return {
    id: params.id,
    type: comp.id,
    provider: params.providerOverride ?? comp.provider,
    label,
    sublabel: truncateText(params.sublabel ?? comp.defaultSublabel),
    iconKey: comp.iconKey,
    x: 0,
    y: 0,
    width: computeSafeNodeWidth(label, DEFAULT_NODE_WIDTH),
    height: DEFAULT_NODE_HEIGHT,
    colorTheme: comp.colorTheme,
    seed: params.seed,
    ...(stackCount > 1 ? { stackCount } : {}),
    ...(params.parentId ? { parentId: params.parentId } : {}),
  };
}

/**
 * Heuristic check to distinguish Terraform HCL from YAML before attempting YAML parsing.
 */
export function looksLikeTerraformHcl(raw: string): boolean {
  const stripped = stripHclComments(raw);
  return (
    /(?:^|\n)\s*resource\s+"[a-z][a-z0-9_]+"\s+"[A-Za-z0-9_-]+"\s*\{/.test(stripped) ||
    /(?:^|\n)\s*module\s+"[A-Za-z0-9_-]+"\s*\{/.test(stripped) ||
    /(?:^|\n)\s*terraform\s*\{/.test(stripped) ||
    /(?:^|\n)\s*provider\s+"[a-z][a-z0-9_-]+"\s*\{/.test(stripped)
  );
}

/**
 * Parses Terraform HCL (`.tf`) definitions for AWS, GCP, Azure, and Cloudflare into a laid-out
 * InfraSketch v2 `DiagramDocument`.
 */
export function importTerraformHcl(
  rawHcl: string,
  options: TerraformImportOptions = {}
): TerraformImportResult {
  if (!rawHcl.trim()) {
    return { ok: false, error: 'Konten Terraform (.tf) kosong.' };
  }

  const blocks = parseTopLevelHclBlocks(rawHcl);
  if (blocks.length === 0) {
    return {
      ok: false,
      error: 'Tidak ditemukan blok Terraform HCL (resource / module) yang valid.',
    };
  }

  const warnings: string[] = [];
  const varDefaults = new Map<string, string>();
  const providerRegions = new Map<string, string>();

  for (const b of blocks) {
    if (b.keyword === 'variable' && b.labels[0]) {
      const def = extractStringAttr(b.body, 'default', varDefaults);
      if (def !== undefined) varDefaults.set(b.labels[0], def);
    } else if (b.keyword === 'provider' && b.labels[0]) {
      const reg =
        extractStringAttr(b.body, 'region', varDefaults) ??
        extractStringAttr(b.body, 'location', varDefaults);
      if (reg) providerRegions.set(b.labels[0], reg);
    }
  }

  const allocGroupId = createIdAllocator();
  const allocNodeId = createIdAllocator();
  const allocEdgeId = createIdAllocator();
  let seed = 3101;

  interface ParsedEntity {
    key: string; // e.g. "aws_instance.web" or "module.vpc"
    tfType: string;
    tfName: string;
    body: string;
    refs: string[];
    isData?: boolean;
  }

  const entities = new Map<string, ParsedEntity>();
  const resourceBlocks: ParsedEntity[] = [];
  const moduleBlocks: ParsedEntity[] = [];
  const glueBlocks: ParsedEntity[] = [];

  for (const b of blocks) {
    if (b.keyword === 'resource' && b.labels.length >= 2) {
      const [tfType, tfName] = b.labels;
      const key = `${tfType}.${tfName}`;
      const ent: ParsedEntity = {
        key,
        tfType,
        tfName,
        body: b.body,
        refs: extractResourceRefs(b.body),
      };
      entities.set(key, ent);
      if (GLUE_RESOURCE_TYPES.has(tfType)) {
        glueBlocks.push(ent);
      } else {
        resourceBlocks.push(ent);
      }
    } else if (b.keyword === 'data' && b.labels.length >= 2) {
      const [tfType, tfName] = b.labels;
      const key = `data.${tfType}.${tfName}`;
      const ent: ParsedEntity = {
        key,
        tfType,
        tfName,
        body: b.body,
        refs: extractResourceRefs(b.body),
        isData: true,
      };
      entities.set(key, ent);
      // Only materialize data blocks if they are VPC/subnet containers referenced by real resources
      if (CONTAINER_RESOURCE_TYPES.has(tfType)) {
        resourceBlocks.push(ent);
      }
    } else if (b.keyword === 'module' && b.labels.length >= 1) {
      const tfName = b.labels[0];
      const key = `module.${tfName}`;
      const ent: ParsedEntity = {
        key,
        tfType: 'module',
        tfName,
        body: b.body,
        refs: extractResourceRefs(b.body),
      };
      entities.set(key, ent);
      moduleBlocks.push(ent);
    }
  }

  if (resourceBlocks.length === 0 && moduleBlocks.length === 0) {
    return {
      ok: false,
      error: 'Tidak ditemukan blok `resource` atau `module` Terraform untuk dijadikan diagram.',
    };
  }

  // Filter out unreferenced data containers so read-only data blocks don't create empty boxes
  const allReferencedKeys = new Set<string>();
  for (const ent of [...resourceBlocks, ...moduleBlocks, ...glueBlocks]) {
    for (const r of ent.refs) allReferencedKeys.add(r);
  }

  const groups: InfraGroup[] = [];
  const nodes: InfraNode[] = [];
  const edges: InfraEdge[] = [];

  const keyToGroupId = new Map<string, string>();
  const keyToGroupKind = new Map<string, GroupKind>();
  const keyToNodeId = new Map<string, string>();
  const keyToSpec = new Map<string, ResourceSpec>();

  // 1. Build container groups (Resource Groups -> VPCs -> Subnets)
  const containerEntities = resourceBlocks.filter(
    (e) => CONTAINER_RESOURCE_TYPES.has(e.tfType) && (!e.isData || allReferencedKeys.has(e.key))
  );

  // Also check VPC-like modules
  for (const mod of moduleBlocks) {
    const source = extractStringAttr(mod.body, 'source', varDefaults) ?? '';
    const classified = classifyTerraformModule(source, mod.tfName);
    if (classified.kind === 'group') {
      const gid = allocGroupId(`grp-${sanitizeId(mod.tfName)}`);
      const cidr = extractStringAttr(mod.body, 'cidr', varDefaults) ?? extractStringAttr(mod.body, 'cidr_block', varDefaults);
      groups.push({
        id: gid,
        kind: classified.groupKind,
        label: truncateText(humanizeTfName(mod.tfName), 22),
        meta: cidr ?? 'module',
        x: 0,
        y: 0,
        width: 520,
        height: 340,
        colorTheme: classified.colorTheme,
        seed: seed++,
      });
      keyToGroupId.set(mod.key, gid);
      keyToGroupKind.set(mod.key, classified.groupKind);
    }
  }

  const containerOrder = (tfType: string): number => {
    if (tfType === 'azurerm_resource_group') return 0;
    if (tfType === 'aws_vpc' || tfType === 'google_compute_network' || tfType === 'azurerm_virtual_network') return 1;
    return 2;
  };
  containerEntities.sort((a, b) => containerOrder(a.tfType) - containerOrder(b.tfType));

  for (const ent of containerEntities) {
    const tagName = extractTagName(ent.body, varDefaults);
    const explicitName = extractStringAttr(ent.body, 'name', varDefaults);
    const labelBase = tagName || explicitName || humanizeTfName(ent.tfName);
    const gid = allocGroupId(`grp-${sanitizeId(ent.tfName)}`);

    let kind: GroupKind = 'vpc';
    let colorTheme: ColorTheme = 'indigo';
    let meta = '';

    if (ent.tfType === 'azurerm_resource_group') {
      kind = 'az';
      colorTheme = 'slate';
      meta = extractStringAttr(ent.body, 'location', varDefaults) ?? 'Resource Group';
    } else if (
      ent.tfType === 'aws_vpc' ||
      ent.tfType === 'google_compute_network' ||
      ent.tfType === 'azurerm_virtual_network'
    ) {
      kind = 'vpc';
      colorTheme = 'indigo';
      meta =
        extractStringAttr(ent.body, 'cidr_block', varDefaults) ??
        extractStringAttr(ent.body, 'address_space', varDefaults) ??
        providerRegions.get('aws') ??
        providerRegions.get('google') ??
        'VPC';
    } else {
      // Subnet
      const mapPub = extractBoolAttr(ent.body, 'map_public_ip_on_launch');
      const isPublic =
        mapPub === true ||
        /\bpublic\b/i.test(`${ent.tfName} ${labelBase}`);
      kind = isPublic ? 'subnet-public' : 'subnet-private';
      colorTheme = isPublic ? 'sky' : 'emerald';
      const cidr =
        extractStringAttr(ent.body, 'cidr_block', varDefaults) ??
        extractStringAttr(ent.body, 'ip_cidr_range', varDefaults) ??
        extractStringAttr(ent.body, 'address_prefixes', varDefaults);
      const az =
        extractStringAttr(ent.body, 'availability_zone', varDefaults) ??
        extractStringAttr(ent.body, 'region', varDefaults);
      meta = cidr || az || (isPublic ? 'public' : 'private');
    }

    // Resolve parent container (subnet -> vpc, vpc -> resource_group)
    let parentId: string | undefined;
    for (const ref of ent.refs) {
      const refGid = keyToGroupId.get(ref);
      const refKind = keyToGroupKind.get(ref);
      if (!refGid || !refKind) continue;
      if (kind.startsWith('subnet-') && refKind === 'vpc') {
        parentId = refGid;
        break;
      }
      if (kind === 'vpc' && refKind === 'az') {
        parentId = refGid;
        break;
      }
    }

    groups.push({
      id: gid,
      kind,
      label: truncateText(labelBase, 22),
      meta: truncateText(meta, 26),
      x: 0,
      y: 0,
      width: kind === 'vpc' ? 520 : 320,
      height: kind === 'vpc' ? 340 : 220,
      colorTheme,
      seed: seed++,
      ...(parentId ? { parentId } : {}),
    });
    keyToGroupId.set(ent.key, gid);
    keyToGroupKind.set(ent.key, kind);
  }

  // Helper to resolve transitive container parent (direct ref or via glue like aws_db_subnet_group / azurerm_network_interface)
  const glueRefMap = new Map<string, string[]>();
  for (const g of glueBlocks) {
    glueRefMap.set(g.key, g.refs);
  }

  const findContainerParent = (refs: string[]): string | undefined => {
    const queue = [...refs];
    const visited = new Set<string>(queue);
    let bestSubnet: string | undefined;
    let bestVpc: string | undefined;
    let bestAz: string | undefined;

    while (queue.length > 0) {
      const cur = queue.shift()!;
      const gid = keyToGroupId.get(cur);
      const gKind = keyToGroupKind.get(cur);
      if (gid && gKind) {
        if (gKind.startsWith('subnet-') && !bestSubnet) bestSubnet = gid;
        else if (gKind === 'vpc' && !bestVpc) bestVpc = gid;
        else if (gKind === 'az' && !bestAz) bestAz = gid;
      }
      const nextRefs = glueRefMap.get(cur);
      if (nextRefs) {
        for (const nr of nextRefs) {
          if (!visited.has(nr)) {
            visited.add(nr);
            queue.push(nr);
          }
        }
      }
    }
    return bestSubnet ?? bestVpc ?? bestAz;
  };

  // 2. Build component nodes from Terraform resources and non-VPC modules
  const componentEntities = resourceBlocks.filter(
    (e) => !CONTAINER_RESOURCE_TYPES.has(e.tfType) && !e.isData
  );

  for (const ent of componentEntities) {
    const mapped = RESOURCE_MAP[ent.tfType];
    if (!mapped) {
      warnings.push(`Resource Terraform "${ent.tfType}.${ent.tfName}" tidak dipetakan dan dilewati.`);
      continue;
    }

    const tagName = extractTagName(ent.body, varDefaults);
    const explicitName =
      extractStringAttr(ent.body, 'function_name', varDefaults) ??
      extractStringAttr(ent.body, 'cluster_name', varDefaults) ??
      extractStringAttr(ent.body, 'bucket', varDefaults) ??
      extractStringAttr(ent.body, 'identifier', varDefaults) ??
      extractStringAttr(ent.body, 'name', varDefaults);
    const label = truncateText(tagName || explicitName || humanizeTfName(ent.tfName), 22);

    const sublabelDetail =
      extractStringAttr(ent.body, 'instance_type', varDefaults) ??
      extractStringAttr(ent.body, 'instance_class', varDefaults) ??
      extractStringAttr(ent.body, 'machine_type', varDefaults) ??
      extractStringAttr(ent.body, 'size', varDefaults) ??
      extractStringAttr(ent.body, 'runtime', varDefaults) ??
      extractStringAttr(ent.body, 'engine', varDefaults) ??
      extractStringAttr(ent.body, 'database_version', varDefaults) ??
      extractStringAttr(ent.body, 'node_type', varDefaults) ??
      extractStringAttr(ent.body, 'sku_name', varDefaults) ??
      extractStringAttr(ent.body, 'load_balancer_type', varDefaults);

    const countVal = extractNumberAttr(ent.body, 'count') ?? extractNumberAttr(ent.body, 'desired_count');
    const stackCount = countVal && countVal > 1 ? Math.min(99, countVal) : undefined;
    const parentId = findContainerParent(ent.refs);

    const nid = allocNodeId(`node-${sanitizeId(ent.tfName)}`);
    nodes.push(
      makeCatalogNode({
        id: nid,
        catalogId: mapped.catalogId,
        label,
        sublabel: sublabelDetail || mapped.defaultSublabel,
        seed: seed++,
        stackCount,
        parentId,
        providerOverride: mapped.providerOverride ?? inferProviderFromType(ent.tfType),
      })
    );
    keyToNodeId.set(ent.key, nid);
    keyToSpec.set(ent.key, mapped);
  }

  for (const mod of moduleBlocks) {
    if (keyToGroupId.has(mod.key)) continue;
    const source = extractStringAttr(mod.body, 'source', varDefaults) ?? '';
    const classified = classifyTerraformModule(source, mod.tfName);
    if (classified.kind !== 'node') continue;

    const nid = allocNodeId(`node-${sanitizeId(mod.tfName)}`);
    const parentId = findContainerParent(mod.refs);
    nodes.push(
      makeCatalogNode({
        id: nid,
        catalogId: classified.spec.catalogId,
        label: truncateText(humanizeTfName(mod.tfName), 22),
        sublabel: classified.spec.defaultSublabel ?? (source ? truncateText(source.split('/').slice(-2).join('/'), 28) : undefined),
        seed: seed++,
        parentId,
      })
    );
    keyToNodeId.set(mod.key, nid);
    keyToSpec.set(mod.key, classified.spec);
  }

  if (groups.length === 0 && nodes.length === 0) {
    return {
      ok: false,
      error:
        'Tidak ada resource Terraform yang dikenali (AWS, GCP, Azure, atau Cloudflare) untuk digambar.',
    };
  }

  // 3. Wire edges from direct resource references and glue bridge resources
  const edgeKeys = new Set<string>();
  const addEdge = (
    srcId: string,
    srcKind: EndpointKind,
    tgtId: string,
    tgtKind: EndpointKind,
    label: string,
    lineStyle: 'solid' | 'dashed',
    colorTheme: ColorTheme
  ) => {
    if (srcId === tgtId && srcKind === tgtKind) return;
    const pairKey = `${srcKind}:${srcId}->${tgtKind}:${tgtId}`;
    const revKey = `${tgtKind}:${tgtId}->${srcKind}:${srcId}`;
    if (edgeKeys.has(pairKey) || edgeKeys.has(revKey)) return;
    edgeKeys.add(pairKey);
    edges.push({
      id: allocEdgeId('edge-tf'),
      sourceId: srcId,
      sourceKind: srcKind,
      sourceAnchor: 'right',
      targetId: tgtId,
      targetKind: tgtKind,
      targetAnchor: 'left',
      label,
      lineStyle,
      routing: 'curved',
      arrowHead: 'end',
      colorTheme,
      seed: seed++,
    });
  };

  const connectResourceKeys = (keyA: string, keyB: string, overrideLabel?: string, forceDashed?: boolean) => {
    const idA = keyToNodeId.get(keyA);
    const idB = keyToNodeId.get(keyB);
    if (!idA || !idB || idA === idB) return;

    const specA = keyToSpec.get(keyA);
    const specB = keyToSpec.get(keyB);
    const tierA = specA?.tier ?? 40;
    const tierB = specB?.tier ?? 40;

    // Orient arrow from lower tier (upstream/edge) to higher tier (downstream/data)
    let srcKey = keyA;
    let tgtKey = keyB;
    if (tierA > tierB) {
      srcKey = keyB;
      tgtKey = keyA;
    }

    const srcId = keyToNodeId.get(srcKey)!;
    const tgtId = keyToNodeId.get(tgtKey)!;
    const tgtSpec = keyToSpec.get(tgtKey);
    const srcSpec = keyToSpec.get(srcKey);
    const isDashed = Boolean(forceDashed || tgtSpec?.isAsyncTarget || srcSpec?.isAsyncTarget);
    const label =
      overrideLabel ??
      (tgtSpec?.isAsyncTarget
        ? 'Async'
        : (srcSpec?.tier ?? 40) <= 30
          ? 'HTTPS'
          : '');
    const color: ColorTheme = isDashed ? 'amber' : (srcSpec?.tier ?? 40) <= 30 ? 'violet' : 'slate';
    addEdge(srcId, 'node', tgtId, 'node', label, isDashed ? 'dashed' : 'solid', color);
  };

  // Direct references between materialized nodes
  for (const ent of [...componentEntities, ...moduleBlocks]) {
    if (!keyToNodeId.has(ent.key)) continue;
    for (const ref of ent.refs) {
      if (keyToNodeId.has(ref)) {
        connectResourceKeys(ent.key, ref);
      }
    }
  }

  // Transitive references through glue resources (LB listeners/target groups, APIGW integrations, event mappings)
  const glueConnectedNodes = (startGlueKey: string): string[] => {
    const found = new Set<string>();
    const queue = [startGlueKey];
    const visited = new Set<string>([startGlueKey]);
    while (queue.length > 0) {
      const cur = queue.shift()!;
      const refs = glueRefMap.get(cur) ?? [];
      for (const r of refs) {
        if (keyToNodeId.has(r)) {
          found.add(r);
        } else if (glueRefMap.has(r) && !visited.has(r)) {
          visited.add(r);
          queue.push(r);
        }
      }
    }
    // Also find other glue blocks that reference this glue block (e.g. listener -> target_group <- attachment)
    for (const other of glueBlocks) {
      if (other.refs.includes(startGlueKey)) {
        for (const r of other.refs) {
          if (keyToNodeId.has(r)) found.add(r);
        }
      }
    }
    return [...found];
  };

  for (const glue of glueBlocks) {
    // Skip pure network/IAM glue from creating spurious data-plane edges
    if (
      glue.tfType.includes('subnet_group') ||
      glue.tfType.includes('security_group') ||
      glue.tfType.includes('route_table') ||
      glue.tfType.includes('iam_') ||
      glue.tfType.includes('role_assignment') ||
      glue.tfType.includes('network_interface')
    ) {
      continue;
    }

    const touched = glueConnectedNodes(glue.key);
    if (touched.length < 2) continue;

    const isEventGlue =
      glue.tfType.includes('event_source_mapping') ||
      glue.tfType.includes('subscription') ||
      glue.tfType.includes('notification') ||
      glue.tfType.includes('event_target');
    const isInvokeGlue = glue.tfType.includes('integration') || glue.tfType.includes('route');

    for (let i = 0; i < touched.length; i++) {
      for (let j = i + 1; j < touched.length; j++) {
        connectResourceKeys(
          touched[i],
          touched[j],
          isEventGlue ? 'Trigger' : isInvokeGlue ? 'Invoke' : undefined,
          isEventGlue
        );
      }
    }
  }

  // 4. Add external Client / Web entrypoint connected to outermost public entrypoints
  const publicEntries = [...keyToNodeId.entries()]
    .filter(([k]) => keyToSpec.get(k)?.isPublicEntry)
    .sort((a, b) => (keyToSpec.get(a[0])?.tier ?? 40) - (keyToSpec.get(b[0])?.tier ?? 40));

  if (publicEntries.length > 0) {
    const minTier = keyToSpec.get(publicEntries[0][0])?.tier ?? 30;
    const outermost = publicEntries.filter(([k]) => (keyToSpec.get(k)?.tier ?? 40) === minTier);
    const clientId = allocNodeId('node-client');
    nodes.unshift(
      makeCatalogNode({
        id: clientId,
        catalogId: 'client',
        label: 'Client / Web',
        sublabel: 'External Traffic',
        seed: seed++,
      })
    );
    for (const [, targetNodeId] of outermost) {
      addEdge(clientId, 'node', targetNodeId, 'node', 'HTTPS', 'solid', 'violet');
    }
  }

  const detectedProviders = new Set(nodes.map((n) => n.provider).filter((p) => p !== 'generic'));
  const providerTitle =
    detectedProviders.size === 1
      ? `${[...detectedProviders][0].toUpperCase()} Terraform Architecture`
      : 'Terraform Cloud Architecture';

  const baseDoc: DiagramDocument = {
    version: 2,
    title: options.title?.trim() || providerTitle,
    updatedAt: new Date().toISOString(),
    groups,
    nodes,
    texts: [],
    edges,
  };

  return {
    ok: true,
    doc: autoLayoutDiagram(baseDoc, { direction: options.direction ?? 'LR', updateAnchors: true }),
    detectedFormat: 'terraform',
    warnings,
  };
}
