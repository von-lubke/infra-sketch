<script lang="ts">
  import Command from '@lucide/svelte/icons/command';
  import FileBraces from '@lucide/svelte/icons/file-braces';
  import FileCode from '@lucide/svelte/icons/file-code';
  import FilePlus2 from '@lucide/svelte/icons/file-plus-2';
  import FolderOpen from '@lucide/svelte/icons/folder-open';
  import Keyboard from '@lucide/svelte/icons/keyboard';
  import LayoutGrid from '@lucide/svelte/icons/layout-grid';
  import Maximize2 from '@lucide/svelte/icons/maximize-2';
  import Moon from '@lucide/svelte/icons/moon';
  import Search from '@lucide/svelte/icons/search';
  import Share from '@lucide/svelte/icons/share';
  import SquareDashed from '@lucide/svelte/icons/square-dashed';
  import StickyNote from '@lucide/svelte/icons/sticky-note';
  import Sun from '@lucide/svelte/icons/sun';
  import type { DiagramDocument, DiagramRecord } from '../types/diagram';
  import type { ThemeMode } from '../stores/theme';
  import { focusOnMount } from '../utils/domActions';
  import InfraIcon from './InfraIcon.svelte';

  interface CommandEntry {
    id: string;
    group: string;
    label: string;
    hint?: string;
    iconKey?: string;
    actionKind: 'layout' | 'fit' | 'theme' | 'new' | 'library' | 'yaml' | 'export' | 'json' | 'help' | 'diagram' | 'group' | 'node' | 'text';
    run: () => void;
  }

  interface Props {
    open: boolean;
    doc: DiagramDocument;
    libraryRecords: DiagramRecord[];
    activeDiagramId: string;
    themeMode: ThemeMode;
    hasElements: boolean;
    onClose: () => void;
    onAutoLayout: (direction: 'LR' | 'TB') => void;
    onFitToView: () => void;
    onToggleTheme: () => void;
    onCreateBlank: () => void;
    onOpenLibrary: () => void;
    onOpenYamlImport: () => void;
    onOpenExport: () => void;
    onExportJson: () => void;
    onOpenShortcutHelp: () => void;
    onSelectDiagram: (id: string) => void;
    onFocusElement: (kind: 'group' | 'node' | 'text', id: string) => void;
  }

  let {
    open,
    doc,
    libraryRecords,
    activeDiagramId,
    themeMode,
    hasElements,
    onClose,
    onAutoLayout,
    onFitToView,
    onToggleTheme,
    onCreateBlank,
    onOpenLibrary,
    onOpenYamlImport,
    onOpenExport,
    onExportJson,
    onOpenShortcutHelp,
    onSelectDiagram,
    onFocusElement,
  }: Props = $props();

  let query = $state('');
  let activeIndex = $state(0);

  const allCommands = $derived.by<CommandEntry[]>(() => {
    const actions: CommandEntry[] = [
      ...(hasElements
        ? [
            {
              id: 'act-layout-lr',
              group: 'Aksi',
              label: 'Auto-Layout: Kiri → Kanan',
              hint: 'LR',
              actionKind: 'layout' as const,
              run: () => onAutoLayout('LR'),
            },
            {
              id: 'act-layout-tb',
              group: 'Aksi',
              label: 'Auto-Layout: Atas → Bawah',
              hint: 'TB',
              actionKind: 'layout' as const,
              run: () => onAutoLayout('TB'),
            },
            {
              id: 'act-fit',
              group: 'Aksi',
              label: 'Paskan Diagram ke Layar',
              actionKind: 'fit' as const,
              run: onFitToView,
            },
          ]
        : []),
      {
        id: 'act-theme',
        group: 'Aksi',
        label: themeMode === 'dark' ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap',
        actionKind: 'theme',
        run: onToggleTheme,
      },
      {
        id: 'act-new',
        group: 'Aksi',
        label: 'Diagram Kosong Baru',
        actionKind: 'new',
        run: onCreateBlank,
      },
      {
        id: 'act-library',
        group: 'Aksi',
        label: 'Buka Diagram Saya',
        actionKind: 'library',
        run: onOpenLibrary,
      },
      {
        id: 'act-yaml',
        group: 'Aksi',
        label: 'Import / Paste IaC (Compose / K8s / Terraform)',
        actionKind: 'yaml',
        run: onOpenYamlImport,
      },
      ...(hasElements
        ? [
            {
              id: 'act-export',
              group: 'Aksi',
              label: 'Export PNG / SVG',
              actionKind: 'export' as const,
              run: onOpenExport,
            },
          ]
        : []),
      {
        id: 'act-json',
        group: 'Aksi',
        label: 'Unduh Cadangan JSON',
        hint: 'Ctrl+S',
        actionKind: 'json',
        run: onExportJson,
      },
      {
        id: 'act-help',
        group: 'Aksi',
        label: 'Daftar Pintasan Keyboard',
        hint: '?',
        actionKind: 'help',
        run: onOpenShortcutHelp,
      },
    ];

    const diagrams: CommandEntry[] = libraryRecords
      .filter((r) => r.id !== activeDiagramId)
      .map((r) => ({
        id: `doc-${r.id}`,
        group: 'Diagram',
        label: r.title,
        hint: `${r.nodeCount} node`,
        actionKind: 'diagram' as const,
        run: () => onSelectDiagram(r.id),
      }));

    const elements: CommandEntry[] = [
      ...doc.groups.map((g) => ({
        id: `grp-${g.id}`,
        group: 'Elemen',
        label: g.label,
        hint: g.meta || g.kind,
        actionKind: 'group' as const,
        run: () => onFocusElement('group', g.id),
      })),
      ...doc.nodes.map((n) => ({
        id: `node-${n.id}`,
        group: 'Elemen',
        label: n.label,
        hint: n.sublabel || n.provider,
        iconKey: n.iconKey,
        actionKind: 'node' as const,
        run: () => onFocusElement('node', n.id),
      })),
      ...doc.texts.map((t) => ({
        id: `txt-${t.id}`,
        group: 'Elemen',
        label: t.text.split('\n')[0]?.trim() || 'Catatan',
        hint: t.variant === 'note' ? 'Sticky Note' : 'Teks',
        actionKind: 'text' as const,
        run: () => onFocusElement('text', t.id),
      })),
    ];

    return [...actions, ...diagrams, ...elements];
  });

  const filtered = $derived.by(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allCommands.slice(0, 24);
    return allCommands
      .filter(
        (c) =>
          c.label.toLowerCase().includes(q) ||
          c.group.toLowerCase().includes(q) ||
          (c.hint?.toLowerCase().includes(q) ?? false)
      )
      .slice(0, 30);
  });

  $effect(() => {
    void query;
    activeIndex = 0;
  });

  $effect(() => {
    if (!open) {
      query = '';
      activeIndex = 0;
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        activeIndex = filtered.length > 0 ? (activeIndex + 1) % filtered.length : 0;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        activeIndex = filtered.length > 0 ? (activeIndex - 1 + filtered.length) % filtered.length : 0;
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        execute(filtered[activeIndex]);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  });

  function execute(entry: CommandEntry) {
    onClose();
    entry.run();
  }
</script>

{#if open}
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-start justify-center pt-[14vh] p-4"
    onmousedown={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}
  >
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
      class="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col"
    >
      <div class="px-4 py-3 border-b border-slate-200 flex items-center gap-2.5">
        <Search class="w-4 h-4 text-slate-400 shrink-0" />
        <input
          type="text"
          {@attach focusOnMount}
          bind:value={query}
          placeholder="Cari komponen, diagram, atau aksi..."
          aria-label="Cari perintah atau elemen"
          class="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 outline-none"
        />
        <kbd class="px-1.5 py-0.5 text-[10px] font-mono bg-slate-100 text-slate-500 border border-slate-200 rounded">
          Esc
        </kbd>
      </div>

      <div class="max-h-80 overflow-y-auto py-1.5 px-1.5 space-y-0.5">
        {#if filtered.length === 0}
          <div class="py-8 text-center text-xs text-slate-400">
            Tidak ada perintah atau elemen yang cocok.
          </div>
        {:else}
          {#each filtered as entry, idx (entry.id)}
            <button
              type="button"
              onmouseenter={() => (activeIndex = idx)}
              onclick={() => execute(entry)}
              class={`w-full px-3 py-2 rounded-lg text-xs flex items-center gap-2.5 text-left transition-colors cursor-pointer ${
                idx === activeIndex
                  ? 'bg-indigo-50 text-indigo-900'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span class="w-5 h-5 rounded-md bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
                {#if entry.actionKind === 'layout'}
                  <LayoutGrid class="w-3.5 h-3.5" />
                {:else if entry.actionKind === 'fit'}
                  <Maximize2 class="w-3.5 h-3.5" />
                {:else if entry.actionKind === 'theme'}
                  {#if themeMode === 'dark'}
                    <Sun class="w-3.5 h-3.5" />
                  {:else}
                    <Moon class="w-3.5 h-3.5" />
                  {/if}
                {:else if entry.actionKind === 'new'}
                  <FilePlus2 class="w-3.5 h-3.5" />
                {:else if entry.actionKind === 'library' || entry.actionKind === 'diagram'}
                  <FolderOpen class="w-3.5 h-3.5" />
                {:else if entry.actionKind === 'yaml'}
                  <FileCode class="w-3.5 h-3.5" />
                {:else if entry.actionKind === 'export'}
                  <Share class="w-3.5 h-3.5" />
                {:else if entry.actionKind === 'json'}
                  <FileBraces class="w-3.5 h-3.5" />
                {:else if entry.actionKind === 'help'}
                  <Keyboard class="w-3.5 h-3.5" />
                {:else if entry.actionKind === 'group'}
                  <SquareDashed class="w-3.5 h-3.5" />
                {:else if entry.actionKind === 'node' && entry.iconKey}
                  <InfraIcon iconKey={entry.iconKey} size={13} />
                {:else if entry.actionKind === 'text'}
                  <StickyNote class="w-3.5 h-3.5" />
                {:else}
                  <Command class="w-3.5 h-3.5" />
                {/if}
              </span>
              <span class="flex-1 min-w-0 truncate font-medium">{entry.label}</span>
              {#if entry.hint}
                <span class="text-[10px] font-mono text-slate-400 truncate max-w-[140px]">{entry.hint}</span>
              {/if}
              <span class="text-[10px] text-slate-400 shrink-0">{entry.group}</span>
            </button>
          {/each}
        {/if}
      </div>
    </div>
  </div>
{/if}
