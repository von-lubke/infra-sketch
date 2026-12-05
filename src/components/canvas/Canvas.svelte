<script lang="ts">
  import type {
    AnchorSide,
    ContextMenuState,
    DiagramDocument,
    EndpointKind,
    InfraEdge,
    Selection,
    SelectionKind,
    ToolMode,
    Viewport,
    ViewportUpdater,
  } from '../../types/diagram';
  import { selectionHas, toggleSelectionItem } from '../../utils/diagramOps';
  import { type AlignmentGuide, computeSmartSnap, type RectBounds } from '../../utils/alignment';
  import { focusOnMount, nonPassiveWheel } from '../../utils/domActions';
  import {
    computeEdgeGeometry,
    getAnchorPoint,
    getGroupDescendantIds,
    pickClosestAnchor,
    type Point,
    type RectBox,
    rectIntersects,
    resolveEdgeEndpoint,
    snapValue,
  } from '../../utils/geometry';
  import CanvasToolbar from './CanvasToolbar.svelte';
  import {
    computeResizedBox,
    type DragState,
    type DraftEdgeState,
    type InlineEditState,
    isTypingInInput,
    type OriginItemSnapshot,
    type ResizeCorner,
  } from './canvasTypes';
  import SketchEdgeItem from './SketchEdgeItem.svelte';
  import SketchGroupItem from './SketchGroupItem.svelte';
  import SketchNodeItem from './SketchNodeItem.svelte';
  import SketchTextItem from './SketchTextItem.svelte';
  import ViewportControls from './ViewportControls.svelte';

  interface Props {
    doc: DiagramDocument;
    viewport: Viewport;
    onViewportChange: (updater: ViewportUpdater) => void;
    toolMode: ToolMode;
    onToolModeChange: (mode: ToolMode) => void;
    selection: Selection;
    onSelectionChange: (sel: Selection) => void;
    snapToGrid: boolean;
    onToggleSnapToGrid: () => void;
    canUndo: boolean;
    canRedo: boolean;
    onUndo: () => void;
    onRedo: () => void;
    onQuickAddVpc: () => void;
    onCreateTextAt: (worldX: number, worldY: number, variant?: 'note' | 'text') => string;
    onDropCatalogItem: (rawPayload: string, worldX: number, worldY: number) => void;
    onTransientDocument: (updater: (prev: DiagramDocument) => DiagramDocument) => void;
    onCommitDragMove: (beforeSnapshot: DiagramDocument, movedSelection: Selection) => void;
    onCommitDocument: (beforeSnapshot: DiagramDocument) => void;
    onRevertTransient: (beforeSnapshot: DiagramDocument) => void;
    onDuplicateForDrag: (
      baseDoc: DiagramDocument,
      targetSelection: Selection
    ) => { nextDoc: DiagramDocument; clonedSelection: Selection };
    onUpdateNodeLabel: (id: string, label: string) => void;
    onUpdateGroupLabel: (id: string, label: string) => void;
    onUpdateEdgeLabel: (id: string, label: string) => void;
    onUpdateTextContent: (id: string, text: string) => void;
    onCreateEdge: (
      sourceId: string,
      sourceKind: EndpointKind,
      sourceAnchor: AnchorSide,
      targetId: string,
      targetKind: EndpointKind,
      targetAnchor: AnchorSide
    ) => void;
    onReconnectEdge: (
      edgeId: string,
      end: 'source' | 'target',
      endpointId: string,
      endpointKind: EndpointKind,
      anchor: AnchorSide
    ) => void;
    onDeleteSelected: () => void;
    onClearCanvas: () => void;
    onFitToView: () => void;
    onLoadStarterTemplate: (templateId: string) => void;
    onOpenShortcutHelp: () => void;
    onOpenContextMenu: (menu: ContextMenuState) => void;
    inlineEditRequest?: { kind: SelectionKind; id: string; nonce: number } | null;
    onImportFile?: (file: File) => void;
    onContainerRef?: (el: HTMLDivElement | null) => void;
  }

  let {
    doc,
    viewport,
    onViewportChange,
    toolMode,
    onToolModeChange,
    selection,
    onSelectionChange,
    snapToGrid,
    onToggleSnapToGrid,
    canUndo,
    canRedo,
    onUndo,
    onRedo,
    onQuickAddVpc,
    onCreateTextAt,
    onDropCatalogItem,
    onTransientDocument,
    onCommitDragMove,
    onCommitDocument,
    onRevertTransient,
    onDuplicateForDrag,
    onUpdateNodeLabel,
    onUpdateGroupLabel,
    onUpdateEdgeLabel,
    onUpdateTextContent,
    onCreateEdge,
    onReconnectEdge,
    onDeleteSelected,
    onClearCanvas,
    onFitToView,
    onLoadStarterTemplate,
    onOpenShortcutHelp,
    onOpenContextMenu,
    inlineEditRequest = null,
    onImportFile,
    onContainerRef,
  }: Props = $props();

  let canvasContainerEl: HTMLDivElement | null = $state(null);
  let dragState: DragState | null = null;

  let hoveredKey = $state<string | null>(null);
  let spacePressed = $state(false);
  let copyModifierPressed = $state(false);
  let isDragOver = $state(false);
  let isFileDragOver = $state(false);
  let confirmClearOpen = $state(false);
  let marqueeBox = $state<{ x: number; y: number; width: number; height: number } | null>(null);
  let draftEdge = $state<DraftEdgeState | null>(null);
  let inlineEdit = $state<InlineEditState | null>(null);
  let activeGuides = $state<AlignmentGuide[]>([]);

  const isEmpty = $derived(
    doc.nodes.length === 0 && doc.groups.length === 0 && doc.texts.length === 0
  );

  $effect(() => {
    onContainerRef?.(canvasContainerEl);
    return () => onContainerRef?.(null);
  });

  function handleWindowKeyDown(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey) copyModifierPressed = true;
    if (e.code === 'Space' && !isTypingInInput(e.target)) {
      e.preventDefault();
      spacePressed = true;
    }
    if (e.key === 'Escape') {
      if (dragState?.beforeSnapshot) {
        onRevertTransient(dragState.beforeSnapshot);
        dragState = null;
      }
      marqueeBox = null;
      activeGuides = [];
      draftEdge = null;
      inlineEdit = null;
      confirmClearOpen = false;
    }
  }

  function handleWindowKeyUp(e: KeyboardEvent) {
    if (!e.ctrlKey && !e.metaKey && !e.altKey) copyModifierPressed = false;
    if (e.code === 'Space') spacePressed = false;
  }

  function handleWindowBlur() {
    spacePressed = false;
    copyModifierPressed = false;
  }

  function clientToWorld(clientX: number, clientY: number): Point {
    const rect = canvasContainerEl?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: (clientX - rect.left - viewport.panX) / viewport.zoom,
      y: (clientY - rect.top - viewport.panY) / viewport.zoom,
    };
  }

  function findEndpointAtPoint(
    pt: Point,
    excludeId?: string,
    excludeKind?: EndpointKind
  ): { id: string; kind: EndpointKind; box: RectBox } | null {
    for (let i = doc.nodes.length - 1; i >= 0; i--) {
      const n = doc.nodes[i];
      if (excludeKind === 'node' && n.id === excludeId) continue;
      if (
        pt.x >= n.x - 10 &&
        pt.x <= n.x + n.width + 10 &&
        pt.y >= n.y - 10 &&
        pt.y <= n.y + n.height + 10
      ) {
        return { id: n.id, kind: 'node', box: n };
      }
    }
    for (let i = doc.groups.length - 1; i >= 0; i--) {
      const g = doc.groups[i];
      if (excludeKind === 'group' && g.id === excludeId) continue;
      if (
        pt.x >= g.x - 10 &&
        pt.x <= g.x + g.width + 10 &&
        pt.y >= g.y - 10 &&
        pt.y <= g.y + g.height + 10
      ) {
        return { id: g.id, kind: 'group', box: g };
      }
    }
    return null;
  }

  function buildMoveOrigins(targetDoc: DiagramDocument, sel: Selection): OriginItemSnapshot[] {
    const groupIds = sel.filter((s) => s.kind === 'group').map((s) => s.id);
    const descendants = getGroupDescendantIds(targetDoc, groupIds);

    const gSet = new Set([...groupIds, ...descendants.groupIds]);
    const nSet = new Set([
      ...sel.filter((s) => s.kind === 'node').map((s) => s.id),
      ...descendants.nodeIds,
    ]);
    const tSet = new Set([
      ...sel.filter((s) => s.kind === 'text').map((s) => s.id),
      ...descendants.textIds,
    ]);

    const origins: OriginItemSnapshot[] = [];
    for (const g of targetDoc.groups) {
      if (gSet.has(g.id)) origins.push({ kind: 'group', id: g.id, x: g.x, y: g.y, width: g.width, height: g.height });
    }
    for (const n of targetDoc.nodes) {
      if (nSet.has(n.id)) origins.push({ kind: 'node', id: n.id, x: n.x, y: n.y, width: n.width, height: n.height });
    }
    for (const t of targetDoc.texts) {
      if (tSet.has(t.id)) origins.push({ kind: 'text', id: t.id, x: t.x, y: t.y, width: t.width, height: t.height });
    }
    return origins;
  }

  function handleWheelNative(e: WheelEvent) {
    const el = canvasContainerEl;
    if (!el) return;
    e.preventDefault();
    const rect = el.getBoundingClientRect();

    if (e.ctrlKey || e.metaKey) {
      const pointerX = e.clientX - rect.left;
      const pointerY = e.clientY - rect.top;
      const delta = Math.max(-0.25, Math.min(0.25, -e.deltaY * 0.0025));
      const zoomFactor = 1 + delta;
      onViewportChange((prev) => {
        const nextZoom = Math.min(2.2, Math.max(0.35, Number((prev.zoom * zoomFactor).toFixed(3))));
        const ratio = nextZoom / prev.zoom;
        return {
          zoom: nextZoom,
          panX: pointerX - (pointerX - prev.panX) * ratio,
          panY: pointerY - (pointerY - prev.panY) * ratio,
        };
      });
      return;
    }

    onViewportChange((prev) => ({
      ...prev,
      panX: prev.panX - e.deltaX,
      panY: prev.panY - e.deltaY,
    }));
  }

  function commitInlineEdit() {
    if (!inlineEdit) return;
    const raw = inlineEdit.value;
    const trimmed = raw.trim();
    if (inlineEdit.kind === 'node' && trimmed) {
      onUpdateNodeLabel(inlineEdit.id, trimmed);
    } else if (inlineEdit.kind === 'group' && trimmed) {
      onUpdateGroupLabel(inlineEdit.id, trimmed);
    } else if (inlineEdit.kind === 'edge') {
      onUpdateEdgeLabel(inlineEdit.id, trimmed);
    } else if (inlineEdit.kind === 'text') {
      onUpdateTextContent(inlineEdit.id, trimmed ? raw : 'Catatan');
    }
    inlineEdit = null;
  }

  function startInlineEditForItem(kind: SelectionKind, id: string) {
    if (inlineEdit) commitInlineEdit();
    if (kind === 'node') {
      const n = doc.nodes.find((item) => item.id === id);
      if (!n) return;
      inlineEdit = {
        kind: 'node',
        id: n.id,
        value: n.label,
        worldX: n.x + 54,
        worldY: n.y + n.height / 2 - 14,
        width: n.width - 62,
      };
    } else if (kind === 'group') {
      const g = doc.groups.find((item) => item.id === id);
      if (!g) return;
      inlineEdit = {
        kind: 'group',
        id: g.id,
        value: g.label,
        worldX: g.x + 10,
        worldY: g.y - 30,
        width: 220,
      };
    } else if (kind === 'text') {
      const t = doc.texts.find((item) => item.id === id);
      if (!t) return;
      inlineEdit = {
        kind: 'text',
        id: t.id,
        value: t.text,
        worldX: t.x + 6,
        worldY: t.y + 6,
        width: t.width - 12,
        height: t.height - 12,
        multiline: true,
      };
    } else if (kind === 'edge') {
      const ed = doc.edges.find((item) => item.id === id);
      if (!ed) return;
      const src = resolveEdgeEndpoint(doc, ed.sourceId, ed.sourceKind);
      const tgt = resolveEdgeEndpoint(doc, ed.targetId, ed.targetKind);
      if (!src || !tgt) return;
      const geom = computeEdgeGeometry(ed, src, tgt);
      inlineEdit = {
        kind: 'edge',
        id: ed.id,
        value: ed.label,
        worldX: geom.midpoint.x - 70,
        worldY: geom.midpoint.y - 14,
        width: 140,
      };
    }
  }

  let lastInlineEditNonce = 0;
  $effect(() => {
    const req = inlineEditRequest;
    if (!req || req.nonce === lastInlineEditNonce) return;
    lastInlineEditNonce = req.nonce;
    startInlineEditForItem(req.kind, req.id);
  });

  function beginCapture(el: Element, pointerId: number) {
    try {
      el.setPointerCapture(pointerId);
    } catch {
      // Ignore synthetic events in tests
    }
  }

  function handleCanvasPointerDown(e: PointerEvent) {
    if (inlineEdit) commitInlineEdit();
    confirmClearOpen = false;

    if (toolMode === 'connect' && draftEdge && !dragState) {
      draftEdge = null;
      return;
    }

    const world = clientToWorld(e.clientX, e.clientY);

    if (toolMode === 'text' && e.button === 0 && !spacePressed) {
      e.preventDefault();
      const id = onCreateTextAt(world.x, world.y, 'note');
      inlineEdit = {
        kind: 'text',
        id,
        value: 'Catatan baru',
        worldX: snapValue(world.x - 90, snapToGrid) + 8,
        worldY: snapValue(world.y - 36, snapToGrid) + 8,
        width: 164,
        height: 56,
        multiline: true,
      };
      return;
    }

    const shouldPan = e.button === 1 || spacePressed || toolMode === 'pan' || toolMode === 'connect';
    if (shouldPan) {
      const captureTarget = e.currentTarget as Element;
      dragState = {
        kind: 'pan',
        pointerId: e.pointerId,
        captureTarget,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startWorldX: world.x,
        startWorldY: world.y,
        originPanX: viewport.panX,
        originPanY: viewport.panY,
      };
      beginCapture(captureTarget, e.pointerId);
      return;
    }

    if (e.button === 0 && toolMode === 'select') {
      if (!e.shiftKey) onSelectionChange([]);
      const captureTarget = canvasContainerEl ?? (e.currentTarget as Element);
      dragState = {
        kind: 'marquee',
        pointerId: e.pointerId,
        captureTarget,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startWorldX: world.x,
        startWorldY: world.y,
        pendingSelection: e.shiftKey ? selection : [],
      };
      beginCapture(captureTarget, e.pointerId);
    }
  }

  function startMovableItemPointerDown(
    e: PointerEvent,
    kind: 'node' | 'group' | 'text',
    item: { id: string; locked?: boolean }
  ) {
    e.stopPropagation();
    if (inlineEdit) commitInlineEdit();
    confirmClearOpen = false;

    if (spacePressed || toolMode === 'pan' || e.button === 1) {
      handleCanvasPointerDown(e);
      return;
    }

    if (e.button !== 0) return;

    if (toolMode === 'connect') {
      if (kind === 'text') return;
      const box = item as unknown as RectBox;
      const world = clientToWorld(e.clientX, e.clientY);
      if (!draftEdge) {
        const anchor = pickClosestAnchor(box, world);
        draftEdge = {
          sourceId: item.id,
          sourceKind: kind,
          sourceAnchor: anchor,
          currentWorld: world,
        };
      } else if (!(draftEdge.sourceKind === kind && draftEdge.sourceId === item.id)) {
        const targetAnchor = draftEdge.hoverTargetAnchor ?? pickClosestAnchor(box, world);
        onCreateEdge(
          draftEdge.sourceId,
          draftEdge.sourceKind,
          draftEdge.sourceAnchor,
          item.id,
          kind,
          targetAnchor
        );
        draftEdge = null;
        onToolModeChange('select');
      } else {
        draftEdge = null;
      }
      return;
    }

    const isCopyMod = e.ctrlKey || e.metaKey || e.altKey;
    const alreadySelected = selectionHas(selection, kind, item.id);

    if (e.shiftKey && !isCopyMod) {
      const nextSel = toggleSelectionItem(selection, { kind, id: item.id });
      onSelectionChange(nextSel);
      return;
    }

    const effectiveSelection: Selection = alreadySelected ? selection : [{ kind, id: item.id }];
    if (!alreadySelected && !isCopyMod) {
      onSelectionChange(effectiveSelection);
    }

    if (item.locked) {
      if (!alreadySelected) onSelectionChange([{ kind, id: item.id }]);
      return;
    }

    const world = clientToWorld(e.clientX, e.clientY);
    const captureTarget = canvasContainerEl ?? (e.currentTarget as Element);

    dragState = {
      kind: 'move',
      pointerId: e.pointerId,
      captureTarget,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startWorldX: world.x,
      startWorldY: world.y,
      duplicateOnDrag: isCopyMod,
      hasCloned: false,
      pendingSelection: effectiveSelection,
      collapseSelectionOnClick:
        alreadySelected && selection.length > 1 && !isCopyMod ? { kind, id: item.id } : undefined,
      moveOrigins: isCopyMod ? undefined : buildMoveOrigins(doc, effectiveSelection),
      beforeSnapshot: doc,
      hasMoved: false,
    };
  }

  function handlePortPointerDown(
    e: PointerEvent,
    id: string,
    kind: EndpointKind,
    box: RectBox,
    side: AnchorSide
  ) {
    e.stopPropagation();
    if (inlineEdit) commitInlineEdit();
    if (spacePressed || toolMode === 'pan' || e.button === 1) {
      handleCanvasPointerDown(e);
      return;
    }
    const startPt = getAnchorPoint(box, side);
    const captureTarget = canvasContainerEl ?? (e.currentTarget as Element);
    dragState = {
      kind: 'connect',
      pointerId: e.pointerId,
      captureTarget,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startWorldX: startPt.x,
      startWorldY: startPt.y,
      sourceId: id,
      sourceKind: kind,
      sourceAnchor: side,
    };
    draftEdge = {
      sourceId: id,
      sourceKind: kind,
      sourceAnchor: side,
      currentWorld: startPt,
    };
    beginCapture(captureTarget, e.pointerId);
  }

  function handleResizeStart(
    e: PointerEvent,
    resizeKind: 'node' | 'group' | 'text',
    box: RectBox & { locked?: boolean },
    corner: ResizeCorner
  ) {
    e.stopPropagation();
    if (spacePressed || toolMode === 'pan' || e.button === 1) {
      handleCanvasPointerDown(e);
      return;
    }
    if (box.locked) return;
    const world = clientToWorld(e.clientX, e.clientY);
    const captureTarget = canvasContainerEl ?? (e.currentTarget as Element);
    dragState = {
      kind: 'resize',
      pointerId: e.pointerId,
      captureTarget,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startWorldX: world.x,
      startWorldY: world.y,
      resizeKind,
      targetId: box.id,
      originX: box.x,
      originY: box.y,
      originW: box.width,
      originH: box.height,
      resizeCorner: corner,
      beforeSnapshot: doc,
      hasMoved: false,
    };
    beginCapture(captureTarget, e.pointerId);
  }

  function handleEdgePointerDown(e: PointerEvent, edge: InfraEdge) {
    e.stopPropagation();
    if (inlineEdit) commitInlineEdit();
    confirmClearOpen = false;
    if (spacePressed || toolMode === 'pan' || e.button === 1) {
      handleCanvasPointerDown(e);
      return;
    }
    if (e.shiftKey) {
      onSelectionChange(toggleSelectionItem(selection, { kind: 'edge', id: edge.id }));
    } else {
      onSelectionChange([{ kind: 'edge', id: edge.id }]);
    }
  }

  function handleReconnectStart(e: PointerEvent, edge: InfraEdge, end: 'source' | 'target') {
    e.stopPropagation();
    if (spacePressed || toolMode === 'pan') {
      handleCanvasPointerDown(e);
      return;
    }
    const fixedKind: EndpointKind =
      end === 'source' ? (edge.targetKind ?? 'node') : (edge.sourceKind ?? 'node');
    const fixedId = end === 'source' ? edge.targetId : edge.sourceId;
    const fixedAnchor = end === 'source' ? edge.targetAnchor : edge.sourceAnchor;
    const fixedBox = resolveEdgeEndpoint(doc, fixedId, fixedKind);
    if (!fixedBox) return;

    const world = clientToWorld(e.clientX, e.clientY);
    const captureTarget = canvasContainerEl ?? (e.currentTarget as Element);
    dragState = {
      kind: 'reconnect-edge',
      pointerId: e.pointerId,
      captureTarget,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startWorldX: world.x,
      startWorldY: world.y,
      reconnectEdgeId: edge.id,
      reconnectEnd: end,
      fixedEndpoint: { id: fixedId, kind: fixedKind, anchor: fixedAnchor },
    };
    draftEdge = {
      sourceId: fixedId,
      sourceKind: fixedKind,
      sourceAnchor: fixedAnchor,
      currentWorld: world,
    };
    beginCapture(captureTarget, e.pointerId);
  }

  function handlePointerMove(e: PointerEvent) {
    const world = clientToWorld(e.clientX, e.clientY);

    if (toolMode === 'connect' && draftEdge && !dragState) {
      const target = findEndpointAtPoint(world, draftEdge.sourceId, draftEdge.sourceKind);
      draftEdge = {
        ...draftEdge,
        currentWorld: world,
        hoverTargetId: target?.id,
        hoverTargetKind: target?.kind,
        hoverTargetAnchor: target ? pickClosestAnchor(target.box, world) : undefined,
      };
      return;
    }

    const drag = dragState;
    if (!drag) return;

    if (drag.kind === 'pan') {
      const dx = e.clientX - drag.startClientX;
      const dy = e.clientY - drag.startClientY;
      onViewportChange((prev) => ({
        ...prev,
        panX: (drag.originPanX ?? 0) + dx,
        panY: (drag.originPanY ?? 0) + dy,
      }));
      return;
    }

    if (drag.kind === 'marquee') {
      const x = Math.min(drag.startWorldX, world.x);
      const y = Math.min(drag.startWorldY, world.y);
      const width = Math.abs(world.x - drag.startWorldX);
      const height = Math.abs(world.y - drag.startWorldY);
      marqueeBox = { x, y, width, height };
      if (width > 3 || height > 3) {
        drag.hasMoved = true;
        const box = { x, y, width, height };
        const hits: Selection = [...(drag.pendingSelection ?? [])];
        const pushUnique = (kind: 'node' | 'group' | 'text' | 'edge', id: string) => {
          if (!selectionHas(hits, kind, id)) hits.push({ kind, id });
        };
        for (const n of doc.nodes) {
          if (rectIntersects(box, n)) pushUnique('node', n.id);
        }
        for (const t of doc.texts) {
          if (rectIntersects(box, t)) pushUnique('text', t.id);
        }
        for (const g of doc.groups) {
          if (rectIntersects(box, g)) pushUnique('group', g.id);
        }
        for (const edge of doc.edges) {
          const src = resolveEdgeEndpoint(doc, edge.sourceId, edge.sourceKind);
          const tgt = resolveEdgeEndpoint(doc, edge.targetId, edge.targetKind);
          if (!src || !tgt) continue;
          const geom = computeEdgeGeometry(edge, src, tgt);
          if (
            geom.midpoint.x >= box.x &&
            geom.midpoint.x <= box.x + box.width &&
            geom.midpoint.y >= box.y &&
            geom.midpoint.y <= box.y + box.height
          ) {
            pushUnique('edge', edge.id);
          }
        }
        onSelectionChange(hits);
      }
      return;
    }

    if (drag.kind === 'move') {
      if (!drag.hasMoved) {
        const distPx = Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY);
        if (distPx <= 3) return;
        drag.hasMoved = true;
        beginCapture(drag.captureTarget, drag.pointerId);
      }

      let origins = drag.moveOrigins;
      if (drag.duplicateOnDrag && !drag.hasCloned && drag.beforeSnapshot && drag.pendingSelection) {
        const { nextDoc, clonedSelection } = onDuplicateForDrag(
          drag.beforeSnapshot,
          drag.pendingSelection
        );
        drag.hasCloned = true;
        drag.pendingSelection = clonedSelection;
        origins = buildMoveOrigins(nextDoc, clonedSelection);
        drag.moveOrigins = origins;
        onTransientDocument(() => nextDoc);
        onSelectionChange(clonedSelection);
      }

      if (!origins || origins.length === 0) return;

      const rawDx = world.x - drag.startWorldX;
      const rawDy = world.y - drag.startWorldY;
      // Snap via smart alignment guides first; fall back to grid snap per unmatched axis
      const anchorOrigin = origins[0];
      const movingKeys = new Set(origins.map((o) => `${o.kind}:${o.id}`));
      let minMoveX = Infinity;
      let minMoveY = Infinity;
      let maxMoveX = -Infinity;
      let maxMoveY = -Infinity;
      for (const o of origins) {
        const ox = o.x + rawDx;
        const oy = o.y + rawDy;
        minMoveX = Math.min(minMoveX, ox);
        minMoveY = Math.min(minMoveY, oy);
        maxMoveX = Math.max(maxMoveX, ox + o.width);
        maxMoveY = Math.max(maxMoveY, oy + o.height);
      }
      const movingBox: RectBounds = {
        x: minMoveX,
        y: minMoveY,
        width: maxMoveX - minMoveX,
        height: maxMoveY - minMoveY,
      };
      const candidates: RectBounds[] = [
        ...doc.nodes.filter((n) => !movingKeys.has(`node:${n.id}`)),
        ...doc.groups.filter((g) => !movingKeys.has(`group:${g.id}`)),
        ...doc.texts.filter((t) => !movingKeys.has(`text:${t.id}`)),
      ];
      const smartSnap = computeSmartSnap(movingBox, candidates, 6 / viewport.zoom);
      activeGuides = smartSnap.guides;

      const dx = smartSnap.matchedX
        ? Math.round(rawDx + smartSnap.dxAdjust)
        : snapValue(anchorOrigin.x + rawDx, snapToGrid) - anchorOrigin.x;
      const dy = smartSnap.matchedY
        ? Math.round(rawDy + smartSnap.dyAdjust)
        : snapValue(anchorOrigin.y + rawDy, snapToGrid) - anchorOrigin.y;

      const originMap = new Map(origins.map((o) => [`${o.kind}:${o.id}`, o]));
      onTransientDocument((prev) => ({
        ...prev,
        groups: prev.groups.map((g) => {
          const o = originMap.get(`group:${g.id}`);
          return o ? { ...g, x: o.x + dx, y: o.y + dy } : g;
        }),
        nodes: prev.nodes.map((n) => {
          const o = originMap.get(`node:${n.id}`);
          return o ? { ...n, x: o.x + dx, y: o.y + dy } : n;
        }),
        texts: prev.texts.map((t) => {
          const o = originMap.get(`text:${t.id}`);
          return o ? { ...t, x: o.x + dx, y: o.y + dy } : t;
        }),
      }));
      return;
    }

    if (drag.kind === 'resize' && drag.targetId && drag.resizeCorner && drag.resizeKind) {
      const dx = world.x - drag.startWorldX;
      const dy = world.y - drag.startWorldY;
      drag.hasMoved = true;
      const minW = drag.resizeKind === 'group' ? 200 : drag.resizeKind === 'node' ? 110 : 100;
      const minH = drag.resizeKind === 'group' ? 130 : drag.resizeKind === 'node' ? 60 : 44;

      const nextBox = computeResizedBox(
        drag.resizeCorner,
        drag.originX ?? 0,
        drag.originY ?? 0,
        drag.originW ?? minW,
        drag.originH ?? minH,
        dx,
        dy,
        minW,
        minH,
        snapToGrid
      );

      const targetId = drag.targetId;
      const rKind = drag.resizeKind;
      onTransientDocument((prev) => ({
        ...prev,
        groups:
          rKind === 'group'
            ? prev.groups.map((g) => (g.id === targetId ? { ...g, ...nextBox } : g))
            : prev.groups,
        nodes:
          rKind === 'node'
            ? prev.nodes.map((n) => (n.id === targetId ? { ...n, ...nextBox } : n))
            : prev.nodes,
        texts:
          rKind === 'text'
            ? prev.texts.map((t) => (t.id === targetId ? { ...t, ...nextBox } : t))
            : prev.texts,
      }));
      return;
    }

    if ((drag.kind === 'connect' || drag.kind === 'reconnect-edge') && draftEdge) {
      const excludeId = drag.kind === 'connect' ? drag.sourceId : drag.fixedEndpoint?.id;
      const excludeKind = drag.kind === 'connect' ? drag.sourceKind : drag.fixedEndpoint?.kind;
      const target = findEndpointAtPoint(world, excludeId, excludeKind);
      draftEdge = {
        ...draftEdge,
        currentWorld: world,
        hoverTargetId: target?.id,
        hoverTargetKind: target?.kind,
        hoverTargetAnchor: target ? pickClosestAnchor(target.box, world) : undefined,
      };
    }
  }

  function finishDrag(cancelled = false) {
    const drag = dragState;
    if (!drag) return;
    dragState = null;

    try {
      if (drag.captureTarget.hasPointerCapture(drag.pointerId)) {
        drag.captureTarget.releasePointerCapture(drag.pointerId);
      }
    } catch {
      // Ignore release errors
    }

    marqueeBox = null;
    activeGuides = [];

    if (cancelled) {
      if (drag.beforeSnapshot) onRevertTransient(drag.beforeSnapshot);
      draftEdge = null;
      return;
    }

    if (drag.kind === 'move') {
      if (drag.hasMoved && drag.beforeSnapshot) {
        onCommitDragMove(drag.beforeSnapshot, drag.pendingSelection ?? selection);
      } else if (drag.collapseSelectionOnClick) {
        onSelectionChange([drag.collapseSelectionOnClick]);
      }
      return;
    }

    if (drag.kind === 'resize' && drag.hasMoved && drag.beforeSnapshot) {
      onCommitDocument(drag.beforeSnapshot);
      return;
    }

    if (drag.kind === 'connect' && draftEdge) {
      if (
        draftEdge.hoverTargetId &&
        draftEdge.hoverTargetKind &&
        draftEdge.hoverTargetAnchor &&
        !(
          draftEdge.sourceKind === draftEdge.hoverTargetKind &&
          draftEdge.sourceId === draftEdge.hoverTargetId
        )
      ) {
        onCreateEdge(
          draftEdge.sourceId,
          draftEdge.sourceKind,
          draftEdge.sourceAnchor,
          draftEdge.hoverTargetId,
          draftEdge.hoverTargetKind,
          draftEdge.hoverTargetAnchor
        );
      }
      draftEdge = null;
      return;
    }

    if (drag.kind === 'reconnect-edge' && draftEdge && drag.reconnectEdgeId && drag.reconnectEnd) {
      if (draftEdge.hoverTargetId && draftEdge.hoverTargetKind && draftEdge.hoverTargetAnchor) {
        onReconnectEdge(
          drag.reconnectEdgeId,
          drag.reconnectEnd,
          draftEdge.hoverTargetId,
          draftEdge.hoverTargetKind,
          draftEdge.hoverTargetAnchor
        );
      }
      draftEdge = null;
    }
  }

  function handleDragOver(e: DragEvent) {
    if (e.dataTransfer?.types.includes('application/infrasketch-item')) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
      if (!isDragOver) isDragOver = true;
      isFileDragOver = false;
      return;
    }
    if (onImportFile && e.dataTransfer?.types.includes('Files')) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
      if (!isDragOver) isDragOver = true;
      isFileDragOver = true;
    }
  }

  function handleDragLeave(e: DragEvent) {
    if (e.currentTarget === e.target) {
      isDragOver = false;
      isFileDragOver = false;
    }
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    const wasFileDrag = isFileDragOver;
    isDragOver = false;
    isFileDragOver = false;
    const payload = e.dataTransfer?.getData('application/infrasketch-item');
    if (payload) {
      const world = clientToWorld(e.clientX, e.clientY);
      onDropCatalogItem(payload, world.x, world.y);
      return;
    }
    const droppedFile = e.dataTransfer?.files?.[0];
    if ((wasFileDrag || droppedFile) && droppedFile && onImportFile) {
      onImportFile(droppedFile);
    }
  }

  function handleContextMenu(
    e: MouseEvent,
    itemKind?: 'node' | 'group' | 'edge' | 'text',
    itemId?: string
  ) {
    e.preventDefault();
    e.stopPropagation();
    if (itemKind && itemId && !selectionHas(selection, itemKind, itemId)) {
      onSelectionChange([{ kind: itemKind, id: itemId }]);
    }
    const world = clientToWorld(e.clientX, e.clientY);
    onOpenContextMenu({
      clientX: e.clientX,
      clientY: e.clientY,
      worldX: world.x,
      worldY: world.y,
    });
  }

  function adjustZoom(delta: number) {
    const rect = canvasContainerEl?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    onViewportChange((prev) => {
      const nextZoom = Math.min(2.2, Math.max(0.35, Number((prev.zoom + delta).toFixed(2))));
      const ratio = nextZoom / prev.zoom;
      return {
        zoom: nextZoom,
        panX: cx - (cx - prev.panX) * ratio,
        panY: cy - (cy - prev.panY) * ratio,
      };
    });
  }

  function resetZoom100() {
    const rect = canvasContainerEl?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    onViewportChange((prev) => {
      const ratio = 1 / prev.zoom;
      return {
        zoom: 1,
        panX: cx - (cx - prev.panX) * ratio,
        panY: cy - (cy - prev.panY) * ratio,
      };
    });
  }

  const draftConnectorCoords = $derived.by(() => {
    if (!draftEdge) return null;
    const srcBox = resolveEdgeEndpoint(doc, draftEdge.sourceId, draftEdge.sourceKind);
    if (!srcBox) return null;
    const start = getAnchorPoint(srcBox, draftEdge.sourceAnchor);
    let end = draftEdge.currentWorld;
    if (draftEdge.hoverTargetId && draftEdge.hoverTargetAnchor) {
      const tgt = resolveEdgeEndpoint(doc, draftEdge.hoverTargetId, draftEdge.hoverTargetKind);
      if (tgt) end = getAnchorPoint(tgt, draftEdge.hoverTargetAnchor);
    }
    return { start, end };
  });

  const worldDotStep = $derived(viewport.zoom < 0.5 ? 40 : 20);
  const dotSpacing = $derived(worldDotStep * viewport.zoom);
  const canvasCursor = $derived(
    spacePressed || toolMode === 'pan'
      ? 'cursor-grab active:cursor-grabbing'
      : toolMode === 'connect' || toolMode === 'text'
        ? 'cursor-crosshair'
        : copyModifierPressed
          ? 'cursor-copy'
          : 'cursor-default'
  );
  const singleSelection = $derived(selection.length === 1 ? selection[0] : null);
</script>

<svelte:window
  onkeydown={handleWindowKeyDown}
  onkeyup={handleWindowKeyUp}
  onblur={handleWindowBlur}
  onpointerup={() => finishDrag(false)}
/>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  bind:this={canvasContainerEl}
  use:nonPassiveWheel={handleWheelNative}
  ondragover={handleDragOver}
  ondragleave={handleDragLeave}
  ondrop={handleDrop}
  onpointermove={handlePointerMove}
  onpointerup={() => finishDrag(false)}
  onpointercancel={() => finishDrag(true)}
  oncontextmenu={(e) => handleContextMenu(e)}
  class={`relative flex-1 h-full overflow-hidden bg-[#fbfcfe] ${canvasCursor}`}
  style={`background-image: radial-gradient(circle, #cbd5e1 1.15px, transparent 1.15px); background-size: ${dotSpacing}px ${dotSpacing}px; background-position: ${viewport.panX}px ${viewport.panY}px;`}
>
  {#if isDragOver}
    <div class="pointer-events-none absolute inset-3 rounded-2xl border-2 border-dashed border-indigo-400 bg-indigo-50/20 z-30 transition-opacity flex items-center justify-center">
      {#if isFileDragOver}
        <div class="px-4 py-2 rounded-xl bg-white/95 border border-indigo-200 shadow-sm text-xs font-medium text-indigo-700">
          Lepas file JSON, PNG, SVG, atau YAML untuk mengimpor diagram
        </div>
      {/if}
    </div>
  {/if}

  <CanvasToolbar
    {toolMode}
    {canUndo}
    {canRedo}
    hasSelection={selection.length > 0}
    {isEmpty}
    {confirmClearOpen}
    {onToolModeChange}
    onClearDraftEdge={() => (draftEdge = null)}
    {onQuickAddVpc}
    {onUndo}
    {onRedo}
    {onDeleteSelected}
    onToggleConfirmClear={() => (confirmClearOpen = !confirmClearOpen)}
    onCloseConfirmClear={() => (confirmClearOpen = false)}
    {onClearCanvas}
    {onOpenShortcutHelp}
    onCommitInlineEdit={commitInlineEdit}
  />

  {#if toolMode === 'connect'}
    <div class="absolute top-[70px] left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 bg-slate-900 text-white text-xs rounded-lg shadow-sm pointer-events-none whitespace-nowrap">
      {draftEdge
        ? 'Klik komponen atau container tujuan untuk menyelesaikan panah (Esc untuk batal)'
        : 'Klik komponen/container awal, lalu klik tujuan'}
    </div>
  {/if}

  {#if toolMode === 'text'}
    <div class="absolute top-[70px] left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 bg-slate-900 text-white text-xs rounded-lg shadow-sm pointer-events-none whitespace-nowrap">
      Klik di mana saja pada kanvas untuk menempatkan catatan (Esc untuk batal)
    </div>
  {/if}

  <!-- Main SVG Sketch Viewport -->
  <svg class="w-full h-full block" onpointerdown={handleCanvasPointerDown}>
    <g transform={`translate(${viewport.panX}, ${viewport.panY}) scale(${viewport.zoom})`}>
      <!-- Layer 1: VPC / Subnet / Cluster Group Containers -->
      <g>
        {#each doc.groups as group (group.id)}
          {@const isSelected = selectionHas(selection, 'group', group.id)}
          {@const showResize =
            singleSelection?.kind === 'group' && singleSelection.id === group.id && !group.locked}
          {@const isConnectOrigin =
            draftEdge?.sourceKind === 'group' && draftEdge.sourceId === group.id}
          {@const showPorts = isSelected || toolMode === 'connect' || Boolean(draftEdge)}
          <SketchGroupItem
            {group}
            {isSelected}
            showResizeHandles={showResize}
            {isConnectOrigin}
            {showPorts}
            onPointerDown={(e, g) => startMovableItemPointerDown(e, 'group', g)}
            onDoubleClick={(e, g) => {
              e.stopPropagation();
              startInlineEditForItem('group', g.id);
            }}
            onContextMenu={handleContextMenu}
            onResizeStart={(e, g, corner) => handleResizeStart(e, 'group', g, corner)}
            onPortPointerDown={handlePortPointerDown}
            onHoverChange={(key) => (hoveredKey = key)}
          />
        {/each}
      </g>

      <!-- Layer 2: Labeled Connector Edges -->
      <g>
        {#each doc.edges as edge (edge.id)}
          {@const srcBox = resolveEdgeEndpoint(doc, edge.sourceId, edge.sourceKind)}
          {@const tgtBox = resolveEdgeEndpoint(doc, edge.targetId, edge.targetKind)}
          {#if srcBox && tgtBox}
            {@const isSelected = selectionHas(selection, 'edge', edge.id)}
            {@const showReconnect =
              singleSelection?.kind === 'edge' && singleSelection.id === edge.id}
            <SketchEdgeItem
              {edge}
              sourceBox={srcBox}
              targetBox={tgtBox}
              {isSelected}
              showReconnectHandles={showReconnect}
              onSelect={handleEdgePointerDown}
              onDoubleClick={(e, ed) => {
                e.stopPropagation();
                startInlineEditForItem('edge', ed.id);
              }}
              onContextMenu={handleContextMenu}
              onReconnectStart={handleReconnectStart}
            />
          {/if}
        {/each}
      </g>

      <!-- Layer 3: Cloud Service Nodes -->
      <g>
        {#each doc.nodes as node (node.id)}
          {@const isSelected = selectionHas(selection, 'node', node.id)}
          {@const showResize =
            singleSelection?.kind === 'node' && singleSelection.id === node.id && !node.locked}
          {@const isConnectOrigin =
            draftEdge?.sourceKind === 'node' && draftEdge.sourceId === node.id}
          {@const showPorts =
            isSelected ||
            hoveredKey === `node:${node.id}` ||
            toolMode === 'connect' ||
            Boolean(draftEdge)}
          <SketchNodeItem
            {node}
            {isSelected}
            showResizeHandles={showResize}
            {isConnectOrigin}
            {showPorts}
            onPointerDown={(e, n) => startMovableItemPointerDown(e, 'node', n)}
            onDoubleClick={(e, n) => {
              e.stopPropagation();
              startInlineEditForItem('node', n.id);
            }}
            onContextMenu={handleContextMenu}
            onResizeStart={(e, n, corner) => handleResizeStart(e, 'node', n, corner)}
            onPortPointerDown={handlePortPointerDown}
            onHoverChange={(key) => (hoveredKey = key)}
          />
        {/each}
      </g>

      <!-- Layer 4: Sticky Notes & Free Text Annotations -->
      <g>
        {#each doc.texts as item (item.id)}
          {@const isSelected = selectionHas(selection, 'text', item.id)}
          {@const showResize =
            singleSelection?.kind === 'text' && singleSelection.id === item.id && !item.locked}
          <SketchTextItem
            {item}
            {isSelected}
            showResizeHandles={showResize}
            onPointerDown={(e, t) => startMovableItemPointerDown(e, 'text', t)}
            onDoubleClick={(e, t) => {
              e.stopPropagation();
              startInlineEditForItem('text', t.id);
            }}
            onContextMenu={handleContextMenu}
            onResizeStart={(e, t, corner) => handleResizeStart(e, 'text', t, corner)}
          />
        {/each}
      </g>

      <!-- Layer 5: Live Draft Connector Line -->
      {#if draftConnectorCoords}
        <g class="pointer-events-none">
          <line
            x1={draftConnectorCoords.start.x}
            y1={draftConnectorCoords.start.y}
            x2={draftConnectorCoords.end.x}
            y2={draftConnectorCoords.end.y}
            stroke="#4f46e5"
            stroke-width={2}
            stroke-dasharray="6 4"
            stroke-linecap="round"
          />
          <circle
            cx={draftConnectorCoords.end.x}
            cy={draftConnectorCoords.end.y}
            r={5}
            fill="#4f46e5"
          />
        </g>
      {/if}

      <!-- Layer 6: Marquee Selection Rectangle -->
      {#if marqueeBox}
        <rect
          x={marqueeBox.x}
          y={marqueeBox.y}
          width={marqueeBox.width}
          height={marqueeBox.height}
          fill="rgba(79, 70, 229, 0.08)"
          stroke="#4f46e5"
          stroke-width={1.2 / viewport.zoom}
          stroke-dasharray={`${5 / viewport.zoom} ${3 / viewport.zoom}`}
          class="pointer-events-none"
        />
      {/if}

      <!-- Layer 7: Smart Alignment Guides -->
      {#if activeGuides.length > 0}
        <g class="pointer-events-none">
          {#each activeGuides as guide, idx (`${guide.orientation}-${guide.pos}-${idx}`)}
            {#if guide.orientation === 'vertical'}
              <line
                x1={guide.pos}
                y1={guide.start}
                x2={guide.pos}
                y2={guide.end}
                stroke="#ec4899"
                stroke-width={1.15 / viewport.zoom}
                stroke-dasharray={guide.kind === 'center' ? `${4 / viewport.zoom} ${3 / viewport.zoom}` : undefined}
              />
            {:else}
              <line
                x1={guide.start}
                y1={guide.pos}
                x2={guide.end}
                y2={guide.pos}
                stroke="#ec4899"
                stroke-width={1.15 / viewport.zoom}
                stroke-dasharray={guide.kind === 'center' ? `${4 / viewport.zoom} ${3 / viewport.zoom}` : undefined}
              />
            {/if}
          {/each}
        </g>
      {/if}
    </g>
  </svg>

  <!-- Inline Label / Text Editor Overlay -->
  {#if inlineEdit}
    {#key `${inlineEdit.kind}:${inlineEdit.id}`}
      {#if inlineEdit.multiline}
        <textarea
          use:focusOnMount
          value={inlineEdit.value}
          oninput={(e) => {
            if (inlineEdit) inlineEdit.value = e.currentTarget.value;
          }}
          onblur={commitInlineEdit}
          onkeydown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              commitInlineEdit();
            }
            if (e.key === 'Escape') inlineEdit = null;
          }}
          style={`left: ${Math.max(8, inlineEdit.worldX * viewport.zoom + viewport.panX)}px; top: ${Math.max(8, inlineEdit.worldY * viewport.zoom + viewport.panY)}px; width: ${Math.max(140, inlineEdit.width * viewport.zoom)}px; height: ${Math.max(54, (inlineEdit.height ?? 60) * viewport.zoom)}px; font-family: var(--font-sketch);`}
          class="absolute z-40 px-2 py-1.5 text-sm bg-white text-slate-900 border-2 border-indigo-500 rounded-md shadow-md outline-none resize-none"
        ></textarea>
      {:else}
        <input
          type="text"
          use:focusOnMount
          value={inlineEdit.value}
          oninput={(e) => {
            if (inlineEdit) inlineEdit.value = e.currentTarget.value;
          }}
          onblur={commitInlineEdit}
          onkeydown={(e) => {
            if (e.key === 'Enter') commitInlineEdit();
            if (e.key === 'Escape') inlineEdit = null;
          }}
          style={`left: ${Math.max(8, inlineEdit.worldX * viewport.zoom + viewport.panX)}px; top: ${Math.max(8, inlineEdit.worldY * viewport.zoom + viewport.panY)}px; width: ${Math.max(120, inlineEdit.width * viewport.zoom)}px; font-family: var(--font-sketch);`}
          class="absolute z-40 px-2 py-1 text-sm bg-white text-slate-900 border-2 border-indigo-500 rounded-md shadow-md outline-none"
        />
      {/if}
    {/key}
  {/if}

  <!-- Clean Empty Canvas State -->
  {#if isEmpty}
    <div class="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
      <div class="pointer-events-auto max-w-md text-center bg-white/95 border border-slate-200 rounded-2xl p-6 shadow-xs">
        <h3 class="text-base font-semibold text-slate-900">Kanvas Infrastruktur Kosong</h3>
        <p class="text-xs text-slate-500 mt-1.5 leading-relaxed">
          Seret komponen cloud atau VPC dari sidebar kiri ke kanvas, atau mulai cepat dengan template arsitektur siap pakai.
        </p>
        <div class="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onclick={() => onLoadStarterTemplate('three-tier')}
            class="px-3.5 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            Muat 3-Tier Web App
          </button>
          <button
            type="button"
            onclick={() => onLoadStarterTemplate('microservices-k8s')}
            class="px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            Muat Microservices K8s
          </button>
        </div>
      </div>
    </div>
  {/if}

  <ViewportControls
    zoom={viewport.zoom}
    {snapToGrid}
    onAdjustZoom={adjustZoom}
    onResetZoom100={resetZoom100}
    {onFitToView}
    {onToggleSnapToGrid}
  />

  <!-- Subtle Bottom-Right Interaction Hint -->
  <div class="hidden lg:flex absolute bottom-4 right-4 z-20 items-center gap-2 text-[11px] text-slate-400 pointer-events-none">
    <span>Double-klik edit teks</span>
    <span aria-hidden="true">·</span>
    <span>Ctrl+Drag duplikat</span>
    <span aria-hidden="true">·</span>
    <span>? pintasan</span>
  </div>
</div>
