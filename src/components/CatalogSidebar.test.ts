// @vitest-environment jsdom
import { act, render } from '@testing-library/svelte';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { ARCHITECTURE_TEMPLATES } from '../data/templates';
import CatalogSidebar from './CatalogSidebar.svelte';

const pkg = JSON.parse(
  readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf8')
) as { version: string };

// jsdom does not implement PointerEvent; polyfill from MouseEvent for pointer drag tests
class MockPointerEvent extends MouseEvent {
  pointerType: string;
  constructor(type: string, params: PointerEventInit = {}) {
    super(type, params);
    this.pointerType = params.pointerType ?? 'mouse';
  }
}

if (typeof globalThis.PointerEvent === 'undefined') {
  (globalThis as unknown as { PointerEvent: typeof PointerEvent }).PointerEvent =
    MockPointerEvent as unknown as typeof PointerEvent;
}

describe('CatalogSidebar', () => {
  const renderSidebar = (collapsed = false) =>
    render(CatalogSidebar, {
      props: {
        collapsed,
        onToggleCollapse: vi.fn(),
        onQuickAddNode: vi.fn(),
        onQuickAddGroup: vi.fn(),
        onQuickAddText: vi.fn(),
      },
    });

  it('renders all 7 provider tabs in a single horizontally scrollable row', () => {
    const { container } = renderSidebar();

    const tablist = container.querySelector('[role="tablist"]') as HTMLElement | null;
    expect(tablist).not.toBeNull();
    expect(tablist?.className).toContain('flex-nowrap');
    expect(tablist?.className).toContain('overflow-x-auto');
    expect(tablist?.className).toContain('scrollbar-none');
    expect(tablist?.className).not.toContain('grid-cols-3');

    const tabs = Array.from(container.querySelectorAll('[role="tab"]'));
    expect(tabs.map((t) => t.textContent?.trim())).toEqual([
      'Semua',
      'Generik',
      'AWS',
      'GCP',
      'Azure',
      'K8s',
      'Cloudflare',
    ]);
    for (const tab of tabs) {
      expect(tab.className).toContain('shrink-0');
      expect(tab.className).toContain('whitespace-nowrap');
    }
  });

  it('shows overflow chevron controls and scrolls via arrows, wheel, and mouse drag without accidental tab switch', async () => {
    const { container } = renderSidebar();

    const tablist = container.querySelector('[role="tablist"]') as HTMLElement;
    let scrollLeftValue = 0;
    Object.defineProperty(tablist, 'clientWidth', { configurable: true, value: 200 });
    Object.defineProperty(tablist, 'scrollWidth', { configurable: true, value: 340 });
    Object.defineProperty(tablist, 'scrollLeft', {
      configurable: true,
      get: () => scrollLeftValue,
      set: (v: number) => {
        scrollLeftValue = Math.max(0, Math.min(140, v));
      },
    });
    tablist.scrollBy = vi.fn((opts?: ScrollToOptions) => {
      if (opts?.left !== undefined) {
        tablist.scrollLeft = scrollLeftValue + opts.left;
        tablist.dispatchEvent(new Event('scroll'));
      }
    }) as unknown as typeof tablist.scrollBy;

    // Trigger resize so indicators evaluate mocked overflow dimensions
    await act(() => {
      window.dispatchEvent(new Event('resize'));
    });

    expect(container.querySelector('button[aria-label="Geser tab ke kiri"]')).toBeNull();
    const rightBtn = container.querySelector(
      'button[aria-label="Geser tab ke kanan"]'
    ) as HTMLButtonElement | null;
    expect(rightBtn).not.toBeNull();

    // Clicking right arrow scrolls forward and reveals left arrow
    await act(() => {
      rightBtn?.click();
    });
    expect(scrollLeftValue).toBe(110);
    expect(container.querySelector('button[aria-label="Geser tab ke kiri"]')).not.toBeNull();

    // Vertical wheel translates to horizontal scroll
    await act(() => {
      tablist.dispatchEvent(
        new WheelEvent('wheel', { deltaY: -40, deltaX: 0, bubbles: true, cancelable: true })
      );
    });
    expect(scrollLeftValue).toBe(70);

    // Dragging mouse across a tab pans horizontally and suppresses click on pointer release
    const awsTab = Array.from(container.querySelectorAll('[role="tab"]')).find(
      (t) => t.textContent?.trim() === 'AWS'
    ) as HTMLButtonElement;
    expect(awsTab.getAttribute('aria-selected')).toBe('false');

    await act(() => {
      awsTab.dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          button: 0,
          clientX: 150,
          pointerType: 'mouse',
        })
      );
      window.dispatchEvent(
        new PointerEvent('pointermove', { bubbles: true, clientX: 110, pointerType: 'mouse' })
      );
      window.dispatchEvent(
        new PointerEvent('pointerup', { bubbles: true, clientX: 110, pointerType: 'mouse' })
      );
      // Simulated click fired right after pointerup on the tab
      awsTab.click();
    });

    expect(scrollLeftValue).toBe(110);
    // Active tab must remain 'Semua' after a drag gesture
    const semuaTab = Array.from(container.querySelectorAll('[role="tab"]')).find(
      (t) => t.textContent?.trim() === 'Semua'
    ) as HTMLButtonElement;
    expect(semuaTab.getAttribute('aria-selected')).toBe('true');
    expect(awsTab.getAttribute('aria-selected')).toBe('false');

    // Normal click without drag switches active tab
    await act(() => {
      awsTab.click();
    });
    expect(awsTab.getAttribute('aria-selected')).toBe('true');
  });

  it('renders icon-only generic cloud components, sticky note, and free text with hover tooltips when collapsed', async () => {
    const onQuickAddNode = vi.fn();
    const onQuickAddText = vi.fn();
    const { container } = render(CatalogSidebar, {
      props: {
        collapsed: true,
        onToggleCollapse: vi.fn(),
        onQuickAddNode,
        onQuickAddGroup: vi.fn(),
        onQuickAddText,
      },
    });

    const buttons = Array.from(container.querySelectorAll('button'));
    // Expand button + 21 generic components + Sticky Note + Teks Bebas = 24 buttons
    expect(buttons).toHaveLength(24);

    const clientBtn = container.querySelector(
      'button[aria-label="Client / Web"]'
    ) as HTMLButtonElement | null;
    const noteBtn = container.querySelector(
      'button[aria-label="Sticky Note"]'
    ) as HTMLButtonElement | null;
    const textBtn = container.querySelector(
      'button[aria-label="Teks Bebas"]'
    ) as HTMLButtonElement | null;

    expect(clientBtn).not.toBeNull();
    expect(noteBtn).not.toBeNull();
    expect(textBtn).not.toBeNull();

    await act(() => {
      clientBtn?.dispatchEvent(new MouseEvent('mouseenter', { bubbles: false }));
    });
    const tooltip = container.querySelector('[role="tooltip"]');
    expect(tooltip?.textContent).toContain('Client / Web');

    await act(() => {
      clientBtn?.dispatchEvent(new MouseEvent('mouseleave', { bubbles: false }));
    });
    expect(container.querySelector('[role="tooltip"]')).toBeNull();

    await act(() => {
      clientBtn?.click();
      noteBtn?.click();
      textBtn?.click();
    });
    expect(onQuickAddNode).toHaveBeenCalledTimes(1);
    expect(onQuickAddText).toHaveBeenNthCalledWith(1, 'note');
    expect(onQuickAddText).toHaveBeenNthCalledWith(2, 'text');
  });

  it('renders thin bottom footer with brand and package version without logo when expanded', () => {
    const { container } = renderSidebar(false);

    const footer = container.querySelector('footer[aria-label="Informasi versi aplikasi"]');
    expect(footer).not.toBeNull();
    expect(footer?.querySelector('img')).toBeNull();
    expect(footer?.textContent).toContain('InfraSketch');
    expect(footer?.textContent).toContain(`v${pkg.version}`);
  });

  it('switches to Layers tree panel, displays nested hierarchy, and triggers select/collapse/lock callbacks', async () => {
    const doc = ARCHITECTURE_TEMPLATES[1].build(); // microservices-k8s
    const onSelectLayerItem = vi.fn();
    const onFocusLayerItem = vi.fn();
    const onToggleGroupCollapse = vi.fn();
    const onToggleItemLock = vi.fn();
    const onReparentItem = vi.fn();

    const { container } = render(CatalogSidebar, {
      props: {
        collapsed: false,
        doc,
        selection: [],
        onToggleCollapse: vi.fn(),
        onQuickAddNode: vi.fn(),
        onQuickAddGroup: vi.fn(),
        onQuickAddText: vi.fn(),
        onSelectLayerItem,
        onFocusLayerItem,
        onToggleGroupCollapse,
        onToggleItemLock,
        onReparentItem,
      },
    });

    const layersBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Layers')
    ) as HTMLButtonElement | undefined;
    expect(layersBtn).toBeDefined();

    await act(() => {
      layersBtn?.click();
    });

    expect(container.textContent).toContain('GKE Production Cluster');
    expect(container.textContent).toContain('Namespace: commerce');
    expect(container.textContent).toContain('Order Pod');
    expect(container.textContent).toContain('order-api');

    const collapseOrderPodBtn = container.querySelector(
      'button[aria-label="Lipat Order Pod"]'
    ) as HTMLButtonElement | null;
    expect(collapseOrderPodBtn).not.toBeNull();
    await act(() => {
      collapseOrderPodBtn?.click();
    });
    expect(onToggleGroupCollapse).toHaveBeenCalledWith('grp-order-pod');

    const lockAuthBtn = container.querySelector(
      'button[aria-label="Kunci Auth Service"]'
    ) as HTMLButtonElement | null;
    expect(lockAuthBtn).not.toBeNull();
    await act(() => {
      lockAuthBtn?.click();
    });
    expect(onToggleItemLock).toHaveBeenCalledWith('node', 'ms-auth');
  });
});
