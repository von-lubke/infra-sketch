// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { ARCHITECTURE_TEMPLATES } from '../data/templates';
import {
  ACTIVE_DIAGRAM_ID_KEY,
  buildDiagramRecord,
  deleteDiagramRecord,
  DRAFT_BACKUP_KEY,
  FALLBACK_LIBRARY_KEY,
  getActiveDiagramId,
  initializeLibrary,
  LEGACY_DOCUMENT_KEY,
  listDiagramRecords,
  readDraftBackup,
  saveDiagramRecord,
  saveDraftBackup,
} from './libraryStorage';

describe('libraryStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('migrates legacy v1 localStorage document on first initialization without data loss', async () => {
    const legacyDoc = ARCHITECTURE_TEMPLATES[1].build();
    legacyDoc.title = 'Migrated Legacy Diagram';
    localStorage.setItem(LEGACY_DOCUMENT_KEY, JSON.stringify(legacyDoc));

    const { records, activeRecord } = await initializeLibrary(() =>
      ARCHITECTURE_TEMPLATES[0].build()
    );
    expect(records).toHaveLength(1);
    expect(activeRecord.title).toBe('Migrated Legacy Diagram');
    expect(activeRecord.nodeCount).toBe(legacyDoc.nodes.length);
    expect(getActiveDiagramId()).toBe(activeRecord.id);
    expect(localStorage.getItem(FALLBACK_LIBRARY_KEY)).not.toBeNull();
  });

  it('supports saving, sorting by updatedAt desc, and deleting diagram records', async () => {
    const d1 = ARCHITECTURE_TEMPLATES[0].build();
    d1.title = 'Older Diagram';
    d1.updatedAt = '2026-12-01T10:00:00.000Z';

    const d2 = ARCHITECTURE_TEMPLATES[2].build();
    d2.title = 'Newer Diagram';
    d2.updatedAt = '2026-12-05T10:00:00.000Z';

    const r1 = buildDiagramRecord(d1, 'doc-1', d1.updatedAt);
    const r2 = buildDiagramRecord(d2, 'doc-2', d2.updatedAt);

    await saveDiagramRecord(r1);
    await saveDiagramRecord(r2);

    const list = await listDiagramRecords();
    expect(list.map((r) => r.id)).toEqual(['doc-2', 'doc-1']);

    await deleteDiagramRecord('doc-2');
    const afterDelete = await listDiagramRecords();
    expect(afterDelete.map((r) => r.id)).toEqual(['doc-1']);
    expect(ACTIVE_DIAGRAM_ID_KEY).toBe('infrasketch:active-id:v1');
  });

  it('recovers unpersisted beforeunload draft backup over older stored record and clears backup', async () => {
    const stored = ARCHITECTURE_TEMPLATES[0].build();
    stored.title = 'Old Saved Version';
    stored.updatedAt = '2026-12-01T10:00:00.000Z';
    const rec = buildDiagramRecord(stored, 'doc-active', stored.updatedAt);
    await saveDiagramRecord(rec);

    const unsaved = ARCHITECTURE_TEMPLATES[0].build();
    unsaved.title = 'Latest Unsaved Edit';
    unsaved.updatedAt = '2026-12-01T10:00:05.000Z';
    saveDraftBackup({ id: 'doc-active', createdAt: rec.createdAt, doc: unsaved });

    expect(readDraftBackup()?.doc.title).toBe('Latest Unsaved Edit');

    const { records, activeRecord } = await initializeLibrary(() =>
      ARCHITECTURE_TEMPLATES[1].build()
    );
    expect(activeRecord.id).toBe('doc-active');
    expect(activeRecord.title).toBe('Latest Unsaved Edit');
    expect(records.find((r) => r.id === 'doc-active')?.title).toBe('Latest Unsaved Edit');
    expect(localStorage.getItem(DRAFT_BACKUP_KEY)).toBeNull();
  });
});
