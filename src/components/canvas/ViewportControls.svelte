<script lang="ts">
  import Grid3x3 from '@lucide/svelte/icons/grid-3x3';
  import Maximize2 from '@lucide/svelte/icons/maximize-2';
  import Minus from '@lucide/svelte/icons/minus';
  import Plus from '@lucide/svelte/icons/plus';

  interface Props {
    zoom: number;
    snapToGrid: boolean;
    onAdjustZoom: (delta: number) => void;
    onResetZoom100: () => void;
    onFitToView: () => void;
    onToggleSnapToGrid: () => void;
  }

  let {
    zoom,
    snapToGrid,
    onAdjustZoom,
    onResetZoom100,
    onFitToView,
    onToggleSnapToGrid,
  }: Props = $props();
</script>

<div class="absolute bottom-4 left-4 z-30 flex items-center gap-1 bg-white border border-slate-200 rounded-xl px-1.5 py-1.5 shadow-sm">
  <button
    type="button"
    onclick={() => onAdjustZoom(-0.15)}
    title="Perkecil (Ctrl+-)"
    aria-label="Perkecil kanvas"
    class="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
  >
    <Minus class="w-3.5 h-3.5" />
  </button>

  <button
    type="button"
    onclick={onResetZoom100}
    title="Reset zoom ke 100% (Ctrl+0)"
    class="px-2 py-1 text-xs font-mono tabular-nums text-slate-700 hover:bg-slate-100 rounded-md min-w-[50px] text-center cursor-pointer"
  >
    {Math.round(zoom * 100)}%
  </button>

  <button
    type="button"
    onclick={() => onAdjustZoom(0.15)}
    title="Perbesar (Ctrl+=)"
    aria-label="Perbesar kanvas"
    class="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
  >
    <Plus class="w-3.5 h-3.5" />
  </button>

  <div class="w-px h-4 bg-slate-200 mx-1" aria-hidden="true"></div>

  <button
    type="button"
    onclick={onFitToView}
    title="Paskan seluruh diagram ke layar"
    aria-label="Paskan diagram ke layar"
    class="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
  >
    <Maximize2 class="w-3.5 h-3.5" />
  </button>

  <button
    type="button"
    onclick={onToggleSnapToGrid}
    title={snapToGrid ? 'Snap ke grid aktif' : 'Snap ke grid nonaktif'}
    class={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
      snapToGrid
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
    }`}
  >
    <Grid3x3 class="w-3.5 h-3.5" />
    <span>Snap</span>
  </button>
</div>
