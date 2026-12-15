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
