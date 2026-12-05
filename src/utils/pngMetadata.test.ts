import { describe, expect, it } from 'vitest';
import { embedJsonInPng, extractJsonFromPng, isValidPng } from './pngMetadata';

// Minimal valid 1x1 transparent PNG
const MINIMAL_PNG = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
  0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4,
  0x89, 0x00, 0x00, 0x00, 0x0a, 0x49, 0x44, 0x41,
  0x54, 0x78, 0x9c, 0x63, 0x00, 0x01, 0x00, 0x00,
  0x05, 0x00, 0x01, 0x0d, 0x0a, 0x2d, 0xb4, 0x00,
  0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae,
  0x42, 0x60, 0x82,
]);

describe('pngMetadata', () => {
  it('embeds and extracts UTF-8 JSON inside PNG iTXt chunk before IEND', () => {
    const payload = JSON.stringify({
      version: 2,
      title: 'Arsitektur Produksi · Jakarta 🚀',
      nodes: [{ id: 'n1', label: 'API Gateway → Core' }],
      edges: [],
    });

    const patched = embedJsonInPng(MINIMAL_PNG, payload);
    expect(isValidPng(patched)).toBe(true);
    expect(patched.length).toBeGreaterThan(MINIMAL_PNG.length);

    // Verify IEND remains at the very end
    const tail = patched.subarray(patched.length - 12);
    expect(String.fromCharCode(tail[4], tail[5], tail[6], tail[7])).toBe('IEND');

    const extracted = extractJsonFromPng(patched);
    expect(extracted).toBe(payload);

    // Re-embedding replaces previous chunk cleanly without duplicating
    const updated = JSON.stringify({ version: 2, title: 'Updated', nodes: [], edges: [] });
    const repatched = embedJsonInPng(patched, updated);
    expect(extractJsonFromPng(repatched)).toBe(updated);
    expect(repatched.length).toBeLessThan(patched.length);
  });

  it('returns null for plain PNG or non-PNG bytes', () => {
    expect(extractJsonFromPng(MINIMAL_PNG)).toBeNull();
    expect(extractJsonFromPng(new Uint8Array([1, 2, 3, 4]))).toBeNull();
    expect(() => embedJsonInPng(new Uint8Array([1, 2, 3]), '{}')).toThrow();
  });
});
