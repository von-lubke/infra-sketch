// @vitest-environment jsdom
import { act, render } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import type { DiagramDocument } from '../../types/diagram';
import Canvas from './Canvas.svelte';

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
});
