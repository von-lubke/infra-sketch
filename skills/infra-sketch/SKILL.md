---
name: infra-sketch
description: Create, edit, auto-layout, validate, import (Docker Compose / Kubernetes YAML / Terraform HCL), and render cloud & software infrastructure architecture diagrams in InfraSketch format (*.infrasketch.json) and standalone hand-drawn RoughJS SVGs (*.svg). Use when the user asks to generate an architecture diagram from a prompt or codebase (Docker Compose, Kubernetes, Terraform, cloud services), inspect or edit an existing .infrasketch.json / exported .svg / exported .png diagram, or export/render an InfraSketch diagram to SVG (light or dark theme) without a browser.
license: MIT
---

# InfraSketch

Generate, import, edit, validate, and render Excalidraw-style, hand-drawn multi-cloud infrastructure diagrams (`*.infrasketch.json`, v2 schema) to standalone RoughJS vector `.svg` files using [scripts/infrasketch.mjs](./scripts/infrasketch.mjs).

Both outputs work seamlessly with the InfraSketch web app (drag & drop `.json`, `.svg`, `.png`, `.yml/.yaml`, or `.tf/.hcl` directly onto the canvas, or use **Import File** / **Paste YAML / Terraform**):
- `*.infrasketch.json` — canonical editable v2 document for interactive editing, Layers reparenting, Stensil reuse, Dark Mode preview & export, and Retina PNG (`1x/2x/3x`) / SVG export.
- `*.svg` — exact RoughJS sketch geometry rendered offline with zero browser dependencies (supports `--theme light|dark`), embedding the editable v2 JSON inside `<metadata id="infrasketch-document">` by default.

---

## CLI Tool (`scripts/infrasketch.mjs`)

Run with Node.js (v18+). `<skill-dir>` is the directory containing this `SKILL.md`.

```bash
# 1. Inspect 8 container kinds, 68 components, 34 icons, 7 themes (with border & default stack info)
node <skill-dir>/scripts/infrasketch.mjs catalog [--provider all|generic|aws|gcp|azure|k8s|cloudflare] [--json]

# 2. List or export one of the 5 starter templates as a baseline
node <skill-dir>/scripts/infrasketch.mjs templates [--id <template-id>] [-o starter.infrasketch.json] [--json]

# 3. Import Docker Compose, Kubernetes YAML, or Terraform HCL (.tf) directly into a laid-out v2 JSON
node <skill-dir>/scripts/infrasketch.mjs import <compose.yml|k8s.yaml|main.tf|-> [--format auto|compose|k8s|terraform] [--direction LR|TB] [--title "..."] [-o diagram.infrasketch.json]

# 4. Auto-layout a semantic-only or full diagram (--mode stacks re-packs only vstack/hstack/grid groups)
node <skill-dir>/scripts/infrasketch.mjs layout <input.json|input.svg|input.png|-> [-o out.json] [--mode full|stacks] [--direction LR|TB] [--preserve-anchors]

# 5. Inspect hierarchy, bounds, stackCount, layout, collapsed, and animated flags (works on .json/.svg/.png)
node <skill-dir>/scripts/infrasketch.mjs inspect <input.json|input.svg|input.png|-> [--json]

# 6. Validate schema v2, catalog IDs, containment, header pill clearance, and overlaps
node <skill-dir>/scripts/infrasketch.mjs validate <input.json|input.svg|input.png|-> [--strict] [--fix] [-o out.json]

# 7. Validate and render directly to standalone RoughJS SVG (light or dark theme, embeds editable v2 metadata by default)
node <skill-dir>/scripts/infrasketch.mjs render <input.json|input.svg|input.png|-> [-o diagram.svg] [--bg white|transparent] [--theme light|dark] [--padding 32] [--strict] [--no-fonts] [--no-metadata] [--fix]
```

Notes:
- Pass `-` to read from `stdin` (or `-o -` to write SVG/JSON to `stdout`), enabling zero-temp-file pipes.
- `inspect`, `validate`, `layout`, and `render` accept **`.infrasketch.json`**, **`.svg`** (`<metadata id="infrasketch-document">`), and **`.png`** (`iTXt`/`tEXt` chunk keyword `infrasketch`) directly.
- With `--fix` on `.svg` or `.png` inputs, pass `-o <out.json>` so the image file is never overwritten with JSON. After `--fix`, validation re-checks containment so `--fix --strict` passes cleanly.
- Inside the `infra-sketch` repo (or with `INFRA_SKETCH_HOME=/path/to/infra-sketch`), `render` embeds `@fontsource/architects-daughter` and `@fontsource/jetbrains-mono` WOFF2 fonts inside the SVG; outside the repo, it uses system fallback font families.

---

## Choose the Smartest Workflow

### Path A — New diagram from a prompt, Terraform, or codebase (Semantic-First, Recommended)
Do **not** hand-compute `x`, `y`, `width`, `height`, or `seed` coordinates manually. Author a compact **semantic JSON** describing topology, nesting (`parentId`), catalog `type`, optional `stackCount` / `layout` / `collapsed` / `animated`, and `edges` — then let `layout` hydrate defaults, size long labels safely, arrange nested containers bottom-up, minimize crossings, pick anchors/routing, and snap to the 20px grid:

```bash
node <skill-dir>/scripts/infrasketch.mjs layout semantic.json -o arch.infrasketch.json --direction LR
node <skill-dir>/scripts/infrasketch.mjs render arch.infrasketch.json -o arch.svg --strict
```

Or in one pipe (when you only need the SVG, though saving `*.infrasketch.json` alongside `*.svg` is preferred):
```bash
node <skill-dir>/scripts/infrasketch.mjs layout semantic.json --direction LR | \
  node <skill-dir>/scripts/infrasketch.mjs render - -o arch.svg --strict
```

See [references/patterns.md](./references/patterns.md) for copy-ready semantic JSON recipes (4-level K8s pod-box stack, multi-AZ HA VPC with `grid`, collapsed executive overview).

### Path B — From Docker Compose, Kubernetes YAML, or Terraform HCL (`.tf`)
Use the built-in importer first; it already produces a strict-clean v2 diagram:
```bash
node <skill-dir>/scripts/infrasketch.mjs import k8s.yaml --direction LR --title "Production K8s" -o arch.infrasketch.json
node <skill-dir>/scripts/infrasketch.mjs import main.tf --format terraform --direction LR -o aws.infrasketch.json
node <skill-dir>/scripts/infrasketch.mjs render arch.infrasketch.json -o arch.svg --strict
```
- **Compose importer** classifies databases, NoSQL, caches, queues, proxies/LBs, and object storage, maps `networks` (`internal: true` → `subnet-private`, else `vpc`), creates named volume nodes, wires `depends_on`/`links`, and adds an external `Client / Web` for exposed ports.
- **K8s importer** supports multi-document YAML and `kind: List`; creates `k8s-namespace` groups; converts `Ingress`, `Service`, `Deployment`, `StatefulSet`, `DaemonSet`, `ReplicaSet`, `Pod`, `Job`, `CronJob`, `HPA`, `ConfigMap`, `Secret`, and `PVC`; **wraps multi-container Pods (incl. `initContainers`) into stacked `k8s-pod-box` groups** with `layout: "vstack"` and `stackCount: replicas`; and wires selectors, routes, `scaleTargetRef`, mounts, `envFrom`, and `env.valueFrom`.
- **Terraform HCL importer** parses `resource`, `data`, `module`, `provider`, and `variable` blocks for **AWS, GCP, Azure, and Cloudflare**; maps VPCs, subnets, and resource groups into nested containers; resolves transitive containment & edges through glue resources (`aws_db_subnet_group`, `aws_lb_listener`/`target_group`, `aws_apigatewayv2_integration`, `aws_lambda_event_source_mapping`, `azurerm_network_interface`); maps numeric `count`/`desired_count` to `stackCount`; and attaches an external `Client / Web` entrypoint.
- To enrich an imported diagram (e.g., add `animated: true`, external managed DBs, or sticky notes), inspect it, edit the JSON, then re-run `layout` (if adding top-level elements) and `render --strict`.

### Path C — Edit an existing `.infrasketch.json`, `.svg`, or `.png`
1. Run `inspect <file> --json` first to capture existing IDs, coordinates, `seed`, `stackCount`, `layout`, `collapsed`, and `animated` values.
2. Preserve unchanged IDs, coordinates, and `seed` values.
3. If you only added/removed/resized items inside containers with `layout: "vstack" | "hstack" | "grid"`, run `layout --mode stacks` instead of `--mode full` so manually positioned elements outside those containers stay untouched:
   ```bash
   node <skill-dir>/scripts/infrasketch.mjs layout arch.infrasketch.json --mode stacks -o arch.infrasketch.json
   ```
4. Validate & render with `--strict`.

---

## Smart Modeling & Schema Rules (v2)

Consult [references/catalog.md](./references/catalog.md) (or `catalog --json`) for all **8 group kinds**, **68 component types**, **34 icon keys**, **7 themes**, and **5 starter templates**.

### High-Impact v2 Features (Use Intentionally)
- **8 Container Kinds (`groups[].kind`)**:
  - Network/Cloud: `vpc` (outer boundary), `az` (Availability Zone inside VPC), `subnet-public`, `subnet-private`.
  - Kubernetes: `cluster` → `k8s-namespace` → `k8s-node` (worker pool) → `k8s-pod-box` (multi-container Pod: App + Sidecar/Init).
  - Border style: `cluster`, `k8s-node`, and `k8s-pod-box` render **solid**; `vpc`, `subnet-*`, `az`, and `k8s-namespace` render **dashed**.
- **Container Auto-Stack (`groups[].layout`)**: `"free"` | `"vstack"` | `"hstack"` | `"grid"`.
  - Use `"hstack"` on `k8s-pod-box` (App + Envoy sidecar side-by-side) or linear tiers inside a container.
  - Use `"vstack"` for vertical stacks (e.g., `initContainer` → `app` → `sidecar`, or stacked services in a subnet).
  - Use `"grid"` for homogeneous pools of `>= 4` items (`cols = max(2, ceil(sqrt(n)))`).
  - Tip: In `layout --mode full`, children inside `vstack`/`hstack`/`grid` are sorted by **`id`** — prefix IDs (e.g., `ctr-1-init`, `ctr-2-app`, `ctr-3-envoy`) to control exact order. In `--mode stacks` and the web editor, existing coordinate order is preserved and `locked: true` groups are skipped.
- **Replica Stacks (`stackCount?: 1..99`)**: Available on both `groups[]` and `nodes[]`. Values `> 1` render stacked RoughJS cards behind the shape (+10px right/bottom) and a `×N` badge at top-right. Ideal for `k8s-deployment`, `k8s-pod`, `k8s-node`, and `k8s-pod-box`. (In the web sidebar `k8s-deployment`/`k8s-pod` default to `×3`, whereas CLI `layout` only adds `stackCount` when explicitly specified.)
- **Collapsed Subsystems (`groups[].collapsed?: boolean`)**: Folds a container into a compact summary card (`220..290 x 68`) showing child counts, hides descendants and internal edges in SVG/PNG exports, and redirects external edges to the collapsed ancestor — while preserving the full internal topology in metadata so users can expand it later in the web app. Ideal for executive/high-level overviews.
- **Traffic Flow Animation (`edges[].animated?: boolean`)**: Draws moving traffic dots from source to target (live in editor respecting `prefers-reduced-motion`; SMIL animation in SVG; static in PNG). Use sparingly on **1–3 hot request or streaming paths** — do not animate every edge.
- **Group-Level Edges (`sourceKind` / `targetKind`)**: Always set `"group"` when connecting to a container ID (e.g., `Ingress → k8s-pod-box`, VPC peering). CLI `layout` can infer `"group"` for group-only IDs, while `validate` requires explicit `sourceKind`/`targetKind: "group"`.
- **Edge Semantics**:
  - `lineStyle`: `"solid"` (sync HTTP/gRPC/SQL) | `"dashed"` (async events, queues, caches, mounts, configs, replication, autoscale).
  - `routing`: `"straight"` (aligned axes) | `"curved"` (fan-out/fan-in, cross-tier) | `"orthogonal"` (structured bus/pipeline).
  - `arrowHead`: `"end"` | `"both"` (bidirectional R/W or sync) | `"none"`.
  - No self-loops (`sourceKind === targetKind && sourceId === targetId`).

### Core Schema Constraints
- **Unique IDs**: Non-empty unique strings (`grp-*`, `node-*`, `txt-*`, `edge-*`).
- **Required arrays**: `groups`, `nodes`, `texts` (may be `[]`), `edges`. Always set `"version": 2`.
- **Minimum sizes**: Groups `160 x 120`, Nodes `110 x 60` (default `184 x 76`), Texts `100 x 44` (default `180 x 72`).
- **Optional `locked?: boolean`**: Valid on `groups[]`, `nodes[]`, `texts[]` (must be boolean).
- **Text variants**: `"note"` (bordered sticky note) or `"text"` (borderless label). Supports `\n` multi-line text.
- **Themes (`colorTheme`)**: `"slate"` | `"indigo"` | `"sky"` | `"emerald"` | `"amber"` | `"violet"` | `"rose"`.
- **Deterministic `seed`**: Positive integers (e.g., `1001`, `2001`, ...) so RoughJS strokes stay reproducible.

---

## Manual Layout Rules (When NOT Using `layout`)

If placing coordinates manually to preserve an existing layout:
1. Snap to `20px` grid (`GRID_SIZE = 20`); flow left-to-right or top-to-bottom.
2. Pitch for default `184 x 76` nodes: `>= 240–260px` horizontally, `>= 110–120px` vertically.
3. **Interior Header Pill Clearance**: Group titles (`label · meta`) render **inside** top-left at `(x + 10, y + 8, height 24)` — never at `y - 8` — and `×N` badges sit at top-right (`y - 10`). Leave:
   - `>= 52px` top padding (`58px` when nesting child groups) so children never hit the header pill (`CHILD_OVERLAPS_GROUP_HEADER`).
   - `>= 28px` side/bottom padding (`+10px` extra when children have `stackCount > 1`).
4. **Label Budget**: At default `width: 184`, text width is `116px` (`~18` chars visually; `> 22` chars triggers `LABEL_MAY_CLIP`). Put details like versions/ports/instance sizes in `sublabel`, or widen the node (`210–260`). Keep edge labels brief (`"HTTPS"`, `"gRPC"`, `"TCP 5432"`, `"Publish"`).

---

## Validate, Troubleshoot & Deliver

Always finish with `--strict`:
```bash
node <skill-dir>/scripts/infrasketch.mjs render arch.infrasketch.json -o arch.svg --strict
```

Quick error/warning fixes:
- `NODE_OVERLAP` / `SIBLING_GROUP_OVERLAP` / `OUTSIDE_PARENT_BOUNDS` → Run `layout --direction LR|TB` (or `--mode stacks` for auto-stack containers only).
- `MISSING_PARENT_ID` → Re-run `validate <file> --fix` (or add explicit `parentId` on nested elements).
- `CHILD_OVERLAPS_GROUP_HEADER` → Push child down so `child.y >= parent.y + 52`.
- `LABEL_MAY_CLIP` → Shorten `label` to `<= 18` chars (move extra context to `sublabel`) or widen node.
- `DANGLING_EDGE_ENDPOINT` with group hint → Add `"sourceKind": "group"` or `"targetKind": "group"`.
- `INVALID_STACK_COUNT` / `INVALID_GROUP_LAYOUT` / `INVALID_GROUP_COLLAPSED` / `INVALID_EDGE_ANIMATED` / `INVALID_LOCKED` → Fix types (`1..99` integer, valid layout enum, booleans).

Deliver to the user:
- The saved `*.infrasketch.json` path (note they can drag & drop it—or the `.svg`—into the InfraSketch web app for interactive editing, Layers reparenting, Stensil saving, Dark Mode viewing, or Retina PNG `1x/2x/3x` export).
- The rendered `*.svg` path and dimensions (`width x height`).
