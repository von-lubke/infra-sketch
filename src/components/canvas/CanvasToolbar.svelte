<script lang="ts">
  import CircleQuestionMark from '@lucide/svelte/icons/circle-question-mark';
  import Hand from '@lucide/svelte/icons/hand';
  import LayoutGrid from '@lucide/svelte/icons/layout-grid';
  import MousePointer2 from '@lucide/svelte/icons/mouse-pointer-2';
  import MoveUpRight from '@lucide/svelte/icons/move-up-right';
  import Redo2 from '@lucide/svelte/icons/redo-2';
  import SquareDashed from '@lucide/svelte/icons/square-dashed';
  import StickyNote from '@lucide/svelte/icons/sticky-note';
  import Trash2 from '@lucide/svelte/icons/trash-2';
  import Undo2 from '@lucide/svelte/icons/undo-2';
  import type { ToolMode } from '../../types/diagram';

  interface Props {
    toolMode: ToolMode;
    canUndo: boolean;
    canRedo: boolean;
    hasSelection: boolean;
    isEmpty: boolean;
    confirmClearOpen: boolean;
    onToolModeChange: (mode: ToolMode) => void;
    onClearDraftEdge: () => void;
    onQuickAddVpc: () => void;
    onUndo: () => void;
    onRedo: () => void;
    onDeleteSelected: () => void;
    onToggleConfirmClear: () => void;
    onCloseConfirmClear: () => void;
    onClearCanvas: () => void;
    onAutoLayout?: (direction: 'LR' | 'TB') => void;
    onOpenShortcutHelp: () => void;
    onCommitInlineEdit: () => void;
  }

  let {
    toolMode,
    canUndo,
    canRedo,
    hasSelection,
    isEmpty,
    confirmClearOpen,
    onToolModeChange,
    onClearDraftEdge,
    onQuickAddVpc,
    onUndo,
    onRedo,
    onDeleteSelected,
    onToggleConfirmClear,
    onCloseConfirmClear,
    onClearCanvas,
    onAutoLayout,
    onOpenShortcutHelp,
    onCommitInlineEdit,
  }: Props = $props();

  let toolbarWrapperEl: HTMLDivElement | null = $state(null);
  let toolbarScrollEl: HTMLDivElement | null = $state(null);
  let resetButtonEl: HTMLButtonElement | null = $state(null);
  let confirmPopoverEl: HTMLDivElement | null = $state(null);
  let layoutMenuOpen = $state(false);
  let layoutBtnEl: HTMLButtonElement | null = $state(null);
  let layoutPopoverEl: HTMLDivElement | null = $state(null);

  $effect(() => {
    if (isEmpty && confirmClearOpen) {
      onCloseConfirmClear();
    }
    if (isEmpty && layoutMenuOpen) {
      layoutMenuOpen = false;
    }
  });

  $effect(() => {
    if (!confirmClearOpen && !layoutMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (confirmClearOpen && !confirmPopoverEl?.contains(target) && !resetButtonEl?.contains(target)) {
        onCloseConfirmClear();
      }
      if (layoutMenuOpen && !layoutPopoverEl?.contains(target) && !layoutBtnEl?.contains(target)) {
        layoutMenuOpen = false;
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && layoutMenuOpen) {
        layoutMenuOpen = false;
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc, true);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc, true);
    };
  });

  $effect(() => {
    const active =
      confirmClearOpen && !isEmpty
        ? { btn: resetButtonEl, popover: confirmPopoverEl, fallbackWidth: 224 }
        : layoutMenuOpen && !isEmpty
          ? { btn: layoutBtnEl, popover: layoutPopoverEl, fallbackWidth: 192 }
          : null;
    if (!active) return;

    const updatePosition = () => {
      const wrapper = toolbarWrapperEl;
      const { btn, popover, fallbackWidth } = active;
      if (!wrapper || !btn || !popover) return;
      const wrapperRect = wrapper.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      if (wrapperRect.width === 0) {
        popover.style.left = '';
        popover.style.right = '';
        return;
      }
      const popoverWidth = popover.offsetWidth || fallbackWidth;
      const rawLeft = btnRect.right - wrapperRect.left - popoverWidth;
      const maxLeft = Math.max(0, wrapperRect.width - popoverWidth);
      const clampedLeft = Math.max(0, Math.min(rawLeft, maxLeft));
      popover.style.right = 'auto';
      popover.style.left = `${clampedLeft}px`;
    };

    updatePosition();

    const scrollEl = toolbarScrollEl;
    scrollEl?.addEventListener('scroll', updatePosition, { passive: true });
    window.addEventListener('resize', updatePosition);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && toolbarWrapperEl
        ? new ResizeObserver(updatePosition)
        : null;
    if (resizeObserver && toolbarWrapperEl) {
      resizeObserver.observe(toolbarWrapperEl);
    }
    return () => {
      scrollEl?.removeEventListener('scroll', updatePosition);
      window.removeEventListener('resize', updatePosition);
      resizeObserver?.disconnect();
    };
  });
</script>

<div
  bind:this={toolbarWrapperEl}
  class="absolute top-4 left-1/2 -translate-x-1/2 z-30 max-w-[calc(100%-2rem)]"
>
  <div
    bind:this={toolbarScrollEl}
    class="flex items-center gap-1 bg-white border border-slate-200 rounded-xl px-1.5 py-1.5 shadow-sm overflow-x-auto touch-pan-x"
  >
    <button
      type="button"
      onclick={() => {
        onToolModeChange('select');
        onClearDraftEdge();
      }}
      title="Pilih, Marquee & Geser (V)"
      class={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
        toolMode === 'select'
          ? 'bg-indigo-50 text-indigo-700'
          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
      }`}
    >
      <MousePointer2 class="w-3.5 h-3.5" />
      <span>Pilih</span>
    </button>

    <button
      type="button"
      onclick={() => {
        onToolModeChange('pan');
        onClearDraftEdge();
      }}
      title="Geser Kanvas (H atau tahan Spasi)"
      class={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
        toolMode === 'pan'
          ? 'bg-indigo-50 text-indigo-700'
          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
      }`}
    >
      <Hand class="w-3.5 h-3.5" />
      <span>Geser</span>
    </button>

    <button
      type="button"
      onclick={() => {
        onToolModeChange(toolMode === 'connect' ? 'select' : 'connect');
        onClearDraftEdge();
      }}
      title="Hubungkan Komponen / Container dengan Panah (C)"
      class={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
        toolMode === 'connect'
          ? 'bg-indigo-50 text-indigo-700'
          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
      }`}
    >
      <MoveUpRight class="w-3.5 h-3.5" />
      <span>Konektor</span>
    </button>

    <button
      type="button"
      onclick={() => {
        onToolModeChange(toolMode === 'text' ? 'select' : 'text');
        onClearDraftEdge();
      }}
      title="Tambah Catatan / Teks Bebas (T)"
      class={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
        toolMode === 'text'
          ? 'bg-indigo-50 text-indigo-700'
          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
      }`}
    >
      <StickyNote class="w-3.5 h-3.5" />
      <span>Teks</span>
    </button>

    <button
      type="button"
      onclick={onQuickAddVpc}
      title="Tambah Container VPC (G)"
      class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap cursor-pointer"
    >
      <SquareDashed class="w-3.5 h-3.5" />
      <span>VPC</span>
    </button>

    <div class="w-px h-5 bg-slate-200 mx-1" aria-hidden="true"></div>

    <button
      type="button"
      onclick={onUndo}
      disabled={!canUndo}
      title="Urungkan (Ctrl+Z)"
      aria-label="Urungkan"
      class="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:text-slate-300 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors cursor-pointer"
    >
      <Undo2 class="w-4 h-4" />
    </button>

    <button
      type="button"
      onclick={onRedo}
      disabled={!canRedo}
      title="Ulangi (Ctrl+Y)"
      aria-label="Ulangi"
      class="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:text-slate-300 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors cursor-pointer"
    >
      <Redo2 class="w-4 h-4" />
    </button>

    <div class="w-px h-5 bg-slate-200 mx-1" aria-hidden="true"></div>

    {#if onAutoLayout}
      <button
        bind:this={layoutBtnEl}
        type="button"
        disabled={isEmpty}
        aria-expanded={layoutMenuOpen}
        aria-haspopup="menu"
        onclick={() => {
          onCommitInlineEdit();
          onCloseConfirmClear();
          layoutMenuOpen = !layoutMenuOpen;
        }}
        title="Rapikan Tata Letak Otomatis"
        class={`flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap disabled:text-slate-300 disabled:hover:bg-transparent disabled:cursor-not-allowed cursor-pointer ${
          layoutMenuOpen
            ? 'bg-indigo-50 text-indigo-700'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
        }`}
      >
        <LayoutGrid class="w-3.5 h-3.5" />
        <span class="hidden sm:inline">Rapikan</span>
      </button>
    {/if}

    <button
      type="button"
      onclick={onDeleteSelected}
      disabled={!hasSelection}
      title="Hapus Elemen Terpilih (Delete)"
      aria-label="Hapus elemen terpilih"
      class="p-1.5 rounded-lg text-slate-600 hover:text-rose-700 hover:bg-rose-50 disabled:text-slate-300 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors cursor-pointer"
    >
      <Trash2 class="w-4 h-4" />
    </button>

    <button
      bind:this={resetButtonEl}
      type="button"
      onclick={() => {
        onCommitInlineEdit();
        layoutMenuOpen = false;
        onToggleConfirmClear();
      }}
      disabled={isEmpty}
      aria-expanded={confirmClearOpen}
      aria-haspopup="dialog"
      title="Kosongkan Kanvas"
      class="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-rose-700 hover:bg-rose-50 disabled:text-slate-300 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
    >
      Reset
    </button>

    <button
      type="button"
      onclick={onOpenShortcutHelp}
      title="Daftar Pintasan Keyboard (?)"
      aria-label="Pintasan keyboard"
      class="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
    >
      <CircleQuestionMark class="w-4 h-4" />
    </button>
  </div>

  <!-- Rendered outside overflow-x-auto pill so CSS overflow-y:auto does not clip popovers -->
  {#if layoutMenuOpen && onAutoLayout && !isEmpty}
    <div
      bind:this={layoutPopoverEl}
      role="menu"
      aria-label="Pilih arah auto-layout"
      class="absolute right-12 top-full mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-50"
    >
      <button
        type="button"
        role="menuitem"
        onclick={() => {
          layoutMenuOpen = false;
          onAutoLayout('LR');
        }}
        class="w-full px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 hover:text-slate-900 text-left cursor-pointer"
      >
        Auto-Layout: Kiri → Kanan
      </button>
      <button
        type="button"
        role="menuitem"
        onclick={() => {
          layoutMenuOpen = false;
          onAutoLayout('TB');
        }}
        class="w-full px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 hover:text-slate-900 text-left cursor-pointer"
      >
        Auto-Layout: Atas → Bawah
      </button>
    </div>
  {/if}

  {#if confirmClearOpen && !isEmpty}
    <div
      bind:this={confirmPopoverEl}
      role="dialog"
      aria-modal="false"
      aria-label="Konfirmasi reset kanvas"
      class="absolute right-0 top-full mt-2 w-56 max-w-full bg-white border border-slate-200 rounded-xl shadow-lg p-3 z-50"
    >
      <p class="text-xs text-slate-700 leading-relaxed">
        Hapus semua komponen dan konektor di kanvas ini?
      </p>
      <div class="mt-2.5 flex items-center justify-end gap-1.5">
        <button
          type="button"
          onclick={onCloseConfirmClear}
          class="px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-md cursor-pointer"
        >
          Batal
        </button>
        <button
          type="button"
          onclick={() => {
            onClearCanvas();
            onCloseConfirmClear();
          }}
          class="px-2.5 py-1 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-md cursor-pointer"
        >
          Ya, Reset
        </button>
      </div>
    </div>
  {/if}
</div>
