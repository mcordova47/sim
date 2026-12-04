// Scale-down for made pictures (issue 266, docs/painting-sculpting-design.md section 4.1 and 7.2). Pure and integer-only, so every device gets the same pixels.
// A page is a PixelGrid of palette indices (0 transparent). No DOM, no node:fs.
import { PixelGrid } from "./grid";
import { hexOf, indexOf } from "./palette";
import { SCALE } from "./scale-config";

const INK = new Set(SCALE.inkKeys.map((k) => indexOf(k) as number));
const RING = indexOf(SCALE.ringKey) as number;

/** Integer luminance (x1000) of a colour index; used only to break a tie toward the darker colour. */
const lum = (c: number): number => {
  const hex = hexOf(c);
  if (!hex) return 255000;
  const n = parseInt(hex.slice(1), 16);
  return 299 * (n >> 16) + 587 * ((n >> 8) & 255) + 114 * (n & 255);
};

/** The block of source columns (or rows) for small cell t of n over a side of s: whole multiples give exact blocks; never empty. */
const span = (t: number, n: number, s: number): [number, number] => {
  const a = Math.floor((t * s) / n);
  const b = Math.max(Math.floor(((t + 1) * s) / n), a + 1);
  return [Math.min(a, s - 1), Math.min(b, s)];
};

export type ReduceOptions = {
  /** Weight of an ink pixel in the vote, in tenths (a plain pixel is 10). */
  inkWeight?: number;
  /** A block with this percentage or more transparent stays transparent. 101 turns the rule off (every block with any colour is kept). */
  emptyPercent?: number;
};

/**
 * The weighted vote: each small pixel takes the colour with the most weight among the large pixels it covers (ink counts less than a plain pixel,
 * a tie goes to the darker colour); a mostly transparent block stays transparent; then a clean-up pass. Returns an empty grid for a bad size.
 */
export function reduce(src: PixelGrid, tw: number, th: number, opts: ReduceOptions = {}): PixelGrid {
  const inkWeight = opts.inkWeight ?? SCALE.inkWeight;
  const emptyPercent = opts.emptyPercent ?? SCALE.emptyPercent;
  if (!Number.isInteger(tw) || !Number.isInteger(th) || tw < 1 || th < 1 || !src.width || !src.height) return new PixelGrid(0, 0);
  const out = new PixelGrid(tw, th);
  for (let ty = 0; ty < th; ty++) {
    const [y0, y1] = span(ty, th, src.height);
    for (let tx = 0; tx < tw; tx++) {
      const [x0, x1] = span(tx, tw, src.width);
      const weight = new Array<number>(23).fill(0);
      let total = 0, empty = 0;
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const c = src.get(x, y);
          total++;
          if (c === 0) empty++;
          else weight[c] += INK.has(c) ? inkWeight : 10;
        }
      }
      if (empty * 100 >= emptyPercent * total) continue;
      let best = 0;
      for (let c = 1; c <= 22; c++) {
        if (weight[c] === 0) continue;
        if (best === 0 || weight[c] > weight[best] || (weight[c] === weight[best] && lum(c) < lum(best))) best = c;
      }
      out.cells[ty * tw + tx] = best;
    }
  }
  cleanUp(out);
  return out;
}

/** A lone pixel whose four neighbours all share one other colour takes that colour (removes salt and pepper). Ink and transparent pixels stay, and nothing becomes transparent. In place, in reading order. */
function cleanUp(g: PixelGrid): void {
  const w = g.width, h = g.height;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const c = g.cells[y * w + x];
      if (c === 0 || INK.has(c)) continue;
      const n = g.cells[(y - 1) * w + x];
      if (n === 0 || n === c) continue;
      if (g.cells[(y + 1) * w + x] === n && g.cells[y * w + x - 1] === n && g.cells[y * w + x + 1] === n) g.cells[y * w + x] = n;
    }
  }
}

/** A painting page (48 x 36) to the framed picture size (16 x 12). */
export const toFrame = (page: PixelGrid): PixelGrid => reduce(page, SCALE.frame.w, SCALE.frame.h);
/** A painting page to the colour-chip size (8 x 6). */
export const toChip = (page: PixelGrid): PixelGrid => reduce(page, SCALE.chip.w, SCALE.chip.h);

/**
 * The trinket cell (16 x 16) of a sculpture page: peel the outline, crop to the piece, vote it into at most 8 x 6 (floor 3 x 3),
 * add a one pixel ink ring, and stand it centred with its lowest pixel on row 12. Returns null for an empty page (no trinket).
 */
export function trinketFrom(large: PixelGrid): PixelGrid | null {
  const w = large.width, h = large.height;
  const peeled = peelOutline(large);
  let x0 = w, x1 = -1, y0 = h, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (peeled.get(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) return null;
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
  const crop = new PixelGrid(bw, bh);
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) crop.cells[y * bw + x] = peeled.get(x0 + x, y0 + y);
  const { w: mw, h: mh } = SCALE.trinketFill;
  // the size that fits mw x mh, by integer rounding (half up), never below the floor
  const fw = Math.max(SCALE.trinketFloor, Math.floor((2 * Math.min(mw * bh, mh * bw) * bw + bw * bh) / (2 * bw * bh)));
  const fh = Math.max(SCALE.trinketFloor, Math.floor((2 * Math.min(mw * bh, mh * bw) * bh + bw * bh) / (2 * bw * bh)));
  let fill = reduce(crop, fw, fh, { inkWeight: 10, emptyPercent: SCALE.trinketEmptyPercent });
  if (!fill.cells.some((c) => c)) fill = reduce(crop, fw, fh, { inkWeight: 10, emptyPercent: 101 }); // a thin piece: keep any block with colour
  // the ring: an ink pixel on every empty cell touching the fill side to side or up and down
  const tw = fw + 2, th = fh + 2;
  const small = new PixelGrid(tw, th);
  for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) small.cells[(y + 1) * tw + x + 1] = fill.cells[y * fw + x];
  const solid = small.clone();
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
    if (solid.get(x, y)) continue;
    if (solid.get(x + 1, y) || solid.get(x - 1, y) || solid.get(x, y + 1) || solid.get(x, y - 1)) small.cells[y * tw + x] = RING;
  }
  // the tight box of what is drawn (the vote can leave an empty edge row or column), then the foot on row 12
  let bx0 = tw, bx1 = -1, by0 = th, by1 = -1;
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) if (small.get(x, y)) { bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); by0 = Math.min(by0, y); by1 = Math.max(by1, y); }
  const ow = bx1 - bx0 + 1, oh = by1 - by0 + 1;
  const cell = new PixelGrid(SCALE.cell, SCALE.cell);
  const ox = Math.floor((SCALE.cell - ow) / 2), oy = SCALE.footRow - oh + 1;
  for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) cell.cells[(oy + y) * SCALE.cell + ox + x] = small.get(bx0 + x, by0 + y);
  return cell;
}

const N4: readonly (readonly [number, number])[] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const NEAR: readonly (readonly [number, number])[] = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [-2, 0], [0, 2], [0, -2]];

/** Every ink pixel touching transparent space (or the page edge) takes the colour of the first non-ink neighbour near it, so the small version gets its own ring. */
function peelOutline(g: PixelGrid): PixelGrid {
  const out = g.clone();
  for (let y = 0; y < g.height; y++) for (let x = 0; x < g.width; x++) {
    if (g.get(x, y) !== RING) continue;
    if (!N4.some(([dx, dy]) => g.get(x + dx, y + dy) === 0)) continue;
    for (const [dx, dy] of NEAR) {
      const n = g.get(x + dx, y + dy);
      if (n !== 0 && n !== RING) { out.cells[y * g.width + x] = n; break; }
    }
  }
  return out;
}
