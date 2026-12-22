<script lang="ts">
  import Check from '@lucide/svelte/icons/check';
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import ChevronLeft from '@lucide/svelte/icons/chevron-left';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import FileBraces from '@lucide/svelte/icons/file-braces';
  import FileCode from '@lucide/svelte/icons/file-code';
  import FilePlus2 from '@lucide/svelte/icons/file-plus-2';
  import FolderOpen from '@lucide/svelte/icons/folder-open';
  import Import from '@lucide/svelte/icons/import';
  import Layers from '@lucide/svelte/icons/layers';
  import Moon from '@lucide/svelte/icons/moon';
  import Pencil from '@lucide/svelte/icons/pencil';
  import Sun from '@lucide/svelte/icons/sun';
  import Share from '@lucide/svelte/icons/share';
  import { ARCHITECTURE_TEMPLATES, type ArchitectureTemplate } from '../data/templates';
  import type { DiagramRecord } from '../types/diagram';
  import { focusOnMount } from '../utils/domActions';

  interface Props {
    title: string;
    libraryRecords?: DiagramRecord[];
    activeDiagramId?: string;
    onOpenLibrary?: () => void;
    onSelectDiagram?: (id: string) => void;
    onCreateBlank?: () => void;
    onTitleChange: (title: string) => void;
    onSelectTemplate: (template: ArchitectureTemplate) => void;
    onImportJsonFile: (file: File) => void;
    onOpenYamlImport?: () => void;
    onExportJson: () => void;
    onOpenExportModal: () => void;
    hasElements: boolean;
    theme?: 'light' | 'dark';
    onToggleTheme?: () => void;
  }

  let {
    title,
    libraryRecords = [],
    activeDiagramId = '',
    onOpenLibrary,
    onSelectDiagram,
    onCreateBlank,
    onTitleChange,
    onSelectTemplate,
    onImportJsonFile,
    onOpenYamlImport,
    onExportJson,
    onOpenExportModal,
    hasElements,
    theme = 'light',
    onToggleTheme,
  }: Props = $props();

  let breadcrumbOpen = $state(false);
  let breadcrumbView = $state<'main' | 'templates'>('main');
  let importMenuOpen = $state(false);
  let isEditingTitle = $state(false);
  let draftTitle = $state('');

  let breadcrumbEl: HTMLDivElement | null = $state(null);
  let importMenuEl: HTMLDivElement | null = $state(null);
  let fileInputEl: HTMLInputElement | null = $state(null);

  const recentRecords = $derived(libraryRecords.slice(0, 4));

  $effect(() => {
    if (!breadcrumbOpen && !importMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (breadcrumbOpen && breadcrumbEl && !breadcrumbEl.contains(target)) {
        breadcrumbOpen = false;
      }
      if (importMenuOpen && importMenuEl && !importMenuEl.contains(target)) {
        importMenuOpen = false;
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        breadcrumbOpen = false;
        importMenuOpen = false;
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  });

  function toggleBreadcrumb() {
    importMenuOpen = false;
    breadcrumbView = 'main';
    breadcrumbOpen = !breadcrumbOpen;
  }

  function startEditingTitle() {
    breadcrumbOpen = false;
    draftTitle = title;
    isEditingTitle = true;
  }

  function commitTitle() {
    if (!isEditingTitle) return;
    isEditingTitle = false;
    const trimmed = draftTitle.trim();
    if (trimmed && trimmed !== title) {
      onTitleChange(trimmed);
    }
  }

  function handleFileChange(e: Event & { currentTarget: HTMLInputElement }) {
    const file = e.currentTarget.files?.[0];
    if (file) {
      onImportJsonFile(file);
    }
    e.currentTarget.value = '';
  }
</script>

<header class="relative h-13 shrink-0 bg-white border-b border-slate-200 px-5 flex items-center justify-between gap-4 z-40">
  <!-- Zone 1: Brand + Figma Document Breadcrumb -->
  <div class="flex items-center gap-2 min-w-0">
    <div class="flex items-center gap-2 shrink-0">
      <img
        src="/logo.svg"
        alt=""
        aria-hidden="true"
        width={26}
        height={26}
        class="w-6.5 h-6.5 shrink-0"
      />
      <span class="text-sm font-bold tracking-tight text-slate-900 whitespace-nowrap hidden sm:inline">
        InfraSketch
      </span>
    </div>

    <span class="text-slate-300 select-none hidden sm:inline" aria-hidden="true">/</span>

    {#if isEditingTitle}
      <input
        type="text"
        bind:value={draftTitle}
        {@attach focusOnMount}
        onblur={commitTitle}
        onkeydown={(e) => {
          if (e.key === 'Enter') commitTitle();
          if (e.key === 'Escape') {
            isEditingTitle = false;
          }
        }}
        class="text-sm font-medium text-slate-900 bg-slate-50 border border-indigo-400 rounded-lg px-2.5 py-1 outline-none w-52"
        aria-label="Judul diagram"
      />
    {:else}
      <div class="relative min-w-0" bind:this={breadcrumbEl}>
        <button
          type="button"
          onclick={toggleBreadcrumb}
          ondblclick={startEditingTitle}
          title="Klik untuk menu diagram & template (double-klik untuk ubah nama)"
          class="flex items-center gap-1.5 px-2.5 py-1.5 text-sm font-medium text-slate-800 hover:text-slate-950 hover:bg-slate-100 rounded-lg transition-colors max-w-[260px] cursor-pointer"
        >
          <FolderOpen class="w-3.5 h-3.5 text-indigo-600 shrink-0" />
          <span class="truncate">{title}</span>
          <ChevronDown
            class={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-150 ${breadcrumbOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {#if breadcrumbOpen}
          <div class="absolute left-0 top-full mt-2 w-76 max-w-[calc(100vw-2rem)] bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-50">
            {#if breadcrumbView === 'main'}
              <button
                type="button"
                onclick={startEditingTitle}
                class="w-full px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center gap-2 text-left cursor-pointer"
              >
                <Pencil class="w-3.5 h-3.5 text-slate-400" />
                <span>Ubah Nama Diagram</span>
              </button>

              <button
                type="button"
                onclick={() => {
                  breadcrumbOpen = false;
                  onExportJson();
                }}
                class="w-full px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center gap-2 text-left cursor-pointer"
              >
                <FileBraces class="w-3.5 h-3.5 text-slate-400" />
                <span>Unduh Cadangan JSON</span>
              </button>

              {#if recentRecords.length > 0}
                <div class="my-1.5 border-t border-slate-100"></div>
                <div class="px-3.5 py-1 flex items-center justify-between text-[11px] font-medium text-slate-400">
                  <span>Diagram Tersimpan ({libraryRecords.length})</span>
                  {#if onOpenLibrary}
                    <button
                      type="button"
                      onclick={() => {
                        breadcrumbOpen = false;
                        onOpenLibrary();
                      }}
                      class="text-indigo-600 hover:text-indigo-700 font-semibold cursor-pointer"
                    >
                      Kelola semua
                    </button>
                  {/if}
                </div>

                <div class="max-h-44 overflow-y-auto px-1.5 space-y-0.5">
                  {#each recentRecords as rec (rec.id)}
                    {const isActive = $derived(rec.id === activeDiagramId)}
                    <button
                      type="button"
                      onclick={() => {
                        breadcrumbOpen = false;
                        onSelectDiagram?.(rec.id);
                      }}
                      class={`w-full px-2.5 py-1.5 text-xs rounded-lg flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-indigo-50 text-indigo-700 font-semibold'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span class="truncate">{rec.title}</span>
                      {#if isActive}
                        <Check class="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      {/if}
                    </button>
                  {/each}
                </div>
              {/if}

              <div class="my-1.5 border-t border-slate-100"></div>

              {#if onCreateBlank}
                <button
                  type="button"
                  onclick={() => {
                    breadcrumbOpen = false;
                    onCreateBlank();
                  }}
                  class="w-full px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center gap-2 text-left cursor-pointer"
                >
                  <FilePlus2 class="w-3.5 h-3.5 text-indigo-600" />
                  <span>Diagram Kosong Baru</span>
                </button>
              {/if}

              <button
                type="button"
                onclick={() => (breadcrumbView = 'templates')}
                class="w-full px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center justify-between gap-2 text-left cursor-pointer"
              >
                <span class="flex items-center gap-2">
                  <Layers class="w-3.5 h-3.5 text-slate-500" />
                  <span>Dari Template Arsitektur</span>
                </span>
                <ChevronRight class="w-3.5 h-3.5 text-slate-400" />
              </button>
            {:else}
              <button
                type="button"
                onclick={() => (breadcrumbView = 'main')}
                class="w-full px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 border-b border-slate-100 flex items-center gap-1.5 text-left cursor-pointer"
              >
                <ChevronLeft class="w-3.5 h-3.5" />
                <span>Pilih Template Arsitektur</span>
              </button>
              <div class="max-h-72 overflow-y-auto py-1">
                {#each ARCHITECTURE_TEMPLATES as tpl (tpl.id)}
                  <button
                    type="button"
                    onclick={() => {
                      onSelectTemplate(tpl);
                      breadcrumbOpen = false;
                    }}
                    class="w-full text-left px-3.5 py-2 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <div class="text-xs font-semibold text-slate-900">{tpl.name}</div>
                    <div class="text-[11px] text-slate-500 mt-0.5 leading-snug">{tpl.description}</div>
                  </button>
                {/each}
              </div>
            {/if}
          </div>
        {/if}
      </div>
    {/if}
  </div>

  <!-- Zone 2: Minimal 2-Action Right Cluster (Import ▾ + Export) -->
  <div class="flex items-center gap-2 shrink-0">
    {#if onToggleTheme}
      <button
        type="button"
        onclick={onToggleTheme}
        aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
        title={theme === 'dark' ? 'Mode terang' : 'Mode gelap'}
        class="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
      >
        {#if theme === 'dark'}
          <Sun class="w-4 h-4" />
        {:else}
          <Moon class="w-4 h-4" />
        {/if}
      </button>
    {/if}
    <input
      bind:this={fileInputEl}
      type="file"
      accept=".json,.png,.svg,.yml,.yaml,.tf,.hcl,application/json,image/png,image/svg+xml"
      onchange={handleFileChange}
      class="hidden"
      aria-label="Import file JSON, PNG, SVG, YAML, atau Terraform"
    />

    <div class="relative" bind:this={importMenuEl}>
      <button
        type="button"
        onclick={() => {
          breadcrumbOpen = false;
          importMenuOpen = !importMenuOpen;
        }}
        title="Import file atau paste YAML"
        class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Import class="w-3.5 h-3.5 text-slate-500" />
        <span>Import</span>
        <ChevronDown
          class={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${importMenuOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {#if importMenuOpen}
        <div class="absolute right-0 top-full mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-50">
          <button
            type="button"
            onclick={() => {
              importMenuOpen = false;
              fileInputEl?.click();
            }}
            class="w-full text-left px-3.5 py-2 hover:bg-slate-50 transition-colors flex items-start gap-2.5 cursor-pointer"
          >
            <Import class="w-3.5 h-3.5 text-slate-500 mt-0.5 shrink-0" />
            <div>
              <div class="text-xs font-semibold text-slate-900">Import File...</div>
              <div class="text-[11px] text-slate-500 mt-0.5">JSON, PNG/SVG bermetadata, YAML, atau .tf</div>
            </div>
          </button>

          {#if onOpenYamlImport}
            <button
              type="button"
              onclick={() => {
                importMenuOpen = false;
                onOpenYamlImport();
              }}
              class="w-full text-left px-3.5 py-2 hover:bg-slate-50 transition-colors flex items-start gap-2.5 cursor-pointer"
            >
              <FileCode class="w-3.5 h-3.5 text-indigo-600 mt-0.5 shrink-0" />
              <div>
                <div class="text-xs font-semibold text-slate-900">Paste YAML / Terraform...</div>
                <div class="text-[11px] text-slate-500 mt-0.5">Compose, Kubernetes, atau Terraform HCL</div>
              </div>
            </button>
          {/if}
        </div>
      {/if}
    </div>

    <button
      type="button"
      onclick={onOpenExportModal}
      disabled={!hasElements}
      class="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
    >
      <Share class="w-3.5 h-3.5" />
      <span>Export</span>
    </button>
  </div>
</header>
