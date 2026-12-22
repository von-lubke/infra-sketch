<script lang="ts">
  import Copy from '@lucide/svelte/icons/copy';
  import FilePlus2 from '@lucide/svelte/icons/file-plus-2';
  import FolderOpen from '@lucide/svelte/icons/folder-open';
  import Search from '@lucide/svelte/icons/search';
  import Trash2 from '@lucide/svelte/icons/trash-2';
  import X from '@lucide/svelte/icons/x';
  import type { DiagramRecord } from '../types/diagram';

  interface Props {
    open: boolean;
    records: DiagramRecord[];
    activeId: string;
    onClose: () => void;
    onSelect: (id: string) => void;
    onCreateBlank: () => void;
    onDuplicate: (id: string) => void;
    onDelete: (id: string) => void;
  }

  let {
    open,
    records,
    activeId,
    onClose,
    onSelect,
    onCreateBlank,
    onDuplicate,
    onDelete,
  }: Props = $props();

  let searchQuery = $state('');
  let confirmDeleteId = $state<string | null>(null);

  const filteredRecords = $derived.by(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return records;
    return records.filter((r) => r.title.toLowerCase().includes(q));
  });

  $effect(() => {
    if (!open) {
      confirmDeleteId = null;
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  });

  function formatRelativeDate(iso: string): string {
    const ts = Date.parse(iso);
    if (!Number.isFinite(ts)) return '';
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) return 'Baru saja';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin} mnt lalu`;
    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return `${diffHour} jam lalu`;
    const diffDay = Math.floor(diffHour / 24);
    if (diffDay < 7) return `${diffDay} hr lalu`;
    return new Date(ts).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }
</script>

{#if open}
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-[1px] flex"
    onmousedown={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}
  >
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Diagram Saya"
      class="w-84 max-w-[92vw] h-full bg-white border-r border-slate-200 shadow-2xl flex flex-col"
    >
      <!-- Header -->
      <div class="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0">
          <div class="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <FolderOpen class="w-4 h-4" />
          </div>
          <div class="min-w-0">
            <h2 class="text-sm font-semibold text-slate-900 truncate">Diagram Saya</h2>
            <p class="text-[11px] text-slate-500">{records.length} tersimpan lokal</p>
          </div>
        </div>
        <button
          type="button"
          onclick={onClose}
          aria-label="Tutup daftar diagram"
          class="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Actions & Search -->
      <div class="p-3 border-b border-slate-100 space-y-2.5">
        <button
          type="button"
          onclick={() => {
            onCreateBlank();
            onClose();
          }}
          class="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors cursor-pointer"
        >
          <FilePlus2 class="w-3.5 h-3.5" />
          <span>Diagram Baru</span>
        </button>

        <div class="relative">
          <Search class="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            bind:value={searchQuery}
            placeholder="Cari diagram..."
            class="w-full pl-8 pr-3 py-1.5 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white transition-colors"
          />
        </div>
      </div>

      <!-- Diagram List -->
      <div class="flex-1 overflow-y-auto p-2.5 space-y-1.5">
        {#if filteredRecords.length === 0}
          <div class="text-center py-8 px-4 text-xs text-slate-400">
            Tidak ada diagram yang cocok dengan "{searchQuery}".
          </div>
        {:else}
          {#each filteredRecords as rec (rec.id)}
            {const isActive = $derived(rec.id === activeId)}
            {const isConfirming = $derived(confirmDeleteId === rec.id)}
            <div
              class={`rounded-xl border p-2.5 transition-colors ${
                isActive
                  ? 'bg-indigo-50/70 border-indigo-300'
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
              }`}
            >
              <button
                type="button"
                onclick={() => onSelect(rec.id)}
                class="w-full text-left cursor-pointer"
              >
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-semibold text-slate-900 truncate">{rec.title}</span>
                  {#if isActive}
                    <span class="px-1.5 py-0.5 text-[10px] font-semibold bg-indigo-600 text-white rounded-md shrink-0">
                      Aktif
                    </span>
                  {/if}
                </div>
                <div class="mt-1 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span>{rec.nodeCount} node · {rec.groupCount} container · {rec.edgeCount} edge</span>
                  <span class="shrink-0">{formatRelativeDate(rec.updatedAt)}</span>
                </div>
              </button>

              <div class="mt-2 pt-2 border-t border-slate-200/70 flex items-center justify-end gap-1">
                {#if isConfirming}
                  <span class="text-[11px] text-rose-700 mr-auto font-medium">Hapus diagram ini?</span>
                  <button
                    type="button"
                    onclick={() => (confirmDeleteId = null)}
                    class="px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-200/70 rounded-md cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onclick={() => {
                      confirmDeleteId = null;
                      onDelete(rec.id);
                    }}
                    class="px-2 py-1 text-[11px] font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-md cursor-pointer"
                  >
                    Hapus
                  </button>
                {:else}
                  <button
                    type="button"
                    onclick={() => onDuplicate(rec.id)}
                    title="Duplikat diagram"
                    class="flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 rounded-md transition-colors cursor-pointer"
                  >
                    <Copy class="w-3 h-3" />
                    <span>Duplikat</span>
                  </button>
                  <button
                    type="button"
                    onclick={() => (confirmDeleteId = rec.id)}
                    title="Hapus diagram"
                    class="flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                  >
                    <Trash2 class="w-3 h-3" />
                    <span>Hapus</span>
                  </button>
                {/if}
              </div>
            </div>
          {/each}
        {/if}
      </div>
    </div>
  </div>
{/if}
