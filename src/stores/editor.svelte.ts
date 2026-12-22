import {
  CATALOG_COMPONENTS,
  CATALOG_GROUPS,
  DEFAULT_NODE_HEIGHT,
  DEFAULT_NODE_WIDTH,
  DEFAULT_TEXT_HEIGHT,
  DEFAULT_TEXT_WIDTH,
  GRID_SIZE,
} from '../data/catalog';
import {
  BUTTON_ZOOM_FACTOR,
  interpolateViewport,
  prefersReducedMotion,
  stepDiscreteZoom,
  viewportEquals,
  ZOOM_ANIM_TAU_SEC,
  zoomViewportAt,
} from '../utils/viewport';
import { ARCHITECTURE_TEMPLATES, type ArchitectureTemplate } from '../data/templates';
import type {
  AnchorSide,
  CatalogComponent,
  CatalogGroup,
  ColorTheme,
  ContextMenuState,
  CopiedStyle,
  DiagramDocument,
  DiagramRecord,
  EndpointKind,
  GroupLayoutMode,
  InfraEdge,
  InfraGroup,
  InfraNode,
  InfraText,
  Selection,
  SelectionItem,
  SelectionKind,
  ToolMode,
  Viewport,
  ViewportUpdater,
} from '../types/diagram';
import {
  type AlignMode,
  alignSelection,
  applyCopiedStyle,
  buildClipboardEnvelope,
  type ClipboardEnvelope,
  cloneElements,
  deleteSelection,
  type DistributeAxis,
  distributeSelection,
  extractCopiedStyle,
  getTopLevelMovableItems,
  nudgeSelection,
  parseClipboardEnvelope,
  pasteClipboardEnvelope,
  reconcileContainment,
  reorderSelection,
  reparentElement,
  selectionHas,
  sortGroupsRespectingNesting,
  toggleSelectionItem,
} from '../utils/diagramOps';
import { autoLayoutDiagram, type LayoutDirection } from '../utils/autoLayout';
import { exportDiagramToJson, parseAndValidateDiagramJson, parseImportedFile } from '../utils/exportImport';
import { type IacFormat, importIacYaml } from '../utils/iacImport';
import {
  computeDiagramBounds,
  computeEdgeGeometry,
  findSmallestContainingGroup,
  generateId,
  getEffectiveGroupBox,
  getGroupDescendantIds,
  randomSeed,
  snapValue,
} from '../utils/geometry';
import { applyGroupStackLayouts, getVisibleDiagramState } from '../utils/groupLayout';
import {
  collapseReplicaPool as collapseReplicaPoolDoc,
  expandGroupReplicas,
  expandNodeReplicas,
  getReplicaPoolCount,
} from '../utils/replicaExpand';
import {
  buildStencil,
  loadStencils,
  parseImportedStencils,
  persistStencils,
  serializeStencils,
  type Stencil,
} from './stencilStorage';
import { applyTheme, loadInitialTheme, persistTheme, type ThemeMode } from './theme';
import {
  createInitialHistoryState,
  historyReducer,
  type HistoryState,
} from './history';
import {
  buildDiagramRecord,
  clearDraftBackup,
  deleteDiagramRecord,
  initializeLibrary,
  listDiagramRecords,
  saveDiagramRecord,
  saveDraftBackup,
  setActiveDiagramId,
} from './libraryStorage';

export const STORAGE_KEY = 'infrasketch:document:v1';
export const CLIPBOARD_STORAGE_KEY = 'infrasketch:clipboard:v1';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'neutral' | 'error';
}

function loadInitialDocument(): DiagramDocument {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = parseAndValidateDiagramJson(saved);
      if (parsed.ok) return parsed.doc;
    }
  } catch {
    // Fallback to default starter template if storage unavailable
  }
  return ARCHITECTURE_TEMPLATES[0].build();
}

function loadInitialClipboard(): ClipboardEnvelope | null {
  try {
    const saved = localStorage.getItem(CLIPBOARD_STORAGE_KEY);
    return saved ? parseClipboardEnvelope(saved) : null;
  } catch {
    return null;
  }
}

export class EditorStore {
  history = $state.raw<HistoryState>(createInitialHistoryState(loadInitialDocument()));
  selection = $state<Selection>([]);
  toolMode = $state<ToolMode>('select');
  snapToGrid = $state(true);
  viewport = $state<Viewport>({ panX: 40, panY: 40, zoom: 0.92 });
  sidebarCollapsed = $state(false);
  exportModalOpen = $state(false);
  shortcutHelpOpen = $state(false);
  libraryOpen = $state(false);
  yamlImportModalOpen = $state(false);
  commandPaletteOpen = $state(false);
  activeDiagramId = $state<string>('doc-default');
  libraryReady = $state(false);
  libraryRecords = $state.raw<DiagramRecord[]>([]);
  stencils = $state.raw<Stencil[]>(loadStencils());
  theme = $state<ThemeMode>(loadInitialTheme());
  inlineEditRequest = $state<{ kind: SelectionKind; id: string; nonce: number } | null>(null);
  contextMenu = $state<ContextMenuState | null>(null);
  copiedStyle = $state<CopiedStyle | null>(null);
  clipboardFallback = $state.raw<ClipboardEnvelope | null>(loadInitialClipboard());
  toast = $state<ToastMessage | null>(null);

  canvasContainerEl: HTMLDivElement | null = null;
  private toastTimer: number | null = null;
  private toastSeq = 0;
  private clipboardCache: ClipboardEnvelope | null = null;
  private activeCreatedAt = new Date().toISOString();
  private bootDoc: DiagramDocument;
  private lastPersistedDoc: DiagramDocument | null = null;
  private persistQueue: Promise<void> = Promise.resolve();
  private deletedDiagramIds = new Set<string>();
  private viewportAnim: {
    target: Viewport;
    centerX: number;
    centerY: number;
    lastTime: number;
    startTime: number;
  } | null = null;
  private viewportAnimRafId: number | null = null;

  constructor(initialDoc?: DiagramDocument) {
    if (initialDoc) {
      this.history = createInitialHistoryState(initialDoc);
    }
    this.bootDoc = this.history.present;
    this.clipboardCache = this.clipboardFallback;
    applyTheme(this.theme);
  }

  doc = $derived(this.history.present);
  isModalOpen = $derived(
    this.exportModalOpen ||
      this.shortcutHelpOpen ||
      this.libraryOpen ||
      this.yamlImportModalOpen ||
      this.commandPaletteOpen
  );
  canUndo = $derived(this.history.past.length > 0);
  canRedo = $derived(this.history.future.length > 0);

  private singleSel = $derived(this.selection.length === 1 ? this.selection[0] : null);
  selectedNode = $derived(
    this.singleSel?.kind === 'node'
      ? (this.doc.nodes.find((n) => n.id === this.singleSel?.id) ?? null)
      : null
  );
  selectedGroup = $derived(
    this.singleSel?.kind === 'group'
      ? (this.doc.groups.find((g) => g.id === this.singleSel?.id) ?? null)
      : null
  );
  selectedEdge = $derived(
    this.singleSel?.kind === 'edge'
      ? (this.doc.edges.find((e) => e.id === this.singleSel?.id) ?? null)
      : null
  );
  selectedText = $derived(
    this.singleSel?.kind === 'text'
      ? (this.doc.texts.find((t) => t.id === this.singleSel?.id) ?? null)
      : null
  );

  isSelectionLocked = $derived.by(() => {
    const lockable = this.selection.filter((s) => s.kind !== 'edge');
    if (lockable.length === 0) return false;
    return lockable.every((s) => {
      if (s.kind === 'node') return Boolean(this.doc.nodes.find((n) => n.id === s.id)?.locked);
      if (s.kind === 'group') return Boolean(this.doc.groups.find((g) => g.id === s.id)?.locked);
      if (s.kind === 'text') return Boolean(this.doc.texts.find((t) => t.id === s.id)?.locked);
      return false;
    });
  });

  hasElements = $derived(
    this.doc.nodes.length > 0 || this.doc.groups.length > 0 || this.doc.texts.length > 0
  );

  movableSelectionCount = $derived(getTopLevelMovableItems(this.doc, this.selection).length);

  editSelectedLabel = $derived.by(() => {
    if (this.selection.length !== 1) return '';
    const kind = this.selection[0].kind;
    if (kind === 'node') return 'Ubah Nama Komponen';
    if (kind === 'group') return 'Ubah Nama Container';
    if (kind === 'text') return 'Edit Isi Teks';
    return 'Edit Label Garis';
  });

  requestInlineEdit = () => {
    if (this.selection.length !== 1) return;
    const item = this.selection[0];
    this.inlineEditRequest = { kind: item.kind, id: item.id, nonce: Date.now() + Math.random() };
  };

  setCanvasContainer = (el: HTMLDivElement | null) => {
    this.canvasContainerEl = el;
  };

  private cancelViewportAnimation = () => {
    if (this.viewportAnimRafId !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(this.viewportAnimRafId);
    }
    this.viewportAnimRafId = null;
    this.viewportAnim = null;
  };

  private stepViewportAnimation = (now: number) => {
    this.viewportAnimRafId = null;
    const anim = this.viewportAnim;
    if (!anim) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - anim.lastTime) / 1000));
    anim.lastTime = now;
    const alpha = 1 - Math.exp(-dt / ZOOM_ANIM_TAU_SEC);

    const next =
      now - anim.startTime > 450
        ? anim.target
        : interpolateViewport(this.viewport, anim.target, alpha, anim.centerX, anim.centerY);

    this.viewport = next;
    if (viewportEquals(next, anim.target)) {
      this.viewport = anim.target;
      this.viewportAnim = null;
    } else if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      this.viewportAnimRafId = window.requestAnimationFrame(this.stepViewportAnimation);
    } else {
      this.viewport = anim.target;
      this.viewportAnim = null;
    }
  };

  private animateViewportTo = (target: Viewport, centerX: number, centerY: number) => {
    if (
      prefersReducedMotion() ||
      typeof window === 'undefined' ||
      typeof window.requestAnimationFrame !== 'function'
    ) {
      this.cancelViewportAnimation();
      this.viewport = target;
      return;
    }
    const now = performance.now();
    this.viewportAnim = {
      target,
      centerX,
      centerY,
      lastTime: this.viewportAnim?.lastTime ?? now - 16.6,
      startTime: now,
    };
    if (this.viewportAnimRafId === null) {
      this.viewportAnimRafId = window.requestAnimationFrame(this.stepViewportAnimation);
    }
  };

  private getCanvasCenter() {
    const rect = this.canvasContainerEl?.getBoundingClientRect();
    return {
      x: rect && rect.width > 0 ? rect.width / 2 : 450,
      y: rect && rect.height > 0 ? rect.height / 2 : 300,
    };
  }

  setViewport = (updater: ViewportUpdater) => {
    this.cancelViewportAnimation();
    this.viewport = typeof updater === 'function' ? updater(this.viewport) : updater;
  };

  setSelection = (sel: Selection) => {
    this.selection = sel;
  };

  setToolMode = (mode: ToolMode) => {
    this.toolMode = mode;
  };

  toggleSnapToGrid = () => {
    this.snapToGrid = !this.snapToGrid;
  };

  toggleSidebar = () => {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  };

  showToast = (text: string, tone: 'neutral' | 'error' = 'neutral') => {
    if (this.toastTimer) window.clearTimeout(this.toastTimer);
    this.toast = { id: ++this.toastSeq, text, tone };
    this.toastTimer = window.setTimeout(() => {
      this.toast = null;
    }, 3200);
  };

  setDocument = (updater: (prev: DiagramDocument) => DiagramDocument, coalesceKey?: string) => {
    this.history = historyReducer(this.history, { type: 'set', updater, coalesceKey });
  };

  setTransient = (updater: (prev: DiagramDocument) => DiagramDocument) => {
    this.history = historyReducer(this.history, { type: 'transient', updater });
  };

  commitBefore = (before: DiagramDocument) => {
    this.history = historyReducer(this.history, { type: 'commit', before });
  };

  revertTransient = (before: DiagramDocument) => {
    this.history = historyReducer(this.history, { type: 'revertTransient', before });
  };

  undo = () => {
    this.history = historyReducer(this.history, { type: 'undo' });
    this.selection = [];
  };

  redo = () => {
    this.history = historyReducer(this.history, { type: 'redo' });
    this.selection = [];
  };

  fitToView = (targetDoc: DiagramDocument = this.doc, options?: { animate?: boolean }) => {
    const container = this.canvasContainerEl;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const bounds = computeDiagramBounds(targetDoc);

    if (!bounds || rect.width === 0 || rect.height === 0) {
      this.cancelViewportAnimation();
      this.viewport = { panX: 60, panY: 60, zoom: 1 };
      return;
    }

    const padX = 90;
    const padY = 100;
    const scaleX = (rect.width - padX * 2) / bounds.width;
    const scaleY = (rect.height - padY * 2) / bounds.height;
    const nextZoom = Math.min(1.15, Math.max(0.45, Number(Math.min(scaleX, scaleY).toFixed(2))));

    const centerX = bounds.minX + bounds.width / 2;
    const centerY = bounds.minY + bounds.height / 2;

    const targetViewport: Viewport = {
      zoom: nextZoom,
      panX: Math.round(rect.width / 2 - centerX * nextZoom),
      panY: Math.round(rect.height / 2 - centerY * nextZoom),
    };

    if (options?.animate) {
      this.animateViewportTo(targetViewport, rect.width / 2, rect.height / 2);
    } else {
      this.cancelViewportAnimation();
      this.viewport = targetViewport;
    }
  };

  private getViewportCenterWorld() {
    const rect = this.canvasContainerEl?.getBoundingClientRect();
    const w = rect?.width ?? 900;
    const h = rect?.height ?? 600;
    return {
      x: (w / 2 - this.viewport.panX) / this.viewport.zoom,
      y: (h / 2 - this.viewport.panY) / this.viewport.zoom,
    };
  }

  private getOpenDropGroups(doc: DiagramDocument): InfraGroup[] {
    const collapsedIds = doc.groups.filter((g) => g.collapsed).map((g) => g.id);
    if (collapsedIds.length === 0) return doc.groups;
    const blocked = getGroupDescendantIds(doc, collapsedIds).groupIds;
    return doc.groups.filter((g) => !blocked.has(g.id));
  }

  addNodeAt = (component: CatalogComponent, worldX: number, worldY: number) => {
    const id = generateId('node');
    const x = snapValue(worldX - DEFAULT_NODE_WIDTH / 2, this.snapToGrid);
    const y = snapValue(worldY - DEFAULT_NODE_HEIGHT / 2, this.snapToGrid);
    this.setDocument((prev) => {
      const parent = findSmallestContainingGroup(this.getOpenDropGroups(prev), {
        x,
        y,
        width: DEFAULT_NODE_WIDTH,
        height: DEFAULT_NODE_HEIGHT,
      });
      const newNode: InfraNode = {
        id,
        type: component.id,
        provider: component.provider,
        label: component.label,
        sublabel: component.defaultSublabel,
        iconKey: component.iconKey,
        x,
        y,
        width: DEFAULT_NODE_WIDTH,
        height: DEFAULT_NODE_HEIGHT,
        colorTheme: component.colorTheme,
        seed: randomSeed(),
        ...(component.defaultStackCount && component.defaultStackCount > 1
          ? { stackCount: component.defaultStackCount }
          : {}),
        parentId: parent?.id,
      };
      return applyGroupStackLayouts({ ...prev, nodes: [...prev.nodes, newNode] });
    });
    this.selection = [{ kind: 'node', id }];
    this.toolMode = 'select';
  };

  addGroupAt = (groupDef: CatalogGroup, worldX: number, worldY: number) => {
    const id = generateId('grp');
    const x = snapValue(worldX - groupDef.defaultWidth / 2, this.snapToGrid);
    const y = snapValue(worldY - groupDef.defaultHeight / 2, this.snapToGrid);
    this.setDocument((prev) => {
      const candidates = this.getOpenDropGroups(prev).filter(
        (g) => g.width * g.height > groupDef.defaultWidth * groupDef.defaultHeight
      );
      const parent = findSmallestContainingGroup(candidates, {
        x,
        y,
        width: groupDef.defaultWidth,
        height: groupDef.defaultHeight,
      });
      const newGroup: InfraGroup = {
        id,
        kind: groupDef.kind,
        label: groupDef.label,
        meta: groupDef.defaultMeta,
        x,
        y,
        width: groupDef.defaultWidth,
        height: groupDef.defaultHeight,
        colorTheme: groupDef.colorTheme,
        seed: randomSeed(),
        ...(groupDef.defaultStackCount && groupDef.defaultStackCount > 1
          ? { stackCount: groupDef.defaultStackCount }
          : {}),
        parentId: parent?.id,
      };
      return applyGroupStackLayouts({
        ...prev,
        groups: sortGroupsRespectingNesting([...prev.groups, newGroup]),
      });
    });
    this.selection = [{ kind: 'group', id }];
    this.toolMode = 'select';
  };

  addTextAt = (worldX: number, worldY: number, variant: 'note' | 'text' = 'note'): string => {
    const id = generateId('txt');
    const x = snapValue(worldX - DEFAULT_TEXT_WIDTH / 2, this.snapToGrid);
    const y = snapValue(worldY - DEFAULT_TEXT_HEIGHT / 2, this.snapToGrid);
    this.setDocument((prev) => {
      const parent = findSmallestContainingGroup(this.getOpenDropGroups(prev), {
        x,
        y,
        width: DEFAULT_TEXT_WIDTH,
        height: DEFAULT_TEXT_HEIGHT,
      });
      const newText: InfraText = {
        id,
        text: variant === 'note' ? 'Catatan baru' : 'Teks anotasi',
        variant,
        x,
        y,
        width: DEFAULT_TEXT_WIDTH,
        height: DEFAULT_TEXT_HEIGHT,
        colorTheme: variant === 'note' ? 'amber' : 'slate',
        seed: randomSeed(),
        parentId: parent?.id,
      };
      return applyGroupStackLayouts({ ...prev, texts: [...prev.texts, newText] });
    });
    this.selection = [{ kind: 'text', id }];
    this.toolMode = 'select';
    return id;
  };

  quickAddNode = (component: CatalogComponent) => {
    const center = this.getViewportCenterWorld();
    const jitter = ((this.doc.nodes.length % 5) - 2) * 24;
    this.addNodeAt(component, center.x + jitter, center.y + jitter);
  };

  quickAddGroup = (groupDef: CatalogGroup) => {
    const center = this.getViewportCenterWorld();
    const jitter = ((this.doc.groups.length % 4) - 1) * 28;
    this.addGroupAt(groupDef, center.x + jitter, center.y + jitter);
  };

  quickAddText = (variant: 'note' | 'text') => {
    const center = this.getViewportCenterWorld();
    const jitter = ((this.doc.texts.length % 4) - 1) * 24;
    this.addTextAt(center.x + jitter, center.y + jitter, variant);
  };

  dropCatalogItem = (rawPayload: string, worldX: number, worldY: number) => {
    try {
      const parsed = JSON.parse(rawPayload) as
        | { itemKind: 'node'; id: string }
        | { itemKind: 'group'; kind: string }
        | { itemKind: 'text'; variant: 'note' | 'text' }
        | { itemKind: 'stencil'; id: string };
      if (parsed.itemKind === 'node') {
        const comp = CATALOG_COMPONENTS.find((c) => c.id === parsed.id);
        if (comp) this.addNodeAt(comp, worldX, worldY);
      } else if (parsed.itemKind === 'group') {
        const grp = CATALOG_GROUPS.find((g) => g.kind === parsed.kind);
        if (grp) this.addGroupAt(grp, worldX, worldY);
      } else if (parsed.itemKind === 'stencil') {
        this.insertStencil(parsed.id, worldX, worldY);
      } else if (parsed.itemKind === 'text') {
        this.addTextAt(worldX, worldY, parsed.variant === 'text' ? 'text' : 'note');
      }
    } catch {
      // Ignore malformed drag data
    }
  };

  createEdge = (
    sourceId: string,
    sourceKind: EndpointKind,
    sourceAnchor: AnchorSide,
    targetId: string,
    targetKind: EndpointKind,
    targetAnchor: AnchorSide
  ) => {
    if (sourceKind === targetKind && sourceId === targetId) return;
    const id = generateId('edge');
    const newEdge: InfraEdge = {
      id,
      sourceId,
      sourceKind,
      sourceAnchor,
      targetId,
      targetKind,
      targetAnchor,
      label: '',
      lineStyle: 'solid',
      routing: 'curved',
      arrowHead: 'end',
      colorTheme: 'slate',
      seed: randomSeed(),
    };
    this.setDocument((prev) => ({
      ...prev,
      edges: [...prev.edges, newEdge],
    }));
    this.selection = [{ kind: 'edge', id }];
  };

  reconnectEdge = (
    edgeId: string,
    end: 'source' | 'target',
    endpointId: string,
    endpointKind: EndpointKind,
    anchor: AnchorSide
  ) => {
    this.setDocument((prev) => ({
      ...prev,
      edges: prev.edges.map((e) => {
        if (e.id !== edgeId) return e;
        if (end === 'source') {
          if ((e.targetKind ?? 'node') === endpointKind && e.targetId === endpointId) return e;
          return { ...e, sourceId: endpointId, sourceKind: endpointKind, sourceAnchor: anchor };
        }
        if ((e.sourceKind ?? 'node') === endpointKind && e.sourceId === endpointId) return e;
        return { ...e, targetId: endpointId, targetKind: endpointKind, targetAnchor: anchor };
      }),
    }));
  };

  commitDragMove = (beforeSnapshot: DiagramDocument, movedSelection: Selection) => {
    this.setTransient((prev) => reconcileContainment(prev, movedSelection));
    this.commitBefore(beforeSnapshot);
  };

  commitResize = (beforeSnapshot: DiagramDocument, kind: 'node' | 'group' | 'text', id: string) => {
    this.setTransient((prev) => {
      if (kind === 'group') {
        const target = prev.groups.find((g) => g.id === id);
        if (target && target.layout && target.layout !== 'free') {
          const hasDirectChildren =
            prev.groups.some((g) => g.parentId === id) ||
            prev.nodes.some((n) => n.parentId === id) ||
            prev.texts.some((t) => t.parentId === id);
          if (hasDirectChildren) {
            const detached: DiagramDocument = {
              ...prev,
              groups: prev.groups.map((g) => (g.id === id ? { ...g, layout: undefined } : g)),
            };
            return applyGroupStackLayouts(detached);
          }
        }
      }
      return applyGroupStackLayouts(prev);
    });
    this.commitBefore(beforeSnapshot);
  };

  duplicateForDrag = (baseDoc: DiagramDocument, targetSelection: Selection) => {
    return cloneElements(baseDoc, targetSelection, { x: 0, y: 0 });
  };

  updateNode = (id: string, patch: Partial<InfraNode>, coalesceKey?: string) => {
    const affectsLayout =
      'stackCount' in patch || 'width' in patch || 'height' in patch;
    this.setDocument((prev) => {
      const next: DiagramDocument = {
        ...prev,
        nodes: prev.nodes.map((n) => (n.id === id ? { ...n, ...patch } : n)),
      };
      return affectsLayout ? applyGroupStackLayouts(next) : next;
    }, coalesceKey);
  };

  updateGroup = (id: string, patch: Partial<InfraGroup>, coalesceKey?: string) => {
    const affectsLayout =
      'stackCount' in patch || 'layout' in patch || 'width' in patch || 'height' in patch;
    this.setDocument((prev) => {
      const next: DiagramDocument = {
        ...prev,
        groups: prev.groups.map((g) => (g.id === id ? { ...g, ...patch } : g)),
      };
      return affectsLayout ? applyGroupStackLayouts(next) : next;
    }, coalesceKey);
  };

  updateEdge = (id: string, patch: Partial<InfraEdge>, coalesceKey?: string) => {
    this.setDocument(
      (prev) => ({
        ...prev,
        edges: prev.edges.map((e) => (e.id === id ? { ...e, ...patch } : e)),
      }),
      coalesceKey
    );
  };

  updateText = (id: string, patch: Partial<InfraText>, coalesceKey?: string) => {
    this.setDocument(
      (prev) => ({
        ...prev,
        texts: prev.texts.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      }),
      coalesceKey
    );
  };

  deleteSelected = () => {
    if (this.selection.length === 0) return;
    const sel = this.selection;
    this.setDocument((prev) => deleteSelection(prev, sel));
    this.selection = [];
  };

  duplicateSelected = () => {
    if (this.selection.length === 0) return;
    const { nextDoc, clonedSelection } = cloneElements(this.doc, this.selection, { x: 28, y: 28 });
    if (clonedSelection.length === 0) return;
    this.setDocument(() => nextDoc);
    this.selection = clonedSelection;
  };

  private saveClipboardEnvelope(envelope: ClipboardEnvelope) {
    this.clipboardCache = envelope;
    this.clipboardFallback = envelope;
    const json = JSON.stringify(envelope);
    try {
      localStorage.setItem(CLIPBOARD_STORAGE_KEY, json);
    } catch {
      // Ignore storage quota errors
    }
    try {
      if (navigator.clipboard?.writeText) {
        void navigator.clipboard.writeText(json).catch(() => {});
      }
    } catch {
      // Ignore clipboard write errors
    }
  }

  copy = () => {
    const envelope = buildClipboardEnvelope(this.doc, this.selection);
    if (!envelope) return;
    this.saveClipboardEnvelope(envelope);
    this.showToast('Elemen disalin.');
  };

  cut = () => {
    const envelope = buildClipboardEnvelope(this.doc, this.selection);
    if (!envelope) return;
    const sel = this.selection;
    this.saveClipboardEnvelope(envelope);
    this.setDocument((prev) => deleteSelection(prev, sel));
    this.selection = [];
    this.showToast('Elemen dipotong.');
  };

  paste = async (targetWorld?: { x: number; y: number }) => {
    let envelope: ClipboardEnvelope | null = null;
    try {
      const perm = await navigator.permissions?.query({ name: 'clipboard-read' as PermissionName });
      if (perm?.state === 'granted' && navigator.clipboard?.readText) {
        const text = await Promise.race([
          navigator.clipboard.readText(),
          new Promise<string>((_, reject) => window.setTimeout(() => reject(new Error('timeout')), 80)),
        ]);
        envelope = parseClipboardEnvelope(text);
      }
    } catch {
      // Ignore permission/read errors and use local clipboard
    }
    if (!envelope) {
      try {
        const saved = localStorage.getItem(CLIPBOARD_STORAGE_KEY);
        if (saved) envelope = parseClipboardEnvelope(saved);
      } catch {
        // Ignore
      }
    }
    if (!envelope) envelope = this.clipboardCache ?? this.clipboardFallback;
    if (!envelope) return;

    let offset = { x: 32, y: 32 };
    if (targetWorld) {
      const allBoxes = [...envelope.groups, ...envelope.nodes, ...envelope.texts];
      if (allBoxes.length > 0) {
        const minX = Math.min(...allBoxes.map((b) => b.x));
        const minY = Math.min(...allBoxes.map((b) => b.y));
        offset = {
          x: snapValue(targetWorld.x - minX, this.snapToGrid),
          y: snapValue(targetWorld.y - minY, this.snapToGrid),
        };
      }
    }

    const { nextDoc, pastedSelection } = pasteClipboardEnvelope(this.doc, envelope, offset);
    if (pastedSelection.length === 0) return;
    this.setDocument(() => nextDoc);
    this.selection = pastedSelection;
  };

  copyStyle = () => {
    if (this.selection.length === 0) return;
    const style = extractCopiedStyle(this.doc, this.selection[0]);
    if (!style) return;
    this.copiedStyle = style;
    this.showToast('Gaya komponen disalin.');
  };

  pasteStyle = () => {
    if (!this.copiedStyle || this.selection.length === 0) return;
    const sel = this.selection;
    const style = this.copiedStyle;
    this.setDocument((prev) => applyCopiedStyle(prev, sel, style));
    this.showToast('Gaya diterapkan.');
  };

  bulkSetColor = (color: ColorTheme) => {
    if (this.selection.length === 0) return;
    const sel = this.selection;
    this.setDocument((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) => (selectionHas(sel, 'node', n.id) ? { ...n, colorTheme: color } : n)),
      groups: prev.groups.map((g) => (selectionHas(sel, 'group', g.id) ? { ...g, colorTheme: color } : g)),
      texts: prev.texts.map((t) => (selectionHas(sel, 'text', t.id) ? { ...t, colorTheme: color } : t)),
      edges: prev.edges.map((e) => (selectionHas(sel, 'edge', e.id) ? { ...e, colorTheme: color } : e)),
    }));
  };

  bulkUpdateEdges = (patch: Partial<InfraEdge>) => {
    const sel = this.selection;
    if (!sel.some((s) => s.kind === 'edge')) return;
    this.setDocument((prev) => ({
      ...prev,
      edges: prev.edges.map((e) => (selectionHas(sel, 'edge', e.id) ? { ...e, ...patch } : e)),
    }));
  };

  reorder = (direction: 'forward' | 'backward' | 'front' | 'back') => {
    if (this.selection.length === 0) return;
    const sel = this.selection;
    this.setDocument((prev) => reorderSelection(prev, sel, direction));
  };

  alignSelected = (mode: AlignMode) => {
    if (this.movableSelectionCount < 2) return;
    const sel = this.selection;
    this.setDocument((prev) => alignSelection(prev, sel, mode));
  };

  distributeSelected = (axis: DistributeAxis) => {
    if (this.movableSelectionCount < 3) return;
    const sel = this.selection;
    this.setDocument((prev) => distributeSelection(prev, sel, axis));
  };

  selectedGroupReplicaCount = $derived(
    this.selectedGroup ? getReplicaPoolCount(this.doc, this.selectedGroup) : 0
  );

  expandReplicas = (kind: 'node' | 'group', id: string) => {
    const res =
      kind === 'node'
        ? expandNodeReplicas(this.doc, id)
        : expandGroupReplicas(this.doc, id);
    if (!res.ok) {
      this.showToast(res.reason, 'error');
      return;
    }
    this.setDocument(() => res.doc);
    this.selection = [{ kind: res.focusKind, id: res.focusId }];
    this.toolMode = 'select';
    this.showToast(
      res.clamped
        ? `Dibentangkan ${res.count} dari ${res.originalCount} replika. Klik badge ×${res.count} untuk menumpuk kembali.`
        : `${res.count} replika dibentangkan. Klik badge ×${res.count} untuk menumpuk kembali.`
    );
  };

  collapseReplicaPool = (groupId: string) => {
    const res = collapseReplicaPoolDoc(this.doc, groupId);
    if (!res.ok) {
      this.showToast(res.reason, 'error');
      return;
    }
    this.setDocument(() => res.doc);
    this.selection = [{ kind: res.focusKind, id: res.focusId }];
    this.toolMode = 'select';
    this.showToast(`Replika ditumpuk kembali menjadi ×${res.count}.`);
  };

  setGroupLayout = (groupId: string, layout: GroupLayoutMode) => {
    this.setDocument((prev) => {
      const updated: DiagramDocument = {
        ...prev,
        groups: prev.groups.map((g) =>
          g.id === groupId ? { ...g, layout: layout === 'free' ? undefined : layout } : g
        ),
      };
      return applyGroupStackLayouts(updated);
    });
  };

  reparentItem = (kind: 'group' | 'node' | 'text', id: string, targetParentId: string | undefined) => {
    this.setDocument((prev) => reparentElement(prev, kind, id, targetParentId));
  };

  selectLayerItem = (item: SelectionItem, additive: boolean) => {
    if (additive) {
      this.selection = toggleSelectionItem(this.selection, item);
    } else {
      this.selection = [item];
    }
  };

  toggleItemLock = (kind: 'group' | 'node' | 'text', id: string) => {
    this.setDocument((prev) => ({
      ...prev,
      groups:
        kind === 'group'
          ? prev.groups.map((g) => (g.id === id ? { ...g, locked: !g.locked } : g))
          : prev.groups,
      nodes:
        kind === 'node'
          ? prev.nodes.map((n) => (n.id === id ? { ...n, locked: !n.locked } : n))
          : prev.nodes,
      texts:
        kind === 'text'
          ? prev.texts.map((t) => (t.id === id ? { ...t, locked: !t.locked } : t))
          : prev.texts,
    }));
  };

  focusElement = (kind: 'group' | 'node' | 'text', id: string) => {
    // Expand any collapsed ancestor so the focused element is visible
    const groupById = new Map(this.doc.groups.map((g) => [g.id, g]));
    let curParent =
      kind === 'group'
        ? groupById.get(id)?.parentId
        : kind === 'node'
          ? this.doc.nodes.find((n) => n.id === id)?.parentId
          : this.doc.texts.find((t) => t.id === id)?.parentId;

    const toExpand = new Set<string>();
    const seen = new Set<string>();
    while (curParent && !seen.has(curParent)) {
      seen.add(curParent);
      const parentGrp = groupById.get(curParent);
      if (!parentGrp) break;
      if (parentGrp.collapsed) toExpand.add(parentGrp.id);
      curParent = parentGrp.parentId;
    }

    if (toExpand.size > 0) {
      this.setDocument((prev) => ({
        ...prev,
        groups: prev.groups.map((g) => (toExpand.has(g.id) ? { ...g, collapsed: undefined } : g)),
      }));
    }

    this.selection = [{ kind, id }];
    const container = this.canvasContainerEl;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const targetBox =
      kind === 'group'
        ? (() => {
            const g = this.doc.groups.find((it) => it.id === id);
            return g ? getEffectiveGroupBox(g) : null;
          })()
        : kind === 'node'
          ? (this.doc.nodes.find((it) => it.id === id) ?? null)
          : (this.doc.texts.find((it) => it.id === id) ?? null);
    if (!targetBox) return;

    const cx = targetBox.x + targetBox.width / 2;
    const cy = targetBox.y + targetBox.height / 2;
    const targetViewport: Viewport = {
      ...this.viewport,
      panX: Math.round(rect.width / 2 - cx * this.viewport.zoom),
      panY: Math.round(rect.height / 2 - cy * this.viewport.zoom),
    };
    this.animateViewportTo(targetViewport, rect.width / 2, rect.height / 2);
  };

  focusEdge = (edgeId: string) => {
    const edge = this.doc.edges.find((e) => e.id === edgeId);
    if (!edge) return;
    this.selection = [{ kind: 'edge', id: edge.id }];
    const container = this.canvasContainerEl;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const visible = getVisibleDiagramState(this.doc);
    const src = visible.resolveVisibleEndpoint(edge.sourceId, edge.sourceKind);
    const tgt = visible.resolveVisibleEndpoint(edge.targetId, edge.targetKind);
    if (!src || !tgt) return;

    const geom = computeEdgeGeometry(edge, src.box, tgt.box);
    const targetViewport: Viewport = {
      ...this.viewport,
      panX: Math.round(rect.width / 2 - geom.midpoint.x * this.viewport.zoom),
      panY: Math.round(rect.height / 2 - geom.midpoint.y * this.viewport.zoom),
    };
    this.animateViewportTo(targetViewport, rect.width / 2, rect.height / 2);
  };

  selectedGroupHasChildren = $derived.by(() => {
    const grp = this.selectedGroup;
    if (!grp) return false;
    return (
      this.doc.groups.some((g) => g.parentId === grp.id) ||
      this.doc.nodes.some((n) => n.parentId === grp.id) ||
      this.doc.texts.some((t) => t.parentId === grp.id)
    );
  });

  fitGroupToChildren = (groupId: string) => {
    const target = this.doc.groups.find((g) => g.id === groupId);
    if (!target || target.locked) return;
    const desc = getGroupDescendantIds(this.doc, [groupId]);
    desc.groupIds.delete(groupId);
    const childBoxes = [
      ...this.doc.groups.filter((g) => desc.groupIds.has(g.id)),
      ...this.doc.nodes.filter((n) => desc.nodeIds.has(n.id)),
      ...this.doc.texts.filter((t) => desc.textIds.has(t.id)),
    ];
    if (childBoxes.length === 0) return;

    const minX = Math.min(...childBoxes.map((b) => b.x));
    const minY = Math.min(...childBoxes.map((b) => b.y));
    const maxX = Math.max(
      ...childBoxes.map((b) => {
        const sExtra = 'stackCount' in b && b.stackCount && b.stackCount > 1 ? 10 : 0;
        return b.x + b.width + sExtra;
      })
    );
    const maxY = Math.max(
      ...childBoxes.map((b) => {
        const sExtra = 'stackCount' in b && b.stackCount && b.stackCount > 1 ? 10 : 0;
        return b.y + b.height + sExtra;
      })
    );
    const padSide = 28;
    const padTop = 52;
    const padBottom = 28;

    const nextX = snapValue(minX - padSide, this.snapToGrid);
    const nextY = snapValue(minY - padTop, this.snapToGrid);
    const nextW = Math.max(160, snapValue(maxX + padSide - nextX, this.snapToGrid));
    const nextH = Math.max(120, snapValue(maxY + padBottom - nextY, this.snapToGrid));

    this.setDocument((prev) => {
      const updated: DiagramDocument = {
        ...prev,
        groups: prev.groups.map((g) =>
          g.id === groupId ? { ...g, x: nextX, y: nextY, width: nextW, height: nextH } : g
        ),
      };
      return reconcileContainment(updated, [{ kind: 'group', id: groupId }]);
    });
  };

  autoLayout = (direction: LayoutDirection = 'LR') => {
    if (!this.hasElements) return;
    this.setDocument((prev) => autoLayoutDiagram(prev, { direction, updateAnchors: true }));
    window.requestAnimationFrame(() => this.fitToView(this.doc));
    this.showToast('Layout diagram berhasil dirapikan.');
  };

  toggleLock = () => {
    if (this.selection.length === 0) return;
    const sel = this.selection;
    const nextLocked = !this.isSelectionLocked;
    this.setDocument((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) => (selectionHas(sel, 'node', n.id) ? { ...n, locked: nextLocked } : n)),
      groups: prev.groups.map((g) => (selectionHas(sel, 'group', g.id) ? { ...g, locked: nextLocked } : g)),
      texts: prev.texts.map((t) => (selectionHas(sel, 'text', t.id) ? { ...t, locked: nextLocked } : t)),
    }));
  };

  toggleTheme = () => {
    this.theme = this.theme === 'dark' ? 'light' : 'dark';
    applyTheme(this.theme);
    persistTheme(this.theme);
  };

  saveSelectionAsStencil = (name: string): boolean => {
    const envelope = buildClipboardEnvelope(this.doc, this.selection);
    if (!envelope) {
      this.showToast('Pilih minimal satu node, container, atau teks untuk disimpan sebagai stensil.', 'error');
      return false;
    }
    const stencil = buildStencil(name, envelope);
    const next = [stencil, ...this.stencils];
    this.stencils = next;
    if (!persistStencils(next)) {
      this.showToast('Stensil tersimpan sementara, tetapi penyimpanan browser penuh.', 'error');
    } else {
      this.showToast(`Stensil "${stencil.name}" disimpan.`);
    }
    return true;
  };

  renameStencil = (id: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    this.stencils = this.stencils.map((s) => (s.id === id ? { ...s, name: trimmed } : s));
    persistStencils(this.stencils);
  };

  deleteStencil = (id: string) => {
    this.stencils = this.stencils.filter((s) => s.id !== id);
    persistStencils(this.stencils);
  };

  exportStencils = () => {
    if (this.stencils.length === 0) return;
    const json = serializeStencils(this.stencils);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'infrasketch-stencils.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    this.showToast(`${this.stencils.length} stensil diekspor ke JSON.`);
  };

  importStencilsFile = async (file: File) => {
    try {
      const raw = await file.text();
      const parsed = parseImportedStencils(raw);
      if (!parsed.ok) {
        this.showToast(parsed.error, 'error');
        return;
      }
      const existingIds = new Set(this.stencils.map((s) => s.id));
      const incoming = parsed.stencils.map((s) =>
        existingIds.has(s.id) ? { ...s, id: generateId('stencil') } : s
      );
      const next = [...incoming, ...this.stencils].slice(0, 60);
      this.stencils = next;
      if (!persistStencils(next)) {
        this.showToast('Stensil diimpor sementara, tetapi penyimpanan browser penuh.', 'error');
      } else {
        this.showToast(`${incoming.length} stensil berhasil diimpor.`);
      }
    } catch {
      this.showToast('Gagal membaca file stensil.', 'error');
    }
  };

  insertStencil = (id: string, worldX?: number, worldY?: number) => {
    const stencil = this.stencils.find((s) => s.id === id);
    if (!stencil) return;
    const env = stencil.envelope;
    const boxes = [...env.groups, ...env.nodes, ...env.texts];
    if (boxes.length === 0) return;
    const minX = Math.min(...boxes.map((b) => b.x));
    const minY = Math.min(...boxes.map((b) => b.y));
    const maxX = Math.max(...boxes.map((b) => b.x + b.width));
    const maxY = Math.max(...boxes.map((b) => b.y + b.height));
    const target = worldX === undefined || worldY === undefined ? this.getViewportCenterWorld() : { x: worldX, y: worldY };
    const offset = {
      x: snapValue(target.x - (minX + maxX) / 2, this.snapToGrid),
      y: snapValue(target.y - (minY + maxY) / 2, this.snapToGrid),
    };
    const { nextDoc, pastedSelection } = pasteClipboardEnvelope(this.doc, env, offset);
    if (pastedSelection.length === 0) return;
    this.setDocument(() => nextDoc);
    this.selection = pastedSelection;
    this.toolMode = 'select';
  };

  selectAll = () => {
    this.selection = [
      ...this.doc.groups.map((g) => ({ kind: 'group' as const, id: g.id })),
      ...this.doc.nodes.map((n) => ({ kind: 'node' as const, id: n.id })),
      ...this.doc.texts.map((t) => ({ kind: 'text' as const, id: t.id })),
      ...this.doc.edges.map((e) => ({ kind: 'edge' as const, id: e.id })),
    ];
  };

  initLibrary = async () => {
    const { records, activeRecord } = await initializeLibrary(() =>
      ARCHITECTURE_TEMPLATES[0].build()
    );
    const openedOtherBeforeInit = this.activeDiagramId !== 'doc-default';
    if (openedOtherBeforeInit) {
      this.libraryRecords = await listDiagramRecords();
      this.libraryReady = true;
      return;
    }

    const editedDuringBoot = this.history.present !== this.bootDoc;
    this.libraryRecords = records;
    this.activeDiagramId = activeRecord.id;
    this.activeCreatedAt = activeRecord.createdAt;
    this.libraryReady = true;

    if (editedDuringBoot) {
      this.lastPersistedDoc = null;
      void this.persistActiveDiagram();
      return;
    }

    this.history = createInitialHistoryState(activeRecord.doc);
    this.lastPersistedDoc = activeRecord.doc;
    this.selection = [];
    this.toolMode = 'select';
    window.requestAnimationFrame(() => this.fitToView(activeRecord.doc));
  };

  flushSyncSave = () => {
    try {
      const currentDoc = this.doc;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentDoc));
      if (
        !this.deletedDiagramIds.has(this.activeDiagramId) &&
        currentDoc !== this.lastPersistedDoc &&
        (this.libraryReady || currentDoc !== this.bootDoc)
      ) {
        saveDraftBackup({
          id: this.activeDiagramId,
          createdAt: this.activeCreatedAt,
          doc: {
            ...currentDoc,
            version: 2,
            updatedAt: currentDoc.updatedAt || new Date().toISOString(),
          },
        });
      }
    } catch {
      // Ignore storage quota errors
    }
  };

  persistActiveDiagram = async () => {
    const id = this.activeDiagramId;
    const createdAt = this.activeCreatedAt;
    const docSnap = this.doc;
    if (!this.libraryReady && id === 'doc-default') return this.persistQueue;
    if (this.deletedDiagramIds.has(id)) return this.persistQueue;

    const run = async () => {
      if (this.deletedDiagramIds.has(id)) return;
      const currentDoc: DiagramDocument = {
        ...docSnap,
        version: 2,
        updatedAt: docSnap.updatedAt || new Date().toISOString(),
      };
      if (id === this.activeDiagramId) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(currentDoc));
        } catch {
          // Ignore storage quota errors silently
        }
      }
      const record = buildDiagramRecord(currentDoc, id, createdAt);
      await saveDiagramRecord(record);
      if (this.deletedDiagramIds.has(id)) {
        await deleteDiagramRecord(id);
        return;
      }
      if (id === this.activeDiagramId) {
        if (this.doc === docSnap) {
          this.lastPersistedDoc = docSnap;
          clearDraftBackup(id);
        }
        setActiveDiagramId(record.id);
      }
      this.libraryRecords = await listDiagramRecords();
    };

    this.persistQueue = this.persistQueue.then(run, run);
    return this.persistQueue;
  };

  openNewDiagramRecord = async (nextDoc: DiagramDocument, toastText?: string) => {
    if (this.libraryReady) {
      await this.persistActiveDiagram();
    } else {
      await this.persistQueue;
    }
    const record = buildDiagramRecord({
      ...nextDoc,
      version: 2,
      updatedAt: new Date().toISOString(),
    });
    const run = async () => {
      await saveDiagramRecord(record);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(record.doc));
      } catch {
        // Ignore storage quota errors
      }
      setActiveDiagramId(record.id);
      clearDraftBackup();
      this.libraryRecords = await listDiagramRecords();
    };
    this.activeDiagramId = record.id;
    this.activeCreatedAt = record.createdAt;
    this.history = createInitialHistoryState(record.doc);
    this.lastPersistedDoc = record.doc;
    this.selection = [];
    this.toolMode = 'select';
    this.persistQueue = this.persistQueue.then(run, run);
    await this.persistQueue;
    window.requestAnimationFrame(() => this.fitToView(record.doc));
    if (toastText) this.showToast(toastText);
  };

  switchDiagram = async (id: string) => {
    if (id === this.activeDiagramId) {
      this.libraryOpen = false;
      return;
    }
    if (this.libraryReady) {
      await this.persistActiveDiagram();
    } else {
      await this.persistQueue;
    }
    const records = await listDiagramRecords();
    const target = records.find((r) => r.id === id);
    if (!target) return;
    this.activeDiagramId = target.id;
    this.activeCreatedAt = target.createdAt;
    setActiveDiagramId(target.id);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(target.doc));
    } catch {
      // Ignore
    }
    this.history = createInitialHistoryState(target.doc);
    this.lastPersistedDoc = target.doc;
    this.selection = [];
    this.toolMode = 'select';
    this.libraryRecords = records;
    this.libraryOpen = false;
    window.requestAnimationFrame(() => this.fitToView(target.doc));
  };

  createBlankDiagram = async () => {
    const blankDoc: DiagramDocument = {
      version: 2,
      title: 'Arsitektur Baru',
      updatedAt: new Date().toISOString(),
      groups: [],
      nodes: [],
      texts: [],
      edges: [],
    };
    await this.openNewDiagramRecord(blankDoc, 'Diagram baru dibuat.');
  };

  duplicateDiagram = async (id: string) => {
    if (this.libraryReady) {
      await this.persistActiveDiagram();
    } else {
      await this.persistQueue;
    }
    const records = await listDiagramRecords();
    const target = records.find((r) => r.id === id);
    if (!target) return;
    const clonedDoc: DiagramDocument = structuredClone(target.doc);
    clonedDoc.title = `${target.title} (Salinan)`;
    clonedDoc.updatedAt = new Date().toISOString();
    await this.openNewDiagramRecord(clonedDoc, `Diagram "${clonedDoc.title}" diduplikat.`);
  };

  deleteDiagram = async (id: string) => {
    this.deletedDiagramIds.add(id);
    clearDraftBackup(id);
    const run = async () => {
      await deleteDiagramRecord(id);
      return listDiagramRecords();
    };
    const nextQueue = this.persistQueue.then(run, run);
    this.persistQueue = nextQueue.then(
      () => undefined,
      () => undefined
    );
    const remaining = await nextQueue;

    if (remaining.length === 0) {
      const blankDoc: DiagramDocument = {
        version: 2,
        title: 'Arsitektur Baru',
        updatedAt: new Date().toISOString(),
        groups: [],
        nodes: [],
        texts: [],
        edges: [],
      };
      const first = buildDiagramRecord(blankDoc);
      await saveDiagramRecord(first);
      this.activeDiagramId = first.id;
      this.activeCreatedAt = first.createdAt;
      setActiveDiagramId(first.id);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(first.doc));
      } catch {
        // Ignore
      }
      this.history = createInitialHistoryState(first.doc);
      this.lastPersistedDoc = first.doc;
      this.libraryRecords = [first];
      this.selection = [];
      this.showToast('Diagram dihapus.');
      return;
    }

    this.libraryRecords = remaining;
    if (id === this.activeDiagramId) {
      const next = remaining[0];
      this.activeDiagramId = next.id;
      this.activeCreatedAt = next.createdAt;
      setActiveDiagramId(next.id);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next.doc));
      } catch {
        // Ignore
      }
      this.history = createInitialHistoryState(next.doc);
      this.lastPersistedDoc = next.doc;
      this.selection = [];
      window.requestAnimationFrame(() => this.fitToView(next.doc));
    }
    this.showToast('Diagram dihapus dari library lokal.');
  };

  selectTemplate = (template: ArchitectureTemplate) => {
    const nextDoc = template.build();
    if (!this.hasElements) {
      this.setDocument(() => nextDoc);
      this.selection = [];
      this.toolMode = 'select';
      window.requestAnimationFrame(() => this.fitToView(nextDoc));
      this.showToast(`Template "${template.name}" dimuat.`);
      return;
    }
    void this.openNewDiagramRecord(nextDoc, `Template "${template.name}" dibuka sebagai diagram baru.`);
  };

  loadStarterTemplateById = (templateId: string) => {
    const tpl = ARCHITECTURE_TEMPLATES.find((t) => t.id === templateId);
    if (tpl) this.selectTemplate(tpl);
  };

  clearCanvas = () => {
    this.setDocument((prev) => ({
      ...prev,
      groups: [],
      nodes: [],
      texts: [],
      edges: [],
    }));
    this.selection = [];
    this.showToast('Kanvas dibersihkan. Gunakan Ctrl+Z untuk membatalkan.');
  };

  exportJson = () => {
    exportDiagramToJson(this.doc);
    this.showToast('File JSON berhasil diunduh.');
  };

  importFile = async (file: File) => {
    try {
      const result = await parseImportedFile(file);
      if (!result.ok) {
        this.showToast(result.error, 'error');
        return;
      }
      const warnSuffix =
        result.warnings && result.warnings.length > 0
          ? ` (${result.warnings.length} peringatan: ${result.warnings[0]})`
          : '';
      await this.openNewDiagramRecord(
        result.doc,
        `Diagram "${result.doc.title}" (${result.sourceLabel}) berhasil diimpor.${warnSuffix}`
      );
    } catch {
      this.showToast('Gagal membaca file yang dipilih.', 'error');
    }
  };

  importJsonFile = (file: File) => {
    void this.importFile(file);
  };

  importYamlText = (
    yamlText: string,
    format: IacFormat,
    direction: LayoutDirection,
    title?: string
  ): { ok: true; warnings: string[] } | { ok: false; error: string } => {
    const res = importIacYaml(yamlText, { format, direction, title });
    if (!res.ok) return { ok: false, error: res.error };
    const fmtLabel =
      res.detectedFormat === 'k8s'
        ? 'Kubernetes YAML'
        : res.detectedFormat === 'terraform'
          ? 'Terraform HCL'
          : 'Docker Compose';
    const warnSuffix =
      res.warnings.length > 0 ? ` (${res.warnings.length} peringatan)` : '';
    void this.openNewDiagramRecord(
      res.doc,
      `${fmtLabel} "${res.doc.title}" berhasil diimpor.${warnSuffix}`
    );
    return { ok: true, warnings: res.warnings };
  };

  handleGlobalKeyDown = (e: KeyboardEvent) => {
    const meta = e.metaKey || e.ctrlKey;
    const key = e.key.toLowerCase();

    if (meta && !e.altKey && key === 'k') {
      e.preventDefault();
      if (!this.exportModalOpen && !this.shortcutHelpOpen && !this.libraryOpen && !this.yamlImportModalOpen) {
        this.commandPaletteOpen = !this.commandPaletteOpen;
      }
      return;
    }

    if (
      this.exportModalOpen ||
      this.shortcutHelpOpen ||
      this.libraryOpen ||
      this.yamlImportModalOpen ||
      this.commandPaletteOpen
    ) {
      return;
    }

    const target = e.target as HTMLElement | null;
    const isEditing =
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable);
    if (isEditing) return;

    if (meta && e.altKey && key === 'c') {
      e.preventDefault();
      this.copyStyle();
      return;
    }
    if (meta && e.altKey && key === 'v') {
      e.preventDefault();
      this.pasteStyle();
      return;
    }

    if (meta && !e.altKey) {
      if (key === 'z') {
        e.preventDefault();
        if (e.shiftKey) this.redo();
        else this.undo();
        return;
      }
      if (key === 'y') {
        e.preventDefault();
        this.redo();
        return;
      }
      if (key === 'd') {
        e.preventDefault();
        this.duplicateSelected();
        return;
      }
      if (key === 'a') {
        e.preventDefault();
        this.selectAll();
        return;
      }
      if (key === 'c') {
        e.preventDefault();
        this.copy();
        return;
      }
      if (key === 'x') {
        e.preventDefault();
        this.cut();
        return;
      }
      if (key === 'v') {
        e.preventDefault();
        void this.paste();
        return;
      }
      if (key === 'l') {
        e.preventDefault();
        this.toggleLock();
        return;
      }
      if (key === 's') {
        e.preventDefault();
        this.exportJson();
        return;
      }
      if (e.key === '=' || e.key === '+') {
        e.preventDefault();
        const center = this.getCanvasCenter();
        const base = this.viewportAnim?.target ?? this.viewport;
        const nextZoom = stepDiscreteZoom(base.zoom, BUTTON_ZOOM_FACTOR, true);
        this.animateViewportTo(
          zoomViewportAt(base, center.x, center.y, nextZoom),
          center.x,
          center.y
        );
        return;
      }
      if (e.key === '-') {
        e.preventDefault();
        const center = this.getCanvasCenter();
        const base = this.viewportAnim?.target ?? this.viewport;
        const nextZoom = stepDiscreteZoom(base.zoom, 1 / BUTTON_ZOOM_FACTOR, true);
        this.animateViewportTo(
          zoomViewportAt(base, center.x, center.y, nextZoom),
          center.x,
          center.y
        );
        return;
      }
      if (e.key === '0') {
        e.preventDefault();
        const center = this.getCanvasCenter();
        const base = this.viewportAnim?.target ?? this.viewport;
        this.animateViewportTo(zoomViewportAt(base, center.x, center.y, 1), center.x, center.y);
        return;
      }
    }

    if (e.key === 'Delete' || e.key === 'Backspace') {
      if (this.selection.length > 0) {
        e.preventDefault();
        this.deleteSelected();
      }
      return;
    }

    if (e.key === 'F2' && this.selection.length === 1 && !meta && !e.altKey) {
      e.preventDefault();
      this.requestInlineEdit();
      return;
    }

    if (
      this.selection.length > 0 &&
      !meta &&
      !e.altKey &&
      ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)
    ) {
      e.preventDefault();
      const step = e.shiftKey ? GRID_SIZE : 1;
      const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
      const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
      const sel = this.selection;
      this.setDocument((prev) => nudgeSelection(prev, sel, dx, dy), 'nudge');
      return;
    }

    if (!meta && !e.altKey) {
      if (!e.shiftKey && key === 'v') this.toolMode = 'select';
      else if (!e.shiftKey && key === 'h') this.toolMode = 'pan';
      else if (!e.shiftKey && key === 'c') this.toolMode = 'connect';
      else if (!e.shiftKey && key === 't') this.toolMode = 'text';
      else if (!e.shiftKey && key === 'g') this.quickAddGroup(CATALOG_GROUPS[0]);
      else if (e.key === ']') this.reorder(e.shiftKey ? 'front' : 'forward');
      else if (e.key === '[') this.reorder(e.shiftKey ? 'back' : 'backward');
      else if (e.key === '?') this.shortcutHelpOpen = !this.shortcutHelpOpen;
      else if (e.key === 'Escape') {
        this.selection = [];
        this.toolMode = 'select';
        this.contextMenu = null;
      }
    }
  };
}

export function createEditorStore(initialDoc?: DiagramDocument): EditorStore {
  return new EditorStore(initialDoc);
}
