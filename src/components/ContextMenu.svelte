<script lang="ts">
  import ArrowDownToLine from '@lucide/svelte/icons/arrow-down-to-line';
  import ArrowUpToLine from '@lucide/svelte/icons/arrow-up-to-line';
  import Clipboard from '@lucide/svelte/icons/clipboard';
  import Copy from '@lucide/svelte/icons/copy';
  import LayoutGrid from '@lucide/svelte/icons/layout-grid';
  import Lock from '@lucide/svelte/icons/lock';
  import Maximize2 from '@lucide/svelte/icons/maximize-2';
  import Paintbrush from '@lucide/svelte/icons/paintbrush';
  import Pencil from '@lucide/svelte/icons/pencil';
  import Scissors from '@lucide/svelte/icons/scissors';
  import StickyNote from '@lucide/svelte/icons/sticky-note';
  import Trash2 from '@lucide/svelte/icons/trash-2';
  import type { ContextMenuState } from '../types/diagram';

  interface Props {
    menu: ContextMenuState | null;
    hasSelection: boolean;
    canEditSelected?: boolean;
    editSelectedLabel?: string;
    hasClipboard: boolean;
    hasCopiedStyle: boolean;
    isLocked: boolean;
    onClose: () => void;
    onEditSelected?: () => void;
    onAddTextAt?: (worldX: number, worldY: number) => void;
    onCopy: () => void;
    onCut: () => void;
    onPasteAt: (worldX: number, worldY: number) => void;
    onDuplicate: () => void;
    onCopyStyle: () => void;
    onPasteStyle: () => void;
    onBringFront: () => void;
    onSendBack: () => void;
    onToggleLock: () => void;
    onSelectAll: () => void;
    onFitToView: () => void;
    onAutoLayout?: (direction: 'LR' | 'TB') => void;
    onDelete: () => void;
  }

  let {
    menu,
    hasSelection,
    canEditSelected = false,
    editSelectedLabel = 'Edit Teks / Nama',
    hasClipboard,
    hasCopiedStyle,
    isLocked,
    onClose,
    onEditSelected,
    onAddTextAt,
    onCopy,
    onCut,
    onPasteAt,
    onDuplicate,
    onCopyStyle,
    onPasteStyle,
    onBringFront,
    onSendBack,
    onToggleLock,
    onSelectAll,
    onFitToView,
    onAutoLayout,
    onDelete,
  }: Props = $props();

  let menuEl: HTMLDivElement | null = $state(null);

  $effect(() => {
    if (!menu) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuEl && !menuEl.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  });

  const pos = $derived.by(() => {
    if (!menu) return { left: 8, top: 8 };
    const left = Math.min(menu.clientX, window.innerWidth - 240);
    const top = Math.min(menu.clientY, window.innerHeight - (hasSelection ? 390 : 200));
    return { left: Math.max(8, left), top: Math.max(8, top) };
  });

  const itemClass =
    'w-full px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 hover:text-slate-900 flex items-center justify-between gap-4 text-left cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed';
</script>

{#if menu}
  <div
    bind:this={menuEl}
    style={`left: ${pos.left}px; top: ${pos.top}px;`}
    class="fixed z-50 w-56 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5"
  >
    {#if hasSelection}
      {#if canEditSelected && onEditSelected}
        <button
          type="button"
          onclick={() => {
            onEditSelected();
            onClose();
          }}
          class={itemClass}
        >
          <span class="flex items-center gap-2">
            <Pencil class="w-3.5 h-3.5 text-indigo-600" />
            {editSelectedLabel}
          </span>
          <kbd class="text-[10px] font-mono text-slate-400">F2</kbd>
        </button>

        <div class="my-1 border-t border-slate-100"></div>
      {/if}

      <button
        type="button"
        onclick={() => {
          onDuplicate();
          onClose();
        }}
        class={itemClass}
      >
        <span class="flex items-center gap-2">
          <Copy class="w-3.5 h-3.5 text-slate-500" />
          Duplikat
        </span>
        <kbd class="text-[10px] font-mono text-slate-400">Ctrl+D</kbd>
      </button>
      <button
        type="button"
        onclick={() => {
          onCopy();
          onClose();
        }}
        class={itemClass}
      >
        <span class="flex items-center gap-2">
          <Copy class="w-3.5 h-3.5 text-slate-500" />
          Salin
        </span>
        <kbd class="text-[10px] font-mono text-slate-400">Ctrl+C</kbd>
      </button>
      <button
        type="button"
        onclick={() => {
          onCut();
          onClose();
        }}
        class={itemClass}
      >
        <span class="flex items-center gap-2">
          <Scissors class="w-3.5 h-3.5 text-slate-500" />
          Potong
        </span>
        <kbd class="text-[10px] font-mono text-slate-400">Ctrl+X</kbd>
      </button>

      <div class="my-1 border-t border-slate-100"></div>

      <button
        type="button"
        onclick={() => {
          onCopyStyle();
          onClose();
        }}
        class={itemClass}
      >
        <span class="flex items-center gap-2">
          <Paintbrush class="w-3.5 h-3.5 text-slate-500" />
          Salin Gaya
        </span>
        <kbd class="text-[10px] font-mono text-slate-400">Ctrl+Alt+C</kbd>
      </button>
      <button
        type="button"
        disabled={!hasCopiedStyle}
        onclick={() => {
          onPasteStyle();
          onClose();
        }}
        class={itemClass}
      >
        <span class="flex items-center gap-2">
          <Paintbrush class="w-3.5 h-3.5 text-slate-500" />
          Tempel Gaya
        </span>
        <kbd class="text-[10px] font-mono text-slate-400">Ctrl+Alt+V</kbd>
      </button>

      <div class="my-1 border-t border-slate-100"></div>

      <button
        type="button"
        onclick={() => {
          onBringFront();
          onClose();
        }}
        class={itemClass}
      >
        <span class="flex items-center gap-2">
          <ArrowUpToLine class="w-3.5 h-3.5 text-slate-500" />
          Bawa ke Depan
        </span>
        <kbd class="text-[10px] font-mono text-slate-400">]</kbd>
      </button>
      <button
        type="button"
        onclick={() => {
          onSendBack();
          onClose();
        }}
        class={itemClass}
      >
        <span class="flex items-center gap-2">
          <ArrowDownToLine class="w-3.5 h-3.5 text-slate-500" />
          Kirim ke Belakang
        </span>
        <kbd class="text-[10px] font-mono text-slate-400">[</kbd>
      </button>
      <button
        type="button"
        onclick={() => {
          onToggleLock();
          onClose();
        }}
        class={itemClass}
      >
        <span class="flex items-center gap-2">
          <Lock class="w-3.5 h-3.5 text-slate-500" />
          {isLocked ? 'Buka Kunci' : 'Kunci Posisi'}
        </span>
        <kbd class="text-[10px] font-mono text-slate-400">Ctrl+L</kbd>
      </button>

      <div class="my-1 border-t border-slate-100"></div>

      <button
        type="button"
        onclick={() => {
          onDelete();
          onClose();
        }}
        class="w-full px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 flex items-center justify-between gap-4 text-left cursor-pointer"
      >
        <span class="flex items-center gap-2">
          <Trash2 class="w-3.5 h-3.5" />
          Hapus
        </span>
        <kbd class="text-[10px] font-mono text-rose-400">Del</kbd>
      </button>
    {:else}
      {#if onAddTextAt}
        <button
          type="button"
          onclick={() => {
            onAddTextAt(menu.worldX, menu.worldY);
            onClose();
          }}
          class={itemClass}
        >
          <span class="flex items-center gap-2">
            <StickyNote class="w-3.5 h-3.5 text-amber-600" />
            Tambah Catatan di Sini
          </span>
          <kbd class="text-[10px] font-mono text-slate-400">T</kbd>
        </button>
      {/if}
      <button
        type="button"
        disabled={!hasClipboard}
        onclick={() => {
          onPasteAt(menu.worldX, menu.worldY);
          onClose();
        }}
        class={itemClass}
      >
        <span class="flex items-center gap-2">
          <Clipboard class="w-3.5 h-3.5 text-slate-500" />
          Tempel di Sini
        </span>
        <kbd class="text-[10px] font-mono text-slate-400">Ctrl+V</kbd>
      </button>
      <button
        type="button"
        onclick={() => {
          onSelectAll();
          onClose();
        }}
        class={itemClass}
      >
        <span>Pilih Semua</span>
        <kbd class="text-[10px] font-mono text-slate-400">Ctrl+A</kbd>
      </button>
      <button
        type="button"
        onclick={() => {
          onFitToView();
          onClose();
        }}
        class={itemClass}
      >
        <span class="flex items-center gap-2">
          <Maximize2 class="w-3.5 h-3.5 text-slate-500" />
          Paskan ke Layar
        </span>
      </button>
      {#if onAutoLayout}
        <div class="my-1 border-t border-slate-100"></div>
        <button
          type="button"
          onclick={() => {
            onAutoLayout('LR');
            onClose();
          }}
          class={itemClass}
        >
          <span class="flex items-center gap-2">
            <LayoutGrid class="w-3.5 h-3.5 text-slate-500" />
            Rapikan (Kiri → Kanan)
          </span>
        </button>
        <button
          type="button"
          onclick={() => {
            onAutoLayout('TB');
            onClose();
          }}
          class={itemClass}
        >
          <span class="flex items-center gap-2">
            <LayoutGrid class="w-3.5 h-3.5 text-slate-500" />
            Rapikan (Atas → Bawah)
          </span>
        </button>
      {/if}
    {/if}
  </div>
{/if}
