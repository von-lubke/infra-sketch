import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CATALOG_COMPONENTS,
  CATALOG_GROUPS,
  COLOR_THEME_LIST,
  DEFAULT_NODE_HEIGHT,
  DEFAULT_NODE_WIDTH,
  DEFAULT_TEXT_HEIGHT,
  DEFAULT_TEXT_WIDTH,
  GRID_SIZE,
  GROUP_STYLE_MAP,
  ICON_LABELS,
} from '../data/catalog';
import { ARCHITECTURE_TEMPLATES } from '../data/templates';
import type { DiagramDocument, Provider } from '../types/diagram';
import { hydrateAndLayoutSemanticSpec, type LayoutDirection } from '../utils/autoLayout';
import {
  buildDiagramSvgString,
  buildSvgFontFaceCss,
  extractDiagramJsonFromSvg,
  VALID_PROVIDERS,
} from '../utils/diagramCodec';
import { validateDiagramJson } from '../utils/diagramValidation';
import { computeDiagramBounds } from '../utils/geometry';
import { applyGroupStackLayouts } from '../utils/groupLayout';
import { type IacFormat, importIacYaml } from '../utils/iacImport';
import { extractJsonFromPng, isValidPng } from '../utils/pngMetadata';

interface ParsedArgs {
  positional: string[];
  flags: Record<string, string | boolean>;
}

function parseCliArgs(argv: string[]): ParsedArgs {
  const positional: string[] = [];
  const flags: Record<string, string | boolean> = {};
  const valueFlags = new Set([
    '-o',
    '--out',
    '--output',
    '--bg',
    '--theme',
    '--padding',
    '--provider',
    '--id',
    '--direction',
    '--mode',
    '--format',
    '--title',
  ]);

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--') {
      positional.push(...argv.slice(i + 1));
      break;
    }
    if (arg.startsWith('--') && arg.includes('=')) {
      const eqIdx = arg.indexOf('=');
      flags[arg.slice(0, eqIdx)] = arg.slice(eqIdx + 1);
      continue;
    }
    if (valueFlags.has(arg)) {
      const next = argv[i + 1];
      if (next !== undefined) {
        flags[arg] = next;
        i++;
      } else {
        flags[arg] = true;
      }
      continue;
    }
    if (arg.length > 1 && arg.startsWith('-')) {
      flags[arg] = true;
      continue;
    }
    positional.push(arg);
  }
  return { positional, flags };
}

function getStringFlag(flags: Record<string, string | boolean>, ...names: string[]): string | undefined {
  for (const name of names) {
    const val = flags[name];
    if (typeof val === 'string') return val;
  }
  return undefined;
}

function hasFlag(flags: Record<string, string | boolean>, ...names: string[]): boolean {
  return names.some((n) => Boolean(flags[n]));
}

function readInputBuffer(inputPath: string): Buffer {
  if (inputPath === '-') {
    return readFileSync(0);
  }
  return readFileSync(resolve(inputPath));
}

function readInputText(inputPath: string): string {
  return readInputBuffer(inputPath).toString('utf8');
}

function readDiagramInputText(inputPath: string): { text: string; isImage: boolean } {
  const buf = readInputBuffer(inputPath);
  const bytes = new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
  if (isValidPng(bytes)) {
    const extracted = extractJsonFromPng(bytes);
    if (!extracted) {
      fail(`PNG "${inputPath}" does not contain embedded InfraSketch metadata.`);
    }
    return { text: extracted, isImage: true };
  }
  const raw = buf.toString('utf8');
  const trimmed = raw.trimStart();
  if (trimmed.startsWith('<svg') || raw.includes('id="infrasketch-document"')) {
    const extracted = extractDiagramJsonFromSvg(raw);
    if (!extracted) {
      fail(`SVG "${inputPath}" does not contain embedded InfraSketch metadata.`);
    }
    return { text: extracted, isImage: true };
  }
  return { text: raw, isImage: false };
}

function parseDirectionFlag(flags: Record<string, string | boolean>): LayoutDirection {
  const raw = (getStringFlag(flags, '--direction') ?? 'LR').toUpperCase();
  if (raw !== 'LR' && raw !== 'TB') {
    fail(`Invalid --direction "${raw}". Expected "LR" or "TB".`);
  }
  return raw;
}

function writeOutputFile(outPath: string, content: string): string {
  const abs = resolve(outPath);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, content, 'utf8');
  return abs;
}

function deriveSvgOutputPath(inputPath: string): string {
  if (inputPath === '-') return '-';
  if (inputPath.endsWith('.infrasketch.json')) {
    return `${inputPath.slice(0, -'.infrasketch.json'.length)}.svg`;
  }
  if (inputPath.endsWith('.json')) {
    return `${inputPath.slice(0, -'.json'.length)}.svg`;
  }
  return `${inputPath}.svg`;
}

function loadEmbeddedFontCss(): { css: string; embedded: boolean } {
  const here = dirname(fileURLToPath(import.meta.url));
  const candidateNodeModules = [
    process.env.INFRA_SKETCH_HOME ? join(process.env.INFRA_SKETCH_HOME, 'node_modules') : '',
    resolve(here, '../../../node_modules'),
    resolve(here, '../../node_modules'),
    resolve(process.cwd(), 'node_modules'),
  ].filter(Boolean);

  const readFontDataUrl = (relPath: string): string | null => {
    for (const nm of candidateNodeModules) {
      const full = join(nm, relPath);
      if (existsSync(full)) {
        const b64 = readFileSync(full).toString('base64');
        return `data:font/woff2;base64,${b64}`;
      }
    }
    return null;
  };

  const sketchData = readFontDataUrl(
    '@fontsource/architects-daughter/files/architects-daughter-latin-400-normal.woff2'
  );
  const monoData = readFontDataUrl(
    '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2'
  );
  const css = buildSvgFontFaceCss(sketchData, monoData);
  return { css, embedded: Boolean(sketchData && monoData) };
}

function printJson(data: unknown, stream: NodeJS.WriteStream = process.stdout): void {
  stream.write(`${JSON.stringify(data, null, 2)}\n`);
}

function fail(message: string, extra?: Record<string, unknown>): never {
  printJson({ ok: false, error: message, ...extra }, process.stderr);
  process.exit(1);
}

function handleCatalog(flags: Record<string, string | boolean>): void {
  const providerArg = (getStringFlag(flags, '--provider') ?? 'all').toLowerCase();
  if (providerArg !== 'all' && !VALID_PROVIDERS.has(providerArg as Provider)) {
    fail(`Unknown provider "${providerArg}". Valid: all, ${[...VALID_PROVIDERS].join(', ')}`);
  }

  const components =
    providerArg === 'all'
      ? CATALOG_COMPONENTS
      : CATALOG_COMPONENTS.filter((c) => c.provider === providerArg);

  if (hasFlag(flags, '--json')) {
    printJson({
      ok: true,
      defaults: {
        nodeWidth: DEFAULT_NODE_WIDTH,
        nodeHeight: DEFAULT_NODE_HEIGHT,
        textWidth: DEFAULT_TEXT_WIDTH,
        textHeight: DEFAULT_TEXT_HEIGHT,
        gridSize: GRID_SIZE,
      },
      themes: COLOR_THEME_LIST.map((t) => ({ id: t.id, label: t.label, stroke: t.stroke, fill: t.fill })),
      icons: ICON_LABELS,
      groups: CATALOG_GROUPS,
      components,
    });
    return;
  }

  console.log('=== InfraSketch Catalog ===\n');
  console.log(
    `Defaults: node=${DEFAULT_NODE_WIDTH}x${DEFAULT_NODE_HEIGHT}, text=${DEFAULT_TEXT_WIDTH}x${DEFAULT_TEXT_HEIGHT}, grid=${GRID_SIZE}px`
  );
  console.log(`Themes: ${COLOR_THEME_LIST.map((t) => t.id).join(', ')}`);
  console.log(`Icons: ${Object.keys(ICON_LABELS).join(', ')}\n`);
  console.log('Containers (groups):');
  for (const g of CATALOG_GROUPS) {
    const style = GROUP_STYLE_MAP[g.kind];
    const borderTag = style?.dashed ? 'dashed' : 'solid';
    const providerTag = g.provider ? ` [${g.provider}]` : '';
    const iconTag = g.iconKey ? ` | icon=${g.iconKey}` : '';
    console.log(
      `  - ${g.kind}${providerTag} | label="${g.label}" | size=${g.defaultWidth}x${g.defaultHeight} | border=${borderTag}${iconTag} | theme=${g.colorTheme} | meta="${g.defaultMeta}"`
    );
  }
  console.log(`\nComponents (${components.length}):`);
  for (const c of components) {
    const stackTag = c.defaultStackCount && c.defaultStackCount > 1 ? ` | stack=${c.defaultStackCount}` : '';
    console.log(
      `  - ${c.id} [${c.provider}] | label="${c.label}" (${c.defaultSublabel}) | icon=${c.iconKey} | theme=${c.colorTheme}${stackTag}`
    );
  }
}

function handleTemplates(flags: Record<string, string | boolean>): void {
  const id = getStringFlag(flags, '--id');
  const outPath = getStringFlag(flags, '-o', '--out', '--output');

  if (id) {
    const tpl = ARCHITECTURE_TEMPLATES.find((t) => t.id === id);
    if (!tpl) {
      fail(`Unknown template "${id}". Available: ${ARCHITECTURE_TEMPLATES.map((t) => t.id).join(', ')}`);
    }
    const doc = tpl.build();
    const json = `${JSON.stringify(doc, null, 2)}\n`;
    if (outPath && outPath !== '-') {
      const written = writeOutputFile(outPath, json);
      printJson({
        ok: true,
        template: tpl.id,
        output: written,
        counts: {
          groups: doc.groups.length,
          nodes: doc.nodes.length,
          texts: doc.texts.length,
          edges: doc.edges.length,
        },
      });
    } else {
      process.stdout.write(json);
    }
    return;
  }

  const list = ARCHITECTURE_TEMPLATES.map((t) => {
    const d = t.build();
    return {
      id: t.id,
      name: t.name,
      description: t.description,
      counts: {
        groups: d.groups.length,
        nodes: d.nodes.length,
        texts: d.texts.length,
        edges: d.edges.length,
      },
    };
  });

  if (hasFlag(flags, '--json')) {
    printJson({ ok: true, templates: list });
    return;
  }

  console.log('=== InfraSketch Templates ===');
  for (const t of list) {
    console.log(
      `  - ${t.id} (${t.name}): ${t.description} [${t.counts.groups}g, ${t.counts.nodes}n, ${t.counts.edges}e]`
    );
  }
}

function handleValidate(positional: string[], flags: Record<string, string | boolean>): void {
  const inputPath = positional[0];
  if (!inputPath) {
    fail('Usage: infrasketch validate <input.json|input.svg|input.png|-> [--strict] [--fix] [-o <output.json>]');
  }

  const strict = hasFlag(flags, '--strict');
  const fix = hasFlag(flags, '--fix');
  const outPath = getStringFlag(flags, '-o', '--out', '--output');

  let loaded: { text: string; isImage: boolean };
  try {
    loaded = readDiagramInputText(inputPath);
  } catch (err) {
    fail(`Cannot read "${inputPath}": ${err instanceof Error ? err.message : String(err)}`);
  }
  if (fix && !outPath && inputPath !== '-' && loaded.isImage) {
    fail('Pass -o <output.json> when using --fix on .svg or .png inputs so the image file is not overwritten with JSON.');
  }

  const result = validateDiagramJson(loaded.text, { autoFixContainment: fix });

  let writtenTo: string | undefined;
  if (fix && result.ok && result.normalizedDoc) {
    const target = outPath ?? (inputPath !== '-' ? inputPath : undefined);
    if (target) {
      writtenTo = writeOutputFile(target, `${JSON.stringify(result.normalizedDoc, null, 2)}\n`);
    }
  }

  const passed = result.ok && (!strict || result.warnings.length === 0);
  printJson(
    {
      ok: passed,
      valid: result.ok,
      strict,
      fixed: Boolean(writtenTo),
      ...(writtenTo ? { output: writtenTo } : {}),
      summary: result.summary,
      errors: result.errors,
      warnings: result.warnings,
    },
    passed ? process.stdout : process.stderr
  );

  if (!passed) process.exit(1);
}

function handleRender(positional: string[], flags: Record<string, string | boolean>): void {
  const inputPath = positional[0];
  if (!inputPath) {
    fail(
      'Usage: infrasketch render <input.json|input.svg|input.png|-> [-o <output.svg|->] [--bg white|transparent] [--theme light|dark] [--padding <px>] [--strict] [--no-fonts] [--no-metadata] [--fix]'
    );
  }

  const bgArg = (getStringFlag(flags, '--bg') ?? 'white').toLowerCase();
  if (bgArg !== 'white' && bgArg !== 'transparent') {
    fail(`Invalid --bg "${bgArg}". Expected "white" or "transparent".`);
  }

  const themeArg = (getStringFlag(flags, '--theme') ?? 'light').toLowerCase();
  if (themeArg !== 'light' && themeArg !== 'dark') {
    fail(`Invalid --theme "${themeArg}". Expected "light" or "dark".`);
  }

  const padArg = getStringFlag(flags, '--padding');
  const padding = padArg !== undefined ? Number(padArg) : 32;
  if (!Number.isFinite(padding) || padding < 0) {
    fail(`Invalid --padding "${String(padArg)}". Expected a non-negative number.`);
  }

  let raw: string;
  try {
    raw = readDiagramInputText(inputPath).text;
  } catch (err) {
    fail(`Cannot read "${inputPath}": ${err instanceof Error ? err.message : String(err)}`);
  }

  const strict = hasFlag(flags, '--strict');
  const fix = hasFlag(flags, '--fix');
  const result = validateDiagramJson(raw, { autoFixContainment: fix });
  const passed = result.ok && (!strict || result.warnings.length === 0);

  if (!passed || !result.normalizedDoc) {
    printJson(
      {
        ok: false,
        error: 'Validation failed before render.',
        errors: result.errors,
        warnings: result.warnings,
      },
      process.stderr
    );
    process.exit(1);
  }

  const noFonts = hasFlag(flags, '--no-fonts');
  const embedDocument = !hasFlag(flags, '--no-metadata');
  const fontInfo = noFonts ? { css: '', embedded: false } : loadEmbeddedFontCss();
  const built = buildDiagramSvgString(
    result.normalizedDoc,
    { background: bgArg, theme: themeArg, padding, selectionOnly: false, embedDocument },
    undefined,
    fontInfo.css
  );

  if (!built) {
    fail('Cannot render empty diagram (document has no groups, nodes, texts, or edges).');
  }

  const outArg = getStringFlag(flags, '-o', '--out', '--output') ?? deriveSvgOutputPath(inputPath);
  if (outArg === '-') {
    process.stdout.write(built.svg);
    return;
  }

  const written = writeOutputFile(outArg, built.svg);
  printJson({
    ok: true,
    input: inputPath === '-' ? '<stdin>' : resolve(inputPath),
    output: written,
    width: built.width,
    height: built.height,
    background: bgArg,
    theme: themeArg,
    padding,
    fontsEmbedded: fontInfo.embedded,
    summary: result.summary,
    warnings: result.warnings,
  });
}

function summarizeHierarchy(doc: DiagramDocument) {
  return {
    title: doc.title,
    version: doc.version,
    bounds: computeDiagramBounds(doc),
    groups: doc.groups.map((g) => ({
      id: g.id,
      kind: g.kind,
      label: g.label,
      meta: g.meta,
      ...(g.stackCount && g.stackCount > 1 ? { stackCount: g.stackCount } : {}),
      ...(g.layout && g.layout !== 'free' ? { layout: g.layout } : {}),
      ...(g.collapsed ? { collapsed: true } : {}),
      parentId: g.parentId ?? null,
      box: { x: g.x, y: g.y, width: g.width, height: g.height },
      colorTheme: g.colorTheme,
    })),
    nodes: doc.nodes.map((n) => ({
      id: n.id,
      type: n.type,
      provider: n.provider,
      label: n.label,
      sublabel: n.sublabel,
      ...(n.stackCount && n.stackCount > 1 ? { stackCount: n.stackCount } : {}),
      parentId: n.parentId ?? null,
      box: { x: n.x, y: n.y, width: n.width, height: n.height },
      colorTheme: n.colorTheme,
    })),
    texts: doc.texts.map((t) => ({
      id: t.id,
      variant: t.variant,
      text: t.text,
      parentId: t.parentId ?? null,
      box: { x: t.x, y: t.y, width: t.width, height: t.height },
    })),
    edges: doc.edges.map((e) => ({
      id: e.id,
      from: `${e.sourceKind ?? 'node'}:${e.sourceId}@${e.sourceAnchor}`,
      to: `${e.targetKind ?? 'node'}:${e.targetId}@${e.targetAnchor}`,
      label: e.label,
      routing: e.routing,
      lineStyle: e.lineStyle,
      arrowHead: e.arrowHead,
      animated: Boolean(e.animated),
    })),
  };
}

function handleInspect(positional: string[], flags: Record<string, string | boolean>): void {
  const inputPath = positional[0];
  if (!inputPath) {
    fail('Usage: infrasketch inspect <input.json|input.svg|input.png|-> [--json]');
  }

  let raw: string;
  try {
    raw = readDiagramInputText(inputPath).text;
  } catch (err) {
    fail(`Cannot read "${inputPath}": ${err instanceof Error ? err.message : String(err)}`);
  }

  const result = validateDiagramJson(raw);
  if (!result.normalizedDoc) {
    printJson({ ok: false, errors: result.errors }, process.stderr);
    process.exit(1);
  }

  const info = summarizeHierarchy(result.normalizedDoc);
  if (hasFlag(flags, '--json')) {
    printJson({ ok: result.ok, ...info, errors: result.errors, warnings: result.warnings });
    return;
  }

  console.log(`Title: ${info.title} (v${info.version})`);
  if (info.bounds) {
    console.log(
      `Bounds: x=${info.bounds.minX}..${info.bounds.maxX}, y=${info.bounds.minY}..${info.bounds.maxY} (${info.bounds.width}x${info.bounds.height})`
    );
  }
  console.log(`Groups (${info.groups.length}):`);
  for (const g of info.groups) {
    const stackTag = g.stackCount ? ` x${g.stackCount}` : '';
    const layoutTag = g.layout ? ` ${g.layout}` : '';
    const collapsedTag = g.collapsed ? ' collapsed' : '';
    console.log(
      `  - ${g.id} [${g.kind}${stackTag}${layoutTag}${collapsedTag}] "${g.label}" (${g.box.x},${g.box.y} ${g.box.width}x${g.box.height})${g.parentId ? ` in ${g.parentId}` : ''}`
    );
  }
  console.log(`Nodes (${info.nodes.length}):`);
  for (const n of info.nodes) {
    const stackTag = n.stackCount ? ` x${n.stackCount}` : '';
    console.log(
      `  - ${n.id} [${n.type}${stackTag}] "${n.label}" (${n.box.x},${n.box.y} ${n.box.width}x${n.box.height})${n.parentId ? ` in ${n.parentId}` : ''}`
    );
  }
  console.log(`Texts (${info.texts.length}):`);
  for (const t of info.texts) {
    console.log(`  - ${t.id} [${t.variant}] ${JSON.stringify(t.text)} (${t.box.x},${t.box.y})`);
  }
  console.log(`Edges (${info.edges.length}):`);
  for (const e of info.edges) {
    const animTag = e.animated ? ', animated' : '';
    console.log(`  - ${e.id}: ${e.from} -> ${e.to} [${e.routing}, ${e.lineStyle}, ${e.arrowHead}${animTag}] "${e.label}"`);
  }
}

function handleLayout(positional: string[], flags: Record<string, string | boolean>): void {
  const inputPath = positional[0];
  if (!inputPath) {
    fail(
      'Usage: infrasketch layout <input.json|input.svg|input.png|-> [-o <output.json|->] [--mode full|stacks] [--direction LR|TB] [--preserve-anchors]'
    );
  }

  const mode = (getStringFlag(flags, '--mode') ?? 'full').toLowerCase();
  if (mode !== 'full' && mode !== 'stacks') {
    fail(`Invalid --mode "${mode}". Expected "full" or "stacks".`);
  }

  const direction = parseDirectionFlag(flags);
  const updateAnchors = !hasFlag(flags, '--preserve-anchors');
  const outPath = getStringFlag(flags, '-o', '--out', '--output');

  let raw: string;
  try {
    raw = readDiagramInputText(inputPath).text;
  } catch (err) {
    fail(`Cannot read "${inputPath}": ${err instanceof Error ? err.message : String(err)}`);
  }

  let outDoc: DiagramDocument;
  if (mode === 'stacks') {
    const checked = validateDiagramJson(raw);
    if (!checked.ok || !checked.normalizedDoc) {
      printJson({ ok: false, error: 'Validation failed before stack layout.', errors: checked.errors }, process.stderr);
      process.exit(1);
    }
    outDoc = applyGroupStackLayouts(checked.normalizedDoc);
  } else {
    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(raw);
    } catch {
      fail('Input is not valid JSON.');
    }

    const laidOut = hydrateAndLayoutSemanticSpec(parsedJson, { direction, updateAnchors });
    if (!laidOut.ok) {
      fail(laidOut.error);
    }
    outDoc = laidOut.doc;
  }

  const jsonOut = `${JSON.stringify(outDoc, null, 2)}\n`;
  const val = validateDiagramJson(jsonOut);

  if (outPath && outPath !== '-') {
    const written = writeOutputFile(outPath, jsonOut);
    printJson({
      ok: true,
      output: written,
      mode,
      ...(mode === 'full' ? { direction } : {}),
      summary: val.summary,
      warnings: val.warnings,
    });
    return;
  }

  process.stdout.write(jsonOut);
}

function handleImport(positional: string[], flags: Record<string, string | boolean>): void {
  const inputPath = positional[0];
  if (!inputPath) {
    fail(
      'Usage: infrasketch import <compose.yml|k8s.yaml|main.tf|-> [--format auto|compose|k8s|terraform] [--direction LR|TB] [--title "..."] [-o <output.json|->]'
    );
  }

  const formatArg = (getStringFlag(flags, '--format') ?? 'auto').toLowerCase();
  if (
    formatArg !== 'auto' &&
    formatArg !== 'compose' &&
    formatArg !== 'k8s' &&
    formatArg !== 'terraform'
  ) {
    fail(`Invalid --format "${formatArg}". Expected "auto", "compose", "k8s", or "terraform".`);
  }

  const direction = parseDirectionFlag(flags);
  const title = getStringFlag(flags, '--title');
  const outPath = getStringFlag(flags, '-o', '--out', '--output');

  let rawYaml: string;
  try {
    rawYaml = readInputText(inputPath);
  } catch (err) {
    fail(`Cannot read "${inputPath}": ${err instanceof Error ? err.message : String(err)}`);
  }

  const imported = importIacYaml(rawYaml, {
    format: formatArg as IacFormat,
    direction,
    title,
  });

  if (!imported.ok) {
    fail(imported.error);
  }

  const jsonOut = `${JSON.stringify(imported.doc, null, 2)}\n`;
  const val = validateDiagramJson(jsonOut);

  if (outPath && outPath !== '-') {
    const written = writeOutputFile(outPath, jsonOut);
    printJson({
      ok: true,
      detectedFormat: imported.detectedFormat,
      output: written,
      direction,
      summary: val.summary,
      warnings: [...imported.warnings, ...val.warnings.map((w) => w.message)],
    });
    return;
  }

  process.stdout.write(jsonOut);
}

function printHelp(): void {
  console.log(`InfraSketch CLI — Validate, auto-layout, import YAML, inspect, and render .infrasketch.json diagrams.

Usage:
  infrasketch <command> [options]

Commands:
  catalog [--provider all|generic|aws|gcp|azure|k8s|cloudflare] [--json]
      List available container kinds, ${CATALOG_COMPONENTS.length} component IDs, themes, icons, and default sizes.

  templates [--id <template-id>] [-o <output.infrasketch.json>] [--json]
      List built-in starter templates or export one as a JSON document.

  layout <input.json|input.svg|input.png|-> [-o <output.json|->] [--mode full|stacks] [--direction LR|TB] [--preserve-anchors]
      Run full container-aware DAG auto-layout, or --mode stacks to re-pack only vstack/hstack/grid containers.

  import <compose.yml|k8s.yaml|main.tf|-> [--format auto|compose|k8s|terraform] [--direction LR|TB] [--title "..."] [-o <output.json|->]
      Convert Docker Compose, multi-document Kubernetes YAML, or Terraform HCL (.tf) into a laid-out .infrasketch.json.

  validate <input.json|input.svg|input.png|-> [--strict] [--fix] [-o <output.json>]
      Validate schema, catalog references, containment, header pill clearance, and node/group overlaps.

  render <input.json|input.svg|input.png|-> [-o <output.svg|->] [--bg white|transparent] [--theme light|dark] [--padding 32] [--strict] [--no-fonts] [--no-metadata] [--fix]
      Validate and render an InfraSketch diagram into a standalone RoughJS SVG file.

  inspect <input.json|input.svg|input.png|-> [--json]
      Summarize diagram hierarchy, bounds, nodes, containers, stack counts, layouts, and edges.
`);
}

function main(): void {
  process.stdout.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EPIPE') process.exit(0);
  });

  const args = process.argv.slice(2);
  if (args.length === 0 || args[0] === '-h' || args[0] === '--help' || args[0] === 'help') {
    printHelp();
    return;
  }

  const command = args[0];
  const { positional, flags } = parseCliArgs(args.slice(1));

  if (hasFlag(flags, '-h', '--help')) {
    printHelp();
    return;
  }

  switch (command) {
    case 'catalog':
      handleCatalog(flags);
      break;
    case 'templates':
      handleTemplates(flags);
      break;
    case 'layout':
      handleLayout(positional, flags);
      break;
    case 'import':
      handleImport(positional, flags);
      break;
    case 'validate':
      handleValidate(positional, flags);
      break;
    case 'render':
      handleRender(positional, flags);
      break;
    case 'inspect':
      handleInspect(positional, flags);
      break;
    default:
      fail(`Unknown command "${command}". Run with --help to see available commands.`);
  }
}

main();
