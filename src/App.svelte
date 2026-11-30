<script lang="ts">
  import { onMount } from 'svelte';
  import CatalogSidebar from './components/CatalogSidebar.svelte';
  import Canvas from './components/canvas/Canvas.svelte';
  import ContextMenu from './components/ContextMenu.svelte';
  import ExportModal from './components/ExportModal.svelte';
  import Header from './components/Header.svelte';
  import InspectorPanel from './components/InspectorPanel.svelte';
  import ShortcutHelpModal from './components/ShortcutHelpModal.svelte';
  import { CATALOG_GROUPS } from './data/catalog';
  import { createEditorStore, STORAGE_KEY } from './stores/editor.svelte';

  const editor = createEditorStore();

  // Debounced auto-save to localStorage
  $effect(() => {
    const currentDoc = editor.doc;
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(currentDoc));
      } catch {
        // Ignore storage quota errors silently
      }
    }, 400);
    return () => window.clearTimeout(timer);
  });

  function flushSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(editor.doc));
    } catch {
      // Ignore
    }
  }

  onMount(() => {
    // Reveal scrollbars briefly while any container is actively scrolling
    const timers = new WeakMap<HTMLElement, number>();
    const onScroll = (e: Event) => {
      const target = e.target;
      if (!(target instanceof HTMLElement)) return;
      target.classList.add('is-scrolling');
      const prevTimer = timers.get(target);
      if (prevTimer) window.clearTimeout(prevTimer);
      const nextTimer = window.setTimeout(() => {
        target.classList.remove('is-scrolling');
        timers.delete(target);
      }, 900);
      timers.set(target, nextTimer);
    };
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });

    const rafId = window.requestAnimationFrame(() => {
      editor.fitToView(editor.doc);
    });

    return () => {
      document.removeEventListener('scroll', onScroll, { capture: true });
      window.cancelAnimationFrame(rafId);
    };
  });
</script>

<svelte:window onkeydown={editor.handleGlobalKeyDown} onbeforeunload={flushSave} />

<div class="h-screen w-screen flex flex-col overflow-hidden bg-slate-50 text-slate-900">
  <Header
    title={editor.doc.title}
    onTitleChange={(title) => editor.setDocument((prev) => ({ ...prev, title }))}
    onSelectTemplate={editor.selectTemplate}
    onImportJsonFile={editor.importJsonFile}
    onExportJson={editor.exportJson}
    onOpenExportModal={() => (editor.exportModalOpen = true)}
    hasElements={editor.hasElements}
  />

  <div class="relative z-0 flex-1 flex min-h-0 overflow-hidden">
    <CatalogSidebar
      collapsed={editor.sidebarCollapsed}
      onToggleCollapse={editor.toggleSidebar}
      onQuickAddNode={editor.quickAddNode}
      onQuickAddGroup={editor.quickAddGroup}
      onQuickAddText={editor.quickAddText}
    />

    <Canvas
      doc={editor.doc}
      viewport={editor.viewport}
      onViewportChange={editor.setViewport}
      toolMode={editor.toolMode}
      onToolModeChange={editor.setToolMode}
      selection={editor.selection}
      onSelectionChange={editor.setSelection}
      snapToGrid={editor.snapToGrid}
      onToggleSnapToGrid={editor.toggleSnapToGrid}
      canUndo={editor.canUndo}
      canRedo={editor.canRedo}
      onUndo={editor.undo}
      onRedo={editor.redo}
      onQuickAddVpc={() => editor.quickAddGroup(CATALOG_GROUPS[0])}
      onCreateTextAt={editor.addTextAt}
      onDropCatalogItem={editor.dropCatalogItem}
      onTransientDocument={editor.setTransient}
      onCommitDragMove={editor.commitDragMove}
      onCommitDocument={editor.commitBefore}
      onRevertTransient={editor.revertTransient}
      onDuplicateForDrag={editor.duplicateForDrag}
      onUpdateNodeLabel={(id, label) => editor.updateNode(id, { label })}
      onUpdateGroupLabel={(id, label) => editor.updateGroup(id, { label })}
      onUpdateEdgeLabel={(id, label) => editor.updateEdge(id, { label })}
      onUpdateTextContent={(id, text) => editor.updateText(id, { text })}
      onCreateEdge={editor.createEdge}
      onReconnectEdge={editor.reconnectEdge}
      onDeleteSelected={editor.deleteSelected}
      onClearCanvas={editor.clearCanvas}
      onFitToView={() => editor.fitToView(editor.doc)}
      onLoadStarterTemplate={editor.loadStarterTemplateById}
      onOpenShortcutHelp={() => (editor.shortcutHelpOpen = true)}
      onOpenContextMenu={(menu) => (editor.contextMenu = menu)}
      onContainerRef={editor.setCanvasContainer}
    />

    <InspectorPanel
      selection={editor.selection}
      selectedNode={editor.selectedNode}
      selectedGroup={editor.selectedGroup}
      selectedEdge={editor.selectedEdge}
      selectedText={editor.selectedText}
      hasCopiedStyle={Boolean(editor.copiedStyle)}
      isSelectionLocked={editor.isSelectionLocked}
      onUpdateNode={editor.updateNode}
      onUpdateGroup={editor.updateGroup}
      onUpdateEdge={editor.updateEdge}
      onUpdateText={editor.updateText}
      onBulkSetColor={editor.bulkSetColor}
      onReorder={editor.reorder}
      onToggleLock={editor.toggleLock}
      onCopyStyle={editor.copyStyle}
      onPasteStyle={editor.pasteStyle}
      onDuplicateSelected={editor.duplicateSelected}
      onDeleteSelected={editor.deleteSelected}
      onClose={() => editor.setSelection([])}
    />
  </div>

  <ExportModal
    open={editor.exportModalOpen}
    doc={editor.doc}
    selection={editor.selection}
    onClose={() => (editor.exportModalOpen = false)}
    onNotify={editor.showToast}
  />

  <ShortcutHelpModal
    open={editor.shortcutHelpOpen}
    onClose={() => (editor.shortcutHelpOpen = false)}
  />

  <ContextMenu
    menu={editor.contextMenu}
    hasSelection={editor.selection.length > 0}
    hasClipboard={Boolean(editor.clipboardFallback)}
    hasCopiedStyle={Boolean(editor.copiedStyle)}
    isLocked={editor.isSelectionLocked}
    onClose={() => (editor.contextMenu = null)}
    onCopy={editor.copy}
    onCut={editor.cut}
    onPasteAt={(wx, wy) => void editor.paste({ x: wx, y: wy })}
    onDuplicate={editor.duplicateSelected}
    onCopyStyle={editor.copyStyle}
    onPasteStyle={editor.pasteStyle}
    onBringFront={() => editor.reorder('front')}
    onSendBack={() => editor.reorder('back')}
    onToggleLock={editor.toggleLock}
    onSelectAll={editor.selectAll}
    onFitToView={() => editor.fitToView(editor.doc)}
    onDelete={editor.deleteSelected}
  />

  {#if editor.toast}
    {#key editor.toast.id}
      <div
        role="status"
        aria-live="polite"
        class={`fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl text-xs font-medium shadow-lg border transition-opacity ${
          editor.toast.tone === 'error'
            ? 'bg-rose-600 text-white border-rose-700'
            : 'bg-slate-900 text-white border-slate-800'
        }`}
      >
        {editor.toast.text}
      </div>
    {/key}
  {/if}
</div>
