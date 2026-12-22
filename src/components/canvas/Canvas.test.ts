// @vitest-environment jsdom
import { act, render } from '@testing-library/svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { DiagramDocument, Viewport, ViewportUpdater } from '../../types/diagram';
import Canvas from './Canvas.svelte';

class MockPointerEvent extends MouseEvent {
  pointerId: number;
  pointerType: string;
  constructor(type: string, params: PointerEventInit = {}) {
    super(type, params);
    this.pointerId = params.pointerId ?? 1;
    this.pointerType = params.pointerType ?? 'mouse';
  }
}

if (typeof globalThis.PointerEvent === 'undefined') {
  (globalThis as unknown as { PointerEvent: typeof PointerEvent }).PointerEvent =
    MockPointerEvent as unknown as typeof PointerEvent;
}

function makeDoc(withNode = true): DiagramDocument {
  return {
    version: 2,
    title: 'Test Diagram',
    updatedAt: '2026-11-27T00:00:00.000Z',
    groups: [],
    nodes: withNode
      ? [
          {
            id: 'node-1',
            type: 'compute',
            provider: 'aws',
            label: 'EC2',
            sublabel: 't3.micro',
            iconKey: 'server',
            x: 100,
            y: 100,
            width: 170,
            height: 70,
            colorTheme: 'indigo',
            seed: 1,
          },
        ]
      : [],
    texts: [],
    edges: [],
  };
}

function makeCanvasProps(doc = makeDoc(true), onClearCanvas = vi.fn()) {
  return {
    doc,
    viewport: { panX: 0, panY: 0, zoom: 1 },
    onViewportChange: vi.fn(),
    toolMode: 'select' as const,
    onToolModeChange: vi.fn(),
    selection: [],
    onSelectionChange: vi.fn(),
    snapToGrid: true,
    onToggleSnapToGrid: vi.fn(),
    canUndo: false,
    canRedo: false,
    onUndo: vi.fn(),
    onRedo: vi.fn(),
    onQuickAddVpc: vi.fn(),
    onCreateTextAt: vi.fn(() => 'text-1'),
    onDropCatalogItem: vi.fn(),
    onTransientDocument: vi.fn(),
    onCommitDragMove: vi.fn(),
    onCommitDocument: vi.fn(),
    onRevertTransient: vi.fn(),
    onDuplicateForDrag: vi.fn(() => ({ nextDoc: doc, clonedSelection: [] })),
    onUpdateNodeLabel: vi.fn(),
    onUpdateGroupLabel: vi.fn(),
    onUpdateEdgeLabel: vi.fn(),
    onUpdateTextContent: vi.fn(),
    onCreateEdge: vi.fn(),
    onReconnectEdge: vi.fn(),
    onDeleteSelected: vi.fn(),
    onClearCanvas,
    onFitToView: vi.fn(),
    onLoadStarterTemplate: vi.fn(),
    onOpenShortcutHelp: vi.fn(),
    onOpenContextMenu: vi.fn(),
  };
}

describe('Canvas reset confirmation popover', () => {
  it('renders the reset confirmation dialog outside the overflow-x-auto toolbar pill so it is never clipped', async () => {
    const { container } = render(Canvas, { props: makeCanvasProps() });

    const resetBtn = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Reset'
    ) as HTMLButtonElement | undefined;
    expect(resetBtn).toBeDefined();
    expect(resetBtn?.disabled).toBe(false);

    await act(() => {
      resetBtn?.click();
    });

    const dialog = container.querySelector('[role="dialog"]') as HTMLElement | null;
    expect(dialog).not.toBeNull();
    expect(dialog?.textContent).toContain('Hapus semua komponen dan konektor di kanvas ini?');

    // Verify Reset button lives in the scrollable pill while the dialog is outside it
    const scrollPill = resetBtn?.parentElement;
    expect(scrollPill?.className).toContain('overflow-x-auto');
    expect(scrollPill?.contains(dialog)).toBe(false);
    expect(dialog?.parentElement).toBe(scrollPill?.parentElement);
    expect(dialog?.parentElement?.className).not.toContain('overflow-x-auto');
    expect(dialog?.parentElement?.className).not.toContain('overflow-hidden');
  });

  it('handles Batal, Ya Reset, outside click, toggle click, Escape, and empty canvas state', async () => {
    const onClearCanvas = vi.fn();
    const { container, rerender } = render(Canvas, {
      props: makeCanvasProps(makeDoc(true), onClearCanvas),
    });

    const getResetBtn = () =>
      Array.from(container.querySelectorAll('button')).find(
        (b) => b.textContent?.trim() === 'Reset'
      ) as HTMLButtonElement;

    // Open and cancel with Batal
    await act(() => {
      getResetBtn().click();
    });
    expect(container.querySelector('[role="dialog"]')).not.toBeNull();

    const cancelBtn = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Batal'
    ) as HTMLButtonElement;
    await act(() => {
      cancelBtn.click();
    });
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(onClearCanvas).not.toHaveBeenCalled();

    // Open and close via outside mousedown
    await act(() => {
      getResetBtn().click();
    });
    expect(container.querySelector('[role="dialog"]')).not.toBeNull();

    await act(() => {
      document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    });
    expect(container.querySelector('[role="dialog"]')).toBeNull();

    // Open and close via Escape
    await act(() => {
      getResetBtn().click();
    });
    expect(container.querySelector('[role="dialog"]')).not.toBeNull();

    await act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(container.querySelector('[role="dialog"]')).toBeNull();

    // Open and toggle closed by clicking Reset again
    await act(() => {
      getResetBtn().click();
    });
    expect(container.querySelector('[role="dialog"]')).not.toBeNull();
    await act(() => {
      getResetBtn().click();
    });
    expect(container.querySelector('[role="dialog"]')).toBeNull();

    // Open and confirm Ya, Reset
    await act(() => {
      getResetBtn().click();
    });
    const confirmBtn = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Ya, Reset'
    ) as HTMLButtonElement;
    await act(() => {
      confirmBtn.click();
    });
    expect(onClearCanvas).toHaveBeenCalledTimes(1);
    expect(container.querySelector('[role="dialog"]')).toBeNull();

    // Empty canvas disables Reset and closes dialog if open
    await act(() => {
      getResetBtn().click();
    });
    expect(container.querySelector('[role="dialog"]')).not.toBeNull();

    await rerender(makeCanvasProps(makeDoc(false), onClearCanvas));
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(getResetBtn().disabled).toBe(true);
  });

  it('aligns popover under Reset button and clamps within toolbar wrapper width', async () => {
    const { container } = render(Canvas, { props: makeCanvasProps() });

    const resetBtn = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Reset'
    ) as HTMLButtonElement;
    const wrapper = resetBtn.parentElement?.parentElement as HTMLElement;

    wrapper.getBoundingClientRect = () =>
      ({ left: 100, right: 700, top: 72, bottom: 114, width: 600, height: 42 }) as DOMRect;
    resetBtn.getBoundingClientRect = () =>
      ({ left: 610, right: 660, top: 78, bottom: 108, width: 50, height: 30 }) as DOMRect;

    await act(() => {
      resetBtn.click();
    });

    const dialog = container.querySelector('[role="dialog"]') as HTMLElement;
    // right-aligned to Reset: (660 - 100) - 224 = 336px
    expect(dialog.style.left).toBe('336px');

    // Narrow viewport clamping: Reset near left edge after horizontal scroll
    wrapper.getBoundingClientRect = () =>
      ({ left: 20, right: 320, top: 72, bottom: 114, width: 300, height: 42 }) as DOMRect;
    resetBtn.getBoundingClientRect = () =>
      ({ left: 30, right: 80, top: 78, bottom: 108, width: 50, height: 30 }) as DOMRect;

    await act(() => {
      window.dispatchEvent(new Event('resize'));
    });

    // (80 - 20) - 224 = -164, clamped to 0px
    expect(dialog.style.left).toBe('0px');
  });
});

describe('Canvas inline editing & double-click', () => {
  it('opens inline edit on double-click for nodes, groups, plain texts, and edges without pointer-capture interference', async () => {
    const doc: DiagramDocument = {
      version: 2,
      title: 'Inline Edit Test',
      updatedAt: '2026-12-05T00:00:00.000Z',
      groups: [
        {
          id: 'grp-1',
          kind: 'vpc',
          label: 'Main VPC',
          meta: '10.0.0.0/16',
          x: 40,
          y: 40,
          width: 400,
          height: 260,
          colorTheme: 'indigo',
          seed: 1,
        },
      ],
      nodes: [
        {
          id: 'node-1',
          type: 'server',
          provider: 'generic',
          label: 'API Server',
          sublabel: 'Node.js',
          iconKey: 'server',
          x: 60,
          y: 80,
          width: 184,
          height: 76,
          colorTheme: 'sky',
          seed: 2,
          parentId: 'grp-1',
        },
        {
          id: 'node-2',
          type: 'database',
          provider: 'generic',
          label: 'Postgres DB',
          sublabel: 'v16',
          iconKey: 'database',
          x: 280,
          y: 80,
          width: 184,
          height: 76,
          colorTheme: 'emerald',
          seed: 3,
        },
      ],
      texts: [
        {
          id: 'txt-plain',
          text: 'Teks Polos Awal',
          variant: 'text',
          x: 60,
          y: 200,
          width: 180,
          height: 72,
          colorTheme: 'slate',
          seed: 4,
        },
      ],
      edges: [
        {
          id: 'edge-1',
          sourceId: 'node-1',
          sourceKind: 'node',
          sourceAnchor: 'right',
          targetId: 'node-2',
          targetKind: 'node',
          targetAnchor: 'left',
          label: 'SQL',
          lineStyle: 'solid',
          routing: 'straight',
          arrowHead: 'end',
          colorTheme: 'slate',
          seed: 5,
        },
      ],
    };

    const props = makeCanvasProps(doc);
    const { container, rerender } = render(Canvas, { props });

    const canvasRoot = container.firstElementChild as HTMLElement;
    const captureSpy = vi.fn();
    canvasRoot.setPointerCapture = captureSpy;

    // 1. Clicking node without moving must NOT eagerly call setPointerCapture
    const nodeText = Array.from(container.querySelectorAll('text')).find((t) =>
      t.textContent?.includes('API Server')
    );
    const nodeHitGroup = nodeText?.closest('g[class]') as SVGGElement | null;
    expect(nodeHitGroup).not.toBeNull();

    await act(() => {
      nodeHitGroup?.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, button: 0 }));
    });
    expect(captureSpy).not.toHaveBeenCalled();

    // Double-click node opens inline input and commits on Enter
    await act(() => {
      nodeHitGroup?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    });
    const nodeInput = container.querySelector('input[type="text"]') as HTMLInputElement | null;
    expect(nodeInput).not.toBeNull();
    expect(nodeInput?.value).toBe('API Server');
    await act(() => {
      nodeInput!.value = 'Order API';
      nodeInput!.dispatchEvent(new Event('input', { bubbles: true }));
      nodeInput!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
    expect(props.onUpdateNodeLabel).toHaveBeenCalledWith('node-1', 'Order API');

    // 2. Double-click plain text opens multiline textarea and commits on blur
    const plainTextEl = Array.from(container.querySelectorAll('text')).find((t) =>
      t.textContent?.includes('Teks Polos Awal')
    );
    const plainTextGroup = plainTextEl?.closest('g[class]') as SVGGElement | null;
    await act(() => {
      plainTextGroup?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    });
    const textarea = container.querySelector('textarea') as HTMLTextAreaElement | null;
    expect(textarea).not.toBeNull();
    expect(textarea?.value).toBe('Teks Polos Awal');
    await act(() => {
      textarea!.value = 'Catatan Arsitektur Baru';
      textarea!.dispatchEvent(new Event('input', { bubbles: true }));
      textarea!.dispatchEvent(new FocusEvent('blur'));
    });
    expect(props.onUpdateTextContent).toHaveBeenCalledWith('txt-plain', 'Catatan Arsitektur Baru');

    // 3. Double-click group opens inline input and commits on Enter
    const groupTextEl = Array.from(container.querySelectorAll('text')).find((t) =>
      t.textContent?.includes('Main VPC')
    );
    const groupHit = groupTextEl?.closest('g[class]') as SVGGElement | null;
    await act(() => {
      groupHit?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    });
    const groupInput = container.querySelector('input[type="text"]') as HTMLInputElement | null;
    expect(groupInput).not.toBeNull();
    expect(groupInput?.value).toBe('Main VPC');

    // 4. inlineEditRequest from ContextMenu / F2 opens inline editor for requested item
    await rerender({
      ...props,
      inlineEditRequest: { kind: 'edge', id: 'edge-1', nonce: 12345 },
    });
    const edgeInput = container.querySelector('input[type="text"]') as HTMLInputElement | null;
    expect(edgeInput).not.toBeNull();
    expect(edgeInput?.value).toBe('SQL');
  });

  it('renders stackCount replica badges for stacked nodes and containers', () => {
    const doc = makeDoc(true);
    doc.nodes[0].stackCount = 3;
    doc.groups = [
      {
        id: 'grp-pod',
        kind: 'k8s-pod-box',
        label: 'Pod Box',
        meta: 'Deployment',
        x: 60,
        y: 60,
        width: 260,
        height: 180,
        colorTheme: 'sky',
        seed: 2,
        stackCount: 5,
      },
    ];
    const { container } = render(Canvas, { props: makeCanvasProps(doc) });
    const allTexts = Array.from(container.querySelectorAll('text')).map((t) => t.textContent?.trim());
    expect(allTexts).toContain('×3');
    expect(allTexts).toContain('×5');
  });

  it('hides child nodes when container has collapsed flag without rendering fold button on header', async () => {
    const doc = makeDoc(true);
    doc.groups = [
      {
        id: 'grp-pod',
        kind: 'k8s-pod-box',
        label: 'Pod Box',
        meta: 'Deployment',
        x: 60,
        y: 60,
        width: 280,
        height: 180,
        colorTheme: 'sky',
        seed: 2,
        layout: 'vstack',
      },
    ];
    doc.nodes[0].parentId = 'grp-pod';

    const props = makeCanvasProps(doc);
    const { container, rerender } = render(Canvas, { props });

    // Child node EC2 is visible while expanded and no fold button is shown
    expect(
      Array.from(container.querySelectorAll('text')).some((t) => t.textContent?.includes('EC2'))
    ).toBe(true);
    expect(container.querySelector('[aria-label="Lipat container Pod Box"]')).toBeNull();

    // Rerender with collapsed = true -> child EC2 is hidden and summary label is shown (backward-compat)
    const collapsedDoc: DiagramDocument = {
      ...doc,
      groups: [{ ...doc.groups[0], collapsed: true }],
    };
    await rerender({ ...props, doc: collapsedDoc });
    const texts = Array.from(container.querySelectorAll('text')).map((t) => t.textContent?.trim());
    expect(texts.some((t) => t?.includes('EC2'))).toBe(false);
    expect(texts).toContain('1 komponen');
  });
});

describe('Canvas smooth & responsive trackpad / touch / wheel zoom', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  function setupStatefulCanvas() {
    let viewport: Viewport = { panX: 0, panY: 0, zoom: 1 };
    let rerenderFn: ((props: Record<string, unknown>) => Promise<void>) | null = null;
    const baseProps = makeCanvasProps(makeDoc(true));
    const onViewportChange = vi.fn((updater: ViewportUpdater) => {
      viewport = typeof updater === 'function' ? updater(viewport) : updater;
      void rerenderFn?.({ ...baseProps, viewport, onViewportChange });
    });
    const rendered = render(Canvas, {
      props: { ...baseProps, viewport, onViewportChange },
    });
    rerenderFn = rendered.rerender as unknown as (props: Record<string, unknown>) => Promise<void>;
    const canvasRoot = rendered.container.firstElementChild as HTMLDivElement;
    canvasRoot.getBoundingClientRect = () =>
      ({ left: 0, top: 0, right: 1000, bottom: 700, width: 1000, height: 700 }) as DOMRect;
    return {
      ...rendered,
      canvasRoot,
      onViewportChange,
      getViewport: () => viewport,
    };
  }

  it('batches rapid trackpad pinch wheel events into one rAF frame with responsive cursor-anchored zoom', async () => {
    vi.useFakeTimers();
    const { canvasRoot, onViewportChange, getViewport } = setupStatefulCanvas();

    // Simulate 3 high-frequency trackpad pinch wheel events within a single animation frame
    const e1 = new WheelEvent('wheel', {
      ctrlKey: true,
      deltaY: -2,
      clientX: 400,
      clientY: 250,
      bubbles: true,
      cancelable: true,
    });
    const e2 = new WheelEvent('wheel', {
      ctrlKey: true,
      deltaY: -3,
      clientX: 400,
      clientY: 250,
      bubbles: true,
      cancelable: true,
    });
    const e3 = new WheelEvent('wheel', {
      ctrlKey: true,
      deltaY: -5,
      clientX: 400,
      clientY: 250,
      bubbles: true,
      cancelable: true,
    });

    canvasRoot.dispatchEvent(e1);
    canvasRoot.dispatchEvent(e2);
    canvasRoot.dispatchEvent(e3);

    expect(e1.defaultPrevented).toBe(true);
    // Coalesced: not flushed until next animation frame
    expect(onViewportChange).not.toHaveBeenCalled();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(20);
    });

    expect(onViewportChange).toHaveBeenCalledTimes(1);
    const vp = getViewport();
    // Total deltaY = -10 => exp(0.10) ≈ 1.10517
    expect(vp.zoom).toBeCloseTo(Math.exp(0.1), 4);
    // World point under cursor (400, 250) stays pinned
    expect((400 - vp.panX) / vp.zoom).toBeCloseTo(400, 3);
    expect((250 - vp.panY) / vp.zoom).toBeCloseTo(250, 3);
  });

  it('batches two-finger trackpad pan deltas cleanly per frame', async () => {
    vi.useFakeTimers();
    const { canvasRoot, onViewportChange, getViewport } = setupStatefulCanvas();

    canvasRoot.dispatchEvent(
      new WheelEvent('wheel', { deltaX: 12, deltaY: 18, bubbles: true, cancelable: true })
    );
    canvasRoot.dispatchEvent(
      new WheelEvent('wheel', { deltaX: 8, deltaY: 12, bubbles: true, cancelable: true })
    );

    expect(onViewportChange).not.toHaveBeenCalled();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(20);
    });

    expect(onViewportChange).toHaveBeenCalledTimes(1);
    expect(getViewport()).toEqual({ panX: -20, panY: -30, zoom: 1 });
  });

  it('smoothly eases discrete mouse-wheel Ctrl+Scroll and +/- button zooms over multiple frames', async () => {
    vi.useFakeTimers();
    const { container, canvasRoot, onViewportChange, getViewport, rerender } = setupStatefulCanvas();

    // Discrete notched mouse wheel Ctrl+Scroll
    canvasRoot.dispatchEvent(
      new WheelEvent('wheel', {
        ctrlKey: true,
        deltaY: -100,
        deltaX: 0,
        clientX: 500,
        clientY: 350,
        bubbles: true,
        cancelable: true,
      })
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(20);
    });
    const midZoom = getViewport().zoom;
    const expectedTarget = Math.exp(0.14);
    expect(midZoom).toBeGreaterThan(1);
    expect(midZoom).toBeLessThan(expectedTarget);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });
    expect(getViewport().zoom).toBeCloseTo(expectedTarget, 4);
    expect(onViewportChange.mock.calls.length).toBeGreaterThan(2);

    // Sync updated viewport prop just as App.svelte passes reactive editor.viewport
    const beforeBtnZoom = getViewport().zoom;
    await rerender({
      ...makeCanvasProps(makeDoc(true)),
      viewport: getViewport(),
      onViewportChange,
    });

    // Clicking '+' button also eases smoothly around canvas center
    const zoomInBtn = container.querySelector('button[aria-label="Perbesar kanvas"]') as HTMLButtonElement;
    await act(() => {
      zoomInBtn.click();
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });
    expect(getViewport().zoom).toBeCloseTo(beforeBtnZoom * 1.2, 4);
  });

  it('supports Safari gesturestart/gesturechange trackpad pinch and two-finger touchscreen pinch', async () => {
    vi.useFakeTimers();
    const { canvasRoot, getViewport } = setupStatefulCanvas();

    // 1. Safari GestureEvent pinch
    const gStart = new Event('gesturestart', { bubbles: true, cancelable: true }) as Event & {
      scale: number;
      clientX: number;
      clientY: number;
    };
    gStart.scale = 1;
    gStart.clientX = 300;
    gStart.clientY = 200;
    canvasRoot.dispatchEvent(gStart);
    expect(gStart.defaultPrevented).toBe(true);

    const gChange = new Event('gesturechange', { bubbles: true, cancelable: true }) as Event & {
      scale: number;
      clientX: number;
      clientY: number;
    };
    gChange.scale = 1.25;
    gChange.clientX = 300;
    gChange.clientY = 200;
    canvasRoot.dispatchEvent(gChange);
    canvasRoot.dispatchEvent(new Event('gestureend', { bubbles: true, cancelable: true }));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(20);
    });
    expect(getViewport().zoom).toBeCloseTo(1.25, 4);

    // 2. Two-finger touch pinch on touchscreen
    canvasRoot.dispatchEvent(
      new PointerEvent('pointerdown', {
        pointerId: 11,
        pointerType: 'touch',
        clientX: 200,
        clientY: 200,
        bubbles: true,
      })
    );
    canvasRoot.dispatchEvent(
      new PointerEvent('pointerdown', {
        pointerId: 12,
        pointerType: 'touch',
        clientX: 300,
        clientY: 200,
        bubbles: true,
      })
    );
    // Spread fingers from distance 100 -> 150 (1.5x zoom)
    canvasRoot.dispatchEvent(
      new PointerEvent('pointermove', {
        pointerId: 12,
        pointerType: 'touch',
        clientX: 350,
        clientY: 200,
        bubbles: true,
      })
    );
    await act(async () => {
      await vi.advanceTimersByTimeAsync(20);
    });

    expect(getViewport().zoom).toBeCloseTo(1.25 * 1.5, 4);

    canvasRoot.dispatchEvent(
      new PointerEvent('pointerup', { pointerId: 11, pointerType: 'touch', bubbles: true })
    );
    canvasRoot.dispatchEvent(
      new PointerEvent('pointerup', { pointerId: 12, pointerType: 'touch', bubbles: true })
    );
  });
});

describe('Canvas bug fix regressions', () => {
  it('does not hijack Space on focused buttons or while a modal is open', async () => {
    const { container, rerender } = render(Canvas, { props: makeCanvasProps() });
    const resetBtn = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Reset'
    ) as HTMLButtonElement;

    const btnSpace = new KeyboardEvent('keydown', { code: 'Space', bubbles: true, cancelable: true });
    await act(() => {
      resetBtn.dispatchEvent(btnSpace);
    });
    expect(btnSpace.defaultPrevented).toBe(false);

    await rerender({ ...makeCanvasProps(), modalOpen: true });
    const modalSpace = new KeyboardEvent('keydown', { code: 'Space', bubbles: true, cancelable: true });
    await act(() => {
      window.dispatchEvent(modalSpace);
    });
    expect(modalSpace.defaultPrevented).toBe(false);
  });

  it('stops Escape propagation when canceling inline edit or reset dialog so selection stays intact', async () => {
    const props = makeCanvasProps(makeDoc(true));
    const { container } = render(Canvas, {
      props: {
        ...props,
        inlineEditRequest: { kind: 'node', id: 'node-1', nonce: 99 },
      },
    });
    expect(container.querySelector('input[type="text"]')).not.toBeNull();

    const bubbleSpy = vi.fn();
    window.addEventListener('keydown', bubbleSpy);
    try {
      await act(() => {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(container.querySelector('input[type="text"]')).toBeNull();
      expect(bubbleSpy).not.toHaveBeenCalled();

      // Second Escape (nothing active) propagates normally to clear selection / exit tool mode
      await act(() => {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(bubbleSpy).toHaveBeenCalledTimes(1);
    } finally {
      window.removeEventListener('keydown', bubbleSpy);
    }
  });

  it('uses effective collapsed group bounds when connecting in connect mode', async () => {
    const doc = makeDoc(true);
    doc.groups = [
      {
        id: 'grp-col',
        kind: 'vpc',
        label: 'Collapsed VPC',
        meta: '10.0.0.0/16',
        x: 300,
        y: 100,
        width: 500,
        height: 400,
        colorTheme: 'indigo',
        seed: 2,
        collapsed: true,
      },
    ];
    const props = { ...makeCanvasProps(doc), toolMode: 'connect' as const };
    const { container } = render(Canvas, { props });
    const canvasRoot = container.firstElementChild as HTMLDivElement;
    canvasRoot.getBoundingClientRect = () =>
      ({ left: 0, top: 0, right: 1000, bottom: 700, width: 1000, height: 700 }) as DOMRect;

    const grpText = Array.from(container.querySelectorAll('text')).find((t) =>
      t.textContent?.includes('Collapsed VPC')
    );
    const grpHit = grpText?.closest('g[class]') as SVGGElement;
    const nodeText = Array.from(container.querySelectorAll('text')).find((t) =>
      t.textContent?.includes('EC2')
    );
    const nodeHit = nodeText?.closest('g[class]') as SVGGElement;

    // Click near bottom edge of collapsed card (y=164 inside 68px height, well above raw bottom y=500)
    await act(() => {
      grpHit.dispatchEvent(
        new PointerEvent('pointerdown', { bubbles: true, button: 0, clientX: 420, clientY: 164 })
      );
      nodeHit.dispatchEvent(
        new PointerEvent('pointerdown', { bubbles: true, button: 0, clientX: 180, clientY: 135 })
      );
    });

    expect(props.onCreateEdge).toHaveBeenCalledTimes(1);
    expect(props.onCreateEdge.mock.calls[0][2]).toBe('bottom');
  });

  it('positions inline textarea using actual post-layout text coordinates in text mode', async () => {
    const baseDoc = makeDoc(false);
    const props = {
      ...makeCanvasProps(baseDoc),
      toolMode: 'text' as const,
      onCreateTextAt: vi.fn(() => 'txt-auto'),
    };
    const { container, rerender } = render(Canvas, { props });
    const canvasRoot = container.firstElementChild as HTMLDivElement;
    canvasRoot.getBoundingClientRect = () =>
      ({ left: 0, top: 0, right: 1000, bottom: 700, width: 1000, height: 700 }) as DOMRect;
    const svg = canvasRoot.querySelector('svg.w-full.h-full') as SVGSVGElement;

    await act(() => {
      svg.dispatchEvent(
        new PointerEvent('pointerdown', { bubbles: true, button: 0, clientX: 120, clientY: 120 })
      );
    });
    expect(props.onCreateTextAt).toHaveBeenCalledTimes(1);

    // Simulate store relocating the newly created note via auto-stack layout to (320, 220)
    const updatedDoc: DiagramDocument = {
      ...baseDoc,
      texts: [
        {
          id: 'txt-auto',
          text: 'Catatan baru',
          variant: 'note',
          x: 320,
          y: 220,
          width: 180,
          height: 72,
          colorTheme: 'amber',
          seed: 7,
        },
      ],
    };
    await rerender({ ...props, doc: updatedDoc });

    const textarea = container.querySelector('textarea') as HTMLTextAreaElement | null;
    expect(textarea).not.toBeNull();
    expect(textarea?.style.left).toBe('326px');
    expect(textarea?.style.top).toBe('226px');
  });

  it('calls onCommitResize with element metadata after finishing a resize drag', async () => {
    const onCommitResize = vi.fn();
    const doc = makeDoc(true);
    const props = {
      ...makeCanvasProps(doc),
      selection: [{ kind: 'node' as const, id: 'node-1' }],
      onCommitResize,
    };
    const { container } = render(Canvas, { props });
    const canvasRoot = container.firstElementChild as HTMLDivElement;
    canvasRoot.getBoundingClientRect = () =>
      ({ left: 0, top: 0, right: 1000, bottom: 700, width: 1000, height: 700 }) as DOMRect;

    const nwseHandles = container.querySelectorAll('rect[style*="nwse-resize"]');
    const seHandle = (nwseHandles[nwseHandles.length - 1] ?? null) as SVGRectElement | null;
    expect(seHandle).not.toBeNull();

    await act(() => {
      seHandle!.dispatchEvent(
        new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerId: 1, clientX: 270, clientY: 170 })
      );
      canvasRoot.dispatchEvent(
        new PointerEvent('pointermove', { bubbles: true, pointerId: 1, clientX: 310, clientY: 190 })
      );
      canvasRoot.dispatchEvent(
        new PointerEvent('pointerup', { bubbles: true, pointerId: 1, clientX: 310, clientY: 190 })
      );
    });

    expect(onCommitResize).toHaveBeenCalledTimes(1);
    expect(onCommitResize.mock.calls[0][1]).toBe('node');
    expect(onCommitResize.mock.calls[0][2]).toBe('node-1');
  });

  it('opens Auto-Layout popover from toolbar and skips inline edit on locked nodes', async () => {
    const onAutoLayout = vi.fn();
    const doc = makeDoc(true);
    doc.nodes[0].locked = true;
    const { container } = render(Canvas, {
      props: {
        ...makeCanvasProps(doc),
        onAutoLayout,
      },
    });

    // Double-click locked node must not open inline editor
    const nodeText = Array.from(container.querySelectorAll('text')).find((t) =>
      t.textContent?.includes('EC2')
    );
    const nodeHit = nodeText?.closest('g[class]') as SVGGElement;
    await act(() => {
      nodeHit.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    });
    expect(container.querySelector('input[type="text"]')).toBeNull();

    // Open Rapikan popover and trigger TB layout
    const layoutBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Rapikan')
    ) as HTMLButtonElement | undefined;
    expect(layoutBtn).toBeDefined();
    await act(() => {
      layoutBtn?.click();
    });
    const tbBtn = Array.from(container.querySelectorAll('[role="menuitem"]')).find((b) =>
      b.textContent?.includes('Atas → Bawah')
    ) as HTMLButtonElement | undefined;
    expect(tbBtn).toBeDefined();
    await act(() => {
      tbBtn?.click();
    });
    expect(onAutoLayout).toHaveBeenCalledWith('TB');

    // Opening Reset closes the Auto-Layout popover so they never overlap
    await act(() => {
      layoutBtn?.click();
    });
    expect(container.querySelector('[role="menu"]')).not.toBeNull();
    const resetBtn = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Reset'
    ) as HTMLButtonElement | undefined;
    await act(() => {
      resetBtn?.click();
    });
    expect(container.querySelector('[role="menu"]')).toBeNull();
    expect(container.querySelector('[role="dialog"]')).not.toBeNull();
  });

  it('triggers onExpandStack when clicking the ×N badge on a stacked node and onCollapseReplicaPool on an expanded pool', async () => {
    const onExpandStack = vi.fn();
    const onCollapseReplicaPool = vi.fn();
    const doc = makeDoc(true);
    doc.nodes[0].stackCount = 3;
    doc.groups = [
      {
        id: 'grp-pool-1',
        kind: 'k8s-node',
        label: 'Order Pod',
        meta: '×2 Replika',
        x: 340,
        y: 80,
        width: 300,
        height: 180,
        colorTheme: 'sky',
        seed: 2,
        layout: 'hstack',
        replicaPool: { sourceKind: 'node' },
      },
    ];
    doc.nodes.push(
      { ...doc.nodes[0], id: 'r1', label: 'Order #1', x: 368, y: 132, stackCount: undefined, parentId: 'grp-pool-1' },
      { ...doc.nodes[0], id: 'r2', label: 'Order #2', x: 560, y: 132, stackCount: undefined, parentId: 'grp-pool-1' }
    );

    const { container } = render(Canvas, {
      props: {
        ...makeCanvasProps(doc),
        onExpandStack,
        onCollapseReplicaPool,
      },
    });

    const expandBadge = container.querySelector(
      'g[role="button"][aria-label="Bentangkan 3 replika EC2"]'
    ) as SVGGElement | null;
    expect(expandBadge).not.toBeNull();
    await act(() => {
      expandBadge?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(onExpandStack).toHaveBeenCalledWith('node', 'node-1');

    const collapseBadge = container.querySelector(
      'g[role="button"][aria-label="Tumpuk kembali Order Pod menjadi ×2"]'
    ) as SVGGElement | null;
    expect(collapseBadge).not.toBeNull();
    await act(() => {
      collapseBadge?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(onCollapseReplicaPool).toHaveBeenCalledWith('grp-pool-1');
  });
});
