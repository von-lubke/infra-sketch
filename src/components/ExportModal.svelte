<script lang="ts">
  import Copy from '@lucide/svelte/icons/copy';
  import Download from '@lucide/svelte/icons/download';
  import FileBraces from '@lucide/svelte/icons/file-braces';
  import X from '@lucide/svelte/icons/x';
  import type { ThemeMode } from '../stores/theme';
  import type { DiagramDocument, ExportOptions, Selection } from '../types/diagram';
  import {
    buildDiagramSvgString,
    copyDiagramPngToClipboard,
    copyDiagramSvgToClipboard,
    downloadDiagramAsPng,
    downloadDiagramAsSvg,
    exceedsCanvasLimits,
    renderDiagramToCanvas,
  } from '../utils/exportImport';

  interface Props {
    open: boolean;
    doc: DiagramDocument;
    selection: Selection;
    themeMode?: ThemeMode;
    onExportJson?: () => void;
    onClose: () => void;
    onNotify: (text: string, tone?: 'neutral' | 'error') => void;
  }

  let { open, doc, selection, themeMode = 'light', onExportJson, onClose, onNotify }: Props = $props();

  const EXPORT_FORMATS: Array<ExportOptions['format']> = ['png', 'svg'];
  const EXPORT_THEMES: Array<'light' | 'dark'> = ['light', 'dark'];
  const EXPORT_BACKGROUNDS: Array<ExportOptions['background']> = ['white', 'transparent'];
  const EXPORT_SCALES: Array<ExportOptions['scale']> = [1, 2, 3];
  const EXPORT_PADDINGS = [24, 40, 64];

  let options = $state<ExportOptions>({
    format: 'png',
    background: 'white',
    theme: 'light',
    scale: 2,
    padding: 40,
    selectionOnly: false,
    embedDocument: true,
  });
  let wasOpen = false;
  let previewUrl = $state<string | null>(null);
  let previewError = $state<string | null>(null);
  let dimensions = $state<{ w: number; h: number } | null>(null);
  let isExporting = $state(false);

  const hasSelection = $derived(selection.length > 0);
  const effectiveOptions = $derived<ExportOptions>({
    ...options,
    selectionOnly: hasSelection && options.selectionOnly,
  });

  $effect(() => {
    if (open && !wasOpen) {
      options = { ...options, theme: themeMode };
    }
    wasOpen = open;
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
      previewError = null;
      try {
        if (currentOpts.format === 'svg') {
          const built = buildDiagramSvgString(currentDoc, currentOpts, currentSel);
          if (cancelled) return;
          if (!built) {
            previewUrl = null;
            dimensions = null;
            previewError = 'Tidak ada elemen yang dapat diekspor dari seleksi ini.';
            return;
          }
          const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(built.svg)}`;
          dimensions = { w: built.width, h: built.height };
          previewUrl = url;
          return;
        }

        // Render thumbnail at scale 1 for snappy preview while displaying exact target output dimensions
        const rendered = await renderDiagramToCanvas(
          currentDoc,
          { ...currentOpts, scale: 1 },
          currentSel
        );
        if (cancelled) return;
        if (!rendered) {
          previewUrl = null;
          dimensions = null;
          previewError = 'Gagal membuat pratinjau PNG (seleksi kosong atau melebihi batas kanvas browser).';
          return;
        }
        const outW = rendered.width * currentOpts.scale;
        const outH = rendered.height * currentOpts.scale;
        dimensions = { w: outW, h: outH };
        if (exceedsCanvasLimits(rendered.width, rendered.height, currentOpts.scale)) {
          previewError = `Output ${outW} × ${outH} px melebihi batas kanvas browser. Turunkan skala atau gunakan SVG.`;
        }
        previewUrl = rendered.canvas.toDataURL('image/png');
      } catch {
        if (cancelled) return;
        previewUrl = null;
        dimensions = null;
        previewError = 'Gagal menyiapkan pratinjau ekspor.';
      }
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

  async function handleCopy() {
    isExporting = true;
    const isSvg = effectiveOptions.format === 'svg';
    const res = isSvg
      ? await copyDiagramSvgToClipboard(doc, effectiveOptions, selection)
      : await copyDiagramPngToClipboard(doc, effectiveOptions, selection);
    isExporting = false;
    if (res.ok) {
      onNotify(isSvg ? 'Kode SVG disalin ke clipboard.' : 'Gambar PNG disalin ke clipboard.');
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
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Export Diagram"
      class="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col"
    >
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
        class="p-6 border-b border-slate-200 flex flex-col items-center justify-center gap-2 min-h-[220px] max-h-[320px] overflow-hidden"
        style={effectiveOptions.background === 'transparent'
          ? (effectiveOptions.theme ?? 'light') === 'dark'
            ? 'background-color: #1e293b; background-image: linear-gradient(45deg, #334155 25%, transparent 25%), linear-gradient(-45deg, #334155 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #334155 75%), linear-gradient(-45deg, transparent 75%, #334155 75%); background-size: 16px 16px; background-position: 0 0, 0 8px, 8px -8px, -8px 0px;'
            : 'background-color: #f1f5f9; background-image: linear-gradient(45deg, #e2e8f0 25%, transparent 25%), linear-gradient(-45deg, #e2e8f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e8f0 75%), linear-gradient(-45deg, transparent 75%, #e2e8f0 75%); background-size: 16px 16px; background-position: 0 0, 0 8px, 8px -8px, -8px 0px;'
          : (effectiveOptions.theme ?? 'light') === 'dark'
            ? 'background-color: #0e131d;'
            : 'background-color: #f8fafc;'}
      >
        {#if previewUrl}
          <img
            src={previewUrl}
            alt={`Pratinjau ${effectiveOptions.format.toUpperCase()} ${doc.title}`}
            class="max-h-[240px] max-w-full object-contain rounded-lg border border-slate-200 shadow-xs"
          />
        {:else if !previewError}
          <div class="text-xs text-slate-500">Menyiapkan pratinjau...</div>
        {/if}
        {#if previewError}
          <div class="px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-[11px] text-rose-700 text-center">
            {previewError}
          </div>
        {/if}
      </div>

      <!-- Export Controls -->
      <div class="p-6 space-y-4 bg-white">
        <div class="grid grid-cols-1 sm:grid-cols-5 gap-3">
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
            <span class="block text-xs font-medium text-slate-700">Tema</span>
            <div class="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
              {#each EXPORT_THEMES as th (th)}
                <button
                  type="button"
                  onclick={() => (options = { ...options, theme: th })}
                  class={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    (options.theme ?? 'light') === th
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {th === 'light' ? 'Terang' : 'Gelap'}
                </button>
              {/each}
            </div>
          </div>

          <div class="space-y-1.5">
            <span class="block text-xs font-medium text-slate-700">Latar</span>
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
                  {bg === 'white' ? ((options.theme ?? 'light') === 'dark' ? 'Gelap' : 'Putih') : 'Transp.'}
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
            onclick={handleCopy}
            disabled={isExporting || !previewUrl || Boolean(previewError)}
            class="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
          >
            <Copy class="w-3.5 h-3.5" />
            <span>{effectiveOptions.format === 'svg' ? 'Salin SVG' : 'Salin PNG'}</span>
          </button>
          <button
            type="button"
            onclick={handleDownload}
            disabled={isExporting || !previewUrl || (effectiveOptions.format === 'png' && Boolean(previewError))}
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
