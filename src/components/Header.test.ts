// @vitest-environment jsdom
import { act, render } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import { ARCHITECTURE_TEMPLATES } from '../data/templates';
import Header from './Header.svelte';

function makeHeaderProps() {
  return {
    title: 'Arsitektur Baru',
    libraryRecords: [
      {
        id: 'doc-1',
        title: 'Arsitektur Baru',
        createdAt: '2026-12-05T00:00:00.000Z',
        updatedAt: '2026-12-05T00:00:00.000Z',
        doc: ARCHITECTURE_TEMPLATES[0].build(),
        nodeCount: 7,
        groupCount: 3,
        edgeCount: 7,
      },
    ],
    activeDiagramId: 'doc-1',
    onOpenLibrary: vi.fn(),
    onSelectDiagram: vi.fn(),
    onCreateBlank: vi.fn(),
    onTitleChange: vi.fn(),
    onSelectTemplate: vi.fn(),
    onImportJsonFile: vi.fn(),
    onOpenYamlImport: vi.fn(),
    onExportJson: vi.fn(),
    onOpenExportModal: vi.fn(),
    hasElements: true,
  };
}

describe('Header (Figma Breadcrumb #3)', () => {
  it('renders minimal left breadcrumb and 2 right controls (Import + Export)', () => {
    const { container } = render(Header, { props: makeHeaderProps() });
    const header = container.querySelector('header')!;
    expect(header.textContent).toContain('InfraSketch');
    expect(header.textContent).toContain('Arsitektur Baru');
    expect(header.textContent).toContain('Import');
    expect(header.textContent).toContain('Export');
    // Old cluttered buttons should no longer appear at top level
    expect(header.textContent).not.toContain('Template Arsitektur');
    expect(header.textContent).not.toContain('Paste YAML');
    expect(header.textContent).not.toContain('Export JSON');
  });

  it('opens breadcrumb menu with diagram library, rename, JSON export, and template submenu', async () => {
    const props = makeHeaderProps();
    const { container } = render(Header, { props });

    const breadcrumbBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Arsitektur Baru')
    ) as HTMLButtonElement;
    expect(breadcrumbBtn).toBeDefined();

    await act(() => {
      breadcrumbBtn.click();
    });

    expect(container.textContent).toContain('Ubah Nama Diagram');
    expect(container.textContent).toContain('Diagram Tersimpan (1)');

    const tplTrigger = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Dari Template Arsitektur')
    ) as HTMLButtonElement;
    await act(() => {
      tplTrigger.click();
    });

    expect(container.textContent).toContain('3-Tier Web App');
    expect(container.textContent).not.toContain('Kanvas Kosong');
    const firstTpl = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('3-Tier Web App')
    ) as HTMLButtonElement;
    await act(() => {
      firstTpl.click();
    });
    expect(props.onSelectTemplate).toHaveBeenCalledTimes(1);
  });

  it('opens Import dropdown and triggers Paste YAML modal', async () => {
    const props = makeHeaderProps();
    const { container } = render(Header, { props });

    const importBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.trim().startsWith('Import')
    ) as HTMLButtonElement;
    await act(() => {
      importBtn.click();
    });

    const pasteBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Paste YAML')
    ) as HTMLButtonElement;
    expect(pasteBtn).toBeDefined();
    await act(() => {
      pasteBtn.click();
    });
    expect(props.onOpenYamlImport).toHaveBeenCalledTimes(1);
  });
});
