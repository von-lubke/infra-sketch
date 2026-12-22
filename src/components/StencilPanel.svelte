<script lang="ts">
  import Boxes from '@lucide/svelte/icons/boxes';
  import Download from '@lucide/svelte/icons/download';
  import Pencil from '@lucide/svelte/icons/pencil';
  import Plus from '@lucide/svelte/icons/plus';
  import Trash2 from '@lucide/svelte/icons/trash-2';
  import Upload from '@lucide/svelte/icons/upload';
  import type { Selection } from '../types/diagram';
  import type { Stencil } from '../stores/stencilStorage';
  import { focusOnMount } from '../utils/domActions';

  interface Props {
    stencils: Stencil[];
    selection: Selection;
    onSaveSelection: (name: string) => boolean;
    onInsert: (id: string) => void;
    onRename: (id: string, name: string) => void;
    onDelete: (id: string) => void;
    onExportStencils?: () => void;
    onImportStencils?: (file: File) => void;
  }

  let {
    stencils,
    selection,
    onSaveSelection,
    onInsert,
    onRename,
    onDelete,
    onExportStencils,
    onImportStencils,
  }: Props = $props();

  let nameDraft = $state('');
  let renamingId = $state<string | null>(null);
  let renameDraft = $state('');
  let importInputEl: HTMLInputElement | null = $state(null);

  const selectableCount = $derived(selection.filter((s) => s.kind !== 'edge').length);

  function save() {
    if (onSaveSelection(nameDraft)) nameDraft = '';
  }

  function startRename(stencil: Stencil) {
    renamingId = stencil.id;
    renameDraft = stencil.name;
  }

  function commitRename() {
    if (!renamingId) return;
    const targetId = renamingId;
    renamingId = null;
    onRename(targetId, renameDraft);
  }

  function handleImportFile(e: Event & { currentTarget: HTMLInputElement }) {
    const file = e.currentTarget.files?.[0];
    if (file && onImportStencils) onImportStencils(file);
    e.currentTarget.value = '';
  }

  function handleDragStart(e: DragEvent, stencil: Stencil) {
    if (!e.dataTransfer) return;
    e.dataTransfer.setData(
      'application/infrasketch-item',
      JSON.stringify({ itemKind: 'stencil', id: stencil.id })
    );
    e.dataTransfer.effectAllowed = 'copy';
  }

  function summary(s: Stencil): string {
    const parts: string[] = [];
    if (s.groupCount) parts.push(`${s.groupCount} container`);
    if (s.nodeCount) parts.push(`${s.nodeCount} komponen`);
    if (s.textCount) parts.push(`${s.textCount} teks`);
    if (s.edgeCount) parts.push(`${s.edgeCount} koneksi`);
    return parts.join(' · ');
  }
</script>

<div class="flex-1 min-h-0 flex flex-col">
  <div class="p-3 border-b border-slate-200 space-y-2">
    <label for="stencil-name" class="block text-[11px] font-medium text-slate-600">
      Simpan seleksi sebagai stensil
    </label>
    <div class="flex items-center gap-1.5">
      <input
        id="stencil-name"
        type="text"
        bind:value={nameDraft}
        placeholder="Misal: Pod + Sidecar"
        onkeydown={(e) => e.key === 'Enter' && selectableCount > 0 && save()}
        class="flex-1 min-w-0 px-2.5 py-1.5 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white"
      />
      <button
        type="button"
        disabled={selectableCount === 0}
        onclick={save}
        aria-label="Simpan stensil"
        class="p-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      >
        <Plus class="w-3.5 h-3.5" />
      </button>
    </div>
    <p class="text-[11px] text-slate-400">
      {selectableCount > 0
        ? `${selectableCount} elemen terpilih (isi container ikut tersimpan).`
        : 'Pilih elemen di kanvas lebih dulu.'}
    </p>
    {#if onExportStencils || onImportStencils}
      <div class="flex items-center gap-1.5 pt-0.5">
        <input
          bind:this={importInputEl}
          type="file"
          accept=".json,application/json"
          onchange={handleImportFile}
          class="hidden"
          aria-label="Import file JSON stensil"
        />
        {#if onImportStencils}
          <button
            type="button"
            onclick={() => importInputEl?.click()}
            class="flex-1 flex items-center justify-center gap-1 py-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md cursor-pointer"
          >
            <Upload class="w-3 h-3" />
            <span>Import JSON</span>
          </button>
        {/if}
        {#if onExportStencils}
          <button
            type="button"
            disabled={stencils.length === 0}
            onclick={onExportStencils}
            class="flex-1 flex items-center justify-center gap-1 py-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 disabled:opacity-40 disabled:cursor-not-allowed rounded-md cursor-pointer"
          >
            <Download class="w-3 h-3" />
            <span>Export JSON</span>
          </button>
        {/if}
      </div>
    {/if}
  </div>

  <div class="flex-1 overflow-y-auto p-3 space-y-2" role="list" aria-label="Daftar stensil">
    {#if stencils.length === 0}
      <div class="text-center text-xs text-slate-400 py-8 px-3 leading-relaxed">
        <Boxes class="w-6 h-6 mx-auto mb-2 text-slate-300" />
        Belum ada stensil. Susun pola (misal Pod + Sidecar), pilih, lalu simpan agar bisa dipakai ulang.
      </div>
    {/if}
    {#each stencils as stencil (stencil.id)}
      <div
        role="listitem"
        draggable={true}
        ondragstart={(e) => handleDragStart(e, stencil)}
        class="group flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 hover:border-indigo-400 hover:bg-slate-50 cursor-grab active:cursor-grabbing"
      >
        <button
          type="button"
          onclick={() => onInsert(stencil.id)}
          title="Klik untuk menyisipkan di tengah kanvas, atau seret ke kanvas"
          class="flex-1 min-w-0 text-left cursor-pointer"
        >
          {#if renamingId === stencil.id}
            <input
              type="text"
              bind:value={renameDraft}
              {@attach focusOnMount}
              onclick={(e) => e.stopPropagation()}
              onblur={commitRename}
              onkeydown={(e) => {
                if (e.key === 'Enter') commitRename();
                if (e.key === 'Escape') {
                  e.preventDefault();
                  e.stopPropagation();
                  renamingId = null;
                }
              }}
              class="w-full px-1.5 py-0.5 text-xs text-slate-900 bg-white border border-indigo-400 rounded focus:outline-none"
            />
          {:else}
            <span class="block text-xs font-medium text-slate-800 truncate">{stencil.name}</span>
          {/if}
          <span class="block text-[10px] text-slate-400 truncate">{summary(stencil)}</span>
        </button>
        <button
          type="button"
          aria-label={`Ubah nama ${stencil.name}`}
          onclick={() => startRename(stencil)}
          class="p-1 text-slate-400 hover:text-slate-700 rounded opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer"
        >
          <Pencil class="w-3 h-3" />
        </button>
        <button
          type="button"
          aria-label={`Hapus ${stencil.name}`}
          onclick={() => onDelete(stencil.id)}
          class="p-1 text-slate-400 hover:text-rose-600 rounded opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer"
        >
          <Trash2 class="w-3 h-3" />
        </button>
      </div>
    {/each}
  </div>
</div>
