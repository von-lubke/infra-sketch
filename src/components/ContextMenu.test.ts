// @vitest-environment jsdom
import { act, render } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import ContextMenu from './ContextMenu.svelte';

describe('ContextMenu', () => {
  const baseProps = () => ({
    menu: { clientX: 120, clientY: 140, worldX: 300, worldY: 240 },
    hasSelection: true,
    canEditSelected: true,
    editSelectedLabel: 'Edit Isi Teks',
    hasClipboard: false,
    hasCopiedStyle: false,
    isLocked: false,
    onClose: vi.fn(),
    onEditSelected: vi.fn(),
    onAddTextAt: vi.fn(),
    onCopy: vi.fn(),
    onCut: vi.fn(),
    onPasteAt: vi.fn(),
    onDuplicate: vi.fn(),
    onCopyStyle: vi.fn(),
    onPasteStyle: vi.fn(),
    onBringFront: vi.fn(),
    onSendBack: vi.fn(),
    onToggleLock: vi.fn(),
    onSelectAll: vi.fn(),
    onFitToView: vi.fn(),
    onDelete: vi.fn(),
  });

  it('shows edit/rename action when a single element is selected and triggers onEditSelected', async () => {
    const props = baseProps();
    const { container } = render(ContextMenu, { props });

    const editBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Edit Isi Teks')
    ) as HTMLButtonElement | undefined;
    expect(editBtn).toBeDefined();

    await act(() => {
      editBtn?.click();
    });
    expect(props.onEditSelected).toHaveBeenCalledTimes(1);
    expect(props.onClose).toHaveBeenCalledTimes(1);
  });

  it('shows Tambah Catatan di Sini when right-clicking empty canvas', async () => {
    const props = { ...baseProps(), hasSelection: false, canEditSelected: false };
    const { container } = render(ContextMenu, { props });

    const addNoteBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Tambah Catatan di Sini')
    ) as HTMLButtonElement | undefined;
    expect(addNoteBtn).toBeDefined();

    await act(() => {
      addNoteBtn?.click();
    });
    expect(props.onAddTextAt).toHaveBeenCalledWith(300, 240);
    expect(props.onClose).toHaveBeenCalledTimes(1);
  });
});
