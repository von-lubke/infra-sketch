import type { ClipboardEnvelope } from '../utils/diagramOps';
import { parseClipboardEnvelope } from '../utils/diagramOps';
import { generateId } from '../utils/geometry';

export const STENCILS_KEY = 'infrasketch:stencils:v1';
export const MAX_STENCILS = 60;

export interface Stencil {
  id: string;
  name: string;
  createdAt: string;
  envelope: ClipboardEnvelope;
  nodeCount: number;
  groupCount: number;
  textCount: number;
  edgeCount: number;
}

export function buildStencil(name: string, envelope: ClipboardEnvelope): Stencil {
  return {
    id: generateId('stencil'),
    name: name.trim() || 'Stensil Tanpa Nama',
    createdAt: new Date().toISOString(),
    envelope,
    nodeCount: envelope.nodes.length,
    groupCount: envelope.groups.length,
    textCount: envelope.texts.length,
    edgeCount: envelope.edges.length,
  };
}

export function parseStencils(raw: string | null): Stencil[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const result: Stencil[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const entry = item as Partial<Stencil>;
      if (typeof entry.id !== 'string' || typeof entry.name !== 'string' || !entry.envelope) continue;
      const envelope = parseClipboardEnvelope(JSON.stringify(entry.envelope));
      if (!envelope) continue;
      result.push({
        id: entry.id,
        name: entry.name,
        createdAt: typeof entry.createdAt === 'string' ? entry.createdAt : new Date().toISOString(),
        envelope,
        nodeCount: envelope.nodes.length,
        groupCount: envelope.groups.length,
        textCount: envelope.texts.length,
        edgeCount: envelope.edges.length,
      });
    }
    return result.slice(0, MAX_STENCILS);
  } catch {
    return [];
  }
}

export function loadStencils(): Stencil[] {
  try {
    return parseStencils(localStorage.getItem(STENCILS_KEY));
  } catch {
    return [];
  }
}

export function persistStencils(stencils: Stencil[]): boolean {
  try {
    localStorage.setItem(STENCILS_KEY, JSON.stringify(stencils.slice(0, MAX_STENCILS)));
    return true;
  } catch {
    return false;
  }
}

export function serializeStencils(stencils: Stencil[]): string {
  return JSON.stringify(
    {
      app: 'infrasketch-stencils',
      version: 1,
      exportedAt: new Date().toISOString(),
      stencils: stencils.slice(0, MAX_STENCILS),
    },
    null,
    2
  );
}

export function parseImportedStencils(raw: string): { ok: true; stencils: Stencil[] } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(raw) as unknown;
    const arr = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object' && Array.isArray((parsed as Record<string, unknown>).stencils)
        ? ((parsed as Record<string, unknown>).stencils as unknown[])
        : null;
    if (!arr) {
      return { ok: false, error: 'File JSON stensil tidak valid.' };
    }
    const valid = parseStencils(JSON.stringify(arr));
    if (valid.length === 0) {
      return { ok: false, error: 'Tidak ada stensil valid yang ditemukan di file ini.' };
    }
    return { ok: true, stencils: valid };
  } catch {
    return { ok: false, error: 'File bukan format JSON stensil yang valid.' };
  }
}
