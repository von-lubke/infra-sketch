<script lang="ts">
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Eye from '@lucide/svelte/icons/eye';
  import EyeOff from '@lucide/svelte/icons/eye-off';
  import Lock from '@lucide/svelte/icons/lock';
  import LockOpen from '@lucide/svelte/icons/lock-open';
  import MoveUpRight from '@lucide/svelte/icons/move-up-right';
  import Search from '@lucide/svelte/icons/search';
  import StickyNote from '@lucide/svelte/icons/sticky-note';
  import X from '@lucide/svelte/icons/x';
  import { COLOR_THEMES, GROUP_STYLE_MAP, getColorTheme } from '../data/catalog';
  import type { ThemeMode } from '../stores/theme';
  import type {
    DiagramDocument,
    InfraEdge,
    InfraGroup,
    InfraNode,
    InfraText,
    Selection,
    SelectionItem,
  } from '../types/diagram';
  import { selectionHas, wouldCreateGroupCycle } from '../utils/diagramOps';
  import { normalizeStackCount } from '../utils/roughSvg';
  import InfraIcon from './InfraIcon.svelte';

  interface Props {
    doc: DiagramDocument;
    selection: Selection;
    onSelectItem: (item: SelectionItem, additive: boolean) => void;
    onFocusItem: (kind: 'group' | 'node' | 'text', id: string) => void;
    onFocusEdge?: (edgeId: string) => void;
    onToggleGroupCollapse: (groupId: string) => void;
    onToggleItemLock: (kind: 'group' | 'node' | 'text', id: string) => void;
    onReparentItem: (
      kind: 'group' | 'node' | 'text',
      id: string,
      targetParentId: string | undefined
    ) => void;
    themeMode?: ThemeMode;
  }

  let {
    doc,
    selection,
    onSelectItem,
    onFocusItem,
    onFocusEdge,
    onToggleGroupCollapse,
    onToggleItemLock,
    onReparentItem,
    themeMode = 'light',
  }: Props = $props();

  let query = $state('');
  let foldedTreeIds = $state<Set<string>>(new Set());
  let edgesSectionOpen = $state(false);
  let draggingItem = $state<{ kind: 'group' | 'node' | 'text'; id: string } | null>(null);
  let dropTargetId = $state<string | '__root__' | null>(null);

  const validGroupIds = $derived(new Set(doc.groups.map((g) => g.id)));
  const groupLabelById = $derived(new Map(doc.groups.map((g) => [g.id, g.label])));
  const nodeLabelById = $derived(new Map(doc.nodes.map((n) => [n.id, n.label])));

  const normalizedQuery = $derived(query.trim().toLowerCase());

  const totalCount = $derived(doc.groups.length + doc.nodes.length + doc.texts.length + doc.edges.length);

  function endpointLabel(id: string, kind: InfraEdge['sourceKind']): string {
    if (kind === 'group') return groupLabelById.get(id) ?? id;
    return nodeLabelById.get(id) ?? groupLabelById.get(id) ?? id;
  }

  const filteredEdges = $derived.by(() => {
    const q = normalizedQuery;
    if (!q) return doc.edges;
    return doc.edges.filter((edge) => {
      const src = endpointLabel(edge.sourceId, edge.sourceKind).toLowerCase();
      const tgt = endpointLabel(edge.targetId, edge.targetKind).toLowerCase();
      return edge.label.toLowerCase().includes(q) || src.includes(q) || tgt.includes(q);
    });
  });

  function childGroupsOf(parentId: string | undefined): InfraGroup[] {
    return doc.groups.filter((g) => {
      const pid = g.parentId && validGroupIds.has(g.parentId) ? g.parentId : undefined;
      return pid === parentId;
    });
  }

  function childNodesOf(parentId: string | undefined): InfraNode[] {
    return doc.nodes.filter((n) => {
      const pid = n.parentId && validGroupIds.has(n.parentId) ? n.parentId : undefined;
      return pid === parentId;
    });
  }

  function childTextsOf(parentId: string | undefined): InfraText[] {
    return doc.texts.filter((t) => {
      const pid = t.parentId && validGroupIds.has(t.parentId) ? t.parentId : undefined;
      return pid === parentId;
    });
  }

  function groupMatchesTree(group: InfraGroup, q: string): boolean {
    if (!q) return true;
    if (
      group.label.toLowerCase().includes(q) ||
      group.meta.toLowerCase().includes(q) ||
      group.kind.toLowerCase().includes(q)
    ) {
      return true;
    }
    if (childNodesOf(group.id).some((n) => nodeMatches(n, q))) return true;
    if (childTextsOf(group.id).some((t) => textMatches(t, q))) return true;
    return childGroupsOf(group.id).some((cg) => groupMatchesTree(cg, q));
  }

  function nodeMatches(node: InfraNode, q: string): boolean {
    if (!q) return true;
    return (
      node.label.toLowerCase().includes(q) ||
      node.sublabel.toLowerCase().includes(q) ||
      node.type.toLowerCase().includes(q)
    );
  }

  function textMatches(item: InfraText, q: string): boolean {
    if (!q) return true;
    return item.text.toLowerCase().includes(q);
  }

  function toggleTreeFold(groupId: string) {
    const next = new Set(foldedTreeIds);
    if (next.has(groupId)) next.delete(groupId);
    else next.add(groupId);
    foldedTreeIds = next;
  }

  function canDropOnGroup(targetGroupId: string): boolean {
    if (!draggingItem) return false;
    if (draggingItem.kind === 'group') {
      return !wouldCreateGroupCycle(doc, draggingItem.id, targetGroupId);
    }
    return true;
  }

  function handleDragStart(e: DragEvent, kind: 'group' | 'node' | 'text', id: string) {
    draggingItem = { kind, id };
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('application/infrasketch-layer', JSON.stringify({ kind, id }));
    }
  }

  function handleDragEnd() {
    draggingItem = null;
    dropTargetId = null;
  }

  function handleGroupDragOver(e: DragEvent, targetGroupId: string) {
    if (!canDropOnGroup(targetGroupId)) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
    dropTargetId = targetGroupId;
  }

  function handleGroupDrop(e: DragEvent, targetGroupId: string) {
    e.preventDefault();
    if (draggingItem && canDropOnGroup(targetGroupId)) {
      onReparentItem(draggingItem.kind, draggingItem.id, targetGroupId);
    }
    draggingItem = null;
    dropTargetId = null;
  }

  function handleRootDragOver(e: DragEvent) {
    if (!draggingItem) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
    dropTargetId = '__root__';
  }

  function handleRootDrop(e: DragEvent) {
    e.preventDefault();
    if (draggingItem) {
      onReparentItem(draggingItem.kind, draggingItem.id, undefined);
    }
    draggingItem = null;
    dropTargetId = null;
  }

  function layoutShort(layout: InfraGroup['layout']): string {
    if (layout === 'vstack') return 'V';
    if (layout === 'hstack') return 'H';
    if (layout === 'grid') return 'Grid';
    return '';
  }
</script>

{#snippet renderBranch(parentId: string | undefined, depth: number)}
  {const groups = $derived(childGroupsOf(parentId).filter((g) => groupMatchesTree(g, normalizedQuery)))}
  {const nodes = $derived(childNodesOf(parentId).filter((n) => nodeMatches(n, normalizedQuery)))}
  {const texts = $derived(childTextsOf(parentId).filter((t) => textMatches(t, normalizedQuery)))}

  {#each groups as grp (grp.id)}
    {const selected = $derived(selectionHas(selection, 'group', grp.id))}
    {const lightTheme = $derived(COLOR_THEMES[grp.colorTheme] ?? COLOR_THEMES.indigo)}
    {const theme = $derived(getColorTheme(grp.colorTheme, themeMode))}
    {const styleMeta = $derived(GROUP_STYLE_MAP[grp.kind] ?? GROUP_STYLE_MAP.vpc)}
    {const hasChildren =
      $derived(childGroupsOf(grp.id).length > 0 ||
      childNodesOf(grp.id).length > 0 ||
      childTextsOf(grp.id).length > 0)}
    {const isFolded = $derived(!normalizedQuery && foldedTreeIds.has(grp.id))}
    {const stack = $derived(normalizeStackCount(grp.stackCount))}
    {const lTag = $derived(layoutShort(grp.layout))}
    {const isDropTarget = $derived(dropTargetId === grp.id)}

    <div
      role="treeitem"
      tabindex={-1}
      aria-selected={selected}
      draggable={true}
      ondragstart={(e) => handleDragStart(e, 'group', grp.id)}
      ondragend={handleDragEnd}
      ondragover={(e) => handleGroupDragOver(e, grp.id)}
      ondragleave={() => {
        if (dropTargetId === grp.id) dropTargetId = null;
      }}
      ondrop={(e) => handleGroupDrop(e, grp.id)}
      style={`padding-left: ${depth * 14 + 6}px;`}
      class={`group flex items-center gap-1 pr-1.5 py-1 rounded-md text-xs transition-colors select-none ${
        isDropTarget
          ? 'bg-indigo-100 ring-1 ring-indigo-500'
          : selected
            ? 'bg-indigo-50 text-indigo-900'
            : 'text-slate-700 hover:bg-slate-100/80'
      }`}
    >
      <button
        type="button"
        aria-label={isFolded ? `Buka pohon ${grp.label}` : `Tutup pohon ${grp.label}`}
        onclick={(e) => {
          e.stopPropagation();
          if (hasChildren) toggleTreeFold(grp.id);
        }}
        class={`w-4 h-4 shrink-0 flex items-center justify-center rounded text-slate-400 hover:text-slate-700 ${
          hasChildren ? 'cursor-pointer' : 'opacity-25 cursor-default'
        }`}
      >
        {#if isFolded}
          <ChevronRight class="w-3 h-3" />
        {:else}
          <ChevronDown class="w-3 h-3" />
        {/if}
      </button>

      <button
        type="button"
        onclick={(e) => onSelectItem({ kind: 'group', id: grp.id }, e.shiftKey)}
        ondblclick={() => onFocusItem('group', grp.id)}
        class="flex-1 min-w-0 flex items-center gap-1.5 text-left cursor-pointer"
        title={`${grp.label}${grp.meta ? ` · ${grp.meta}` : ''} (double-klik fokus)`}
      >
        <span
          class="w-4 h-4 rounded flex items-center justify-center shrink-0"
          style={`background-color: ${theme.iconBg}; color: ${theme.iconColor};`}
        >
          <InfraIcon iconKey={styleMeta.iconKey} size={11} />
        </span>
        <span class="truncate font-medium">{grp.label}</span>
        {#if lTag}
          <span class="px-1 py-0.2 rounded bg-slate-100 border border-slate-200 text-[9px] font-mono text-slate-500 shrink-0">
            {lTag}
          </span>
        {/if}
        {#if stack > 1}
          <span
            class="px-1 rounded-full text-[9px] font-mono font-semibold text-white shrink-0"
            style={`background-color: ${lightTheme.stroke};`}
          >
            ×{stack}
          </span>
        {/if}
      </button>

      <button
        type="button"
        title={grp.collapsed ? 'Buka lipatan di kanvas' : 'Lipat di kanvas'}
        aria-label={grp.collapsed ? `Buka lipatan ${grp.label}` : `Lipat ${grp.label}`}
        onclick={(e) => {
          e.stopPropagation();
          onToggleGroupCollapse(grp.id);
        }}
        class={`p-0.5 rounded transition-opacity cursor-pointer shrink-0 ${
          grp.collapsed
            ? 'text-indigo-600 bg-indigo-100/80 opacity-100'
            : 'text-slate-400 hover:text-slate-700 opacity-0 group-hover:opacity-100 focus:opacity-100'
        }`}
      >
        {#if grp.collapsed}
          <EyeOff class="w-3 h-3" />
        {:else}
          <Eye class="w-3 h-3" />
        {/if}
      </button>

      <button
        type="button"
        title={grp.locked ? 'Buka kunci' : 'Kunci posisi'}
        aria-label={grp.locked ? `Buka kunci ${grp.label}` : `Kunci ${grp.label}`}
        onclick={(e) => {
          e.stopPropagation();
          onToggleItemLock('group', grp.id);
        }}
        class={`p-0.5 rounded transition-opacity cursor-pointer shrink-0 ${
          grp.locked
            ? 'text-amber-600 opacity-100'
            : 'text-slate-400 hover:text-slate-700 opacity-0 group-hover:opacity-100 focus:opacity-100'
        }`}
      >
        {#if grp.locked}
          <Lock class="w-3 h-3" />
        {:else}
          <LockOpen class="w-3 h-3" />
        {/if}
      </button>
    </div>

    {#if !isFolded}
      {@render renderBranch(grp.id, depth + 1)}
    {/if}
  {/each}

  {#each nodes as node (node.id)}
    {const selected = $derived(selectionHas(selection, 'node', node.id))}
    {const lightTheme = $derived(COLOR_THEMES[node.colorTheme] ?? COLOR_THEMES.slate)}
    {const theme = $derived(getColorTheme(node.colorTheme, themeMode))}
    {const stack = $derived(normalizeStackCount(node.stackCount))}
    <div
      role="treeitem"
      tabindex={-1}
      aria-selected={selected}
      draggable={true}
      ondragstart={(e) => handleDragStart(e, 'node', node.id)}
      ondragend={handleDragEnd}
      style={`padding-left: ${depth * 14 + 22}px;`}
      class={`group flex items-center gap-1 pr-1.5 py-1 rounded-md text-xs transition-colors select-none ${
        selected ? 'bg-indigo-50 text-indigo-900' : 'text-slate-700 hover:bg-slate-100/80'
      }`}
    >
      <button
        type="button"
        onclick={(e) => onSelectItem({ kind: 'node', id: node.id }, e.shiftKey)}
        ondblclick={() => onFocusItem('node', node.id)}
        class="flex-1 min-w-0 flex items-center gap-1.5 text-left cursor-pointer"
        title={`${node.label}${node.sublabel ? ` — ${node.sublabel}` : ''} (double-klik fokus)`}
      >
        <span
          class="w-4 h-4 rounded flex items-center justify-center shrink-0"
          style={`background-color: ${theme.iconBg}; color: ${theme.iconColor};`}
        >
          <InfraIcon iconKey={node.iconKey} size={11} />
        </span>
        <span class="truncate">{node.label}</span>
        {#if stack > 1}
          <span
            class="px-1 rounded-full text-[9px] font-mono font-semibold text-white shrink-0"
            style={`background-color: ${lightTheme.stroke};`}
          >
            ×{stack}
          </span>
        {/if}
      </button>

      <button
        type="button"
        title={node.locked ? 'Buka kunci' : 'Kunci posisi'}
        aria-label={node.locked ? `Buka kunci ${node.label}` : `Kunci ${node.label}`}
        onclick={(e) => {
          e.stopPropagation();
          onToggleItemLock('node', node.id);
        }}
        class={`p-0.5 rounded transition-opacity cursor-pointer shrink-0 ${
          node.locked
            ? 'text-amber-600 opacity-100'
            : 'text-slate-400 hover:text-slate-700 opacity-0 group-hover:opacity-100 focus:opacity-100'
        }`}
      >
        {#if node.locked}
          <Lock class="w-3 h-3" />
        {:else}
          <LockOpen class="w-3 h-3" />
        {/if}
      </button>
    </div>
  {/each}

  {#each texts as item (item.id)}
    {const selected = $derived(selectionHas(selection, 'text', item.id))}
    {const firstLine = $derived(item.text.split('\n')[0]?.trim() || 'Catatan')}
    <div
      role="treeitem"
      tabindex={-1}
      aria-selected={selected}
      draggable={true}
      ondragstart={(e) => handleDragStart(e, 'text', item.id)}
      ondragend={handleDragEnd}
      style={`padding-left: ${depth * 14 + 22}px;`}
      class={`group flex items-center gap-1 pr-1.5 py-1 rounded-md text-xs transition-colors select-none ${
        selected ? 'bg-indigo-50 text-indigo-900' : 'text-slate-600 hover:bg-slate-100/80'
      }`}
    >
      <button
        type="button"
        onclick={(e) => onSelectItem({ kind: 'text', id: item.id }, e.shiftKey)}
        ondblclick={() => onFocusItem('text', item.id)}
        class="flex-1 min-w-0 flex items-center gap-1.5 text-left cursor-pointer"
        title={`${firstLine} (double-klik fokus)`}
      >
        <span class="w-4 h-4 rounded flex items-center justify-center shrink-0 bg-amber-100 text-amber-700 text-[10px] font-bold">
          {#if item.variant === 'note'}
            <StickyNote class="w-2.5 h-2.5" />
          {:else}
            T
          {/if}
        </span>
        <span class="truncate">{firstLine}</span>
      </button>

      <button
        type="button"
        title={item.locked ? 'Buka kunci' : 'Kunci posisi'}
        aria-label={item.locked ? `Buka kunci ${firstLine}` : `Kunci ${firstLine}`}
        onclick={(e) => {
          e.stopPropagation();
          onToggleItemLock('text', item.id);
        }}
        class={`p-0.5 rounded transition-opacity cursor-pointer shrink-0 ${
          item.locked
            ? 'text-amber-600 opacity-100'
            : 'text-slate-400 hover:text-slate-700 opacity-0 group-hover:opacity-100 focus:opacity-100'
        }`}
      >
        {#if item.locked}
          <Lock class="w-3 h-3" />
        {:else}
          <LockOpen class="w-3 h-3" />
        {/if}
      </button>
    </div>
  {/each}
{/snippet}

<div class="flex-1 flex flex-col min-h-0">
  <div class="px-4 pt-3 pb-2.5 border-b border-slate-100 space-y-2">
    <div class="relative">
      <Search class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="text"
        bind:value={query}
        placeholder="Cari layer, pod, container..."
        class="w-full pl-8 pr-7 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white transition-colors"
      />
      {#if query}
        <button
          type="button"
          onclick={() => (query = '')}
          aria-label="Hapus pencarian layer"
          class="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
        >
          <X class="w-3.5 h-3.5" />
        </button>
      {/if}
    </div>
    <p class="text-[10px] text-slate-400 leading-tight">
      Seret layer ke atas container untuk memindahkan induk · Double-klik untuk fokus
    </p>
  </div>

  <div role="tree" aria-label="Hirarki Layer Diagram" class="flex-1 overflow-y-auto px-2 py-2 space-y-0.5">
    {#if draggingItem}
      <div
        role="region"
        aria-label="Area lepas ke Kanvas Utama"
        ondragover={handleRootDragOver}
        ondragleave={() => {
          if (dropTargetId === '__root__') dropTargetId = null;
        }}
        ondrop={handleRootDrop}
        class={`mb-1.5 px-2.5 py-1.5 rounded-lg border border-dashed text-[11px] text-center transition-colors ${
          dropTargetId === '__root__'
            ? 'border-indigo-500 bg-indigo-50 text-indigo-700 font-medium'
            : 'border-slate-300 bg-slate-50 text-slate-500'
        }`}
      >
        Lepas di sini untuk keluarkan ke Kanvas Utama (Root)
      </div>
    {/if}

    {#if totalCount === 0}
      <div class="py-10 px-3 text-center text-xs text-slate-400">
        Belum ada elemen di kanvas.
      </div>
    {:else}
      {@render renderBranch(undefined, 0)}

      {#if filteredEdges.length > 0}
        <div class="mt-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onclick={() => (edgesSectionOpen = !edgesSectionOpen)}
            class="w-full flex items-center gap-1.5 px-2 py-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800 rounded-md hover:bg-slate-100/70 cursor-pointer"
          >
            {#if edgesSectionOpen || normalizedQuery}
              <ChevronDown class="w-3 h-3" />
            {:else}
              <ChevronRight class="w-3 h-3" />
            {/if}
            <span>Konektor ({filteredEdges.length})</span>
          </button>

          {#if edgesSectionOpen || normalizedQuery}
            <div class="mt-0.5 space-y-0.5">
              {#each filteredEdges as edge (edge.id)}
                {const selected = $derived(selectionHas(selection, 'edge', edge.id))}
                {const srcName = $derived(endpointLabel(edge.sourceId, edge.sourceKind))}
                {const tgtName = $derived(endpointLabel(edge.targetId, edge.targetKind))}
                {const edgeTitle = $derived(edge.label.trim()
                  ? `${edge.label.trim()} · ${srcName} → ${tgtName}`
                  : `${srcName} → ${tgtName}`)}
                <button
                  type="button"
                  onclick={(e) => onSelectItem({ kind: 'edge', id: edge.id }, e.shiftKey)}
                  ondblclick={() => onFocusEdge?.(edge.id)}
                  title={`${edgeTitle} (double-klik fokus)`}
                  class={`w-full pl-5 pr-2 py-1 rounded-md text-xs flex items-center gap-1.5 text-left transition-colors cursor-pointer ${
                    selected ? 'bg-indigo-50 text-indigo-900' : 'text-slate-600 hover:bg-slate-100/80'
                  }`}
                >
                  <MoveUpRight class="w-3 h-3 shrink-0 text-slate-400" />
                  <span class="truncate">{edgeTitle}</span>
                </button>
              {/each}
            </div>
          {/if}
        </div>
      {/if}
    {/if}
  </div>
</div>
