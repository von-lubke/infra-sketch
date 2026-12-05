<script lang="ts">
  import Copy from '@lucide/svelte/icons/copy';
  import Download from '@lucide/svelte/icons/download';
  import FileBraces from '@lucide/svelte/icons/file-braces';
  import X from '@lucide/svelte/icons/x';
  import type { DiagramDocument, ExportOptions, Selection } from '../types/diagram';
  import {
    buildDiagramSvgString,
    copyDiagramPngToClipboard,
    downloadDiagramAsPng,
    downloadDiagramAsSvg,
    renderDiagramToCanvas,
  } from '../utils/exportImport';

  interface Props {
    open: boolean;
    doc: DiagramDocument;
    selection: Selection;
    onExportJson?: () => void;
    onClose: () => void;
    onNotify: (text: string, tone?: 'neutral' | 'error') => void;
  }

  let { open, doc, selection, onExportJson, onClose, onNotify }: Props = $props();

  const EXPORT_FORMATS: Array<ExportOptions['format']> = ['png', 'svg'];
  const EXPORT_BACKGROUNDS: Array<ExportOptions['background']> = ['white', 'transparent'];
  const EXPORT_SCALES: Array<ExportOptions['scale']> = [1, 2, 3];
  const EXPORT_PADDINGS = [24, 40, 64];

  let options = $state<ExportOptions>({
    format: 'png',
    background: 'white',
    scale: 2,
    padding: 40,
    selectionOnly: false,
    embedDocument: true,
  });
  let previewUrl = $state<string | null>(null);
  let dimensions = $state<{ w: number; h: number } | null>(null);
  let isExporting = $state(false);

  const hasSelection = $derived(selection.length > 0);
  const effectiveOptions = $derived<ExportOptions>({
    ...options,
    selectionOnly: hasSelection && options.selectionOnly,
  });

  $effect(() => {
    if (!open) return;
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

  $effect(() => {
    if (!open) return;
    let cancelled = false;
    const currentDoc = doc;
    const currentSel = selection;
    const currentOpts = effectiveOptions;

    const generatePreview = async () => {
      if (currentOpts.format === 'svg') {
        const built = buildDiagramSvgString(currentDoc, currentOpts, currentSel);
        if (cancelled || !built) return;
        const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(built.svg)}`;
        dimensions = { w: built.width, h: built.height };
        previewUrl = url;
        return;
      }

      const rendered = await renderDiagramToCanvas(currentDoc, currentOpts, currentSel);
      if (cancelled || !rendered) return;
      dimensions = {
        w: rendered.width * currentOpts.scale,
        h: rendered.height * currentOpts.scale,
      };
      previewUrl = rendered.canvas.toDataURL('image/png');
    };

    void generatePreview();
    return () => {
      cancelled = true;
    };
  });

  async function handleDownload() {
    isExporting = true;
    const ok =
      effectiveOptions.format === 'svg'
        ? await downloadDiagramAsSvg(doc, effectiveOptions, selection)
        : await downloadDiagramAsPng(doc, effectiveOptions, selection);
    isExporting = false;
    if (ok) {
      onNotify(
        effectiveOptions.format === 'svg' ? 'File SVG berhasil diunduh.' : 'Gambar PNG berhasil diunduh.'
      );
      onClose();
    } else {
      onNotify('Gagal mengekspor diagram.', 'error');
    }
  }

  async function handleCopyPng() {
    isExporting = true;
    const res = await copyDiagramPngToClipboard(doc, effectiveOptions, selection);
    isExporting = false;
    if (res.ok) {
      onNotify('Gambar PNG disalin ke clipboard.');
      onClose();
    } else {
      onNotify(res.error, 'error');
    }
  }
</script>

{#if open}
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4"
    onmousedown={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}
  >
    <div class="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col">
      <!-- Header -->
      <div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
        <div>
          <h2 class="text-base font-semibold text-slate-900">Export Diagram</h2>
          <p class="text-xs text-slate-500 mt-0.5">
            Unduh PNG resolusi tinggi, SVG vektor siap edit, atau salin langsung ke clipboard.
          </p>
        </div>
        <button
          type="button"
          onclick={onClose}
          aria-label="Tutup dialog export"
          class="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Preview Stage -->
      <div
        class="p-6 border-b border-slate-200 flex items-center justify-center min-h-[220px] max-h-[320px] overflow-hidden"
        style={effectiveOptions.background === 'transparent'
          ? 'background-color: #f1f5f9; background-image: linear-gradient(45deg, #e2e8f0 25%, transparent 25%), linear-gradient(-45deg, #e2e8f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e8f0 75%), linear-gradient(-45deg, transparent 75%, #e2e8f0 75%); background-size: 16px 16px; background-position: 0 0, 0 8px, 8px -8px, -8px 0px;'
          : 'background-color: #f8fafc;'}
      >
        {#if previewUrl}
          <img
            src={previewUrl}
            alt={`Pratinjau ${effectiveOptions.format.toUpperCase()} ${doc.title}`}
            class="max-h-[260px] max-w-full object-contain rounded-lg border border-slate-200 shadow-xs"
          />
        {:else}
          <div class="text-xs text-slate-500">Menyiapkan pratinjau...</div>
        {/if}
      </div>

      <!-- Export Controls -->
      <div class="p-6 space-y-4 bg-white">
        <div class="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div class="space-y-1.5">
            <span class="block text-xs font-medium text-slate-700">Format</span>
            <div class="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
              {#each EXPORT_FORMATS as fmt (fmt)}
                <button
                  type="button"
                  onclick={() => (options = { ...options, format: fmt })}
                  class={`py-1.5 text-xs font-semibold uppercase rounded-md transition-colors cursor-pointer ${
                    options.format === fmt
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {fmt}
                </button>
              {/each}
            </div>
          </div>

          <div class="space-y-1.5">
            <span class="block text-xs font-medium text-slate-700">Latar Belakang</span>
            <div class="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
              {#each EXPORT_BACKGROUNDS as bg (bg)}
                <button
                  type="button"
                  onclick={() => (options = { ...options, background: bg })}
                  class={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    options.background === bg
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {bg === 'white' ? 'Putih' : 'Transparan'}
                </button>
              {/each}
            </div>
          </div>

          <div class="space-y-1.5">
            <span class="block text-xs font-medium text-slate-700">Skala PNG</span>
            <div class="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
              {#each EXPORT_SCALES as scale (scale)}
                <button
                  type="button"
                  disabled={options.format === 'svg'}
                  onclick={() => (options = { ...options, scale })}
                  class={`py-1.5 text-xs font-medium font-mono tabular-nums rounded-md transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    options.scale === scale
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {scale}x
                </button>
              {/each}
            </div>
          </div>

          <div class="space-y-1.5">
            <span class="block text-xs font-medium text-slate-700">Padding</span>
            <div class="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
              {#each EXPORT_PADDINGS as pad (pad)}
                <button
                  type="button"
                  onclick={() => (options = { ...options, padding: pad })}
                  class={`py-1.5 text-xs font-medium font-mono tabular-nums rounded-md transition-colors cursor-pointer ${
                    options.padding === pad
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {pad}px
                </button>
              {/each}
            </div>
          </div>
        </div>

        <div class="flex flex-col gap-2 pt-1">
          <label class="inline-flex items-start gap-2 text-xs text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={options.embedDocument ?? true}
              onchange={(e) => (options = { ...options, embedDocument: e.currentTarget.checked })}
              class="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>
              <span class="font-medium text-slate-800">Sematkan data diagram (bisa diedit ulang)</span>
              <span class="block text-[11px] text-slate-500">
                File PNG/SVG dapat di-drop kembali ke kanvas untuk diedit.
              </span>
            </span>
          </label>

          {#if hasSelection}
            <label class="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={options.selectionOnly}
                onchange={(e) => (options = { ...options, selectionOnly: e.currentTarget.checked })}
                class="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Ekspor hanya {selection.length} elemen terpilih</span>
            </label>
          {/if}
        </div>
      </div>

      <!-- Footer -->
      <div class="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div class="text-xs text-slate-500 font-mono tabular-nums">
          {dimensions ? `Output: ${dimensions.w} × ${dimensions.h} px` : 'Menghitung dimensi...'}
        </div>
        <div class="flex items-center gap-2">
          <button
            type="button"
            onclick={onClose}
            class="px-3.5 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-200/70 rounded-lg transition-colors cursor-pointer"
          >
            Batal
          </button>
          {#if onExportJson}
            <button
              type="button"
              onclick={() => {
                onExportJson();
                onClose();
              }}
              class="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <FileBraces class="w-3.5 h-3.5" />
              <span>JSON</span>
            </button>
          {/if}
          <button
            type="button"
            onclick={handleCopyPng}
            disabled={isExporting || !previewUrl}
            class="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
          >
            <Copy class="w-3.5 h-3.5" />
            <span>Salin PNG</span>
          </button>
          <button
            type="button"
            onclick={handleDownload}
            disabled={isExporting || !previewUrl}
            class="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 rounded-lg transition-colors cursor-pointer"
          >
            <Download class="w-3.5 h-3.5" />
            <span>
              {isExporting
                ? 'Memproses...'
                : effectiveOptions.format === 'svg'
                  ? 'Unduh SVG'
                  : 'Unduh PNG'}
            </span>
          </button>
        </div>
      </div>
    </div>
  </div>
{/if}
