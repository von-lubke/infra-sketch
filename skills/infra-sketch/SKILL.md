---
name: infra-sketch
description: Create, edit, validate, and render cloud & software infrastructure architecture diagrams in InfraSketch format (*.infrasketch.json) and standalone hand-drawn RoughJS SVGs (*.svg). Use when the user asks to generate an architecture diagram from a prompt or codebase (Docker Compose, Kubernetes, Terraform, cloud services), modify an existing .infrasketch.json diagram, or export/render an InfraSketch diagram to SVG without a browser.
license: MIT
---

# InfraSketch

Generate and edit Excalidraw-style, hand-drawn multi-cloud infrastructure diagrams (`*.infrasketch.json`, v2 schema) and render them directly to standalone RoughJS vector `.svg` files using [scripts/infrasketch.mjs](./scripts/infrasketch.mjs).

Both outputs are useful together:
- `*.infrasketch.json` can be imported directly into the InfraSketch web app (**Import JSON**) for interactive editing and Retina PNG (`1x/2x/3x`) export.
- `*.svg` renders the exact RoughJS sketch geometry immediately from the terminal with zero browser dependencies.

---

## CLI Tool (`scripts/infrasketch.mjs`)

Run with Node.js (v18+):

```bash
# 1. Inspect available containers, 52 cloud components, themes, and icons
node <skill-dir>/scripts/infrasketch.mjs catalog [--provider all|generic|aws|gcp|azure|k8s] [--json]

# 2. List or export one of the 5 starter templates as a baseline
node <skill-dir>/scripts/infrasketch.mjs templates [--id <template-id>] [-o starter.infrasketch.json]

# 3. Import Docker Compose or Kubernetes YAML directly into a laid-out diagram
node <skill-dir>/scripts/infrasketch.mjs import <compose.yml|k8s.yaml> [--format auto|compose|k8s] [--direction LR|TB] [--title "..."] [-o diagram.infrasketch.json]

# 4. Run container-aware DAG auto-layout on a semantic or full JSON diagram
node <skill-dir>/scripts/infrasketch.mjs layout <diagram.infrasketch.json> [-o diagram.infrasketch.json] [--direction LR|TB] [--preserve-anchors]

# 5. Inspect an existing .infrasketch.json or .svg (with embedded metadata) before editing
node <skill-dir>/scripts/infrasketch.mjs inspect <diagram.infrasketch.json|diagram.svg> [--json]

# 6. Validate schema, IDs, catalog references, containment, and overlaps
node <skill-dir>/scripts/infrasketch.mjs validate <diagram.infrasketch.json|diagram.svg> [--strict] [--fix] [-o out.json]

# 7. Validate and render directly to standalone RoughJS SVG (embeds editable v2 metadata by default)
node <skill-dir>/scripts/infrasketch.mjs render <diagram.infrasketch.json> [-o <diagram.svg>] [--bg white|transparent] [--padding 32] [--strict] [--no-fonts] [--no-metadata] [--fix]
```

Notes:
- `<skill-dir>` is the directory containing this `SKILL.md`.
- Pass `-` as `<input>` to read JSON from `stdin`, or `-o -` to write SVG to `stdout`.
- When running inside the `infra-sketch` repo (or with `INFRA_SKETCH_HOME=/path/to/infra-sketch`), `render` automatically embeds the bundled `@fontsource/architects-daughter` and `@fontsource/jetbrains-mono` WOFF2 fonts inside the SVG. Outside the repo, SVG renders cleanly with system fallback font families.

---

## Workflow

### Step 1: Gather topology & check catalog
1. If building from a codebase, inspect infrastructure manifests (`docker-compose.yml`, `k8s/*.yaml`, `*.tf`, `package.json`, service configs) to identify entrypoints, network boundaries (VPC/subnets/clusters), services, databases, caches, queues, and data flows.
2. If editing an existing `.infrasketch.json`, run `inspect` first so you preserve existing IDs, coordinates, and `seed` values where unchanged.
3. Consult [references/catalog.md](./references/catalog.md) (or run `catalog --json`) for exact component `type`, `provider`, `iconKey`, `colorTheme`, and `group.kind` values.

### Step 2: Author `*.infrasketch.json` (v2 Schema)
Write a complete v2 `DiagramDocument`:

```json
{
  "version": 2,
  "title": "Service Architecture",
  "updatedAt": "2026-12-01T00:00:00.000Z",
  "groups": [
    {
      "id": "grp-vpc",
      "kind": "vpc",
      "label": "Production VPC",
      "meta": "10.0.0.0/16 · ap-southeast-1",
      "x": 300,
      "y": 60,
      "width": 560,
      "height": 340,
      "colorTheme": "indigo",
      "seed": 1001
    }
  ],
  "nodes": [
    {
      "id": "node-client",
      "type": "client",
      "provider": "generic",
      "label": "Web Client",
      "sublabel": "HTTPS Browser",
      "iconKey": "client",
      "x": 40,
      "y": 190,
      "width": 184,
      "height": 76,
      "colorTheme": "slate",
      "seed": 2001
    },
    {
      "id": "node-api",
      "type": "aws-ecs",
      "provider": "aws",
      "label": "API Service",
      "sublabel": "Fargate Task",
      "iconKey": "container",
      "x": 340,
      "y": 190,
      "width": 184,
      "height": 76,
      "colorTheme": "amber",
      "seed": 2002,
      "parentId": "grp-vpc"
    }
  ],
  "texts": [
    {
      "id": "txt-note-1",
      "text": "Autoscaling 2-10 tasks\nbehind ALB healthcheck",
      "variant": "note",
      "x": 580,
      "y": 100,
      "width": 220,
      "height": 68,
      "colorTheme": "amber",
      "seed": 3001,
      "parentId": "grp-vpc"
    }
  ],
  "edges": [
    {
      "id": "edge-1",
      "sourceId": "node-client",
      "sourceKind": "node",
      "sourceAnchor": "right",
      "targetId": "node-api",
      "targetKind": "node",
      "targetAnchor": "left",
      "label": "HTTPS",
      "lineStyle": "solid",
      "routing": "straight",
      "arrowHead": "end",
      "colorTheme": "indigo",
      "seed": 4001
    }
  ]
}
```

#### Schema Rules
- **Unique IDs**: Every `group`, `node`, `text`, and `edge` must have a unique string `id` (`grp-*`, `node-*`, `txt-*`, `edge-*`).
- **Required arrays**: `groups` (optional on legacy v1, always include in v2), `nodes`, `texts` (may be `[]`), `edges`.
- **Groups (`kind`)**: `"vpc"` | `"subnet-public"` | `"subnet-private"` | `"az"` | `"cluster"` | `"k8s-namespace"` | `"k8s-node"` | `"k8s-pod-box"`. Minimum `width: 160`, `height: 120`.
  - Optional `stackCount?: number` (`1..99`) renders stacked frames and a `×N` badge.
  - Optional `layout?: "free" | "vstack" | "hstack" | "grid"` auto-arranges direct children inside the container and fits its size.
  - Optional `collapsed?: boolean` folds the container into a compact summary card while redirecting external edges cleanly to the collapsed container.
- **Nodes**:
  - `provider`: `"generic"` | `"aws"` | `"gcp"` | `"azure"` | `"k8s"`.
  - `type`: Prefer one of the 52 catalog component IDs in [references/catalog.md](./references/catalog.md) (custom string allowed, triggers warning).
  - `iconKey`: Must be one of the 26 valid icon keys in [references/catalog.md](./references/catalog.md).
  - `stackCount` (optional): Integer `1..99`. Values `> 1` render stacked RoughJS cards behind the node and a `×N` replica badge (ideal for Kubernetes Pods/Deployments).
  - Minimum `width: 110`, `height: 60` (default: `184 x 76`).
- **Texts**:
  - `variant`: `"note"` (sticky note with sketch border) or `"text"` (borderless annotation). Supports `\n` multi-line text.
  - Minimum `width: 100`, `height: 44` (default: `180 x 72`).
- **Edges**:
  - `sourceKind` / `targetKind`: `"node"` (default) or `"group"`. **Always set `"group"` when connecting to a container ID.**
  - `sourceAnchor` / `targetAnchor`: `"top"` | `"right"` | `"bottom"` | `"left"`.
  - `routing`: `"curved"` | `"straight"` | `"orthogonal"`.
  - `animated?: boolean`: when `true`, draws moving traffic-flow dots from source to target (live in the editor, SMIL animation in exported SVG; PNG stays static). Use sparingly on the hot path.
  - `lineStyle`: `"solid"` (sync request/call) | `"dashed"` (async event, queue, cache, replication).
  - `arrowHead`: `"end"` | `"both"` | `"none"`.
  - Self-loops (`sourceKind === targetKind && sourceId === targetId`) are forbidden.
- **Themes (`colorTheme`)**: `"slate"` | `"indigo"` | `"sky"` | `"emerald"` | `"amber"` | `"violet"` | `"rose"`.
- **Deterministic Seeds**: Use distinct positive integers (`seed`, e.g., `1001`, `2001`, ...) so RoughJS strokes are reproducible across renders.

---

## Layout & Aesthetic Guidelines

Follow these geometric rules so generated diagrams look clean and pass `validate --strict` with zero warnings:

1. **Grid & Flow Direction**: Snap coordinates to multiples of `20` (`GRID_SIZE = 20`). Arrange primary request flow left-to-right (`x` increasing per tier) or top-to-bottom (`y` increasing per tier).
2. **No Overlapping Nodes**: Default node size is `184 x 76`.
   - Horizontal column pitch: **at least `240`–`260` px** (`>= 56px` horizontal gap for edge labels).
   - Vertical row pitch: **at least `110`–`120` px** (`>= 34px` vertical gap).
3. **Container Nesting & Padding**:
   - Group titles (`label · meta`) render as an **interior header pill** at top-left (`x + 10, y + 8`, height `24px`) inside the container's border, and optional `×N` stack badges sit at top-right (`y - 10`).
   - When nesting a `subnet-*`, `az`, `cluster`, `k8s-namespace`, `k8s-node`, or `k8s-pod-box` inside a parent group, leave **`>= 52px` top padding** (`child.y >= parent.y + 52`) and **`>= 28px` side/bottom padding** (`>= 44px` when children have `stackCount > 1`) so inner header pills and badges never touch the outer border or header.
   - For nodes inside a container, leave `>= 28px` padding on left/right/bottom and `>= 48px` on top (`child.x >= parent.x + 28`, `child.y >= parent.y + 48`, `child.x + child.width <= parent.x + parent.width - 28`, `child.y + child.height <= parent.y + parent.height - 28`).
   - Always set `parentId` on every element placed inside a group (and on nested subgroups).
4. **Label Length Budget**:
   - Node text area is `width - 68` px (`116px` at default `width: 184`). Keep `label` concise (`<= 18` characters) and put instance types, ports, or engine versions in `sublabel` (e.g., `label: "Primary RDS"`, `sublabel: "PostgreSQL 16"`).
   - If a longer label is unavoidable, increase node `width` to `210`–`240`.
   - Keep edge labels brief (`"HTTPS"`, `"gRPC"`, `"TCP 5432"`, `"Publish"`).
5. **Anchor & Routing Selection**:
   - Left-to-right connections: `sourceAnchor: "right"`, `targetAnchor: "left"`.
   - Top-to-bottom connections: `sourceAnchor: "bottom"`, `targetAnchor: "top"`.
   - Use `"straight"` for aligned single-axis links, `"curved"` for fan-out/fan-in or cross-tier links, and `"orthogonal"` for structured bus/pipeline diagrams.

---

### Step 3: Validate & Render to SVG
Always validate and render with `--strict`:

```bash
node <skill-dir>/scripts/infrasketch.mjs render my-arch.infrasketch.json -o my-arch.svg --strict
```

If validation reports errors or layout warnings (`NODE_OVERLAP`, `SIBLING_GROUP_OVERLAP`, `OUTSIDE_PARENT_BOUNDS`, `MISSING_PARENT_ID`, `LABEL_MAY_CLIP`, `DANGLING_EDGE_ENDPOINT`), fix the JSON coordinates/fields (or pass `--fix` to auto-infer missing `parentId` containment) and re-run `render --strict` until `"ok": true` with zero errors and warnings.

### Step 4: Deliver Artifacts
Provide the user with:
- The saved `*.infrasketch.json` file path (mention they can open it in the InfraSketch web app via **Import JSON** for interactive drag/edit or high-DPI PNG export).
- The rendered `*.svg` file path and dimensions (`width x height`).
