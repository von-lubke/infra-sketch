<script lang="ts">
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import Download from '@lucide/svelte/icons/download';
  import FileBraces from '@lucide/svelte/icons/file-braces';
  import ImageIcon from '@lucide/svelte/icons/image';
  import Layers from '@lucide/svelte/icons/layers';
  import Upload from '@lucide/svelte/icons/upload';
  import { ARCHITECTURE_TEMPLATES, type ArchitectureTemplate } from '../data/templates';
  import { focusOnMount } from '../utils/domActions';

  interface Props {
    title: string;
    onTitleChange: (title: string) => void;
    onSelectTemplate: (template: ArchitectureTemplate) => void;
    onImportJsonFile: (file: File) => void;
    onExportJson: () => void;
    onOpenExportModal: () => void;
    hasElements: boolean;
  }

  let {
    title,
    onTitleChange,
    onSelectTemplate,
    onImportJsonFile,
    onExportJson,
    onOpenExportModal,
    hasElements,
  }: Props = $props();

  let templateMenuOpen = $state(false);
  let isEditingTitle = $state(false);
  let draftTitle = $state('');
  let menuEl: HTMLDivElement | null = $state(null);
  let fileInputEl: HTMLInputElement | null = $state(null);

  $effect(() => {
    if (!templateMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuEl && !menuEl.contains(e.target as Node)) {
        templateMenuOpen = false;
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') templateMenuOpen = false;
    };
    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  });

  function startEditingTitle() {
    draftTitle = title;
    isEditingTitle = true;
  }

  function commitTitle() {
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

<header class="relative h-14 shrink-0 bg-white border-b border-slate-200 px-5 flex items-center justify-between gap-6 z-40">
  <!-- Zone 1: Brand & Editable Document Title -->
  <div class="flex items-center gap-3 min-w-0">
    <div class="flex items-center gap-2 shrink-0">
      <img
        src="/favicon.svg"
        alt=""
        aria-hidden="true"
        width={28}
        height={28}
        class="w-7 h-7 shrink-0"
      />
      <span class="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
        InfraSketch
      </span>
    </div>
    <span class="text-slate-300 select-none" aria-hidden="true">/</span>
    {#if isEditingTitle}
      <input
        type="text"
        bind:value={draftTitle}
        use:focusOnMount
        onblur={commitTitle}
        onkeydown={(e) => {
          if (e.key === 'Enter') commitTitle();
          if (e.key === 'Escape') {
            isEditingTitle = false;
          }
        }}
        class="text-sm font-medium text-slate-900 bg-slate-50 border border-indigo-400 rounded-md px-2 py-1 outline-none w-52"
        aria-label="Judul diagram"
      />
    {:else}
      <button
        type="button"
        onclick={startEditingTitle}
        title="Klik untuk ubah nama diagram"
        class="text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-md px-2 py-1 transition-colors truncate max-w-[220px] whitespace-nowrap cursor-text"
      >
        {title}
      </button>
    {/if}
  </div>

  <!-- Zone 2: Template Selector -->
  <div class="relative" bind:this={menuEl}>
    <button
      type="button"
      onclick={() => (templateMenuOpen = !templateMenuOpen)}
      class="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
    >
      <Layers class="w-3.5 h-3.5 text-slate-500" />
      <span>Template Arsitektur</span>
      <ChevronDown
        class={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${templateMenuOpen ? 'rotate-180' : ''}`}
      />
    </button>

    {#if templateMenuOpen}
      <div class="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-50 max-h-[75vh] overflow-y-auto">
        <div class="px-3.5 py-1.5 text-xs font-medium text-slate-400 border-b border-slate-100">
          Pilih template siap pakai
        </div>
        {#each ARCHITECTURE_TEMPLATES as tpl (tpl.id)}
          <button
            type="button"
            onclick={() => {
              onSelectTemplate(tpl);
              templateMenuOpen = false;
            }}
            class="w-full text-left px-3.5 py-2.5 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <div class="text-sm font-medium text-slate-900">{tpl.name}</div>
            <div class="text-xs text-slate-500 mt-0.5 leading-snug">{tpl.description}</div>
          </button>
        {/each}
      </div>
    {/if}
  </div>

  <!-- Zone 3: Import & Export Actions -->
  <div class="flex items-center gap-2 shrink-0">
    <input
      bind:this={fileInputEl}
      type="file"
      accept=".json,application/json"
      onchange={handleFileChange}
      class="hidden"
      aria-label="Import file JSON"
    />

    <button
      type="button"
      onclick={() => fileInputEl?.click()}
      class="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
    >
      <Upload class="w-3.5 h-3.5 text-slate-500" />
      <span class="hidden sm:inline">Import JSON</span>
    </button>

    <button
      type="button"
      onclick={onExportJson}
      class="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
    >
      <FileBraces class="w-3.5 h-3.5 text-slate-500" />
      <span class="hidden sm:inline">Export JSON</span>
    </button>

    <button
      type="button"
      onclick={onOpenExportModal}
      disabled={!hasElements}
      class="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
    >
      <ImageIcon class="w-3.5 h-3.5" />
      <span>Export</span>
      <Download class="w-3 h-3 opacity-80" />
    </button>
  </div>
</header>
