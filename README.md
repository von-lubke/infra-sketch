<div align="center">

# <img src="public/logo.png" alt="InfraSketch" width="32" height="32" align="absmiddle" /> InfraSketch

**Tool diagram arsitektur infrastruktur cloud bergaya sketsa (*hand-drawn*) ala Excalidraw.**

Rancang topologi multi-cloud (AWS, GCP, Azure, Kubernetes, dan komponen generik), atur container VPC/Subnet/Cluster bersarang, hubungkan layanan dengan panah berlabel, lalu ekspor ke PNG beresolusi tinggi, SVG vektor, atau JSON langsung dari browser.

![Svelte](https://img.shields.io/badge/Svelte-5-FF3E00?style=flat&logo=svelte&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=flat&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![Rough.js](https://img.shields.io/badge/Rough.js-4.6-EC4899?style=flat)

![Multi-Cloud](https://img.shields.io/badge/Katalog-AWS%20%7C%20GCP%20%7C%20Azure%20%7C%20K8s%20%7C%20Cloudflare%20%7C%20Generik-4F46E5?style=flat)
![Export](https://img.shields.io/badge/Export-PNG%20%7C%20SVG%20%7C%20JSON-059669?style=flat)
![Runtime](https://img.shields.io/badge/Package_Manager-Bun%20%7C%20npm-0F172A?style=flat&logo=bun&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat&logo=docker&logoColor=white)
[![Docker Build](https://img.shields.io/github/actions/workflow/status/von-lubke/infra-sketch/docker.yml?branch=main&style=flat&logo=githubactions&logoColor=white&label=Docker%20CI)](https://github.com/von-lubke/infra-sketch/actions/workflows/docker.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-10B981?style=flat)](LICENSE)

</div>

---

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Tech Stack](#tech-stack)
- [Cara Pasang (Instalasi)](#cara-pasang-instalasi)
- [Menjalankan dengan Docker](#menjalankan-dengan-docker)
- [Cara Menggunakan](#cara-menggunakan)
- [Integrasi AI Agent (SKILL.md)](#integrasi-ai-agent-skillmd)
- [Pintasan Keyboard](#pintasan-keyboard)
- [Struktur Proyek](#struktur-proyek)
- [Skrip yang Tersedia](#skrip-yang-tersedia)
- [Lisensi](#lisensi)

---

## Fitur Utama

- **Tampilan Sketsa Ala Excalidraw (100% Offline-Ready)**: Dirender menggunakan [Rough.js](https://roughjs.com/) dengan font terbundel lokal (*Architects Daughter*, *JetBrains Mono*, *Plus Jakarta Sans*) sehingga tampil konsisten termasuk saat self-hosted offline di Docker.
- **Katalog Komponen Multi-Cloud & Modern (68 Komponen + 8 Container + 2 Anotasi)**:
  - **Container Grup Bersarang, Auto-Stack & Bentangkan Replika (`stackCount`, `layout`)**: `VPC Network`, `Public Subnet`, `Private Subnet`, `Availability Zone`, `K8s Cluster`, `K8s Namespace`, `Worker Node`, dan `K8s Pod Box` — mendukung penumpukan multi-lapis dengan header di dalam kotak, efek kartu bertumpuk (`×N`) yang bisa **diklik untuk dibentangkan menjadi replika tertata** (dan diklik `↙ ×N` untuk ditumpuk kembali), mode susun otomatis (`Vertikal`/`Horizontal`/`Grid`), serta panel **Layers** untuk menavigasi & memindahkan induk (*reparent*) komponen.
  - **Animasi Aliran Traffic (`animated`)**: aktifkan di Inspector konektor untuk titik-titik bergerak dari sumber ke tujuan (juga tersimpan di SVG ekspor; menghormati `prefers-reduced-motion` di editor).
  - **Stensil Tersimpan**: tab **Stensil** di sidebar — simpan seleksi (beserta isi container & koneksi internalnya, misal *Pod + Sidecar*) ke browser, lalu klik atau seret untuk memakainya ulang.
  - **Mode Gelap (Editor & Export)**: tombol bulan/matahari di header (mengikuti preferensi sistem), serta opsi **Tema Terang / Gelap** saat mengekspor PNG & SVG (juga via CLI `--theme dark`).
  - **Generik & Modern Stack (21)**: Client / Web, Load Balancer, App Server, Database SQL, Redis Cache, Message Queue, Object Storage, CDN Edge, WAF / Firewall, DNS Resolver, Reverse Proxy, NoSQL / Document, LLM / AI Gateway, Vector DB, ML / GPU Worker, Prometheus, Grafana, OpenTelemetry, CI/CD Pipeline, Container Reg, dan Secrets Vault.
  - **AWS (15)**: EC2, Lambda, ECS, EKS, API Gateway, CloudFront, Route 53, S3, RDS, DynamoDB, ElastiCache, SQS, SNS, Kinesis Stream, Cognito.
  - **GCP (10)**: Cloud Run, Cloud Functions, GKE, Cloud Load Balancing, Cloud Armor, Cloud SQL, Memorystore, Cloud Storage, BigQuery, Pub/Sub.
  - **Azure (8)**: Azure VM, Azure Functions, Azure AKS, Front Door, Blob Storage, Cosmos DB, Azure SQL DB, Service Bus.
  - **Kubernetes (9)**: K8s Ingress, K8s Service, K8s Deployment, K8s Pod, Container, ConfigMap, K8s Secret, HPA Autoscale, Persistent Vol.
  - **Cloudflare (5)**: CF Workers, Cloudflare R2, Cloudflare D1, Workers KV, CF Tunnel / WAF.
  - **Anotasi**: Sticky Note & Teks Bebas multi-baris (`T`).
- **Template Arsitektur Siap Pakai (5 Template)**:
  - `3-Tier Web App` (bawaan), `Microservices K8s`, `Serverless Cloud Pipeline`, `Event-Driven Streaming`, dan `Multi-Region Active-Active`.
- **Editor Produktivitas Ala Figma**:
  - **Multi-select & Marquee**: `Shift+Klik`, drag kotak seleksi di area kosong, dan `Ctrl+A`.
  - **Smart Alignment Guides + Rata & Distribusi**: Garis bantu sejajar otomatis (*edge/center snap*) saat menggeser elemen, serta tombol **Rata (Kiri/Tengah/Kanan/Atas/Bawah)** & **Samakan Jarak** untuk multi-select di panel properti.
  - **`Ctrl+Drag` / `Alt+Drag` Duplikat**: Seret sambil menahan `Ctrl` (atau `Alt`) untuk menduplikat komponen/container beserta seluruh propertinya langsung ke posisi baru.
  - **Salin/Tempel Lintas Tab & Gaya**: `Ctrl+C/X/V`, `Ctrl+Alt+C/V` (Salin & Tempel Gaya), resize komponen dari 4 sudut, urutan lapisan (`]`/`[`), kunci posisi (`Ctrl+L`), nudge (`Arrow`/`Shift+Arrow`), serta menu klik kanan (`F2` / double-click untuk edit teks).
- **Konektor Cerdas**: Hubungkan node maupun container melalui 4 titik *anchor*, drag ujung panah untuk sambung ulang (*reconnect*), pilihan jalur *lengkung*, *lurus*, dan *siku (orthogonal)*, serta panah *1 arah*, *2 arah*, atau *tanpa panah*.
- **Export PNG, SVG (Terang/Gelap), Clipboard & Editable Metadata**:
  - **Export PNG** (*auto-crop*, skala `1x/2x/3x`, tema terang/gelap, latar solid/transparan, salin PNG bermetadata langsung ke clipboard) & **Export SVG** (vektor terang/gelap dengan font tertanam + tombol **Salin SVG** ke clipboard).
  - **Sematkan Data Diagram di PNG & SVG**: File `.png` (chunk `iTXt`) dan `.svg` (`<metadata>`) menyimpan JSON diagram di dalamnya sehingga bisa di-*drag & drop* kembali ke kanvas untuk diedit ulang.
  - Opsi **Ekspor hanya elemen terpilih**.
  - **Import Docker Compose, Kubernetes YAML & Terraform HCL (`.tf`)**: Impor file atau *paste* langsung `docker-compose.yml`, manifest Kubernetes multi-dokumen, maupun konfigurasi Terraform HCL (AWS, GCP, Azure, Cloudflare) untuk langsung menjadi diagram arsitektur rapi.
  - **Export & Import JSON** (`*.infrasketch.json` v2, kompatibel mundur dengan file v1).
- **Library Multi-Dokumen Lokal**: Kelola banyak diagram secara lokal melalui panel **Diagram Saya** (IndexedDB + migrasi otomatis dari penyimpanan v1) dengan dukungan Undo/Redo hingga 40 langkah.

---

## Tech Stack

| Kategori | Teknologi |
| :--- | :--- |
| **Framework UI** | Svelte 5 (Runes) + TypeScript 6 |
| **Build Tool** | Vite 8 + Tailwind CSS v4 |
| **Sketch Renderer** | Rough.js + SVG + HTML5 Canvas 2D |
| **Font Lokal** | `@fontsource/architects-daughter`, `@fontsource/jetbrains-mono`, `@fontsource/plus-jakarta-sans` |
| **Lint & Test** | Oxlint + Vitest |

---

## Cara Pasang (Instalasi)

### Prasyarat

- [Node.js](https://nodejs.org/) (dengan `npm`) — disarankan versi LTS terbaru
- atau [Bun](https://bun.sh/) (proyek ini menyertakan `bun.lock`)

### Langkah Instalasi

```bash
git clone https://github.com/von-lubke/infra-sketch.git
cd infra-sketch

# Pasang dependensi (Bun atau npm)
bun install   # atau: npm install

# Jalankan server pengembangan (http://localhost:3000)
bun run dev   # atau: npm run dev
```

### Build untuk Produksi

```bash
bun run build && bun run preview
# atau
npm run build && npm run preview
```

---

## Menjalankan dengan Docker

Repositori ini dilengkapi [Dockerfile](Dockerfile) multi-stage (`oven/bun:1-alpine` + `nginx:alpine` non-root di port `5758` dengan gzip & healthcheck) dan workflow CI [.github/workflows/docker.yml](.github/workflows/docker.yml).

```bash
docker build -t infrasketch .
docker run -d --name infrasketch -p 5758:5758 --restart unless-stopped infrasketch
```

Buka `http://localhost:5758` di browser.

---

## Cara Menggunakan

1. **Tambah Komponen, Container, atau Anotasi**: Seret dari sidebar kiri (geser tab provider secara horizontal untuk filter Generik, AWS, GCP, Azure, atau K8s), klik item untuk tambah di tengah layar, atau tekan `T` (Catatan) / `G` (VPC).
2. **Duplikat Cepat (`Ctrl+Drag`)**: Tahan `Ctrl` (atau `Alt`) sambil menyeret node, container, atau beberapa elemen terpilih untuk menduplikat beserta propertinya.
3. **Hubungkan Layanan**: Tarik dari titik port di sisi komponen/container, atau aktifkan mode Konektor (`C`). Setelah terpilih, seret titik ujung panah untuk menyambung ulang.
4. **Edit Properti**: *Double-click* untuk edit cepat teks di kanvas, klik kanan untuk menu konteks, atau ubah ikon, tema warna, tipe jalur (`Lengkung`/`Lurus`/`Siku`), dan arah panah di panel kanan.
5. **Navigasi**: Two-finger scroll trackpad / `Space+Drag` / tool `H` untuk menggeser kanvas, `Ctrl+Scroll` (atau pinch) untuk zoom.
6. **Ekspor**: Klik **Export** untuk PNG, SVG, atau salin gambar ke clipboard, serta **Export/Import JSON** untuk cadangan dokumen.

---

## Integrasi AI Agent (`SKILL.md`)

InfraSketch menyediakan **Agent Skill** berstandar terbuka di [skills/infra-sketch/SKILL.md](skills/infra-sketch/SKILL.md) (beserta symlink workspace [.agents/skills/infra-sketch](.agents/skills/infra-sketch)) sehingga AI coding agent (Antigravity, Claude Code, Codex, Cursor, dll.) dapat merancang, mengedit, memvalidasi, dan merender diagram arsitektur langsung dari terminal tanpa browser.

### Pemasangan ke Proyek Lain

```bash
npx skills add von-lubke/infra-sketch
```

Atau salin folder `skills/infra-sketch/` ke direktori `.agents/skills/` proyek Anda.

### CLI Helper untuk AI Agent

Skrip mandiri `skills/infra-sketch/scripts/infrasketch.mjs` (tanpa dependensi eksternal, cukup Node.js v18+) menyediakan perintah berikut:

```bash
# Lihat katalog 68 komponen, 8 container, 34 ikon, & 7 tema warna
node skills/infra-sketch/scripts/infrasketch.mjs catalog --json

# Ekspor salah satu template bawaan sebagai starter JSON
node skills/infra-sketch/scripts/infrasketch.mjs templates --id three-tier -o arch.infrasketch.json

# Konversi docker-compose.yml, Kubernetes YAML, atau Terraform (.tf) langsung menjadi SVG (terang/gelap)
node skills/infra-sketch/scripts/infrasketch.mjs import main.tf | node skills/infra-sketch/scripts/infrasketch.mjs render - -o infra.svg --theme dark --strict

# Jalankan auto-layout pada JSON semantik / yang berantakan
node skills/infra-sketch/scripts/infrasketch.mjs layout arch.infrasketch.json -o arch.infrasketch.json --direction LR

# Validasi skema v2, referensi katalog, containment, & deteksi tumpang-tindih
node skills/infra-sketch/scripts/infrasketch.mjs validate arch.infrasketch.json --strict

# Validasi dan render langsung ke SVG bergaya sketsa Rough.js
node skills/infra-sketch/scripts/infrasketch.mjs render arch.infrasketch.json -o arch.svg --strict
```

File `*.infrasketch.json` yang dihasilkan oleh AI agent juga dapat langsung dibuka di aplikasi web InfraSketch melalui tombol **Import JSON** untuk penyuntingan visual atau ekspor PNG resolusi tinggi.

---

## Pintasan Keyboard

| Pintasan | Fungsi |
| :--- | :--- |
| `V` / `H` / `C` / `T` | Pilih, Geser (Pan), Konektor, Catatan Teks |
| `G` | Tambah cepat container **VPC Network** |
| `Space + Drag` / `Scroll` | Geser kanvas (`Ctrl/⌘ + Scroll` untuk zoom) |
| `Ctrl + Drag` / `Alt + Drag` | Duplikat komponen/container beserta propertinya |
| `Shift + Klik / Drag` | Tambah seleksi atau buat kotak seleksi (marquee) |
| `Ctrl + A` | Pilih semua elemen |
| `Ctrl + C / X / V` | Salin, potong, dan tempel antar kanvas / tab |
| `Ctrl + D` | Duplikat elemen terpilih di tempat |
| `Ctrl + Alt + C / V` | Salin dan tempel gaya/warna properti |
| `Panah` / `Shift + Panah` | Geser presisi `1px` / `20px` |
| `]` / `[` | Bawa ke depan / kirim ke belakang (`Shift` = paling depan/belakang) |
| `Ctrl + L` | Kunci / buka kunci posisi |
| `Ctrl + Z` / `Ctrl + Y` | Undo / Redo |
| `Ctrl + K` | Buka Command Palette (cari & aksi cepat) |
| `Ctrl + S` | Unduh cadangan JSON |
| `Ctrl + = / - / 0` | Zoom in, zoom out, reset `100%` |
| `?` | Buka dialog bantuan pintasan |
| `Delete` / `Backspace` / `Esc` | Hapus elemen terpilih / batalkan aksi |

---

## Struktur Proyek

```text
infra-sketch/
├── .agents/skills/
│   └── infra-sketch               # Symlink ke ../../skills/infra-sketch untuk auto-discovery agent
├── .github/workflows/
│   ├── docker.yml                 # CI: typecheck, lint, test, build, scan Trivy, & push Docker ke GHCR
│   └── release.yml                # Release CI: validasi SemVer, arsip dist, checksum, & GitHub Release
├── skills/infra-sketch/
│   ├── SKILL.md                   # Instruksi Agent Skill (skema v2, aturan layout, alur kerja)
│   ├── references/
│   │   ├── catalog.md             # Referensi lengkap 52 komponen, 8 container, 26 ikon, & 7 tema
│   │   └── patterns.md            # Resep JSON semantik untuk pola K8s, HA VPC, & executive view
│   └── scripts/infrasketch.mjs    # CLI mandiri tanpa dependensi untuk validasi & render SVG
├── Dockerfile                     # Multi-stage Docker (Bun builder + Nginx non-root port 5758)
├── index.html                     # Entry HTML
├── public/                        # Logo InfraSketch & ikon favicon multi-ukuran
├── package.json                   # Dependensi & skrip
├── svelte.config.js               # Konfigurasi Svelte 5 + vitePreprocess
├── vite.config.ts                 # Konfigurasi Vite + Svelte + Tailwind CSS v4
├── vitest.config.ts               # Konfigurasi Vitest + @testing-library/svelte
├── .oxlintrc.json                 # Konfigurasi Oxlint
└── src/
    ├── App.svelte                 # Shell utama, auto-save, shortcut global, & toast
    ├── main.ts                    # Bootstrap Svelte 5 & font lokal
    ├── index.css                  # Konfigurasi Tailwind v4, font theme, & utilitas scrollbar
    ├── types/diagram.ts           # Definisi tipe Node, Group, Text, Edge, Selection, & Export
    ├── stores/
    │   ├── history.ts             # Reducer history murni dengan coalescing & deteksi no-op
    │   ├── libraryStorage.ts      # Penyimpanan multi-dokumen IndexedDB + recovery draft
    │   ├── stencilStorage.ts      # Penyimpanan & import/export Stensil lokal
    │   ├── theme.ts               # State & persistensi Mode Terang / Gelap
    │   └── editor.svelte.ts       # Store Svelte 5 Runes ($state.raw dokumen, clipboard, aksi editor)
    ├── data/
    │   ├── catalog.ts             # 7 tema warna, path ikon vektor, 8 container, & 52 komponen
    │   └── templates.ts           # 5 template arsitektur siap pakai
    ├── components/
    │   ├── Header.svelte          # Header 2-zona dengan breadcrumb diagram & template
    │   ├── CatalogSidebar.svelte  # Sidebar katalog collapsible dengan tab Katalog/Layers/Stensil
    │   ├── LayersPanel.svelte     # Pohon layer hierarki, drag-reparent, dan daftar konektor
    │   ├── StencilPanel.svelte    # Stensil kustom tersimpan + import/export JSON
    │   ├── InspectorPanel.svelte  # Panel properti tunggal & multi-select (X/Y/W/H, anchor, edge bulk)
    │   ├── CommandPaletteModal.svelte # Command palette (`Ctrl+K`) untuk pencarian & aksi cepat
    │   ├── DiagramLibraryDrawer.svelte # Drawer kelola banyak diagram lokal
    │   ├── YamlImportModal.svelte # Modal paste Docker Compose / Kubernetes YAML
    │   ├── ExportModal.svelte     # Modal export PNG, SVG, JSON & salin ke clipboard
    │   ├── ContextMenu.svelte     # Menu konteks klik kanan + Auto-Layout
    │   ├── ShortcutHelpModal.svelte # Modal daftar pintasan (`?`)
    │   ├── InfraIcon.svelte       # Renderer ikon vektor SVG
    │   └── canvas/
    │       ├── Canvas.svelte      # Kanvas SVG interaktif, marquee, Ctrl+Drag, & inline edit
    │       ├── CanvasToolbar.svelte # Toolbar floating, popover Auto-Layout, & konfirmasi reset
    │       ├── ViewportControls.svelte # Kontrol zoom, fit-to-view, & snap grid
    │       ├── SketchNodeItem.svelte   # Renderer SVG komponen cloud
    │       ├── SketchGroupItem.svelte  # Renderer SVG container VPC/Subnet/Cluster
    │       ├── SketchEdgeItem.svelte   # Renderer SVG konektor berlabel & reconnect handle
    │       ├── SketchTextItem.svelte   # Renderer SVG sticky note & teks bebas
    │       └── canvasTypes.ts     # State drag, tipe resize, & helper geometri kanvas
    ├── utils/
    │   ├── alignment.ts           # Smart alignment guides (edge/center snap)
    │   ├── autoLayout.ts          # Hierarchical DAG auto-layout container-aware (LR/TB)
    │   ├── domActions.ts          # Svelte 5 attachments (focusOnMount, nonPassiveWheel, pinch gesture)
    │   ├── groupLayout.ts         # Auto-stack (vstack/hstack/grid) & collapse visibility
    │   ├── iacImport.ts           # Dispatcher & parser Docker Compose / Kubernetes YAML
    │   ├── terraformImport.ts     # Parser Terraform HCL (.tf) untuk AWS, GCP, Azure, & Cloudflare
    │   ├── pngMetadata.ts         # Encoder/decoder chunk PNG iTXt untuk metadata editable
    │   ├── roughSvg.ts            # Generator path sketsa RoughJS & wrap teks bersama
    │   ├── geometry.ts            # Anchor port, Bezier, orthogonal routing, bounds, & containment
    │   ├── diagramOps.ts          # Kloning, clipboard, nudge, z-order, reparent, & gaya
    │   ├── diagramCodec.ts        # Validasi/migrasi JSON v1→v2 & builder SVG isomorfik
    │   ├── diagramValidation.ts   # Validasi skema v2, containment, & layout overlap untuk AI/CLI
    │   ├── fonts.ts               # Embed WOFF2 lokal untuk export SVG offline
    │   └── exportImport.ts        # Re-export codec, Canvas PNG, & unduhan file browser
    └── cli/
        └── infrasketch.ts         # Source CLI validator & SVG renderer untuk Agent Skill
```

---

## Skrip yang Tersedia

| Perintah (`bun run` / `npm run`) | Deskripsi |
| :--- | :--- |
| `dev` | Menjalankan server pengembangan Vite di port `3000` (`--host=0.0.0.0`) |
| `build` | Mem-build aplikasi produksi ke folder `dist/` |
| `build:skill` | Mem-bundle `src/cli/infrasketch.ts` ke `skills/infra-sketch/scripts/infrasketch.mjs` |
| `preview` | Pratinjau lokal hasil `build` |
| `typecheck` | Pengecekan tipe TypeScript & template Svelte (`svelte-check`) |
| `lint` | Pengecekan kode dengan Oxlint (`oxlint src`) |
| `test` | Menjalankan unit test dengan Vitest (`vitest run`) |
| `clean` | Menghapus direktori `dist/` |

---

## Lisensi

Proyek ini dirilis di bawah lisensi [MIT](LICENSE).
