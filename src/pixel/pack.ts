// The packed encoding of a made page (issue 266, design section 6.2): 5 bits a pixel (23 symbols: 0 to 22), most significant bit first,
// written as standard base64 with padding. 48 x 36 is 1,440 characters, 48 x 48 is 1,920. No DOM, no node:fs, no btoa.
import { PixelGrid, MAX_SIDE } from "./grid";
import { COLOR_COUNT } from "./palette";

export const PAINTING_SIZE = { w: 48, h: 36 } as const;
export const SCULPTURE_SIZE = { w: 48, h: 48 } as const;

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const VALUE = new Map([...ALPHABET].map((c, i) => [c, i]));

const sizeOk = (w: number, h: number): boolean => Number.isInteger(w) && Number.isInteger(h) && w > 0 && h > 0 && w <= MAX_SIDE && h <= MAX_SIDE;

/** The exact length of the packed text for a page size; 0 for a bad size. */
export function packedLength(w: number, h: number): number {
  return sizeOk(w, h) ? Math.ceil(Math.ceil((w * h * 5) / 8) / 3) * 4 : 0;
}

/** The packed text of a grid. */
export function pack(grid: PixelGrid): string {
  const bytes = new Uint8Array(Math.ceil((grid.cells.length * 5) / 8));
  let bit = 0;
  for (const v of grid.cells) {
    for (let k = 4; k >= 0; k--, bit++) if ((v >> k) & 1) bytes[bit >> 3] |= 0x80 >> (bit & 7);
  }
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | ((bytes[i + 1] ?? 0) << 8) | (bytes[i + 2] ?? 0);
    const left = bytes.length - i;
    out += ALPHABET[(n >> 18) & 63] + ALPHABET[(n >> 12) & 63] + (left > 1 ? ALPHABET[(n >> 6) & 63] : "=") + (left > 2 ? ALPHABET[n & 63] : "=");
  }
  return out;
}

/**
 * The grid of a packed text, or null when the text is not exactly what `pack` writes for a page of this size: a wrong length, a symbol outside the
 * alphabet, wrong padding, leftover bits that are not zero, or a pixel above 22. (Only the one canonical text of a page is accepted.)
 */
export function unpack(text: unknown, w: number, h: number): PixelGrid | null {
  if (typeof text !== "string" || !sizeOk(w, h) || text.length !== packedLength(w, h)) return null;
  const byteCount = Math.ceil((w * h * 5) / 8);
  const bytes = new Uint8Array(Math.ceil(byteCount / 3) * 3);
  for (let i = 0, o = 0; i < text.length; i += 4, o += 3) {
    const last = i + 4 === text.length;
    const want = last ? (3 - (byteCount % 3)) % 3 : 0; // bytes missing from the last group, which is also its number of "=" (0, 1 or 2)
    let n = 0;
    for (let k = 0; k < 4; k++) {
      const ch = text[i + k];
      if (ch === "=") {
        if (k < 4 - want) return null;
        n <<= 6;
        continue;
      }
      if (last && k >= 4 - want) return null; // padding expected here
      const v = VALUE.get(ch);
      if (v === undefined) return null;
      n = (n << 6) | v;
    }
    bytes[o] = (n >> 16) & 255; bytes[o + 1] = (n >> 8) & 255; bytes[o + 2] = n & 255;
    if (last && want > 0 && (n & ((1 << (8 * want)) - 1)) !== 0) return null; // bits under the padding must be zero
  }
  const g = new PixelGrid(w, h);
  let bit = 0;
  for (let i = 0; i < g.cells.length; i++) {
    let v = 0;
    for (let k = 0; k < 5; k++, bit++) v = (v << 1) | ((bytes[bit >> 3] >> (7 - (bit & 7))) & 1);
    if (v > COLOR_COUNT) return null;
    g.cells[i] = v;
  }
  for (; bit < byteCount * 8; bit++) if ((bytes[bit >> 3] >> (7 - (bit & 7))) & 1) return null; // spare bits of the last byte
  return g;
}
