<script lang="ts">
  import { onMount } from 'svelte';
  import CatalogSidebar from './components/CatalogSidebar.svelte';
  import Canvas from './components/canvas/Canvas.svelte';
  import CommandPaletteModal from './components/CommandPaletteModal.svelte';
  import ContextMenu from './components/ContextMenu.svelte';
  import DiagramLibraryDrawer from './components/DiagramLibraryDrawer.svelte';
  import ExportModal from './components/ExportModal.svelte';
  import Header from './components/Header.svelte';
  import InspectorPanel from './components/InspectorPanel.svelte';
  import ShortcutHelpModal from './components/ShortcutHelpModal.svelte';
  import YamlImportModal from './components/YamlImportModal.svelte';
  import { CATALOG_GROUPS } from './data/catalog';
  import { createEditorStore } from './stores/editor.svelte';

  const editor = createEditorStore();

  // Debounced auto-save to IndexedDB library + localStorage cache
  $effect(() => {
    void editor.doc;
    void editor.activeDiagramId;
    if (!editor.libraryReady) return;
    const timer = window.setTimeout(() => {
      void editor.persistActiveDiagram();
    }, 450);
    return () => window.clearTimeout(timer);
  });

  onMount(() => {
    void editor.initLibrary();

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

<svelte:window onkeydown={editor.handleGlobalKeyDown} onbeforeunload={editor.flushSyncSave} />

<div class="h-screen w-screen flex flex-col overflow-hidden bg-slate-50 dark:bg-[#131924] text-slate-900">
  <Header
    title={editor.doc.title}
    libraryRecords={editor.libraryRecords}
    activeDiagramId={editor.activeDiagramId}
    onOpenLibrary={() => (editor.libraryOpen = true)}
    onSelectDiagram={(id) => void editor.switchDiagram(id)}
    onCreateBlank={() => void editor.createBlankDiagram()}
    onTitleChange={(title) => editor.setDocument((prev) => ({ ...prev, title }))}
    onSelectTemplate={editor.selectTemplate}
    onImportJsonFile={editor.importFile}
    onOpenYamlImport={() => (editor.yamlImportModalOpen = true)}
    onExportJson={editor.exportJson}
    onOpenExportModal={() => (editor.exportModalOpen = true)}
    hasElements={editor.hasElements}
    theme={editor.theme}
    onToggleTheme={editor.toggleTheme}
  />

  <div class="relative z-0 flex-1 flex min-h-0 overflow-hidden">
    <CatalogSidebar
      collapsed={editor.sidebarCollapsed}
      doc={editor.doc}
      selection={editor.selection}
      onToggleCollapse={editor.toggleSidebar}
      onQuickAddNode={editor.quickAddNode}
      onQuickAddGroup={editor.quickAddGroup}
      onQuickAddText={editor.quickAddText}
      onSelectLayerItem={editor.selectLayerItem}
      onFocusLayerItem={editor.focusElement}
      onFocusLayerEdge={editor.focusEdge}
      onToggleItemLock={editor.toggleItemLock}
      onReparentItem={editor.reparentItem}
      stencils={editor.stencils}
      onSaveStencil={editor.saveSelectionAsStencil}
      onInsertStencil={editor.insertStencil}
      onRenameStencil={editor.renameStencil}
      onDeleteStencil={editor.deleteStencil}
      onExportStencils={editor.exportStencils}
      onImportStencils={editor.importStencilsFile}
      themeMode={editor.theme}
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
      onCommitResize={editor.commitResize}
      onCommitDocument={editor.commitBefore}
      onRevertTransient={editor.revertTransient}
      onDuplicateForDrag={editor.duplicateForDrag}
      onUpdateNodeLabel={(id, label) => editor.updateNode(id, { label })}
      onUpdateGroupLabel={(id, label) => editor.updateGroup(id, { label })}
      onUpdateEdgeLabel={(id, label) => editor.updateEdge(id, { label })}
      onUpdateTextContent={(id, text) => editor.updateText(id, { text })}
      onExpandStack={editor.expandReplicas}
      onCollapseReplicaPool={editor.collapseReplicaPool}
      onCreateEdge={editor.createEdge}
      onReconnectEdge={editor.reconnectEdge}
      onDeleteSelected={editor.deleteSelected}
      onClearCanvas={editor.clearCanvas}
      onAutoLayout={editor.autoLayout}
      onFitToView={() => editor.fitToView(editor.doc, { animate: true })}
      onLoadStarterTemplate={editor.loadStarterTemplateById}
      onOpenShortcutHelp={() => (editor.shortcutHelpOpen = true)}
      onOpenContextMenu={(menu) => (editor.contextMenu = menu)}
      inlineEditRequest={editor.inlineEditRequest}
      onImportFile={editor.importFile}
      onContainerRef={editor.setCanvasContainer}
      modalOpen={editor.isModalOpen}
      themeMode={editor.theme}
    />

    <InspectorPanel
      selection={editor.selection}
      selectedNode={editor.selectedNode}
      selectedGroup={editor.selectedGroup}
      selectedEdge={editor.selectedEdge}
      selectedText={editor.selectedText}
      hasCopiedStyle={Boolean(editor.copiedStyle)}
      isSelectionLocked={editor.isSelectionLocked}
      movableSelectionCount={editor.movableSelectionCount}
      groups={editor.doc.groups}
      selectedGroupHasChildren={editor.selectedGroupHasChildren}
      selectedGroupReplicaCount={editor.selectedGroupReplicaCount}
      onUpdateNode={editor.updateNode}
      onUpdateGroup={editor.updateGroup}
      onUpdateEdge={editor.updateEdge}
      onUpdateText={editor.updateText}
      onSetGroupLayout={editor.setGroupLayout}
      onExpandStack={editor.expandReplicas}
      onCollapseReplicaPool={editor.collapseReplicaPool}
      onReparentItem={editor.reparentItem}
      onFitGroupToChildren={editor.fitGroupToChildren}
      onBulkSetColor={editor.bulkSetColor}
      onBulkUpdateEdges={editor.bulkUpdateEdges}
      onReorder={editor.reorder}
      onAlign={editor.alignSelected}
      onDistribute={editor.distributeSelected}
      onToggleLock={editor.toggleLock}
      onCopyStyle={editor.copyStyle}
      onPasteStyle={editor.pasteStyle}
      onDuplicateSelected={editor.duplicateSelected}
      onDeleteSelected={editor.deleteSelected}
      onClose={() => editor.setSelection([])}
      themeMode={editor.theme}
    />
  </div>

  <DiagramLibraryDrawer
    open={editor.libraryOpen}
    records={editor.libraryRecords}
    activeId={editor.activeDiagramId}
    onClose={() => (editor.libraryOpen = false)}
    onSelect={(id) => void editor.switchDiagram(id)}
    onCreateBlank={() => void editor.createBlankDiagram()}
    onDuplicate={(id) => void editor.duplicateDiagram(id)}
    onDelete={(id) => void editor.deleteDiagram(id)}
  />

  <YamlImportModal
    open={editor.yamlImportModalOpen}
    onClose={() => (editor.yamlImportModalOpen = false)}
    onImport={editor.importYamlText}
  />

  <ExportModal
    open={editor.exportModalOpen}
    doc={editor.doc}
    selection={editor.selection}
    themeMode={editor.theme}
    onExportJson={editor.exportJson}
    onClose={() => (editor.exportModalOpen = false)}
    onNotify={editor.showToast}
  />

  <CommandPaletteModal
    open={editor.commandPaletteOpen}
    doc={editor.doc}
    libraryRecords={editor.libraryRecords}
    activeDiagramId={editor.activeDiagramId}
    themeMode={editor.theme}
    hasElements={editor.hasElements}
    onClose={() => (editor.commandPaletteOpen = false)}
    onAutoLayout={editor.autoLayout}
    onFitToView={() => editor.fitToView(editor.doc, { animate: true })}
    onToggleTheme={editor.toggleTheme}
    onCreateBlank={() => void editor.createBlankDiagram()}
    onOpenLibrary={() => (editor.libraryOpen = true)}
    onOpenYamlImport={() => (editor.yamlImportModalOpen = true)}
    onOpenExport={() => (editor.exportModalOpen = true)}
    onExportJson={editor.exportJson}
    onOpenShortcutHelp={() => (editor.shortcutHelpOpen = true)}
    onSelectDiagram={(id) => void editor.switchDiagram(id)}
    onFocusElement={editor.focusElement}
  />

  <ShortcutHelpModal
    open={editor.shortcutHelpOpen}
    onClose={() => (editor.shortcutHelpOpen = false)}
  />

  <ContextMenu
    menu={editor.contextMenu}
    hasSelection={editor.selection.length > 0}
    canEditSelected={editor.selection.length === 1}
    editSelectedLabel={editor.editSelectedLabel}
    hasClipboard={Boolean(editor.clipboardFallback)}
    hasCopiedStyle={Boolean(editor.copiedStyle)}
    isLocked={editor.isSelectionLocked}
    onClose={() => (editor.contextMenu = null)}
    onEditSelected={editor.requestInlineEdit}
    onAddTextAt={(wx, wy) => {
      const id = editor.addTextAt(wx, wy, 'note');
      editor.inlineEditRequest = { kind: 'text', id, nonce: Date.now() + Math.random() };
    }}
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
    onFitToView={() => editor.fitToView(editor.doc, { animate: true })}
    onAutoLayout={editor.autoLayout}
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
