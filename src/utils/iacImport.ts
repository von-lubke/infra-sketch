import { parseAllDocuments } from 'yaml';
import {
  CATALOG_COMPONENTS,
  DEFAULT_NODE_HEIGHT,
  DEFAULT_NODE_WIDTH,
} from '../data/catalog';
import type {
  ColorTheme,
  DiagramDocument,
  EndpointKind,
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
import { importTerraformHcl, looksLikeTerraformHcl } from './terraformImport';

export type IacFormat = 'auto' | 'compose' | 'k8s' | 'terraform';

export interface IacImportOptions {
  format?: IacFormat;
  title?: string;
  direction?: LayoutDirection;
}

export type IacImportResult =
  | {
      ok: true;
      doc: DiagramDocument;
      detectedFormat: 'compose' | 'k8s' | 'terraform';
      warnings: string[];
    }
  | {
      ok: false;
      error: string;
    };

function isRecord(val: unknown): val is Record<string, unknown> {
  return Boolean(val && typeof val === 'object' && !Array.isArray(val));
}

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

function formatImageTag(image: unknown): string {
  if (typeof image !== 'string' || !image.trim()) return '';
  const cleaned = image.trim();
  const slashIdx = cleaned.lastIndexOf('/');
  return slashIdx >= 0 ? cleaned.slice(slashIdx + 1) : cleaned;
}

function formatPortsSummary(ports: unknown): string {
  if (!Array.isArray(ports) || ports.length === 0) return '';
  const labels: string[] = [];
  for (const entry of ports.slice(0, 3)) {
    if (typeof entry === 'string' || typeof entry === 'number') {
      const str = String(entry).split('/')[0];
      const hostPort = str.includes(':') ? str.split(':')[0] : str;
      if (hostPort) labels.push(`:${hostPort}`);
    } else if (isRecord(entry)) {
      const pub = entry.published ?? entry.target;
      if (pub !== undefined) labels.push(`:${String(pub)}`);
    }
  }
  if (labels.length === 0) return '';
  const extra = ports.length > 3 ? ` +${ports.length - 3}` : '';
  return `${labels.join(',')}${extra}`;
}

function extractComposeEnvServiceRefs(
  rawEnv: unknown,
  knownServices: Set<string>,
  selfName: string
): string[] {
  const values: string[] = [];
  if (Array.isArray(rawEnv)) {
    for (const item of rawEnv) {
      if (typeof item === 'string') values.push(item);
    }
  } else if (isRecord(rawEnv)) {
    for (const v of Object.values(rawEnv)) {
      if (typeof v === 'string') values.push(v);
    }
  }
  const refs = new Set<string>();
  const urlRe = /(?:postgres(?:ql)?|mysql|mariadb|redis(?:s)?|mongodb(?:\+srv)?|amqps?|http|https):\/\/(?:[^/@\s]+@)?([a-zA-Z0-9._-]+)(?:[:/]|$)/gi;
  for (const val of values) {
    let match: RegExpExecArray | null;
    urlRe.lastIndex = 0;
    while ((match = urlRe.exec(val)) !== null) {
      const host = match[1];
      if (host && host !== selfName && knownServices.has(host)) {
        refs.add(host);
      }
    }
  }
  return [...refs];
}

function truncateSublabel(text: string, maxLen = 36): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 1)}…`;
}

const COMP_BY_ID = new Map(CATALOG_COMPONENTS.map((c) => [c.id, c]));

function makeCatalogNode(params: {
  id: string;
  catalogId: string;
  label: string;
  sublabel?: string;
  seed: number;
  stackCount?: number;
  parentId?: string;
  iconKeyOverride?: string;
  colorThemeOverride?: ColorTheme;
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
    sublabel: truncateSublabel(params.sublabel ?? comp.defaultSublabel),
    iconKey: params.iconKeyOverride ?? comp.iconKey,
    x: 0,
    y: 0,
    width: computeSafeNodeWidth(label, DEFAULT_NODE_WIDTH),
    height: DEFAULT_NODE_HEIGHT,
    colorTheme: params.colorThemeOverride ?? comp.colorTheme,
    seed: params.seed,
    ...(stackCount > 1 ? { stackCount } : {}),
    parentId: params.parentId,
  };
}

function classifyComposeService(
  name: string,
  image: string
): { catalogId: string; iconKey?: string; colorTheme?: ColorTheme } {
  const hint = `${name} ${image}`.toLowerCase();

  if (/(postgres|pgvector|postgis|mysql|mariadb|cockroach|timescale|clickhouse|mssql|oracle)/.test(hint)) {
    return { catalogId: 'database' };
  }
  if (/(mongo|cassandra|scylla|couchdb|dynamo|arangodb)/.test(hint)) {
    return { catalogId: 'database', iconKey: 'nosql', colorTheme: 'indigo' };
  }
  if (/(redis|valkey|memcached|dragonfly|keydb)/.test(hint)) {
    return { catalogId: 'cache' };
  }
  if (/(rabbit|kafka|redpanda|nats|activemq|pulsar|mosquitto|emqx)/.test(hint)) {
    return { catalogId: 'queue' };
  }
  if (/(nginx|traefik|caddy|haproxy|envoy|kong|apisix|ingress|proxy)/.test(hint)) {
    return { catalogId: 'load-balancer' };
  }
  if (/(minio|localstack|garage|seaweedfs)/.test(hint)) {
    return { catalogId: 'storage' };
  }
  return { catalogId: 'server' };
}

function parseComposeNetworksForService(rawNetworks: unknown): string[] {
  if (Array.isArray(rawNetworks)) {
    return rawNetworks.filter((n): n is string => typeof n === 'string' && n.trim().length > 0);
  }
  if (isRecord(rawNetworks)) {
    return Object.keys(rawNetworks);
  }
  return [];
}

function parseComposeDependsOn(rawDeps: unknown): string[] {
  if (Array.isArray(rawDeps)) {
    return rawDeps.filter((d): d is string => typeof d === 'string' && d.trim().length > 0);
  }
  if (isRecord(rawDeps)) {
    return Object.keys(rawDeps);
  }
  return [];
}

function importDockerCompose(
  composeDoc: Record<string, unknown>,
  options: IacImportOptions,
  warnings: string[]
): IacImportResult {
  const rawServices = composeDoc.services;
  if (!isRecord(rawServices) || Object.keys(rawServices).length === 0) {
    return { ok: false, error: 'Docker Compose tidak memiliki blok "services" yang valid.' };
  }

  let seed = 1001;
  const allocGroupId = createIdAllocator();
  const allocNodeId = createIdAllocator();
  const serviceEntries = Object.entries(rawServices).filter(([, v]) => isRecord(v));
  const rawNetworks = isRecord(composeDoc.networks) ? composeDoc.networks : {};
  const rawTopVolumes = isRecord(composeDoc.volumes) ? composeDoc.volumes : {};

  // Determine primary network for each service (1st listed network if defined)
  const networkUsage = new Map<string, string[]>();
  const servicePrimaryNetwork = new Map<string, string>();
  for (const [svcName, svcRaw] of serviceEntries) {
    if (!isRecord(svcRaw)) continue;
    const nets = parseComposeNetworksForService(svcRaw.networks);
    if (nets.length > 0) {
      const primary = nets[0];
      servicePrimaryNetwork.set(svcName, primary);
      const list = networkUsage.get(primary) ?? [];
      list.push(svcName);
      networkUsage.set(primary, list);
    }
  }

  const groups: InfraGroup[] = [];
  const networkGroupId = new Map<string, string>();
  const netThemes: ColorTheme[] = ['indigo', 'emerald', 'sky', 'violet'];
  let netIdx = 0;

  for (const [netName, members] of networkUsage.entries()) {
    if (members.length === 0) continue;
    const netCfg = rawNetworks[netName];
    const isInternal = isRecord(netCfg) && Boolean(netCfg.internal);
    const gid = allocGroupId(`grp-net-${sanitizeId(netName)}`);
    networkGroupId.set(netName, gid);
    groups.push({
      id: gid,
      kind: isInternal ? 'subnet-private' : 'vpc',
      label: `Network: ${netName}`,
      meta: isInternal ? 'internal bridge' : 'docker network',
      x: 0,
      y: 0,
      width: 480,
      height: 300,
      colorTheme: netThemes[netIdx % netThemes.length],
      seed: seed++,
    });
    netIdx++;
  }

  const nodes: InfraNode[] = [];
  const serviceNodeId = new Map<string, string>();
  const serviceCatalogId = new Map<string, string>();
  const exposedServices: Array<{ svcName: string; nodeId: string; portLabel: string }> = [];
  const volumeRefs = new Map<string, string[]>(); // volName -> serviceNames

  for (const [svcName, svcRaw] of serviceEntries) {
    if (!isRecord(svcRaw)) continue;
    const imageStr = typeof svcRaw.image === 'string' ? svcRaw.image : '';
    const buildStr = svcRaw.build ? 'build' : '';
    const cls = classifyComposeService(svcName, imageStr);
    const portBadge = formatPortsSummary(svcRaw.ports);
    const imgBadge = formatImageTag(imageStr) || buildStr;
    const allNets = parseComposeNetworksForService(svcRaw.networks);
    const extraNetBadge = allNets.length > 1 ? `+${allNets.length - 1} net` : '';
    const sublabel =
      [imgBadge, portBadge, extraNetBadge].filter(Boolean).join(' · ') || 'Docker Service';
    const deployCfg = isRecord(svcRaw.deploy) ? svcRaw.deploy : undefined;
    const replicas =
      deployCfg && typeof deployCfg.replicas === 'number'
        ? normalizeStackCount(deployCfg.replicas)
        : 1;

    const nid = allocNodeId(`node-${sanitizeId(svcName)}`);
    const primaryNet = servicePrimaryNetwork.get(svcName);
    const parentId = primaryNet ? networkGroupId.get(primaryNet) : undefined;

    serviceNodeId.set(svcName, nid);
    serviceCatalogId.set(svcName, cls.catalogId);
    nodes.push(
      makeCatalogNode({
        id: nid,
        catalogId: cls.catalogId,
        label: svcName,
        sublabel,
        seed: seed++,
        stackCount: replicas > 1 ? replicas : undefined,
        parentId,
        iconKeyOverride: cls.iconKey,
        colorThemeOverride: cls.colorTheme,
      })
    );

    if (portBadge) {
      exposedServices.push({ svcName, nodeId: nid, portLabel: portBadge });
    }

    if (Array.isArray(svcRaw.volumes)) {
      for (const volEntry of svcRaw.volumes) {
        let srcVol = '';
        if (typeof volEntry === 'string') {
          srcVol = volEntry.split(':')[0]?.trim() ?? '';
        } else if (isRecord(volEntry) && volEntry.type === 'volume' && typeof volEntry.source === 'string') {
          srcVol = volEntry.source.trim();
        }
        if (srcVol && (srcVol in rawTopVolumes || (!srcVol.startsWith('.') && !srcVol.startsWith('/')))) {
          const users = volumeRefs.get(srcVol) ?? [];
          if (!users.includes(svcName)) users.push(svcName);
          volumeRefs.set(srcVol, users);
        }
      }
    }
  }

  const edges: InfraEdge[] = [];
  const seenEdges = new Set<string>();
  const addEdge = (
    srcId: string,
    tgtId: string,
    label: string,
    lineStyle: 'solid' | 'dashed',
    colorTheme: ColorTheme
  ) => {
    if (srcId === tgtId) return;
    const key = `${srcId}->${tgtId}`;
    if (seenEdges.has(key)) return;
    seenEdges.add(key);
    edges.push({
      id: `edge-${edges.length + 1}`,
      sourceId: srcId,
      sourceKind: 'node',
      sourceAnchor: 'right',
      targetId: tgtId,
      targetKind: 'node',
      targetAnchor: 'left',
      label,
      lineStyle,
      routing: 'curved',
      arrowHead: 'end',
      colorTheme,
      seed: seed++,
    });
  };

  // Volume nodes + edges
  for (const [volName, users] of volumeRefs.entries()) {
    if (users.length === 0) continue;
    const volId = allocNodeId(`node-vol-${sanitizeId(volName)}`);
    // Place volume inside the same network group if all users share one
    const firstUserNet = servicePrimaryNetwork.get(users[0]);
    const sameNet =
      firstUserNet && users.every((u) => servicePrimaryNetwork.get(u) === firstUserNet);
    nodes.push(
      makeCatalogNode({
        id: volId,
        catalogId: 'storage',
        label: volName,
        sublabel: 'Docker Volume',
        seed: seed++,
        parentId: sameNet ? networkGroupId.get(firstUserNet!) : undefined,
        iconKeyOverride: 'volume',
      })
    );
    for (const u of users) {
      const uid = serviceNodeId.get(u);
      if (uid) addEdge(uid, volId, 'Mount', 'dashed', 'amber');
    }
  }

  // depends_on, links & implicit environment service URLs
  const knownComposeServices = new Set(serviceEntries.map(([name]) => name));
  for (const [svcName, svcRaw] of serviceEntries) {
    if (!isRecord(svcRaw)) continue;
    const srcId = serviceNodeId.get(svcName);
    if (!srcId) continue;

    const deps = parseComposeDependsOn(svcRaw.depends_on);
    const links = Array.isArray(svcRaw.links)
      ? svcRaw.links
          .filter((l): l is string => typeof l === 'string')
          .map((l) => l.split(':')[0].trim())
      : [];
    const envRefs = extractComposeEnvServiceRefs(svcRaw.environment, knownComposeServices, svcName);

    for (const targetName of [...deps, ...links, ...envRefs]) {
      const tgtId = serviceNodeId.get(targetName);
      if (!tgtId) {
        warnings.push(`Service "${svcName}" references unknown dependency "${targetName}".`);
        continue;
      }
      const tgtCat = serviceCatalogId.get(targetName) ?? 'server';
      const isAsyncOrData = tgtCat === 'cache' || tgtCat === 'queue' || tgtCat === 'storage';
      const edgeLabel =
        tgtCat === 'database'
          ? 'SQL'
          : tgtCat === 'cache'
            ? 'Cache'
            : tgtCat === 'queue'
              ? 'Pub/Sub'
              : 'HTTP';
      const theme: ColorTheme =
        tgtCat === 'database'
          ? 'emerald'
          : tgtCat === 'cache'
            ? 'rose'
            : tgtCat === 'queue'
              ? 'amber'
              : 'indigo';
      addEdge(srcId, tgtId, edgeLabel, isAsyncOrData ? 'dashed' : 'solid', theme);
    }
  }

  // Add external Client / Web entrypoint if services expose host ports
  if (exposedServices.length > 0) {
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
    // Prefer connecting to load-balancer / proxy if exposed, otherwise connect all exposed services (up to 4)
    const proxies = exposedServices.filter(
      (s) => serviceCatalogId.get(s.svcName) === 'load-balancer'
    );
    const targets = proxies.length > 0 ? proxies : exposedServices.slice(0, 4);
    for (const t of targets) {
      addEdge(clientId, t.nodeId, `Port ${t.portLabel}`, 'solid', 'indigo');
    }
  }

  const rawTitle =
    options.title?.trim() ||
    (typeof composeDoc.name === 'string' && composeDoc.name.trim()
      ? composeDoc.name.trim()
      : 'Docker Compose Stack');

  const baseDoc: DiagramDocument = {
    version: 2,
    title: rawTitle,
    updatedAt: new Date().toISOString(),
    groups,
    nodes,
    texts: [],
    edges,
  };

  return {
    ok: true,
    doc: autoLayoutDiagram(baseDoc, { direction: options.direction ?? 'LR', updateAnchors: true }),
    detectedFormat: 'compose',
    warnings,
  };
}

interface K8sResource {
  kind: string;
  name: string;
  namespace: string;
  raw: Record<string, unknown>;
}

function labelsMatchSelector(
  selector: Record<string, unknown> | undefined,
  labels: Record<string, unknown> | undefined
): boolean {
  if (!selector || !labels) return false;
  const keys = Object.keys(selector);
  if (keys.length === 0) return false;
  return keys.every((k) => String(labels[k]) === String(selector[k]));
}

interface K8sContainerMeta {
  name: string;
  image: string;
  isInit: boolean;
}

function extractContainerList(rawList: unknown, isInit: boolean): K8sContainerMeta[] {
  if (!Array.isArray(rawList)) return [];
  const items: K8sContainerMeta[] = [];
  for (const c of rawList) {
    if (!isRecord(c)) continue;
    const name = typeof c.name === 'string' && c.name.trim() ? c.name.trim() : isInit ? 'init' : 'app';
    const image = formatImageTag(c.image);
    items.push({ name, image, isInit });
  }
  return items;
}

function extractWorkloadMeta(res: K8sResource): {
  podSpec: Record<string, unknown> | undefined;
  podLabels: Record<string, unknown> | undefined;
  replicas: number;
  containers: K8sContainerMeta[];
  sublabel: string;
} {
  const spec = isRecord(res.raw.spec) ? res.raw.spec : undefined;
  if (res.kind === 'Pod') {
    const meta = isRecord(res.raw.metadata) ? res.raw.metadata : undefined;
    const labels = meta && isRecord(meta.labels) ? meta.labels : undefined;
    const containers = [
      ...extractContainerList(spec?.initContainers, true),
      ...extractContainerList(spec?.containers, false),
    ];
    const firstImg = containers.find((c) => !c.isInit)?.image ?? containers[0]?.image ?? '';
    return { podSpec: spec, podLabels: labels, replicas: 1, containers, sublabel: firstImg || 'Pod' };
  }

  // CronJob nests jobTemplate.spec.template
  const jobSpec =
    res.kind === 'CronJob' && spec && isRecord(spec.jobTemplate) && isRecord(spec.jobTemplate.spec)
      ? spec.jobTemplate.spec
      : spec;

  const template = jobSpec && isRecord(jobSpec.template) ? jobSpec.template : undefined;
  const tplMeta = template && isRecord(template.metadata) ? template.metadata : undefined;
  const tplLabels = tplMeta && isRecord(tplMeta.labels) ? tplMeta.labels : undefined;
  const podSpec = template && isRecord(template.spec) ? template.spec : undefined;

  const containers = [
    ...extractContainerList(podSpec?.initContainers, true),
    ...extractContainerList(podSpec?.containers, false),
  ];
  const firstImg = containers.find((c) => !c.isInit)?.image ?? containers[0]?.image ?? '';
  const replicas = normalizeStackCount(typeof spec?.replicas === 'number' ? spec.replicas : undefined);
  const cronSchedule =
    res.kind === 'CronJob' && typeof spec?.schedule === 'string' && spec.schedule.trim()
      ? spec.schedule.trim()
      : '';
  const sublabel = cronSchedule ? `${cronSchedule} · ${firstImg || 'CronJob'}` : firstImg || res.kind;

  return { podSpec, podLabels: tplLabels, replicas, containers, sublabel };
}

function importKubernetesYaml(
  docs: Array<Record<string, unknown>>,
  options: IacImportOptions,
  warnings: string[]
): IacImportResult {
  const flattened: Record<string, unknown>[] = [];
  for (const d of docs) {
    if (d.kind === 'List' && Array.isArray(d.items)) {
      for (const it of d.items) {
        if (isRecord(it)) flattened.push(it);
      }
    } else {
      flattened.push(d);
    }
  }

  const resources: K8sResource[] = [];
  for (const doc of flattened) {
    const kind = typeof doc.kind === 'string' ? doc.kind.trim() : '';
    const meta = isRecord(doc.metadata) ? doc.metadata : {};
    const name = typeof meta.name === 'string' ? meta.name.trim() : '';
    if (!kind || !name) continue;
    const namespace =
      typeof meta.namespace === 'string' && meta.namespace.trim() ? meta.namespace.trim() : 'default';
    resources.push({ kind, name, namespace, raw: doc });
  }

  if (resources.length === 0) {
    return { ok: false, error: 'Tidak ditemukan resource Kubernetes dengan metadata.name yang valid.' };
  }

  let seed = 2001;
  const allocGroupId = createIdAllocator();
  const allocNodeId = createIdAllocator();
  const namespaces = new Set<string>();
  for (const r of resources) {
    if (r.kind === 'Namespace') namespaces.add(r.name);
    else namespaces.add(r.namespace);
  }

  const groups: InfraGroup[] = [];
  const nsGroupId = new Map<string, string>();
  for (const ns of namespaces) {
    const gid = allocGroupId(`grp-ns-${sanitizeId(ns)}`);
    nsGroupId.set(ns, gid);
    groups.push({
      id: gid,
      kind: 'k8s-namespace',
      label: `Namespace: ${ns}`,
      meta: ns,
      x: 0,
      y: 0,
      width: 560,
      height: 360,
      colorTheme: 'indigo',
      seed: seed++,
    });
  }

  const nodes: InfraNode[] = [];
  const resEndpoint = new Map<string, { id: string; kind: EndpointKind }>();
  const keyOf = (ns: string, cat: string, name: string) => `${ns}::${cat}::${name}`;

  const WORKLOAD_KINDS = new Set([
    'Deployment',
    'StatefulSet',
    'DaemonSet',
    'ReplicaSet',
    'Pod',
    'Job',
    'CronJob',
  ]);
  const workloads: Array<
    K8sResource & {
      endpointId: string;
      endpointKind: EndpointKind;
      podSpec?: Record<string, unknown>;
      podLabels?: Record<string, unknown>;
    }
  > = [];
  const services: Array<K8sResource & { nodeId: string }> = [];
  const ingresses: Array<K8sResource & { nodeId: string }> = [];
  const hpas: Array<K8sResource & { nodeId: string }> = [];

  for (const r of resources) {
    if (r.kind === 'Namespace') continue;
    const parentId = nsGroupId.get(r.namespace);

    if (r.kind === 'Ingress') {
      const nid = allocNodeId(`node-ing-${sanitizeId(r.namespace)}-${sanitizeId(r.name)}`);
      const spec = isRecord(r.raw.spec) ? r.raw.spec : {};
      const rules = Array.isArray(spec.rules) ? spec.rules : [];
      const firstHost = isRecord(rules[0]) && typeof rules[0].host === 'string' ? rules[0].host : '';
      resEndpoint.set(keyOf(r.namespace, 'Ingress', r.name), { id: nid, kind: 'node' });
      nodes.push(
        makeCatalogNode({
          id: nid,
          catalogId: 'k8s-ingress',
          label: r.name,
          sublabel: firstHost || 'K8s Ingress',
          seed: seed++,
          parentId,
        })
      );
      ingresses.push({ ...r, nodeId: nid });
    } else if (r.kind === 'Service') {
      const nid = allocNodeId(`node-svc-${sanitizeId(r.namespace)}-${sanitizeId(r.name)}`);
      const spec = isRecord(r.raw.spec) ? r.raw.spec : {};
      const svcType = typeof spec.type === 'string' ? spec.type : 'ClusterIP';
      const ports = Array.isArray(spec.ports) ? spec.ports : [];
      const firstPort = isRecord(ports[0]) && ports[0].port !== undefined ? `:${String(ports[0].port)}` : '';
      resEndpoint.set(keyOf(r.namespace, 'Service', r.name), { id: nid, kind: 'node' });
      nodes.push(
        makeCatalogNode({
          id: nid,
          catalogId: 'k8s-service',
          label: r.name,
          sublabel: [svcType, firstPort].filter(Boolean).join(' '),
          seed: seed++,
          parentId,
        })
      );
      services.push({ ...r, nodeId: nid });
    } else if (WORKLOAD_KINDS.has(r.kind)) {
      const meta = extractWorkloadMeta(r);
      if (meta.containers.length > 1) {
        const podBoxId = allocGroupId(
          `grp-pod-${sanitizeId(r.namespace)}-${sanitizeId(r.kind)}-${sanitizeId(r.name)}`
        );
        groups.push({
          id: podBoxId,
          kind: 'k8s-pod-box',
          label: r.name,
          meta: r.kind,
          x: 0,
          y: 0,
          width: 300,
          height: 220,
          colorTheme: 'sky',
          seed: seed++,
          ...(meta.replicas > 1 ? { stackCount: meta.replicas } : {}),
          layout: 'vstack',
          parentId,
        });
        meta.containers.forEach((c, idx) => {
          nodes.push(
            makeCatalogNode({
              id: allocNodeId(
                `node-ctr-${sanitizeId(r.namespace)}-${sanitizeId(r.kind)}-${sanitizeId(r.name)}-${sanitizeId(c.name)}-${idx}`
              ),
              catalogId: 'k8s-container',
              label: c.name,
              sublabel: c.isInit ? `init · ${c.image || 'container'}` : c.image || 'container',
              seed: seed++,
              parentId: podBoxId,
              colorThemeOverride: c.isInit ? 'amber' : idx === 0 ? 'sky' : 'violet',
            })
          );
        });
        if (!resEndpoint.has(keyOf(r.namespace, 'Workload', r.name))) {
          resEndpoint.set(keyOf(r.namespace, 'Workload', r.name), { id: podBoxId, kind: 'group' });
        }
        resEndpoint.set(keyOf(r.namespace, r.kind, r.name), { id: podBoxId, kind: 'group' });
        workloads.push({
          ...r,
          endpointId: podBoxId,
          endpointKind: 'group',
          podSpec: meta.podSpec,
          podLabels: meta.podLabels,
        });
      } else {
        const nid = allocNodeId(
          `node-wl-${sanitizeId(r.namespace)}-${sanitizeId(r.kind)}-${sanitizeId(r.name)}`
        );
        const isDeploy = r.kind === 'Deployment' || r.kind === 'StatefulSet' || r.kind === 'ReplicaSet';
        const imgCls = classifyComposeService(r.name, meta.sublabel);
        const useDataCls =
          imgCls.catalogId === 'database' ||
          imgCls.catalogId === 'cache' ||
          imgCls.catalogId === 'queue';
        if (!resEndpoint.has(keyOf(r.namespace, 'Workload', r.name))) {
          resEndpoint.set(keyOf(r.namespace, 'Workload', r.name), { id: nid, kind: 'node' });
        }
        resEndpoint.set(keyOf(r.namespace, r.kind, r.name), { id: nid, kind: 'node' });
        nodes.push(
          makeCatalogNode({
            id: nid,
            catalogId: useDataCls ? imgCls.catalogId : isDeploy ? 'k8s-deployment' : 'k8s-pod',
            label: r.name,
            sublabel: meta.sublabel,
            seed: seed++,
            stackCount: meta.replicas > 1 ? meta.replicas : undefined,
            parentId,
            iconKeyOverride: useDataCls ? imgCls.iconKey : undefined,
            colorThemeOverride: useDataCls ? imgCls.colorTheme : undefined,
          })
        );
        workloads.push({
          ...r,
          endpointId: nid,
          endpointKind: 'node',
          podSpec: meta.podSpec,
          podLabels: meta.podLabels,
        });
      }
    } else if (r.kind === 'HorizontalPodAutoscaler') {
      const nid = allocNodeId(`node-hpa-${sanitizeId(r.namespace)}-${sanitizeId(r.name)}`);
      const spec = isRecord(r.raw.spec) ? r.raw.spec : {};
      const minR = typeof spec.minReplicas === 'number' ? spec.minReplicas : 1;
      const maxR = typeof spec.maxReplicas === 'number' ? spec.maxReplicas : undefined;
      nodes.push(
        makeCatalogNode({
          id: nid,
          catalogId: 'k8s-hpa',
          label: r.name,
          sublabel: maxR !== undefined ? `HPA ${minR}-${maxR}x` : 'HPA Autoscale',
          seed: seed++,
          parentId,
        })
      );
      hpas.push({ ...r, nodeId: nid });
    } else if (r.kind === 'ConfigMap' || r.kind === 'Secret') {
      const cfgPrefix = r.kind === 'Secret' ? 'secret' : 'configmap';
      const nid = allocNodeId(`node-${cfgPrefix}-${sanitizeId(r.namespace)}-${sanitizeId(r.name)}`);
      resEndpoint.set(keyOf(r.namespace, r.kind, r.name), { id: nid, kind: 'node' });
      nodes.push(
        makeCatalogNode({
          id: nid,
          catalogId: r.kind === 'Secret' ? 'k8s-secret' : 'k8s-config',
          label: r.name,
          sublabel: r.kind,
          seed: seed++,
          parentId,
        })
      );
    } else if (r.kind === 'PersistentVolumeClaim') {
      const nid = allocNodeId(`node-pvc-${sanitizeId(r.namespace)}-${sanitizeId(r.name)}`);
      const spec = isRecord(r.raw.spec) ? r.raw.spec : {};
      const resReq = isRecord(spec.resources) && isRecord(spec.resources.requests) ? spec.resources.requests : {};
      const storageSize = typeof resReq.storage === 'string' ? resReq.storage : '';
      resEndpoint.set(keyOf(r.namespace, 'PVC', r.name), { id: nid, kind: 'node' });
      nodes.push(
        makeCatalogNode({
          id: nid,
          catalogId: 'k8s-pvc',
          label: r.name,
          sublabel: storageSize ? `PVC ${storageSize}` : 'PersistentVolumeClaim',
          seed: seed++,
          parentId,
        })
      );
    } else {
      warnings.push(`Skipped unsupported K8s kind "${r.kind}" (${r.name}).`);
    }
  }

  const edges: InfraEdge[] = [];
  const seenEdges = new Set<string>();
  const addEdge = (
    srcId: string,
    srcKind: EndpointKind,
    tgtId: string,
    tgtKind: EndpointKind,
    label: string,
    lineStyle: 'solid' | 'dashed',
    colorTheme: ColorTheme
  ) => {
    if (srcKind === tgtKind && srcId === tgtId) return;
    const key = `${srcKind}:${srcId}->${tgtKind}:${tgtId}`;
    if (seenEdges.has(key)) return;
    seenEdges.add(key);
    edges.push({
      id: `edge-${edges.length + 1}`,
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

  // Ingress -> Service
  for (const ing of ingresses) {
    const spec = isRecord(ing.raw.spec) ? ing.raw.spec : {};
    const rules = Array.isArray(spec.rules) ? spec.rules : [];
    const targetNames: Array<{ svcName: string; pathLabel: string }> = [];

    const defBackend = isRecord(spec.defaultBackend) ? spec.defaultBackend : undefined;
    const defSvc = defBackend && isRecord(defBackend.service) ? defBackend.service : undefined;
    if (defSvc && typeof defSvc.name === 'string') {
      targetNames.push({ svcName: defSvc.name, pathLabel: 'HTTP' });
    }

    for (const rule of rules) {
      if (!isRecord(rule) || !isRecord(rule.http) || !Array.isArray(rule.http.paths)) continue;
      for (const p of rule.http.paths) {
        if (!isRecord(p) || !isRecord(p.backend)) continue;
        const backend = p.backend;
        const svcName =
          isRecord(backend.service) && typeof backend.service.name === 'string'
            ? backend.service.name
            : typeof backend.serviceName === 'string'
              ? backend.serviceName
              : '';
        if (svcName) {
          const pathStr = typeof p.path === 'string' && p.path.length <= 14 ? p.path : 'HTTP';
          targetNames.push({ svcName, pathLabel: pathStr });
        }
      }
    }

    for (const t of targetNames) {
      const tgt = resEndpoint.get(keyOf(ing.namespace, 'Service', t.svcName));
      if (tgt) addEdge(ing.nodeId, 'node', tgt.id, tgt.kind, t.pathLabel, 'solid', 'violet');
    }
  }

  // Service -> Workload (selector match)
  for (const svc of services) {
    const spec = isRecord(svc.raw.spec) ? svc.raw.spec : {};
    const selector = isRecord(spec.selector) ? spec.selector : undefined;
    const ports = Array.isArray(spec.ports) ? spec.ports : [];
    const firstPort = isRecord(ports[0]) && ports[0].port !== undefined ? `:${String(ports[0].port)}` : '';

    for (const wl of workloads) {
      if (wl.namespace !== svc.namespace) continue;
      if (labelsMatchSelector(selector, wl.podLabels)) {
        addEdge(
          svc.nodeId,
          'node',
          wl.endpointId,
          wl.endpointKind,
          firstPort ? `TCP ${firstPort}` : 'Route',
          'solid',
          'indigo'
        );
      }
    }
  }

  // HPA -> Target Workload
  for (const hpa of hpas) {
    const spec = isRecord(hpa.raw.spec) ? hpa.raw.spec : {};
    const ref = isRecord(spec.scaleTargetRef) ? spec.scaleTargetRef : {};
    const refKind = typeof ref.kind === 'string' ? ref.kind : 'Deployment';
    const refName = typeof ref.name === 'string' ? ref.name : '';
    if (!refName) continue;
    const tgt =
      resEndpoint.get(keyOf(hpa.namespace, refKind, refName)) ??
      resEndpoint.get(keyOf(hpa.namespace, 'Workload', refName));
    if (tgt) {
      addEdge(hpa.nodeId, 'node', tgt.id, tgt.kind, 'Autoscale', 'dashed', 'violet');
    }
  }

  // Workload -> PVC & ConfigMap / Secret
  for (const wl of workloads) {
    const { podSpec } = wl;
    if (!podSpec) continue;

    const volumes = Array.isArray(podSpec.volumes) ? podSpec.volumes : [];
    for (const vol of volumes) {
      if (!isRecord(vol)) continue;
      if (isRecord(vol.persistentVolumeClaim) && typeof vol.persistentVolumeClaim.claimName === 'string') {
        const pvc = resEndpoint.get(keyOf(wl.namespace, 'PVC', vol.persistentVolumeClaim.claimName));
        if (pvc) addEdge(wl.endpointId, wl.endpointKind, pvc.id, pvc.kind, 'Mount', 'dashed', 'emerald');
      }
      if (isRecord(vol.configMap) && typeof vol.configMap.name === 'string') {
        const cfg = resEndpoint.get(keyOf(wl.namespace, 'ConfigMap', vol.configMap.name));
        if (cfg) addEdge(wl.endpointId, wl.endpointKind, cfg.id, cfg.kind, 'Config', 'dashed', 'slate');
      }
      if (isRecord(vol.secret) && typeof vol.secret.secretName === 'string') {
        const sec = resEndpoint.get(keyOf(wl.namespace, 'Secret', vol.secret.secretName));
        if (sec) addEdge(wl.endpointId, wl.endpointKind, sec.id, sec.kind, 'Secret', 'dashed', 'rose');
      }
    }

    const containers = Array.isArray(podSpec.containers) ? podSpec.containers : [];
    const initContainers = Array.isArray(podSpec.initContainers) ? podSpec.initContainers : [];
    for (const c of [...initContainers, ...containers]) {
      if (!isRecord(c)) continue;
      if (Array.isArray(c.envFrom)) {
        for (const ef of c.envFrom) {
          if (!isRecord(ef)) continue;
          if (isRecord(ef.configMapRef) && typeof ef.configMapRef.name === 'string') {
            const cfg = resEndpoint.get(keyOf(wl.namespace, 'ConfigMap', ef.configMapRef.name));
            if (cfg) addEdge(wl.endpointId, wl.endpointKind, cfg.id, cfg.kind, 'Env', 'dashed', 'slate');
          }
          if (isRecord(ef.secretRef) && typeof ef.secretRef.name === 'string') {
            const sec = resEndpoint.get(keyOf(wl.namespace, 'Secret', ef.secretRef.name));
            if (sec) addEdge(wl.endpointId, wl.endpointKind, sec.id, sec.kind, 'Secret', 'dashed', 'rose');
          }
        }
      }
      if (Array.isArray(c.env)) {
        for (const ev of c.env) {
          if (!isRecord(ev) || !isRecord(ev.valueFrom)) continue;
          const vf = ev.valueFrom;
          if (isRecord(vf.configMapKeyRef) && typeof vf.configMapKeyRef.name === 'string') {
            const cfg = resEndpoint.get(keyOf(wl.namespace, 'ConfigMap', vf.configMapKeyRef.name));
            if (cfg) addEdge(wl.endpointId, wl.endpointKind, cfg.id, cfg.kind, 'Env', 'dashed', 'slate');
          }
          if (isRecord(vf.secretKeyRef) && typeof vf.secretKeyRef.name === 'string') {
            const sec = resEndpoint.get(keyOf(wl.namespace, 'Secret', vf.secretKeyRef.name));
            if (sec) addEdge(wl.endpointId, wl.endpointKind, sec.id, sec.kind, 'Secret', 'dashed', 'rose');
          }
        }
      }
    }
  }

  // External Client entrypoint if Ingress or LoadBalancer/NodePort Service exists
  const publicServices = services.filter((s) => {
    const spec = isRecord(s.raw.spec) ? s.raw.spec : {};
    return spec.type === 'LoadBalancer' || spec.type === 'NodePort';
  });
  if (ingresses.length > 0 || publicServices.length > 0) {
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
    const entryTargets = ingresses.length > 0 ? ingresses : publicServices;
    for (const t of entryTargets) {
      addEdge(clientId, 'node', t.nodeId, 'node', 'HTTPS', 'solid', 'violet');
    }
  }

  const baseDoc: DiagramDocument = {
    version: 2,
    title: options.title?.trim() || 'Kubernetes Architecture',
    updatedAt: new Date().toISOString(),
    groups,
    nodes,
    texts: [],
    edges,
  };

  return {
    ok: true,
    doc: autoLayoutDiagram(baseDoc, { direction: options.direction ?? 'LR', updateAnchors: true }),
    detectedFormat: 'k8s',
    warnings,
  };
}

/**
 * Parses Docker Compose, multi-document Kubernetes YAML, or Terraform HCL (`.tf`) into a laid-out
 * InfraSketch v2 `DiagramDocument`.
 */
export function importIacYaml(
  rawYaml: string,
  options: IacImportOptions = {}
): IacImportResult {
  if (!rawYaml.trim()) {
    return { ok: false, error: 'Konten IaC / YAML kosong.' };
  }

  const requested = options.format ?? 'auto';
  if (requested === 'terraform' || (requested === 'auto' && looksLikeTerraformHcl(rawYaml))) {
    return importTerraformHcl(rawYaml, {
      title: options.title,
      direction: options.direction,
    });
  }

  let parsedDocs: Array<Record<string, unknown>> = [];
  const warnings: string[] = [];

  try {
    const docs = parseAllDocuments(rawYaml);
    for (const d of docs) {
      if (d.errors.length > 0) {
        return {
          ok: false,
          error: `YAML tidak valid: ${d.errors[0].message}`,
        };
      }
      const js = d.toJSON() as unknown;
      if (isRecord(js)) {
        parsedDocs.push(js);
      }
    }
  } catch (err) {
    return {
      ok: false,
      error: `Gagal parsing YAML: ${err instanceof Error ? err.message : String(err)}`,
    };
  }

  if (parsedDocs.length === 0) {
    return { ok: false, error: 'Tidak ditemukan objek YAML yang valid.' };
  }

  const hasK8s = parsedDocs.some(
    (d) => typeof d.apiVersion === 'string' && typeof d.kind === 'string'
  );
  const composeDoc = parsedDocs.find((d) => isRecord(d.services));

  let detected: 'compose' | 'k8s' | null = null;
  if (requested === 'k8s') {
    detected = hasK8s ? 'k8s' : null;
  } else if (requested === 'compose') {
    detected = composeDoc ? 'compose' : null;
  } else {
    if (hasK8s) detected = 'k8s';
    else if (composeDoc) detected = 'compose';
  }

  if (!detected) {
    return {
      ok: false,
      error:
        'Format tidak dikenali sebagai Docker Compose (services), Kubernetes manifest (apiVersion + kind), atau Terraform HCL (resource/module).',
    };
  }

  if (detected === 'k8s') {
    return importKubernetesYaml(parsedDocs, options, warnings);
  }
  return importDockerCompose(composeDoc!, options, warnings);
}
