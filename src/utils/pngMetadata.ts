const PNG_SIGNATURE = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function readUint32BE(buf: Uint8Array, offset: number): number {
  return (
    ((buf[offset] << 24) |
      (buf[offset + 1] << 16) |
      (buf[offset + 2] << 8) |
      buf[offset + 3]) >>>
    0
  );
}

function writeUint32BE(buf: Uint8Array, offset: number, value: number): void {
  buf[offset] = (value >>> 24) & 0xff;
  buf[offset + 1] = (value >>> 16) & 0xff;
  buf[offset + 2] = (value >>> 8) & 0xff;
  buf[offset + 3] = value & 0xff;
}

export function isValidPng(bytes: Uint8Array): boolean {
  if (bytes.length < PNG_SIGNATURE.length) return false;
  for (let i = 0; i < PNG_SIGNATURE.length; i++) {
    if (bytes[i] !== PNG_SIGNATURE[i]) return false;
  }
  return true;
}

function readAscii(bytes: Uint8Array, start: number, end: number): string {
  let out = '';
  for (let i = start; i < end; i++) {
    out += String.fromCharCode(bytes[i]);
  }
  return out;
}

function extractKeywordFromTextChunk(data: Uint8Array): { keyword: string; nullIndex: number } | null {
  let nullIdx = -1;
  for (let i = 0; i < data.length; i++) {
    if (data[i] === 0) {
      nullIdx = i;
      break;
    }
  }
  if (nullIdx <= 0) return null;
  return { keyword: readAscii(data, 0, nullIdx), nullIndex: nullIdx };
}

function buildITXtChunk(keyword: string, text: string): Uint8Array {
  const encoder = new TextEncoder();
  const keywordBytes = encoder.encode(keyword);
  const textBytes = encoder.encode(text);

  // keyword + \0 + compressionFlag(0) + compressionMethod(0) + langTag(\0) + translatedKeyword(\0) + text
  const dataLen = keywordBytes.length + 5 + textBytes.length;
  const chunk = new Uint8Array(12 + dataLen);

  writeUint32BE(chunk, 0, dataLen);
  chunk[4] = 105; // 'i'
  chunk[5] = 84; // 'T'
  chunk[6] = 88; // 'X'
  chunk[7] = 116; // 't'

  let cursor = 8;
  chunk.set(keywordBytes, cursor);
  cursor += keywordBytes.length;
  chunk[cursor++] = 0; // null separator after keyword
  chunk[cursor++] = 0; // compression flag = 0 (uncompressed)
  chunk[cursor++] = 0; // compression method = 0
  chunk[cursor++] = 0; // empty language tag
  chunk[cursor++] = 0; // empty translated keyword
  chunk.set(textBytes, cursor);

  const crcInput = chunk.subarray(4, 8 + dataLen);
  writeUint32BE(chunk, 8 + dataLen, crc32(crcInput));
  return chunk;
}

/**
 * Embeds a UTF-8 JSON string inside a PNG binary using a standard `iTXt` chunk
 * placed immediately before `IEND`. Replaces any prior chunk with the same keyword.
 */
export function embedJsonInPng(
  pngBytes: Uint8Array,
  jsonText: string,
  keyword = 'infrasketch'
): Uint8Array {
  if (!isValidPng(pngBytes)) {
    throw new Error('Invalid PNG binary.');
  }

  const parts: Uint8Array[] = [PNG_SIGNATURE];
  let offset = PNG_SIGNATURE.length;
  let inserted = false;
  const metaChunk = buildITXtChunk(keyword, jsonText);

  while (offset + 12 <= pngBytes.length) {
    const length = readUint32BE(pngBytes, offset);
    const totalLen = 12 + length;
    if (offset + totalLen > pngBytes.length) break;

    const type = readAscii(pngBytes, offset + 4, offset + 8);
    const data = pngBytes.subarray(offset + 8, offset + 8 + length);

    if ((type === 'iTXt' || type === 'tEXt') && extractKeywordFromTextChunk(data)?.keyword === keyword) {
      offset += totalLen;
      continue;
    }

    if (type === 'IEND' && !inserted) {
      parts.push(metaChunk);
      inserted = true;
    }

    parts.push(pngBytes.subarray(offset, offset + totalLen));
    offset += totalLen;
    if (type === 'IEND') break;
  }

  if (!inserted) {
    parts.push(metaChunk);
  }

  const totalOut = parts.reduce((sum, p) => sum + p.length, 0);
  const out = new Uint8Array(totalOut);
  let pos = 0;
  for (const part of parts) {
    out.set(part, pos);
    pos += part.length;
  }
  return out;
}

/**
 * Extracts a previously embedded JSON payload from a PNG `iTXt` or `tEXt` chunk.
 */
export function extractJsonFromPng(pngBytes: Uint8Array, keyword = 'infrasketch'): string | null {
  if (!isValidPng(pngBytes)) return null;

  const decoder = new TextDecoder('utf-8');
  let offset = PNG_SIGNATURE.length;

  while (offset + 12 <= pngBytes.length) {
    const length = readUint32BE(pngBytes, offset);
    const totalLen = 12 + length;
    if (offset + totalLen > pngBytes.length) break;

    const type = readAscii(pngBytes, offset + 4, offset + 8);
    const data = pngBytes.subarray(offset + 8, offset + 8 + length);

    if (type === 'iTXt') {
      const kw = extractKeywordFromTextChunk(data);
      if (kw && kw.keyword === keyword) {
        let idx = kw.nullIndex + 1;
        if (idx + 2 > data.length) return null;
        const compressionFlag = data[idx++];
        idx++; // skip compressionMethod
        if (compressionFlag !== 0) return null;

        // Skip language tag (null-terminated)
        while (idx < data.length && data[idx] !== 0) idx++;
        idx++;
        // Skip translated keyword (null-terminated)
        while (idx < data.length && data[idx] !== 0) idx++;
        idx++;

        if (idx <= data.length) {
          return decoder.decode(data.subarray(idx));
        }
      }
    } else if (type === 'tEXt') {
      const kw = extractKeywordFromTextChunk(data);
      if (kw && kw.keyword === keyword) {
        return decoder.decode(data.subarray(kw.nullIndex + 1));
      }
    }

    offset += totalLen;
    if (type === 'IEND') break;
  }

  return null;
}
