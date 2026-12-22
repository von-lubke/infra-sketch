<script lang="ts">
  import ChevronLeft from '@lucide/svelte/icons/chevron-left';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import PanelLeftClose from '@lucide/svelte/icons/panel-left-close';
  import PanelLeftOpen from '@lucide/svelte/icons/panel-left-open';
  import Search from '@lucide/svelte/icons/search';
  import SquareDashed from '@lucide/svelte/icons/square-dashed';
  import StickyNote from '@lucide/svelte/icons/sticky-note';
  import X from '@lucide/svelte/icons/x';
  import { onDestroy } from 'svelte';
  import {
    CATALOG_COMPONENTS,
    CATALOG_GROUPS,
    PROVIDER_LABELS,
    getColorTheme,
  } from '../data/catalog';
  import type { ThemeMode } from '../stores/theme';
  import type {
    CatalogComponent,
    CatalogGroup,
    DiagramDocument,
    Provider,
    Selection,
    SelectionItem,
  } from '../types/diagram';
  import { nonPassiveWheel } from '../utils/domActions';
  import InfraIcon from './InfraIcon.svelte';
  import LayersPanel from './LayersPanel.svelte';
  import StencilPanel from './StencilPanel.svelte';
  import type { Stencil } from '../stores/stencilStorage';

  interface Props {
    collapsed: boolean;
    doc?: DiagramDocument;
    selection?: Selection;
    onToggleCollapse: () => void;
    onQuickAddNode: (component: CatalogComponent) => void;
    onQuickAddGroup: (group: CatalogGroup) => void;
    onQuickAddText: (variant: 'note' | 'text') => void;
    onSelectLayerItem?: (item: SelectionItem, additive: boolean) => void;
    onFocusLayerItem?: (kind: 'group' | 'node' | 'text', id: string) => void;
    onFocusLayerEdge?: (edgeId: string) => void;
    onToggleGroupCollapse?: (groupId: string) => void;
    onToggleItemLock?: (kind: 'group' | 'node' | 'text', id: string) => void;
    onReparentItem?: (
      kind: 'group' | 'node' | 'text',
      id: string,
      targetParentId: string | undefined
    ) => void;
    stencils?: Stencil[];
    onSaveStencil?: (name: string) => boolean;
    onInsertStencil?: (id: string) => void;
    onRenameStencil?: (id: string, name: string) => void;
    onDeleteStencil?: (id: string) => void;
    onExportStencils?: () => void;
    onImportStencils?: (file: File) => void;
    themeMode?: ThemeMode;
  }

  let {
    collapsed,
    doc,
    selection = [],
    onToggleCollapse,
    onQuickAddNode,
    onQuickAddGroup,
    onQuickAddText,
    onSelectLayerItem,
    onFocusLayerItem,
    onFocusLayerEdge,
    onToggleGroupCollapse,
    onToggleItemLock,
    onReparentItem,
    stencils = [],
    onSaveStencil,
    onInsertStencil,
    onRenameStencil,
    onDeleteStencil,
    onExportStencils,
    onImportStencils,
    themeMode = 'light',
  }: Props = $props();

  const PROVIDER_TABS: Array<Provider | 'all'> = [
    'all',
    'generic',
    'aws',
    'gcp',
    'azure',
    'k8s',
    'cloudflare',
  ];
  const GENERIC_COMPONENTS = CATALOG_COMPONENTS.filter((c) => c.provider === 'generic');
  const appVersion = __APP_VERSION__;

  interface RailTooltipState {
    label: string;
    sublabel?: string;
    top: number;
    left: number;
  }

  let sidebarMode = $state<'catalog' | 'layers' | 'stencils'>('catalog');
  let search = $state('');
  let activeProvider = $state<Provider | 'all'>('all');
  const layerCount = $derived(
    doc ? doc.groups.length + doc.nodes.length + doc.texts.length + doc.edges.length : 0
  );
  let canScrollLeft = $state(false);
  let canScrollRight = $state(false);
  let isDraggingTabs = $state(false);
  let railTooltip = $state<RailTooltipState | null>(null);

  function showRailTooltip(el: HTMLElement, label: string, sublabel?: string) {
    const rect = el.getBoundingClientRect();
    railTooltip = {
      label,
      sublabel,
      top: rect.top + rect.height / 2,
      left: rect.right + 10,
    };
  }

  function hideRailTooltip() {
    railTooltip = null;
  }

  $effect(() => {
    if (!collapsed) {
      railTooltip = null;
    }
  });

  let tabsScrollEl: HTMLDivElement | null = $state(null);
  let dragState = {
    active: false,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
  };
  let suppressTabClick = false;
  let resetSuppressTimer: number | null = null;
  let windowDragCleanup: (() => void) | null = null;

  function updateScrollIndicators() {
    const el = tabsScrollEl;
    if (!el) {
      canScrollLeft = false;
      canScrollRight = false;
      return;
    }
    const maxScroll = el.scrollWidth - el.clientWidth;
    canScrollLeft = el.scrollLeft > 2;
    canScrollRight = maxScroll - el.scrollLeft > 2;
  }

  $effect(() => {
    if (collapsed) return;
    const el = tabsScrollEl;
    if (!el) return;

    updateScrollIndicators();

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => updateScrollIndicators());
      observer.observe(el);
    }
    window.addEventListener('resize', updateScrollIndicators);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateScrollIndicators);
    };
  });

  onDestroy(() => {
    windowDragCleanup?.();
    if (resetSuppressTimer !== null) {
      window.clearTimeout(resetSuppressTimer);
    }
  });

  function handleTabsWheel(e: WheelEvent) {
    const el = tabsScrollEl;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && e.deltaY !== 0) {
      e.preventDefault();
      el.scrollLeft += e.deltaY;
      updateScrollIndicators();
    }
  }

  function handleTabsPointerDown(e: PointerEvent) {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const el = tabsScrollEl;
    if (!el || el.scrollWidth <= el.clientWidth) return;

    windowDragCleanup?.();
    dragState = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      moved: false,
    };

    const onPointerMove = (moveEvent: PointerEvent) => {
      if (!dragState.active) return;
      const dx = moveEvent.clientX - dragState.startX;
      if (!dragState.moved && Math.abs(dx) > 4) {
        dragState.moved = true;
        isDraggingTabs = true;
      }
      if (dragState.moved) {
        el.scrollLeft = dragState.startScrollLeft - dx;
        updateScrollIndicators();
      }
    };

    const cleanupListeners = () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      windowDragCleanup = null;
    };

    const onPointerUp = () => {
      cleanupListeners();
      const wasMoved = dragState.moved;
      dragState.active = false;
      dragState.moved = false;
      isDraggingTabs = false;

      if (wasMoved) {
        suppressTabClick = true;
        if (resetSuppressTimer !== null) {
          window.clearTimeout(resetSuppressTimer);
        }
        resetSuppressTimer = window.setTimeout(() => {
          suppressTabClick = false;
          resetSuppressTimer = null;
        }, 0);
      }
    };

    windowDragCleanup = cleanupListeners;
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
  }

  function handleTabsClickCapture(e: MouseEvent) {
    if (!suppressTabClick) return;
    e.preventDefault();
    e.stopPropagation();
    suppressTabClick = false;
  }

  function scrollTabsBy(delta: number) {
    const el = tabsScrollEl;
    if (!el) return;
    if (typeof el.scrollBy === 'function') {
      el.scrollBy({ left: delta, behavior: 'smooth' });
    } else {
      el.scrollLeft += delta;
      updateScrollIndicators();
    }
  }

  function handleSelectProvider(prov: Provider | 'all') {
    activeProvider = prov;
    const tabEl = tabsScrollEl?.querySelector<HTMLButtonElement>(`[data-provider="${prov}"]`);
    if (tabEl && typeof tabEl.scrollIntoView === 'function') {
      tabEl.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
    }
  }

  const filteredComponents = $derived.by(() => {
    const q = search.trim().toLowerCase();
    return CATALOG_COMPONENTS.filter((item) => {
      if (activeProvider !== 'all' && item.provider !== activeProvider) return false;
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        item.defaultSublabel.toLowerCase().includes(q) ||
        item.provider.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  });

  const filteredGroups = $derived.by(() => {
    const q = search.trim().toLowerCase();
    return CATALOG_GROUPS.filter((g) => {
      if (activeProvider === 'k8s' && g.provider !== 'k8s') return false;
      if (activeProvider !== 'all' && activeProvider !== 'k8s' && g.provider) return false;
      if (!q) return true;
      return (
        g.label.toLowerCase().includes(q) ||
        g.defaultMeta.toLowerCase().includes(q) ||
        g.kind.toLowerCase().includes(q) ||
        (g.provider ?? '').toLowerCase().includes(q)
      );
    });
  });

  function handleDragStartNode(e: DragEvent, component: CatalogComponent) {
    if (!e.dataTransfer) return;
    e.dataTransfer.setData('application/infrasketch-item', JSON.stringify({ itemKind: 'node', id: component.id }));
    e.dataTransfer.effectAllowed = 'copy';
  }

  function handleDragStartGroup(e: DragEvent, group: CatalogGroup) {
    if (!e.dataTransfer) return;
    e.dataTransfer.setData('application/infrasketch-item', JSON.stringify({ itemKind: 'group', kind: group.kind }));
    e.dataTransfer.effectAllowed = 'copy';
  }

  function handleDragStartText(e: DragEvent, variant: 'note' | 'text') {
    if (!e.dataTransfer) return;
    e.dataTransfer.setData('application/infrasketch-item', JSON.stringify({ itemKind: 'text', variant }));
    e.dataTransfer.effectAllowed = 'copy';
  }
</script>

{#if collapsed}
  <aside
    aria-label="Pintasan komponen generik dan anotasi"
    class="w-[52px] shrink-0 bg-white border-r border-slate-200 flex flex-col items-center py-2.5 px-1.5 h-full z-20"
  >
    <button
      type="button"
      onclick={onToggleCollapse}
      onmouseenter={(e) => showRailTooltip(e.currentTarget, 'Buka Sidebar Katalog')}
      onmouseleave={hideRailTooltip}
      onfocus={(e) => showRailTooltip(e.currentTarget, 'Buka Sidebar Katalog')}
      onblur={hideRailTooltip}
      title="Buka Sidebar Katalog"
      aria-label="Buka sidebar katalog"
      class="w-9 h-9 shrink-0 flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
    >
      <PanelLeftOpen class="w-4 h-4" />
    </button>

    <div class="w-6 h-px bg-slate-200 my-2 shrink-0" aria-hidden="true"></div>

    <div
      onscroll={hideRailTooltip}
      class="flex-1 w-full overflow-y-auto scrollbar-none flex flex-col items-center gap-1.5 pb-2"
    >
      {#each GENERIC_COMPONENTS as comp (comp.id)}
        {const theme = $derived(getColorTheme(comp.colorTheme, themeMode))}
        <button
          type="button"
          draggable={true}
          ondragstart={(e) => {
            hideRailTooltip();
            handleDragStartNode(e, comp);
          }}
          onclick={() => onQuickAddNode(comp)}
          onmouseenter={(e) => showRailTooltip(e.currentTarget, comp.label, comp.defaultSublabel)}
          onmouseleave={hideRailTooltip}
          onfocus={(e) => showRailTooltip(e.currentTarget, comp.label, comp.defaultSublabel)}
          onblur={hideRailTooltip}
          title={`${comp.label} — ${comp.defaultSublabel}`}
          aria-label={comp.label}
          class="w-9 h-9 shrink-0 rounded-lg border border-transparent hover:border-slate-200 flex items-center justify-center transition-all cursor-grab active:cursor-grabbing hover:scale-105"
          style={`background-color: ${theme.iconBg}; color: ${theme.iconColor};`}
        >
          <InfraIcon iconKey={comp.iconKey} size={16} />
        </button>
      {/each}

      <div class="w-6 h-px bg-slate-200 my-1 shrink-0" aria-hidden="true"></div>

      <button
        type="button"
        draggable={true}
        ondragstart={(e) => {
          hideRailTooltip();
          handleDragStartText(e, 'note');
        }}
        onclick={() => onQuickAddText('note')}
        onmouseenter={(e) => showRailTooltip(e.currentTarget, 'Sticky Note', 'Catatan sketsa')}
        onmouseleave={hideRailTooltip}
        onfocus={(e) => showRailTooltip(e.currentTarget, 'Sticky Note', 'Catatan sketsa')}
        onblur={hideRailTooltip}
        title="Sticky Note"
        aria-label="Sticky Note"
        class="w-9 h-9 shrink-0 rounded-lg border border-amber-200/80 bg-amber-100 text-amber-700 hover:border-amber-400 flex items-center justify-center transition-all cursor-grab active:cursor-grabbing hover:scale-105"
      >
        <StickyNote class="w-4 h-4" />
      </button>

      <button
        type="button"
        draggable={true}
        ondragstart={(e) => {
          hideRailTooltip();
          handleDragStartText(e, 'text');
        }}
        onclick={() => onQuickAddText('text')}
        onmouseenter={(e) => showRailTooltip(e.currentTarget, 'Teks Bebas', 'Judul / Legenda')}
        onmouseleave={hideRailTooltip}
        onfocus={(e) => showRailTooltip(e.currentTarget, 'Teks Bebas', 'Judul / Legenda')}
        onblur={hideRailTooltip}
        title="Teks Bebas"
        aria-label="Teks Bebas"
        class="w-9 h-9 shrink-0 rounded-lg border border-slate-200 bg-slate-100 text-slate-700 hover:border-indigo-400 hover:text-slate-900 font-bold text-xs flex items-center justify-center transition-all cursor-grab active:cursor-grabbing hover:scale-105"
      >
        T
      </button>
    </div>
  </aside>

  {#if railTooltip}
    <div
      role="tooltip"
      style={`top: ${railTooltip.top}px; left: ${railTooltip.left}px;`}
      class="fixed -translate-y-1/2 z-50 pointer-events-none px-2.5 py-1.5 rounded-lg bg-slate-900 text-white shadow-lg border border-slate-800 whitespace-nowrap"
    >
      <div class="text-xs font-medium leading-tight">{railTooltip.label}</div>
      {#if railTooltip.sublabel}
        <div class="text-[10px] text-slate-300 leading-tight mt-0.5">{railTooltip.sublabel}</div>
      {/if}
    </div>
  {/if}
{:else}
  <aside class="w-[264px] shrink-0 bg-white border-r border-slate-200 flex flex-col h-full z-20">
    <!-- Top Header + Optional Catalog/Layers Switcher -->
    <div class="px-4 pt-3.5 pb-3 border-b border-slate-200 space-y-3">
      <div class="flex items-center justify-between gap-2">
        {#if doc}
          <div class="flex-1 grid grid-cols-3 gap-0.5 p-0.5 bg-slate-100 rounded-lg">
            <button
              type="button"
              aria-pressed={sidebarMode === 'catalog'}
              onclick={() => (sidebarMode = 'catalog')}
              class={`flex items-center justify-center gap-1 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                sidebarMode === 'catalog'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>Katalog</span>
            </button>
            <button
              type="button"
              aria-pressed={sidebarMode === 'layers'}
              onclick={() => (sidebarMode = 'layers')}
              class={`flex items-center justify-center gap-1 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                sidebarMode === 'layers'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>Layers</span>
              <span class="text-[10px] font-mono text-slate-400 tabular-nums">{layerCount}</span>
            </button>
            <button
              type="button"
              aria-pressed={sidebarMode === 'stencils'}
              onclick={() => (sidebarMode = 'stencils')}
              class={`flex items-center justify-center gap-1 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                sidebarMode === 'stencils'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>Stensil</span>
            </button>
          </div>
        {:else}
          <span class="text-xs font-semibold text-slate-800">Katalog Komponen</span>
        {/if}
        <button
          type="button"
          onclick={onToggleCollapse}
          title="Sembunyikan Sidebar"
          aria-label="Sembunyikan sidebar katalog"
          class="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors cursor-pointer shrink-0"
        >
          <PanelLeftClose class="w-4 h-4" />
        </button>
      </div>

      {#if sidebarMode === 'catalog' || !doc}
      <div class="relative">
        <Search class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          bind:value={search}
          placeholder="Cari komponen cloud..."
          class="w-full pl-8 pr-7 py-2 text-xs text-slate-900 placeholder:text-slate-400 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white transition-colors"
        />
        {#if search}
          <button
            type="button"
            onclick={() => (search = '')}
            aria-label="Hapus pencarian"
            class="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        {/if}
      </div>

      <!-- Provider Tabs - Single Row Horizontally Slidable -->
      <div class="relative bg-slate-100 rounded-lg p-1">
        <div
          bind:this={tabsScrollEl}
          {@attach nonPassiveWheel(handleTabsWheel)}
          role="tablist"
          tabindex={-1}
          aria-label="Filter provider komponen"
          onscroll={updateScrollIndicators}
          onpointerdown={handleTabsPointerDown}
          onclickcapture={handleTabsClickCapture}
          class={`flex items-center gap-1 flex-nowrap overflow-x-auto scrollbar-none scroll-px-6 select-none touch-pan-x ${
            isDraggingTabs ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {#each PROVIDER_TABS as prov (prov)}
            {const active = $derived(activeProvider === prov)}
            <button
              data-provider={prov}
              type="button"
              role="tab"
              aria-selected={active}
              onclick={() => handleSelectProvider(prov)}
              class={`shrink-0 px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                isDraggingTabs ? 'cursor-grabbing' : 'cursor-pointer'
              } ${
                active
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {PROVIDER_LABELS[prov]}
            </button>
          {/each}
        </div>

        {#if canScrollLeft}
          <div class="pointer-events-none absolute left-1 top-1 bottom-1 flex items-center pr-3 bg-gradient-to-r from-slate-100 via-slate-100/95 to-transparent rounded-l-md">
            <button
              type="button"
              onpointerdown={(e) => e.stopPropagation()}
              onclick={() => scrollTabsBy(-110)}
              title="Geser tab ke kiri"
              aria-label="Geser tab ke kiri"
              class="pointer-events-auto h-full px-0.5 flex items-center text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <ChevronLeft class="w-3.5 h-3.5" />
            </button>
          </div>
        {/if}

        {#if canScrollRight}
          <div class="pointer-events-none absolute right-1 top-1 bottom-1 flex items-center pl-3 bg-gradient-to-l from-slate-100 via-slate-100/95 to-transparent rounded-r-md">
            <button
              type="button"
              onpointerdown={(e) => e.stopPropagation()}
              onclick={() => scrollTabsBy(110)}
              title="Geser tab ke kanan"
              aria-label="Geser tab ke kanan"
              class="pointer-events-auto h-full px-0.5 flex items-center text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <ChevronRight class="w-3.5 h-3.5" />
            </button>
          </div>
        {/if}
      </div>
      {/if}
    </div>

    {#if sidebarMode === 'stencils' && doc && onSaveStencil && onInsertStencil && onRenameStencil && onDeleteStencil}
      <StencilPanel
        {stencils}
        {selection}
        onSaveSelection={onSaveStencil}
        onInsert={onInsertStencil}
        onRename={onRenameStencil}
        onDelete={onDeleteStencil}
        {onExportStencils}
        {onImportStencils}
      />
    {:else if sidebarMode === 'layers' && doc && onSelectLayerItem && onFocusLayerItem && onToggleGroupCollapse && onToggleItemLock && onReparentItem}
      <LayersPanel
        {doc}
        {selection}
        {themeMode}
        onSelectItem={onSelectLayerItem}
        onFocusItem={onFocusLayerItem}
        onFocusEdge={onFocusLayerEdge}
        {onToggleGroupCollapse}
        {onToggleItemLock}
        {onReparentItem}
      />
    {:else}
    <!-- Scrollable Component Catalog -->
    <div class="flex-1 overflow-y-auto p-4 space-y-5">
      <!-- Container Groups -->
      {#if filteredGroups.length > 0}
        <section>
          <div class="flex items-center justify-between mb-2.5">
            <h2 class="text-xs font-semibold text-slate-700">Container Grup</h2>
            <span class="text-[11px] text-slate-400 tabular-nums">{filteredGroups.length}</span>
          </div>
          <div class="grid grid-cols-2 gap-2">
            {#each filteredGroups as group (group.kind)}
              {const theme = $derived(getColorTheme(group.colorTheme, themeMode))}
              <button
                type="button"
                draggable={true}
                ondragstart={(e) => handleDragStartGroup(e, group)}
                onclick={() => onQuickAddGroup(group)}
                title={`Seret atau klik untuk menambah ${group.label}`}
                class="group flex flex-col items-start gap-1.5 p-2.5 rounded-lg border border-dashed border-slate-300 hover:border-indigo-400 hover:bg-slate-50/90 text-left transition-colors cursor-grab active:cursor-grabbing"
              >
                <div class="flex items-center justify-between w-full">
                  <div
                    class="w-7 h-7 rounded-md flex items-center justify-center shrink-0"
                    style={`background-color: ${theme.iconBg}; color: ${theme.iconColor};`}
                  >
                    {#if group.iconKey}
                      <InfraIcon iconKey={group.iconKey} size={16} />
                    {:else}
                      <SquareDashed class="w-4 h-4" />
                    {/if}
                  </div>
                  {#if group.provider}
                    <span class="text-[10px] text-slate-400 font-medium">
                      {PROVIDER_LABELS[group.provider]}
                    </span>
                  {/if}
                </div>
                <div class="min-w-0 w-full">
                  <div class="text-xs font-medium text-slate-800 truncate">{group.label}</div>
                  <div class="text-[10px] font-mono text-slate-400 truncate">{group.defaultMeta}</div>
                </div>
              </button>
            {/each}
          </div>
        </section>
      {/if}

      <!-- Sticky Note & Free Text -->
      {#if !search.trim()}
        <section>
          <div class="flex items-center justify-between mb-2.5">
            <h2 class="text-xs font-semibold text-slate-700">Anotasi</h2>
            <span class="text-[11px] text-slate-400 tabular-nums">2</span>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <button
              type="button"
              draggable={true}
              ondragstart={(e) => handleDragStartText(e, 'note')}
              onclick={() => onQuickAddText('note')}
              title="Seret atau klik untuk menambah Sticky Note"
              class="flex flex-col items-start gap-1.5 p-2.5 rounded-lg border border-amber-200 bg-amber-50/70 hover:border-amber-400 text-left transition-colors cursor-grab active:cursor-grabbing"
            >
              <div class="w-7 h-7 rounded-md flex items-center justify-center bg-amber-100 text-amber-700">
                <StickyNote class="w-4 h-4" />
              </div>
              <div class="min-w-0 w-full">
                <div class="text-xs font-medium text-slate-800 truncate">Sticky Note</div>
                <div class="text-[10px] text-slate-500 truncate">Catatan sketsa</div>
              </div>
            </button>

            <button
              type="button"
              draggable={true}
              ondragstart={(e) => handleDragStartText(e, 'text')}
              onclick={() => onQuickAddText('text')}
              title="Seret atau klik untuk menambah Teks Bebas"
              class="flex flex-col items-start gap-1.5 p-2.5 rounded-lg border border-slate-200 bg-white hover:border-indigo-400 text-left transition-colors cursor-grab active:cursor-grabbing"
            >
              <div class="w-7 h-7 rounded-md flex items-center justify-center bg-slate-100 text-slate-700 font-bold text-xs">
                T
              </div>
              <div class="min-w-0 w-full">
                <div class="text-xs font-medium text-slate-800 truncate">Teks Bebas</div>
                <div class="text-[10px] text-slate-500 truncate">Judul / Legenda</div>
              </div>
            </button>
          </div>
        </section>
      {/if}

      <!-- Cloud Components -->
      <section>
        <div class="flex items-center justify-between mb-2.5">
          <h2 class="text-xs font-semibold text-slate-700">Komponen Cloud</h2>
          <span class="text-[11px] text-slate-400 tabular-nums">{filteredComponents.length}</span>
        </div>

        {#if filteredComponents.length === 0}
          <div class="py-8 text-center">
            <p class="text-xs text-slate-500">Komponen tidak ditemukan.</p>
            <button
              type="button"
              onclick={() => {
                search = '';
                handleSelectProvider('all');
              }}
              class="mt-2 text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              Reset filter
            </button>
          </div>
        {:else}
          <div class="grid grid-cols-2 gap-2">
            {#each filteredComponents as comp (comp.id)}
              {const theme = $derived(getColorTheme(comp.colorTheme, themeMode))}
              <button
                type="button"
                draggable={true}
                ondragstart={(e) => handleDragStartNode(e, comp)}
                onclick={() => onQuickAddNode(comp)}
                title={`Seret atau klik untuk menambah ${comp.label}`}
                class="group flex flex-col items-start gap-1.5 p-2.5 rounded-lg border border-slate-200 bg-white hover:border-indigo-400 hover:bg-slate-50/80 text-left transition-colors cursor-grab active:cursor-grabbing"
              >
                <div class="flex items-center justify-between w-full">
                  <div
                    class="w-7 h-7 rounded-md flex items-center justify-center shrink-0"
                    style={`background-color: ${theme.iconBg}; color: ${theme.iconColor};`}
                  >
                    <InfraIcon iconKey={comp.iconKey} size={16} />
                  </div>
                  <span class="text-[10px] text-slate-400 font-medium">
                    {PROVIDER_LABELS[comp.provider]}
                  </span>
                </div>
                <div class="min-w-0 w-full">
                  <div class="text-xs font-medium text-slate-800 truncate">{comp.label}</div>
                  <div class="text-[10px] text-slate-400 truncate">{comp.defaultSublabel}</div>
                </div>
              </button>
            {/each}
          </div>
        {/if}
      </section>
    </div>
    {/if}

    <footer
      aria-label="Informasi versi aplikasi"
      class="shrink-0 px-4 py-1 border-t border-slate-200/70 flex items-center justify-between gap-2"
    >
      <span class="text-[10px] font-medium text-slate-500 leading-4 truncate">
        InfraSketch
      </span>
      <span class="text-[10px] font-mono text-slate-400 leading-4 tabular-nums shrink-0">
        v{appVersion}
      </span>
    </footer>
  </aside>
{/if}
