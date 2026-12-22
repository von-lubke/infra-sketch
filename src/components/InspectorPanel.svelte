<script lang="ts">
  import AlignCenterHorizontal from '@lucide/svelte/icons/align-center-horizontal';
  import AlignCenterVertical from '@lucide/svelte/icons/align-center-vertical';
  import AlignEndHorizontal from '@lucide/svelte/icons/align-end-horizontal';
  import AlignEndVertical from '@lucide/svelte/icons/align-end-vertical';
  import AlignHorizontalSpaceBetween from '@lucide/svelte/icons/align-horizontal-space-between';
  import AlignStartHorizontal from '@lucide/svelte/icons/align-start-horizontal';
  import AlignStartVertical from '@lucide/svelte/icons/align-start-vertical';
  import AlignVerticalSpaceBetween from '@lucide/svelte/icons/align-vertical-space-between';
  import ArrowDownToLine from '@lucide/svelte/icons/arrow-down-to-line';
  import ArrowLeftRight from '@lucide/svelte/icons/arrow-left-right';
  import ArrowUpToLine from '@lucide/svelte/icons/arrow-up-to-line';
  import Copy from '@lucide/svelte/icons/copy';
  import Lock from '@lucide/svelte/icons/lock';
  import LockOpen from '@lucide/svelte/icons/lock-open';
  import Maximize2 from '@lucide/svelte/icons/maximize-2';
  import Minimize2 from '@lucide/svelte/icons/minimize-2';
  import Minus from '@lucide/svelte/icons/minus';
  import Paintbrush from '@lucide/svelte/icons/paintbrush';
  import PanelRightClose from '@lucide/svelte/icons/panel-right-close';
  import Plus from '@lucide/svelte/icons/plus';
  import Trash2 from '@lucide/svelte/icons/trash-2';
  import X from '@lucide/svelte/icons/x';
  import {
    CATALOG_GROUPS,
    ICON_LABELS,
    ICON_PATHS,
    PROVIDER_LABELS,
    getColorThemeList,
  } from '../data/catalog';
  import type { ThemeMode } from '../stores/theme';
  import {
    type AlignMode,
    type DistributeAxis,
    wouldCreateGroupCycle,
  } from '../utils/diagramOps';
  import { GROUP_LAYOUT_LABELS } from '../utils/groupLayout';
  import { normalizeStackCount } from '../utils/roughSvg';
  import type {
    AnchorSide,
    ArrowHeadMode,
    ColorTheme,
    EdgeRouting,
    GroupKind,
    GroupLayoutMode,
    InfraEdge,
    InfraGroup,
    InfraNode,
    InfraText,
    Selection,
  } from '../types/diagram';
  import InfraIcon from './InfraIcon.svelte';

  interface Props {
    selection: Selection;
    selectedNode: InfraNode | null;
    selectedGroup: InfraGroup | null;
    selectedEdge: InfraEdge | null;
    selectedText: InfraText | null;
    hasCopiedStyle: boolean;
    isSelectionLocked: boolean;
    movableSelectionCount?: number;
    groups?: InfraGroup[];
    selectedGroupHasChildren?: boolean;
    selectedGroupReplicaCount?: number;
    onUpdateNode: (id: string, patch: Partial<InfraNode>, coalesceKey?: string) => void;
    onUpdateGroup: (id: string, patch: Partial<InfraGroup>, coalesceKey?: string) => void;
    onUpdateEdge: (id: string, patch: Partial<InfraEdge>, coalesceKey?: string) => void;
    onUpdateText: (id: string, patch: Partial<InfraText>, coalesceKey?: string) => void;
    onSetGroupLayout?: (groupId: string, layout: GroupLayoutMode) => void;
    onExpandStack?: (kind: 'node' | 'group', id: string) => void;
    onCollapseReplicaPool?: (groupId: string) => void;
    onReparentItem?: (
      kind: 'group' | 'node' | 'text',
      id: string,
      targetParentId: string | undefined
    ) => void;
    onFitGroupToChildren?: (groupId: string) => void;
    onBulkSetColor: (color: ColorTheme) => void;
    onBulkUpdateEdges?: (patch: Partial<InfraEdge>) => void;
    onReorder: (direction: 'forward' | 'backward' | 'front' | 'back') => void;
    onAlign?: (mode: AlignMode) => void;
    onDistribute?: (axis: DistributeAxis) => void;
    onToggleLock: () => void;
    onCopyStyle: () => void;
    onPasteStyle: () => void;
    onDuplicateSelected: () => void;
    onDeleteSelected: () => void;
    onClose: () => void;
    themeMode?: ThemeMode;
  }

  let {
    selection,
    selectedNode,
    selectedGroup,
    selectedEdge,
    selectedText,
    hasCopiedStyle,
    isSelectionLocked,
    movableSelectionCount = 0,
    groups = [],
    selectedGroupHasChildren = false,
    selectedGroupReplicaCount = 0,
    onUpdateNode,
    onUpdateGroup,
    onUpdateEdge,
    onUpdateText,
    onSetGroupLayout,
    onExpandStack,
    onCollapseReplicaPool,
    onReparentItem,
    onFitGroupToChildren,
    onBulkSetColor,
    onBulkUpdateEdges,
    onReorder,
    onAlign,
    onDistribute,
    onToggleLock,
    onCopyStyle,
    onPasteStyle,
    onDuplicateSelected,
    onDeleteSelected,
    onClose,
    themeMode = 'light',
  }: Props = $props();

  const ICON_KEYS = Object.keys(ICON_PATHS);
  const TEXT_VARIANTS: Array<'note' | 'text'> = ['note', 'text'];
  const LINE_STYLES: Array<'solid' | 'dashed'> = ['solid', 'dashed'];
  const ROUTING_MODES: EdgeRouting[] = ['curved', 'straight', 'orthogonal'];
  const ARROW_HEAD_MODES: ArrowHeadMode[] = ['end', 'both', 'none'];
  const ANCHOR_OPTIONS: Array<{ value: AnchorSide; label: string }> = [
    { value: 'top', label: 'Atas' },
    { value: 'right', label: 'Kanan' },
    { value: 'bottom', label: 'Bawah' },
    { value: 'left', label: 'Kiri' },
  ];

  const isMulti = $derived(selection.length > 1);
  const selectedEdgeCount = $derived(selection.filter((s) => s.kind === 'edge').length);
  const heading = $derived(
    isMulti
      ? `${selection.length} Elemen Dipilih`
      : selectedNode
        ? 'Properti Komponen'
        : selectedGroup
          ? 'Properti Container'
          : selectedText
            ? 'Properti Catatan'
            : 'Properti Konektor'
  );

  const currentColor = $derived<ColorTheme | null>(
    isMulti
      ? null
      : selectedNode
        ? selectedNode.colorTheme
        : selectedGroup
          ? selectedGroup.colorTheme
          : selectedText
            ? selectedText.colorTheme
            : selectedEdge
              ? selectedEdge.colorTheme
              : null
  );

  const canDuplicate = $derived(
    isMulti
      ? selection.some((s) => s.kind !== 'edge')
      : Boolean(selectedNode || selectedGroup || selectedText)
  );

  const STACK_PRESETS = [1, 2, 3, 5];
  const GROUP_LAYOUT_MODES: GroupLayoutMode[] = ['free', 'vstack', 'hstack', 'grid'];

  const validParentGroupsForGroup = $derived.by(() => {
    if (!selectedGroup) return [];
    return groups.filter(
      (g) => g.id !== selectedGroup.id && !wouldCreateGroupCycle({ groups }, selectedGroup.id, g.id)
    );
  });

  let stackDraft = $state('1');
  const activeStackTarget = $derived<{ kind: 'node' | 'group'; id: string; count: number } | null>(
    !isMulti && selectedNode
      ? { kind: 'node', id: selectedNode.id, count: normalizeStackCount(selectedNode.stackCount) }
      : !isMulti && selectedGroup
        ? { kind: 'group', id: selectedGroup.id, count: normalizeStackCount(selectedGroup.stackCount) }
        : null
  );

  $effect(() => {
    if (activeStackTarget) {
      stackDraft = String(activeStackTarget.count);
    }
  });

  function updateStackCount(target: 'node' | 'group', id: string, rawCount: number) {
    const count = normalizeStackCount(rawCount);
    const patch = { stackCount: count > 1 ? count : undefined };
    if (target === 'node') onUpdateNode(id, patch);
    else onUpdateGroup(id, patch);
    stackDraft = String(count);
  }

  function commitStackDraft(target: 'node' | 'group', id: string, currentCount: number) {
    const parsed = Number.parseInt(stackDraft.trim(), 10);
    if (Number.isFinite(parsed) && parsed >= 1) {
      updateStackCount(target, id, parsed);
    } else {
      stackDraft = String(currentCount);
    }
  }

  function commitNumericField(
    rawValue: string,
    min: number | undefined,
    fallback: number,
    apply: (val: number) => void
  ) {
    const parsed = Number(rawValue);
    if (!Number.isFinite(parsed)) return;
    const rounded = Math.round(parsed);
    const next = min !== undefined ? Math.max(min, rounded) : rounded;
    if (next !== Math.round(fallback)) apply(next);
  }

  function handleColorSelect(color: ColorTheme) {
    if (isMulti) {
      onBulkSetColor(color);
    } else if (selectedNode) {
      onUpdateNode(selectedNode.id, { colorTheme: color });
    } else if (selectedGroup) {
      onUpdateGroup(selectedGroup.id, { colorTheme: color });
    } else if (selectedText) {
      onUpdateText(selectedText.id, { colorTheme: color });
    } else if (selectedEdge) {
      onUpdateEdge(selectedEdge.id, { colorTheme: color });
    }
  }
</script>

{#snippet geometryFields(
  idPrefix: string,
  x: number,
  y: number,
  width: number,
  height: number,
  minW: number,
  minH: number,
  disabled: boolean,
  onPatch: (patch: { x?: number; y?: number; width?: number; height?: number }) => void
)}
  <div class="space-y-1.5">
    <span class="block text-xs font-medium text-slate-700">Posisi & Ukuran (px)</span>
    <div class="grid grid-cols-2 gap-1.5">
      <label class="flex items-center gap-1.5 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[11px]">
        <span class="font-mono text-slate-400">X</span>
        <input
          id={`${idPrefix}-x`}
          type="number"
          step={1}
          value={Math.round(x)}
          {disabled}
          onchange={(e) => commitNumericField(e.currentTarget.value, undefined, x, (val) => onPatch({ x: val }))}
          class="w-full min-w-0 bg-transparent font-mono text-slate-900 focus:outline-none disabled:opacity-50"
        />
      </label>
      <label class="flex items-center gap-1.5 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[11px]">
        <span class="font-mono text-slate-400">Y</span>
        <input
          id={`${idPrefix}-y`}
          type="number"
          step={1}
          value={Math.round(y)}
          {disabled}
          onchange={(e) => commitNumericField(e.currentTarget.value, undefined, y, (val) => onPatch({ y: val }))}
          class="w-full min-w-0 bg-transparent font-mono text-slate-900 focus:outline-none disabled:opacity-50"
        />
      </label>
      <label class="flex items-center gap-1.5 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[11px]">
        <span class="font-mono text-slate-400">L</span>
        <input
          id={`${idPrefix}-w`}
          type="number"
          min={minW}
          step={1}
          value={Math.round(width)}
          {disabled}
          onchange={(e) => commitNumericField(e.currentTarget.value, minW, width, (val) => onPatch({ width: val }))}
          class="w-full min-w-0 bg-transparent font-mono text-slate-900 focus:outline-none disabled:opacity-50"
        />
      </label>
      <label class="flex items-center gap-1.5 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[11px]">
        <span class="font-mono text-slate-400">T</span>
        <input
          id={`${idPrefix}-h`}
          type="number"
          min={minH}
          step={1}
          value={Math.round(height)}
          {disabled}
          onchange={(e) => commitNumericField(e.currentTarget.value, minH, height, (val) => onPatch({ height: val }))}
          class="w-full min-w-0 bg-transparent font-mono text-slate-900 focus:outline-none disabled:opacity-50"
        />
      </label>
    </div>
  </div>
{/snippet}

{#snippet stackCountField(
  targetKind: 'node' | 'group',
  id: string,
  rawCount: number | undefined,
  inputId: string,
  decLabel: string,
  incLabel: string,
  disabled = false
)}
  {const count = $derived(normalizeStackCount(rawCount))}
  <div class="space-y-2">
    <div class="flex items-center justify-between">
      <label for={inputId} class="block text-xs font-medium text-slate-700">
        Tumpukan / Replica
      </label>
      <span class="text-[11px] font-mono text-slate-400">×{count}</span>
    </div>
    <div class="flex items-center gap-1.5">
      <button
        type="button"
        aria-label={decLabel}
        disabled={disabled || count <= 1}
        onclick={() => updateStackCount(targetKind, id, count - 1)}
        class="w-8 h-8 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-slate-700 cursor-pointer"
      >
        <Minus class="w-3.5 h-3.5" />
      </button>
      <input
        id={inputId}
        type="text"
        inputmode="numeric"
        value={stackDraft}
        {disabled}
        oninput={(e) => {
          const raw = e.currentTarget.value.replace(/[^0-9]/g, '').slice(0, 2);
          stackDraft = raw;
          if (raw) {
            const val = Number.parseInt(raw, 10);
            if (Number.isFinite(val) && val >= 1 && val <= 99) {
              updateStackCount(targetKind, id, val);
            }
          }
        }}
        onblur={() => commitStackDraft(targetKind, id, count)}
        onkeydown={(e) => {
          if (e.key === 'Enter') commitStackDraft(targetKind, id, count);
        }}
        class="w-full h-8 px-2 text-center text-xs font-mono text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white disabled:opacity-50"
      />
      <button
        type="button"
        aria-label={incLabel}
        disabled={disabled || count >= 99}
        onclick={() => updateStackCount(targetKind, id, count + 1)}
        class="w-8 h-8 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-slate-700 cursor-pointer"
      >
        <Plus class="w-3.5 h-3.5" />
      </button>
    </div>
    <div class="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
      {#each STACK_PRESETS as preset (preset)}
        <button
          type="button"
          {disabled}
          onclick={() => updateStackCount(targetKind, id, preset)}
          class={`py-1 text-[11px] font-mono font-medium rounded-md transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
            count === preset ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {preset}×
        </button>
      {/each}
    </div>
    {#if count > 1 && onExpandStack}
      <button
        type="button"
        {disabled}
        onclick={() => onExpandStack(targetKind, id)}
        class="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Maximize2 class="w-3.5 h-3.5" />
        <span>Bentangkan jadi {count} Replika</span>
      </button>
    {/if}
  </div>
{/snippet}

{#if selection.length > 0}
  <aside class="w-[264px] shrink-0 bg-white border-l border-slate-200 flex flex-col h-full z-20">
    <!-- Header -->
    <div class="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
      <div class="min-w-0">
        <h2 class="text-xs font-semibold text-slate-900 truncate">{heading}</h2>
        {#if !isMulti && selectedNode}
          <p class="text-[11px] text-slate-500 mt-0.5 truncate">
            {PROVIDER_LABELS[selectedNode.provider]} · {selectedNode.type}
          </p>
        {/if}
        {#if !isMulti && selectedGroup}
          <p class="text-[11px] text-slate-500 mt-0.5 font-mono tabular-nums">
            {Math.round(selectedGroup.width)} × {Math.round(selectedGroup.height)} px
          </p>
        {/if}
        {#if !isMulti && selectedText}
          <p class="text-[11px] text-slate-500 mt-0.5 font-mono tabular-nums">
            {Math.round(selectedText.width)} × {Math.round(selectedText.height)} px
          </p>
        {/if}
        {#if isMulti}
          <p class="text-[11px] text-slate-500 mt-0.5">
            Edit gaya, urutan, atau posisi massal
          </p>
        {/if}
      </div>
      <button
        type="button"
        onclick={onClose}
        title="Tutup panel properti"
        aria-label="Tutup panel properti"
        class="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors cursor-pointer shrink-0"
      >
        {#if isMulti}
          <X class="w-4 h-4" />
        {:else}
          <PanelRightClose class="w-4 h-4" />
        {/if}
      </button>
    </div>

    <!-- Controls -->
    <div class="flex-1 overflow-y-auto p-4 space-y-5">
      <!-- Single Node Fields -->
      {#if !isMulti && selectedNode}
        <div class="space-y-1.5">
          <label for="node-label-input" class="block text-xs font-medium text-slate-700">
            Label Layanan
          </label>
          <input
            id="node-label-input"
            type="text"
            value={selectedNode.label}
            disabled={Boolean(selectedNode.locked)}
            oninput={(e) =>
              selectedNode &&
              onUpdateNode(
                selectedNode.id,
                { label: e.currentTarget.value },
                `node:${selectedNode.id}:label`
              )}
            placeholder="Nama komponen..."
            class="w-full px-3 py-2 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white disabled:opacity-60 transition-colors"
          />
        </div>

        <div class="space-y-1.5">
          <label for="node-sublabel-input" class="block text-xs font-medium text-slate-700">
            Spesifikasi / Port
          </label>
          <input
            id="node-sublabel-input"
            type="text"
            value={selectedNode.sublabel}
            disabled={Boolean(selectedNode.locked)}
            oninput={(e) =>
              selectedNode &&
              onUpdateNode(
                selectedNode.id,
                { sublabel: e.currentTarget.value },
                `node:${selectedNode.id}:sublabel`
              )}
            placeholder="Misal: t3.medium, Port 5432"
            class="w-full px-3 py-2 text-xs font-mono text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white disabled:opacity-60 transition-colors"
          />
        </div>

        {@render stackCountField(
          'node',
          selectedNode.id,
          selectedNode.stackCount,
          'node-stack-input',
          'Kurangi replica node',
          'Tambah replica node',
          Boolean(selectedNode.locked)
        )}

        {@render geometryFields(
          'node',
          selectedNode.x,
          selectedNode.y,
          selectedNode.width,
          selectedNode.height,
          110,
          60,
          Boolean(selectedNode.locked),
          (patch) => selectedNode && onUpdateNode(selectedNode.id, patch)
        )}

        {#if groups.length > 0 && onReparentItem && !selectedNode.locked}
          <div class="space-y-1.5">
            <label for="node-parent-select" class="block text-xs font-medium text-slate-700">
              Container Induk
            </label>
            <select
              id="node-parent-select"
              value={selectedNode.parentId ?? ''}
              onchange={(e) =>
                selectedNode &&
                onReparentItem('node', selectedNode.id, e.currentTarget.value || undefined)}
              class="w-full px-3 py-2 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white transition-colors"
            >
              <option value="">Kanvas Utama (Root)</option>
              {#each groups as grp (grp.id)}
                <option value={grp.id}>{grp.label}</option>
              {/each}
            </select>
          </div>
        {/if}

        <div class="space-y-2">
          <span class="block text-xs font-medium text-slate-700">Ikon Komponen</span>
          <div class="grid grid-cols-6 gap-1.5">
            {#each ICON_KEYS as key (key)}
              {const active = $derived(selectedNode.iconKey === key)}
                <button
                  type="button"
                  disabled={Boolean(selectedNode.locked)}
                  title={ICON_LABELS[key] ?? key}
                  aria-label={`Pilih ikon ${ICON_LABELS[key] ?? key}`}
                  onclick={() => selectedNode && onUpdateNode(selectedNode.id, { iconKey: key })}
                  class={`h-8 rounded-md border flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                    active
                      ? 'bg-indigo-50 border-indigo-500 text-indigo-700'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                <InfraIcon iconKey={key} size={15} />
              </button>
            {/each}
          </div>
        </div>
      {/if}

      <!-- Single Group Fields -->
      {#if !isMulti && selectedGroup}
        <div class="space-y-1.5">
          <label for="group-kind-select" class="block text-xs font-medium text-slate-700">
            Tipe Container
          </label>
          <select
            id="group-kind-select"
            value={selectedGroup.kind}
            disabled={Boolean(selectedGroup.locked)}
            onchange={(e) =>
              selectedGroup &&
              onUpdateGroup(selectedGroup.id, { kind: e.currentTarget.value as GroupKind })}
            class="w-full px-3 py-2 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white disabled:opacity-60 transition-colors"
          >
            {#each CATALOG_GROUPS as grpOpt (grpOpt.kind)}
              <option value={grpOpt.kind}>{grpOpt.label}</option>
            {/each}
          </select>
        </div>

        <div class="space-y-1.5">
          <label for="group-label-input" class="block text-xs font-medium text-slate-700">
            Nama Container
          </label>
          <input
            id="group-label-input"
            type="text"
            value={selectedGroup.label}
            disabled={Boolean(selectedGroup.locked)}
            oninput={(e) =>
              selectedGroup &&
              onUpdateGroup(
                selectedGroup.id,
                { label: e.currentTarget.value },
                `group:${selectedGroup.id}:label`
              )}
            placeholder="Misal: Production VPC / Pod"
            class="w-full px-3 py-2 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white disabled:opacity-60 transition-colors"
          />
        </div>

        <div class="space-y-1.5">
          <label for="group-meta-input" class="block text-xs font-medium text-slate-700">
            CIDR / Namespace / Info
          </label>
          <input
            id="group-meta-input"
            type="text"
            value={selectedGroup.meta}
            disabled={Boolean(selectedGroup.locked)}
            oninput={(e) =>
              selectedGroup &&
              onUpdateGroup(
                selectedGroup.id,
                { meta: e.currentTarget.value },
                `group:${selectedGroup.id}:meta`
              )}
            placeholder="Misal: 10.0.1.0/24 atau prod"
            class="w-full px-3 py-2 text-xs font-mono text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white disabled:opacity-60 transition-colors"
          />
        </div>

        {#if selectedGroup.replicaPool && onCollapseReplicaPool && selectedGroupReplicaCount > 0}
          <div class="space-y-1.5 p-2.5 rounded-xl bg-indigo-50/70 border border-indigo-200">
            <div class="flex items-center justify-between text-xs">
              <span class="font-medium text-indigo-900">Mode Replika Terbentang</span>
              <span class="font-mono text-[11px] text-indigo-700">×{selectedGroupReplicaCount}</span>
            </div>
            <button
              type="button"
              disabled={Boolean(selectedGroup.locked)}
              onclick={() => selectedGroup && onCollapseReplicaPool(selectedGroup.id)}
              class="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Minimize2 class="w-3.5 h-3.5" />
              <span>Tumpuk Kembali (×{selectedGroupReplicaCount})</span>
            </button>
          </div>
        {:else}
          {@render stackCountField(
            'group',
            selectedGroup.id,
            selectedGroup.stackCount,
            'group-stack-input',
            'Kurangi replica container',
            'Tambah replica container',
            Boolean(selectedGroup.locked)
          )}
        {/if}

        {#if !selectedGroup.collapsed}
          {@render geometryFields(
            'group',
            selectedGroup.x,
            selectedGroup.y,
            selectedGroup.width,
            selectedGroup.height,
            160,
            120,
            Boolean(selectedGroup.locked),
            (patch) => selectedGroup && onUpdateGroup(selectedGroup.id, patch)
          )}
        {/if}

        {#if onSetGroupLayout}
          <div class="space-y-2">
            <span class="block text-xs font-medium text-slate-700">Auto-Stack Isi</span>
            <div class="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
              {#each GROUP_LAYOUT_MODES as mode (mode)}
                {const active = $derived((selectedGroup.layout ?? 'free') === mode)}
                <button
                  type="button"
                  disabled={Boolean(selectedGroup.locked)}
                  onclick={() => selectedGroup && onSetGroupLayout(selectedGroup.id, mode)}
                  class={`py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer px-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                    active ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {GROUP_LAYOUT_LABELS[mode]}
                </button>
              {/each}
            </div>
          </div>
        {/if}

        {#if validParentGroupsForGroup.length > 0 && onReparentItem && !selectedGroup.locked}
          <div class="space-y-1.5">
            <label for="group-parent-select" class="block text-xs font-medium text-slate-700">
              Container Induk
            </label>
            <select
              id="group-parent-select"
              value={selectedGroup.parentId ?? ''}
              onchange={(e) =>
                selectedGroup &&
                onReparentItem('group', selectedGroup.id, e.currentTarget.value || undefined)}
              class="w-full px-3 py-2 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white transition-colors"
            >
              <option value="">Kanvas Utama (Root)</option>
              {#each validParentGroupsForGroup as grp (grp.id)}
                <option value={grp.id}>{grp.label}</option>
              {/each}
            </select>
          </div>
        {/if}

        {#if selectedGroupHasChildren && onFitGroupToChildren && !selectedGroup.locked && !selectedGroup.collapsed}
          <button
            type="button"
            onclick={() => selectedGroup && onFitGroupToChildren(selectedGroup.id)}
            class="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-indigo-700 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors cursor-pointer"
          >
            <Maximize2 class="w-3.5 h-3.5" />
            <span>Sesuaikan Ukuran ke Isi</span>
          </button>
        {/if}
      {/if}

      <!-- Single Text/Note Fields -->
      {#if !isMulti && selectedText}
        <div class="space-y-1.5">
          <label for="text-content-input" class="block text-xs font-medium text-slate-700">
            Isi Catatan / Teks
          </label>
          <textarea
            id="text-content-input"
            rows={4}
            value={selectedText.text}
            disabled={Boolean(selectedText.locked)}
            oninput={(e) =>
              selectedText &&
              onUpdateText(
                selectedText.id,
                { text: e.currentTarget.value },
                `text:${selectedText.id}:text`
              )}
            placeholder="Tulis catatan arsitektur..."
            class="w-full px-3 py-2 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white disabled:opacity-60 transition-colors resize-y"
          ></textarea>
        </div>

        <div class="space-y-2">
          <span class="block text-xs font-medium text-slate-700">Tipe Anotasi</span>
          <div class="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
            {#each TEXT_VARIANTS as variant (variant)}
              <button
                type="button"
                disabled={Boolean(selectedText.locked)}
                onclick={() => selectedText && onUpdateText(selectedText.id, { variant })}
                class={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  selectedText.variant === variant
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {variant === 'note' ? 'Sticky Note' : 'Teks Polos'}
              </button>
            {/each}
          </div>
        </div>

        {@render geometryFields(
          'text',
          selectedText.x,
          selectedText.y,
          selectedText.width,
          selectedText.height,
          100,
          44,
          Boolean(selectedText.locked),
          (patch) => selectedText && onUpdateText(selectedText.id, patch)
        )}
      {/if}

      <!-- Single Edge Fields -->
      {#if !isMulti && selectedEdge}
        <div class="space-y-1.5">
          <label for="edge-label-input" class="block text-xs font-medium text-slate-700">
            Label Aliran / Protokol
          </label>
          <input
            id="edge-label-input"
            type="text"
            value={selectedEdge.label}
            oninput={(e) =>
              selectedEdge &&
              onUpdateEdge(
                selectedEdge.id,
                { label: e.currentTarget.value },
                `edge:${selectedEdge.id}:label`
              )}
            placeholder="Misal: HTTPS, gRPC, TCP 5432"
            class="w-full px-3 py-2 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white transition-colors"
          />
        </div>

        <button
          type="button"
          aria-pressed={Boolean(selectedEdge.animated)}
          onclick={() => selectedEdge && onUpdateEdge(selectedEdge.id, { animated: selectedEdge.animated ? undefined : true })}
          class={`w-full flex items-center justify-between gap-2 px-3 py-2 text-xs font-medium border rounded-lg transition-colors cursor-pointer ${
            selectedEdge.animated
              ? 'bg-indigo-50 border-indigo-300 text-indigo-800 hover:bg-indigo-100'
              : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
          }`}
        >
          <span>Animasi Aliran Traffic</span>
          <span class="text-[10px] font-mono text-slate-400">{selectedEdge.animated ? 'ON' : 'OFF'}</span>
        </button>

        <div class="space-y-2">
          <span class="block text-xs font-medium text-slate-700">Gaya Garis</span>
          <div class="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
            {#each LINE_STYLES as style (style)}
              <button
                type="button"
                onclick={() => selectedEdge && onUpdateEdge(selectedEdge.id, { lineStyle: style })}
                class={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  selectedEdge.lineStyle === style
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {style === 'solid' ? 'Solid' : 'Putus-putus'}
              </button>
            {/each}
          </div>
        </div>

        <div class="space-y-2">
          <span class="block text-xs font-medium text-slate-700">Bentuk Jalur</span>
          <div class="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
            {#each ROUTING_MODES as routing (routing)}
              <button
                type="button"
                onclick={() => selectedEdge && onUpdateEdge(selectedEdge.id, { routing })}
                class={`py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                  selectedEdge.routing === routing
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {routing === 'curved' ? 'Lengkung' : routing === 'straight' ? 'Lurus' : 'Siku'}
              </button>
            {/each}
          </div>
        </div>

        <div class="space-y-2">
          <span class="block text-xs font-medium text-slate-700">Arah Panah</span>
          <div class="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
            {#each ARROW_HEAD_MODES as arrowHead (arrowHead)}
              <button
                type="button"
                onclick={() => selectedEdge && onUpdateEdge(selectedEdge.id, { arrowHead })}
                class={`py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                  selectedEdge.arrowHead === arrowHead
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {arrowHead === 'end' ? '1 Arah' : arrowHead === 'both' ? '2 Arah' : 'Polos'}
              </button>
            {/each}
          </div>

          <button
            type="button"
            onclick={() =>
              selectedEdge &&
              onUpdateEdge(selectedEdge.id, {
                sourceId: selectedEdge.targetId,
                sourceKind: selectedEdge.targetKind,
                sourceAnchor: selectedEdge.targetAnchor,
                targetId: selectedEdge.sourceId,
                targetKind: selectedEdge.sourceKind,
                targetAnchor: selectedEdge.sourceAnchor,
              })}
            class="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <ArrowLeftRight class="w-3.5 h-3.5" />
            <span>Balik Arah Koneksi</span>
          </button>
        </div>

        <div class="grid grid-cols-2 gap-2">
          <div class="space-y-1">
            <label for="edge-src-anchor" class="block text-[11px] font-medium text-slate-700">
              Anchor Awal
            </label>
            <select
              id="edge-src-anchor"
              value={selectedEdge.sourceAnchor}
              onchange={(e) =>
                selectedEdge &&
                onUpdateEdge(selectedEdge.id, { sourceAnchor: e.currentTarget.value as AnchorSide })}
              class="w-full px-2 py-1.5 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
            >
              {#each ANCHOR_OPTIONS as opt (opt.value)}
                <option value={opt.value}>{opt.label}</option>
              {/each}
            </select>
          </div>
          <div class="space-y-1">
            <label for="edge-tgt-anchor" class="block text-[11px] font-medium text-slate-700">
              Anchor Tujuan
            </label>
            <select
              id="edge-tgt-anchor"
              value={selectedEdge.targetAnchor}
              onchange={(e) =>
                selectedEdge &&
                onUpdateEdge(selectedEdge.id, { targetAnchor: e.currentTarget.value as AnchorSide })}
              class="w-full px-2 py-1.5 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
            >
              {#each ANCHOR_OPTIONS as opt (opt.value)}
                <option value={opt.value}>{opt.label}</option>
              {/each}
            </select>
          </div>
        </div>
      {/if}

      <!-- Multi-Select Edge Properties -->
      {#if isMulti && selectedEdgeCount >= 1 && onBulkUpdateEdges}
        <div class="space-y-3 pb-2 border-b border-slate-100">
          <span class="block text-xs font-medium text-slate-700">
            Gaya Massal Konektor ({selectedEdgeCount})
          </span>
          <div class="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
            {#each LINE_STYLES as style (style)}
              <button
                type="button"
                onclick={() => onBulkUpdateEdges({ lineStyle: style })}
                class="py-1 text-[11px] font-medium text-slate-700 hover:bg-white rounded-md transition-colors cursor-pointer"
              >
                {style === 'solid' ? 'Solid' : 'Putus-putus'}
              </button>
            {/each}
          </div>
          <div class="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
            {#each ROUTING_MODES as routing (routing)}
              <button
                type="button"
                onclick={() => onBulkUpdateEdges({ routing })}
                class="py-1 text-[11px] font-medium text-slate-700 hover:bg-white rounded-md transition-colors cursor-pointer"
              >
                {routing === 'curved' ? 'Lengkung' : routing === 'straight' ? 'Lurus' : 'Siku'}
              </button>
            {/each}
          </div>
          <div class="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
            {#each ARROW_HEAD_MODES as arrowHead (arrowHead)}
              <button
                type="button"
                onclick={() => onBulkUpdateEdges({ arrowHead })}
                class="py-1 text-[11px] font-medium text-slate-700 hover:bg-white rounded-md transition-colors cursor-pointer"
              >
                {arrowHead === 'end' ? '1 Arah' : arrowHead === 'both' ? '2 Arah' : 'Polos'}
              </button>
            {/each}
          </div>
          <div class="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onclick={() => onBulkUpdateEdges({ animated: true })}
              class="py-1 text-[11px] font-medium text-slate-700 hover:bg-white rounded-md cursor-pointer"
            >
              Animasi ON
            </button>
            <button
              type="button"
              onclick={() => onBulkUpdateEdges({ animated: undefined })}
              class="py-1 text-[11px] font-medium text-slate-700 hover:bg-white rounded-md cursor-pointer"
            >
              Animasi OFF
            </button>
          </div>
        </div>
      {/if}

      <!-- Align & Distribute (Multi-Select) -->
      {#if isMulti && movableSelectionCount >= 2 && onAlign && onDistribute}
        <div class="space-y-2 pb-1 border-b border-slate-100">
          <span class="block text-xs font-medium text-slate-700">Rata & Distribusi</span>
          <div class="grid grid-cols-6 gap-1">
            <button
              type="button"
              title="Rata Kiri"
              aria-label="Rata Kiri"
              onclick={() => onAlign('left')}
              class="h-8 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer"
            >
              <AlignStartVertical class="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Rata Tengah Horizontal"
              aria-label="Rata Tengah Horizontal"
              onclick={() => onAlign('center-x')}
              class="h-8 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer"
            >
              <AlignCenterVertical class="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Rata Kanan"
              aria-label="Rata Kanan"
              onclick={() => onAlign('right')}
              class="h-8 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer"
            >
              <AlignEndVertical class="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Rata Atas"
              aria-label="Rata Atas"
              onclick={() => onAlign('top')}
              class="h-8 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer"
            >
              <AlignStartHorizontal class="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Rata Tengah Vertikal"
              aria-label="Rata Tengah Vertikal"
              onclick={() => onAlign('center-y')}
              class="h-8 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer"
            >
              <AlignCenterHorizontal class="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Rata Bawah"
              aria-label="Rata Bawah"
              onclick={() => onAlign('bottom')}
              class="h-8 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer"
            >
              <AlignEndHorizontal class="w-3.5 h-3.5" />
            </button>
          </div>
          <div class="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              disabled={movableSelectionCount < 3}
              onclick={() => onDistribute('horizontal')}
              title="Samakan jarak horizontal (min. 3 elemen)"
              class="flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg cursor-pointer"
            >
              <AlignHorizontalSpaceBetween class="w-3.5 h-3.5" />
              <span>Jarak H</span>
            </button>
            <button
              type="button"
              disabled={movableSelectionCount < 3}
              onclick={() => onDistribute('vertical')}
              title="Samakan jarak vertikal (min. 3 elemen)"
              class="flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg cursor-pointer"
            >
              <AlignVerticalSpaceBetween class="w-3.5 h-3.5" />
              <span>Jarak V</span>
            </button>
          </div>
        </div>
      {/if}

      <!-- Color Theme Swatches -->
      <div class="space-y-2">
        <span class="block text-xs font-medium text-slate-700">Warna Sketsa</span>
        <div class="grid grid-cols-7 gap-1.5">
          {#each getColorThemeList(themeMode) as theme (theme.id)}
            {const isSelected = $derived(currentColor === theme.id)}
            <button
              type="button"
              title={theme.label}
              onclick={() => handleColorSelect(theme.id)}
              aria-label={`Pilih warna ${theme.label}`}
              class={`h-7 rounded-md border transition-transform cursor-pointer flex items-center justify-center ${
                isSelected ? 'ring-2 ring-indigo-600 ring-offset-1 scale-105' : 'hover:scale-105'
              }`}
              style={`background-color: ${theme.fill}; border-color: ${theme.stroke};`}
            >
              <span class="w-2.5 h-2.5 rounded-full" style={`background-color: ${theme.stroke};`}></span>
            </button>
          {/each}
        </div>
      </div>

      <!-- Layering, Style Copy/Paste, Lock -->
      <div class="space-y-2 pt-1 border-t border-slate-100">
        <span class="block text-xs font-medium text-slate-700">Urutan & Gaya</span>
        <div class="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onclick={() => onReorder('front')}
            class="flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg cursor-pointer"
          >
            <ArrowUpToLine class="w-3.5 h-3.5" />
            <span>Ke Depan</span>
          </button>
          <button
            type="button"
            onclick={() => onReorder('back')}
            class="flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg cursor-pointer"
          >
            <ArrowDownToLine class="w-3.5 h-3.5" />
            <span>Ke Belakang</span>
          </button>
          <button
            type="button"
            onclick={onCopyStyle}
            class="flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg cursor-pointer"
          >
            <Paintbrush class="w-3.5 h-3.5" />
            <span>Salin Gaya</span>
          </button>
          <button
            type="button"
            disabled={!hasCopiedStyle}
            onclick={onPasteStyle}
            class="flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg cursor-pointer"
          >
            <Paintbrush class="w-3.5 h-3.5" />
            <span>Tempel Gaya</span>
          </button>
        </div>

        {#if !selectedEdge}
          <button
            type="button"
            onclick={onToggleLock}
            class={`w-full flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium border rounded-lg cursor-pointer transition-colors ${
              isSelectionLocked
                ? 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {#if isSelectionLocked}
              <LockOpen class="w-3.5 h-3.5" />
            {:else}
              <Lock class="w-3.5 h-3.5" />
            {/if}
            <span>{isSelectionLocked ? 'Buka Kunci Posisi' : 'Kunci Posisi'}</span>
          </button>
        {/if}
      </div>
    </div>

    <!-- Footer Actions -->
    <div class="p-4 border-t border-slate-200 flex items-center gap-2">
      {#if canDuplicate}
        <button
          type="button"
          onclick={onDuplicateSelected}
          class="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
        >
          <Copy class="w-3.5 h-3.5" />
          <span>Duplikat</span>
        </button>
      {/if}
      <button
        type="button"
        onclick={onDeleteSelected}
        class="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-rose-700 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
      >
        <Trash2 class="w-3.5 h-3.5" />
        <span>Hapus</span>
      </button>
    </div>
  </aside>
{/if}
