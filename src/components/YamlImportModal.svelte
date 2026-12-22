<script lang="ts">
  import FileCode from '@lucide/svelte/icons/file-code';
  import Sparkles from '@lucide/svelte/icons/sparkles';
  import X from '@lucide/svelte/icons/x';
  import type { LayoutDirection } from '../utils/autoLayout';
  import type { IacFormat } from '../utils/iacImport';

  interface Props {
    open: boolean;
    onClose: () => void;
    onImport: (
      yamlText: string,
      format: IacFormat,
      direction: LayoutDirection,
      title?: string
    ) => { ok: true; warnings?: string[] } | { ok: false; error: string };
  }

  let { open, onClose, onImport }: Props = $props();

  let title = $state('');
  let format = $state<IacFormat>('auto');
  let direction = $state<LayoutDirection>('LR');
  let yamlText = $state('');
  let errorMsg = $state('');
  let warningList = $state<string[]>([]);

  const FORMAT_OPTIONS: Array<{ value: IacFormat; label: string }> = [
    { value: 'auto', label: 'Auto' },
    { value: 'compose', label: 'Compose' },
    { value: 'k8s', label: 'K8s' },
    { value: 'terraform', label: 'Terraform' },
  ];

  const DIRECTION_OPTIONS: Array<{ value: LayoutDirection; label: string }> = [
    { value: 'LR', label: 'Kiri → Kanan' },
    { value: 'TB', label: 'Atas → Bawah' },
  ];

  $effect(() => {
    if (!open) {
      errorMsg = '';
      warningList = [];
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

  function handleSubmit() {
    errorMsg = '';
    warningList = [];
    const res = onImport(yamlText, format, direction, title.trim() || undefined);
    if (res.ok) {
      yamlText = '';
      title = '';
      if (res.warnings && res.warnings.length > 0) {
        warningList = res.warnings;
      } else {
        onClose();
      }
    } else {
      errorMsg = res.error;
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
      aria-label="Import Docker Compose, Kubernetes YAML, atau Terraform HCL"
      class="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col"
    >
      <!-- Header -->
      <div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <FileCode class="w-4 h-4" />
          </div>
          <div>
            <h2 class="text-base font-semibold text-slate-900">Import IaC (Compose / K8s / Terraform)</h2>
            <p class="text-xs text-slate-500 mt-0.5">
              Tempel <code class="font-mono">docker-compose.yml</code>, manifest K8s, atau Terraform <code class="font-mono">.tf</code> untuk langsung menjadi diagram.
            </p>
          </div>
        </div>
        <button
          type="button"
          onclick={onClose}
          aria-label="Tutup dialog import YAML"
          class="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Body -->
      <div class="p-6 space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div class="space-y-1.5">
            <label for="yaml-import-title" class="block text-xs font-medium text-slate-700">
              Judul Diagram (opsional)
            </label>
            <input
              id="yaml-import-title"
              type="text"
              bind:value={title}
              placeholder="Otomatis dari YAML"
              class="w-full px-3 py-1.5 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white"
            />
          </div>

          <div class="space-y-1.5">
            <span class="block text-xs font-medium text-slate-700">Format Config</span>
            <div class="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
              {#each FORMAT_OPTIONS as opt (opt.value)}
                <button
                  type="button"
                  onclick={() => (format = opt.value)}
                  class={`py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer truncate px-1 ${
                    format === opt.value
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              {/each}
            </div>
          </div>

          <div class="space-y-1.5">
            <span class="block text-xs font-medium text-slate-700">Arah Layout</span>
            <div class="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
              {#each DIRECTION_OPTIONS as opt (opt.value)}
                <button
                  type="button"
                  onclick={() => (direction = opt.value)}
                  class={`py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                    direction === opt.value
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              {/each}
            </div>
          </div>
        </div>

        <div class="space-y-1.5">
          <label for="yaml-import-textarea" class="block text-xs font-medium text-slate-700">
            Konten YAML / Terraform HCL
          </label>
          <textarea
            id="yaml-import-textarea"
            rows={12}
            bind:value={yamlText}
            placeholder={format === 'terraform'
              ? 'resource "aws_vpc" "main" {\n  cidr_block = "10.0.0.0/16"\n}\nresource "aws_subnet" "public" {\n  vpc_id = aws_vpc.main.id\n  cidr_block = "10.0.1.0/24"\n  map_public_ip_on_launch = true\n}\nresource "aws_instance" "api" {\n  subnet_id = aws_subnet.public.id\n  instance_type = "t3.medium"\n}'
              : 'services:\n  api:\n    image: node:22-alpine\n    ports:\n      - "3000:3000"\n    depends_on:\n      - postgres\n  postgres:\n    image: postgres:16'}
            class="w-full px-3 py-2.5 text-xs font-mono text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:bg-white resize-y"
          ></textarea>
        </div>

        {#if errorMsg}
          <div class="px-3 py-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
            {errorMsg}
          </div>
        {/if}

        {#if warningList.length > 0}
          <div class="px-3 py-2.5 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg space-y-1.5">
            <div class="font-semibold">Diagram berhasil diimpor dengan {warningList.length} peringatan:</div>
            <ul class="list-disc pl-4 space-y-0.5 max-h-24 overflow-y-auto text-[11px]">
              {#each warningList as warn, idx (idx)}
                <li>{warn}</li>
              {/each}
            </ul>
            <button
              type="button"
              onclick={onClose}
              class="mt-1 px-2.5 py-1 text-[11px] font-semibold text-amber-800 bg-amber-100 hover:bg-amber-200 rounded-md cursor-pointer"
            >
              Tutup & Lihat Diagram
            </button>
          </div>
        {/if}
      </div>

      <!-- Footer -->
      <div class="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
        <button
          type="button"
          onclick={onClose}
          class="px-3.5 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-200/70 rounded-lg transition-colors cursor-pointer"
        >
          Batal
        </button>
        <button
          type="button"
          disabled={!yamlText.trim()}
          onclick={handleSubmit}
          class="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
        >
          <Sparkles class="w-3.5 h-3.5" />
          <span>Generate Diagram</span>
        </button>
      </div>
    </div>
  </div>
{/if}
