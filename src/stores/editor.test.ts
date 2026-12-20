// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { ARCHITECTURE_TEMPLATES } from '../data/templates';
import { createEditorStore, STORAGE_KEY } from './editor.svelte';
import { DRAFT_BACKUP_KEY, initializeLibrary, listDiagramRecords, readDraftBackup } from './libraryStorage';

describe('EditorStore persistence & resize regressions', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('skips persisting doc-default before libraryReady and preserves edits made during boot', async () => {
    const store = createEditorStore(ARCHITECTURE_TEMPLATES[0].build());
    expect(store.libraryReady).toBe(false);

    // Must not create a phantom doc-default record before initLibrary finishes
    await store.persistActiveDiagram();
    expect(await listDiagramRecords()).toHaveLength(0);

    // Simulate user editing before initLibrary resolves
    const initPromise = store.initLibrary();
    store.setDocument((prev) => ({ ...prev, title: 'Edited During Boot' }));
    await initPromise;

    expect(store.libraryReady).toBe(true);
    expect(store.doc.title).toBe('Edited During Boot');

    // Wait for queued persist triggered by initLibrary
    await store.persistActiveDiagram();
    const records = await listDiagramRecords();
    expect(records.some((r) => r.id === 'doc-default')).toBe(false);
    expect(records[0].title).toBe('Edited During Boot');
  });

  it('writes draft backup on flushSyncSave when dirty and recovers it after reload', async () => {
    const store = createEditorStore(ARCHITECTURE_TEMPLATES[0].build());
    await store.initLibrary();

    store.setDocument((prev) => ({ ...prev, title: 'Unsaved Before Close' }));
    store.flushSyncSave();

    expect(readDraftBackup()?.id).toBe(store.activeDiagramId);
    expect(readDraftBackup()?.doc.title).toBe('Unsaved Before Close');
    expect(localStorage.getItem(STORAGE_KEY)).toContain('Unsaved Before Close');

    // Next boot recovers the draft backup and clears it
    const recovered = await initializeLibrary(() => ARCHITECTURE_TEMPLATES[1].build());
    expect(recovered.activeRecord.id).toBe(store.activeDiagramId);
    expect(recovered.activeRecord.title).toBe('Unsaved Before Close');
    expect(localStorage.getItem(DRAFT_BACKUP_KEY)).toBeNull();
  });

  it('prevents deleted records from being resurrected by a queued persistActiveDiagram', async () => {
    const store = createEditorStore(ARCHITECTURE_TEMPLATES[0].build());
    await store.initLibrary();
    const targetId = store.activeDiagramId;

    store.setDocument((prev) => ({ ...prev, title: 'Soon Deleted' }));
    const pendingPersist = store.persistActiveDiagram();
    await store.deleteDiagram(targetId);
    await pendingPersist;

    const records = await listDiagramRecords();
    expect(records.some((r) => r.id === targetId)).toBe(false);
  });

  it('detaches auto-stack layout when resizing a populated container and repacks parent when resizing a child', () => {
    const doc = ARCHITECTURE_TEMPLATES[0].build();
    const store = createEditorStore({
      ...doc,
      groups: [
        {
          id: 'grp-stack',
          kind: 'k8s-pod-box',
          label: 'Pod',
          meta: '',
          x: 40,
          y: 40,
          width: 240,
          height: 160,
          colorTheme: 'sky',
          seed: 1,
          layout: 'vstack',
        },
      ],
      nodes: [
        {
          id: 'n1',
          type: 'k8s-container',
          provider: 'k8s',
          label: 'app',
          sublabel: '',
          iconKey: 'container',
          x: 68,
          y: 92,
          width: 184,
          height: 76,
          colorTheme: 'sky',
          seed: 2,
          parentId: 'grp-stack',
        },
      ],
      texts: [],
      edges: [],
    });

    // 1. Resize child node wider -> parent auto-stack group expands immediately
    const beforeChild = store.doc;
    store.setTransient((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) => (n.id === 'n1' ? { ...n, width: 320 } : n)),
    }));
    store.commitResize(beforeChild, 'node', 'n1');
    expect(store.doc.groups[0].width).toBeGreaterThanOrEqual(376);
    expect(store.doc.groups[0].layout).toBe('vstack');

    // 2. Resize populated auto-stack group itself -> switches layout to free so manual size sticks
    const beforeGroup = store.doc;
    store.setTransient((prev) => ({
      ...prev,
      groups: prev.groups.map((g) => (g.id === 'grp-stack' ? { ...g, width: 520, height: 340 } : g)),
    }));
    store.commitResize(beforeGroup, 'group', 'grp-stack');
    expect(store.doc.groups[0].width).toBe(520);
    expect(store.doc.groups[0].height).toBe(340);
    expect(store.doc.groups[0].layout).toBeUndefined();
  });

  it('handles locked selection with mixed edges, stackCount in fitGroupToChildren, bulkUpdateEdges, Ctrl+K, and Shift+G guard', () => {
    const doc = ARCHITECTURE_TEMPLATES[0].build();
    doc.nodes[0].locked = true;
    const store = createEditorStore(doc);

    store.setSelection([
      { kind: 'node', id: doc.nodes[0].id },
      { kind: 'edge', id: doc.edges[0].id },
    ]);
    expect(store.isSelectionLocked).toBe(true);

    // Edge-only selection is never considered locked
    store.setSelection([{ kind: 'edge', id: doc.edges[0].id }]);
    expect(store.isSelectionLocked).toBe(false);

    // Bulk edge update updates all selected edges
    store.setSelection([
      { kind: 'edge', id: doc.edges[0].id },
      { kind: 'edge', id: doc.edges[1].id },
    ]);
    store.bulkUpdateEdges({ lineStyle: 'dashed', animated: true });
    expect(store.doc.edges[0].lineStyle).toBe('dashed');
    expect(store.doc.edges[1].animated).toBe(true);

    // fitGroupToChildren reserves +10px for stacked children
    const stackDoc = ARCHITECTURE_TEMPLATES[1].build();
    const stackStore = createEditorStore(stackDoc);
    stackStore.fitGroupToChildren('grp-k8s-ns');
    const ns = stackStore.doc.groups.find((g) => g.id === 'grp-k8s-ns')!;
    const pod = stackStore.doc.groups.find((g) => g.id === 'grp-order-pod')!;
    expect(ns.x + ns.width).toBeGreaterThanOrEqual(pod.x + pod.width + 10);
    expect(ns.y + ns.height).toBeGreaterThanOrEqual(pod.y + pod.height + 10);

    // Shift+G must NOT spawn a VPC
    const beforeGroups = stackStore.doc.groups.length;
    stackStore.handleGlobalKeyDown(
      new KeyboardEvent('keydown', { key: 'G', shiftKey: true, cancelable: true })
    );
    expect(stackStore.doc.groups.length).toBe(beforeGroups);

    // Ctrl+K toggles command palette
    expect(stackStore.commandPaletteOpen).toBe(false);
    stackStore.handleGlobalKeyDown(
      new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, cancelable: true })
    );
    expect(stackStore.commandPaletteOpen).toBe(true);
  });
});
