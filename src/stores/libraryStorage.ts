import type { DiagramDocument, DiagramRecord } from '../types/diagram';
import { parseAndValidateDiagramJson } from '../utils/diagramCodec';
import { generateId } from '../utils/geometry';

const DB_NAME = 'infrasketch-db';
const DB_VERSION = 1;
const STORE_NAME = 'diagrams';

export const LEGACY_DOCUMENT_KEY = 'infrasketch:document:v1';
export const ACTIVE_DIAGRAM_ID_KEY = 'infrasketch:active-id:v1';
export const FALLBACK_LIBRARY_KEY = 'infrasketch:library:v1';

export function buildDiagramRecord(
  doc: DiagramDocument,
  id = generateId('doc'),
  createdAt?: string
): DiagramRecord {
  const now = new Date().toISOString();
  return {
    id,
    title: doc.title?.trim() || 'Untitled Diagram',
    createdAt: createdAt ?? now,
    updatedAt: doc.updatedAt || now,
    doc: {
      ...doc,
      version: 2,
      title: doc.title?.trim() || 'Untitled Diagram',
    },
    nodeCount: doc.nodes.length,
    groupCount: doc.groups.length,
    edgeCount: doc.edges.length,
  };
}

function sortRecordsDesc(records: DiagramRecord[]): DiagramRecord[] {
  return [...records].sort((a, b) => {
    const ta = Date.parse(a.updatedAt) || 0;
    const tb = Date.parse(b.updatedAt) || 0;
    return tb - ta;
  });
}

function hasIndexedDB(): boolean {
  return typeof indexedDB !== 'undefined';
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

function readFallbackLibrary(): DiagramRecord[] {
  try {
    const raw = localStorage.getItem(FALLBACK_LIBRARY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? sortRecordsDesc(parsed as DiagramRecord[]) : [];
  } catch {
    return [];
  }
}

function writeFallbackLibrary(records: DiagramRecord[]): void {
  try {
    localStorage.setItem(FALLBACK_LIBRARY_KEY, JSON.stringify(sortRecordsDesc(records)));
  } catch {
    // Ignore storage quota errors
  }
}

export function getActiveDiagramId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_DIAGRAM_ID_KEY);
  } catch {
    return null;
  }
}

export function setActiveDiagramId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_DIAGRAM_ID_KEY, id);
  } catch {
    // Ignore storage errors
  }
}

export async function listDiagramRecords(): Promise<DiagramRecord[]> {
  if (!hasIndexedDB()) {
    return readFallbackLibrary();
  }
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const rows = Array.isArray(req.result) ? (req.result as DiagramRecord[]) : [];
        resolve(sortRecordsDesc(rows));
      };
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    return readFallbackLibrary();
  }
}

export async function getDiagramRecord(id: string): Promise<DiagramRecord | null> {
  if (!hasIndexedDB()) {
    return readFallbackLibrary().find((r) => r.id === id) ?? null;
  }
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(id);
      req.onsuccess = () => resolve((req.result as DiagramRecord | undefined) ?? null);
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    return readFallbackLibrary().find((r) => r.id === id) ?? null;
  }
}

export async function saveDiagramRecord(record: DiagramRecord): Promise<void> {
  if (!hasIndexedDB()) {
    const list = readFallbackLibrary().filter((r) => r.id !== record.id);
    list.unshift(record);
    writeFallbackLibrary(list);
    return;
  }
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const list = readFallbackLibrary().filter((r) => r.id !== record.id);
    list.unshift(record);
    writeFallbackLibrary(list);
  }
}

export async function deleteDiagramRecord(id: string): Promise<void> {
  if (!hasIndexedDB()) {
    writeFallbackLibrary(readFallbackLibrary().filter((r) => r.id !== id));
    return;
  }
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    writeFallbackLibrary(readFallbackLibrary().filter((r) => r.id !== id));
  }
}

/**
 * Initializes the local multi-document library, migrating any legacy single-document
 * `localStorage` payload on first boot so existing user work is never lost.
 */
export async function initializeLibrary(
  fallbackStarterDoc: () => DiagramDocument
): Promise<{ records: DiagramRecord[]; activeRecord: DiagramRecord }> {
  const existing = await listDiagramRecords();

  if (existing.length === 0) {
    let initialDoc: DiagramDocument | null = null;
    try {
      const legacy = localStorage.getItem(LEGACY_DOCUMENT_KEY);
      if (legacy) {
        const parsed = parseAndValidateDiagramJson(legacy);
        if (parsed.ok) initialDoc = parsed.doc;
      }
    } catch {
      // Ignore storage access errors
    }

    const firstRecord = buildDiagramRecord(initialDoc ?? fallbackStarterDoc());
    await saveDiagramRecord(firstRecord);
    setActiveDiagramId(firstRecord.id);
    return { records: [firstRecord], activeRecord: firstRecord };
  }

  const activeId = getActiveDiagramId();
  const activeRecord = existing.find((r) => r.id === activeId) ?? existing[0];
  setActiveDiagramId(activeRecord.id);
  return { records: existing, activeRecord };
}
