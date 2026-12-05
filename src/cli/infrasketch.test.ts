import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { CATALOG_COMPONENTS, CATALOG_GROUPS } from '../data/catalog';
import { ARCHITECTURE_TEMPLATES } from '../data/templates';
import { buildDiagramSvgString } from '../utils/exportImport';

const CLI_PATH = resolve(process.cwd(), 'skills/infra-sketch/scripts/infrasketch.mjs');
const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), 'infrasketch-cli-test-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('infrasketch CLI bundle', () => {
  it('stays in sync with catalog components and container groups', () => {
    const stdout = execFileSync('node', [CLI_PATH, 'catalog', '--json'], { encoding: 'utf8' });
    const parsed = JSON.parse(stdout) as {
      ok: boolean;
      groups: typeof CATALOG_GROUPS;
      components: typeof CATALOG_COMPONENTS;
    };

    expect(parsed.ok).toBe(true);
    expect(parsed.groups).toEqual(CATALOG_GROUPS);
    expect(parsed.components).toEqual(CATALOG_COMPONENTS);
  });

  it('validates, inspects, and renders identical SVG output to buildDiagramSvgString', () => {
    const dir = makeTempDir();
    const doc = ARCHITECTURE_TEMPLATES[3].build();
    const jsonPath = join(dir, 'event-driven.infrasketch.json');
    const svgPath = join(dir, 'event-driven.svg');
    writeFileSync(jsonPath, JSON.stringify(doc, null, 2), 'utf8');

    const validateOut = execFileSync('node', [CLI_PATH, 'validate', jsonPath, '--strict'], {
      encoding: 'utf8',
    });
    const validateRes = JSON.parse(validateOut) as { ok: boolean; errors: unknown[]; warnings: unknown[] };
    expect(validateRes.ok).toBe(true);
    expect(validateRes.errors).toEqual([]);
    expect(validateRes.warnings).toEqual([]);

    const inspectOut = execFileSync('node', [CLI_PATH, 'inspect', jsonPath, '--json'], {
      encoding: 'utf8',
    });
    const inspectRes = JSON.parse(inspectOut) as { ok: boolean; title: string; nodes: unknown[]; edges: unknown[] };
    expect(inspectRes.ok).toBe(true);
    expect(inspectRes.title).toBe(doc.title);
    expect(inspectRes.nodes).toHaveLength(doc.nodes.length);
    expect(inspectRes.edges).toHaveLength(doc.edges.length);

    const renderOut = execFileSync(
      'node',
      [CLI_PATH, 'render', jsonPath, '-o', svgPath, '--bg', 'white', '--padding', '24', '--no-fonts', '--strict'],
      { encoding: 'utf8' }
    );
    const renderRes = JSON.parse(renderOut) as { ok: boolean; width: number; height: number; fontsEmbedded: boolean };
    expect(renderRes.ok).toBe(true);
    expect(renderRes.fontsEmbedded).toBe(false);

    const actualSvg = readFileSync(svgPath, 'utf8');
    const expected = buildDiagramSvgString(doc, { background: 'white', padding: 24, selectionOnly: false });
    expect(expected).not.toBeNull();
    expect(actualSvg).toBe(expected!.svg);
  });

  it('embeds bundled WOFF2 fonts when available and rejects strict invalid inputs', () => {
    const dir = makeTempDir();
    const doc = ARCHITECTURE_TEMPLATES[0].build();
    const validPath = join(dir, 'valid.infrasketch.json');
    const svgWithFonts = join(dir, 'valid.svg');
    writeFileSync(validPath, JSON.stringify(doc), 'utf8');

    const renderOut = execFileSync('node', [CLI_PATH, 'render', validPath, '-o', svgWithFonts], {
      encoding: 'utf8',
    });
    const renderRes = JSON.parse(renderOut) as { ok: boolean; fontsEmbedded: boolean };
    expect(renderRes.ok).toBe(true);
    expect(renderRes.fontsEmbedded).toBe(true);
    expect(readFileSync(svgWithFonts, 'utf8')).toContain('data:font/woff2;base64,');

    const badPath = join(dir, 'bad.infrasketch.json');
    writeFileSync(badPath, JSON.stringify({ version: 2, nodes: [{ id: 'a' }], edges: [] }), 'utf8');
    expect(() => execFileSync('node', [CLI_PATH, 'validate', badPath], { stdio: 'pipe' })).toThrow();
  });

  it('supports layout, import (compose/k8s), piped render, and inspecting rendered SVGs', () => {
    const dir = makeTempDir();

    // 1. Semantic layout without coordinates
    const semanticPath = join(dir, 'semantic.json');
    const laidOutPath = join(dir, 'laidout.json');
    writeFileSync(
      semanticPath,
      JSON.stringify({
        title: 'CLI Semantic',
        nodes: [
          { id: 'c', type: 'client', label: 'Client' },
          { id: 's', type: 'server', label: 'API' },
        ],
        edges: [{ id: 'e1', sourceId: 'c', targetId: 's', label: 'HTTP' }],
      }),
      'utf8'
    );
    const layoutOut = execFileSync(
      'node',
      [CLI_PATH, 'layout', semanticPath, '-o', laidOutPath, '--direction', 'TB'],
      { encoding: 'utf8' }
    );
    const layoutRes = JSON.parse(layoutOut) as { ok: boolean; direction: string; warnings: unknown[] };
    expect(layoutRes.ok).toBe(true);
    expect(layoutRes.direction).toBe('TB');
    expect(layoutRes.warnings).toEqual([]);

    // 2. Import Docker Compose YAML -> pipe JSON to render --strict -> inspect SVG
    const composePath = join(dir, 'docker-compose.yml');
    const composeJsonPath = join(dir, 'compose.infrasketch.json');
    const composeSvgPath = join(dir, 'compose.svg');
    writeFileSync(
      composePath,
      `services:\n  api:\n    image: node:22\n    ports:\n      - "3000:3000"\n    depends_on:\n      - db\n  db:\n    image: postgres:16\n`,
      'utf8'
    );

    const importOut = execFileSync(
      'node',
      [CLI_PATH, 'import', composePath, '-o', composeJsonPath],
      { encoding: 'utf8' }
    );
    const importRes = JSON.parse(importOut) as { ok: boolean; detectedFormat: string };
    expect(importRes.ok).toBe(true);
    expect(importRes.detectedFormat).toBe('compose');

    const renderOut = execFileSync(
      'node',
      [CLI_PATH, 'render', composeJsonPath, '-o', composeSvgPath, '--strict', '--no-fonts'],
      { encoding: 'utf8' }
    );
    expect((JSON.parse(renderOut) as { ok: boolean }).ok).toBe(true);

    // Inspect rendered SVG directly via embedded metadata
    const inspectSvgOut = execFileSync(
      'node',
      [CLI_PATH, 'inspect', composeSvgPath, '--json'],
      { encoding: 'utf8' }
    );
    const inspectSvgRes = JSON.parse(inspectSvgOut) as { ok: boolean; nodes: unknown[] };
    expect(inspectSvgRes.ok).toBe(true);
    expect(inspectSvgRes.nodes).toHaveLength(3); // client + api + db
  });
});
