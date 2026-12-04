// A grid of palette indices (0 transparent, 1 to 22) with the drawing operations the sprite editor and the painting activity share (issue 265).
// Every operation is safe out of range: a bad coordinate or colour does nothing and never throws. No DOM.
import { COLOR_COUNT } from "./palette";

export type Cell = { i: number; old: number; new: number };

const isInt = Number.isInteger;
/** The longest line drawn, in cells: far more than any page, and a stop against a runaway coordinate. */
export const MAX_LINE = 100000;
/** The longest side of a grid, in cells (far above the largest sprite, 80 x 96, and any page). A bigger size gives an empty grid, never an allocation. */
export const MAX_SIDE = 1024;

export class PixelGrid {
  readonly width: number;
  readonly height: number;
  readonly cells: Uint8Array;

  constructor(width: number, height: number, cells?: Uint8Array) {
    const ok = isInt(width) && isInt(height) && width > 0 && height > 0 && width <= MAX_SIDE && height <= MAX_SIDE;
    this.width = ok ? width : 0;
    this.height = ok ? height : 0;
    this.cells = new Uint8Array(this.width * this.height);
    if (cells) for (let i = 0; i < Math.min(cells.length, this.cells.length); i++) this.cells[i] = clean(cells[i]);
  }

  inRange(x: number, y: number): boolean {
    return isInt(x) && isInt(y) && x >= 0 && y >= 0 && x < this.width && y < this.height;
  }

  /** The index at (x, y); 0 (transparent) out of range. */
  get(x: number, y: number): number {
    return this.inRange(x, y) ? this.cells[y * this.width + x] : 0;
  }

  /** Sets one cell; returns the change as a patch cell, or null when nothing changed (out of range, a bad colour, or the same colour). */
  set(x: number, y: number, color: number): Cell | null {
    if (!this.inRange(x, y) || !validColor(color)) return null;
    const i = y * this.width + x;
    const old = this.cells[i];
    if (old === color) return null;
    this.cells[i] = color;
    return { i, old, new: color };
  }

  /** Flood fill, 4-way, of the same-coloured area under (x, y). Returns the changed cells. */
  fill(x: number, y: number, color: number): Cell[] {
    if (!this.inRange(x, y) || !validColor(color)) return [];
    const target = this.get(x, y);
    if (target === color) return [];
    const out: Cell[] = [];
    const stack = [y * this.width + x];
    const w = this.width;
    while (stack.length) {
      const i = stack.pop() as number;
      if (this.cells[i] !== target) continue;
      this.cells[i] = color;
      out.push({ i, old: target, new: color });
      const cx = i % w;
      if (cx > 0) stack.push(i - 1);
      if (cx < w - 1) stack.push(i + 1);
      if (i >= w) stack.push(i - w);
      if (i < this.cells.length - w) stack.push(i + w);
    }
    return out;
  }

  /** A line from (x0, y0) to (x1, y1), Bresenham, both ends included; parts outside the grid are skipped. A line longer than MAX_LINE cells is refused (nothing drawn). */
  line(x0: number, y0: number, x1: number, y1: number, color: number): Cell[] {
    const out: Cell[] = [];
    if (![x0, y0, x1, y1].every(isInt) || !validColor(color)) return out;
    if (Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) > MAX_LINE) return out;
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (let x = x0, y = y0; ; ) {
      const c = this.set(x, y, color);
      if (c) out.push(c);
      if (x === x1 && y === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
    return out;
  }

  /** A rectangle with corners (x0, y0) and (x1, y1) in either order; an outline, or filled. */
  rect(x0: number, y0: number, x1: number, y1: number, color: number, filled = false): Cell[] {
    const out: Cell[] = [];
    if (![x0, y0, x1, y1].every(isInt) || !validColor(color)) return out;
    const [ax, bx] = x0 <= x1 ? [x0, x1] : [x1, x0];
    const [ay, by] = y0 <= y1 ? [y0, y1] : [y1, y0];
    const lox = Math.max(ax, 0), hix = Math.min(bx, this.width - 1);
    const loy = Math.max(ay, 0), hiy = Math.min(by, this.height - 1);
    for (let y = loy; y <= hiy; y++) {
      for (let x = lox; x <= hix; x++) {
        if (!filled && x !== ax && x !== bx && y !== ay && y !== by) continue;
        const c = this.set(x, y, color);
        if (c) out.push(c);
      }
    }
    return out;
  }

  /** Sets every cell to colour (0 by default). Returns the changed cells. */
  clear(color = 0): Cell[] {
    if (!validColor(color)) return [];
    const out: Cell[] = [];
    for (let i = 0; i < this.cells.length; i++) {
      if (this.cells[i] !== color) { out.push({ i, old: this.cells[i], new: color }); this.cells[i] = color; }
    }
    return out;
  }

  clone(): PixelGrid {
    return new PixelGrid(this.width, this.height, this.cells);
  }

  equals(other: PixelGrid): boolean {
    return this.width === other.width && this.height === other.height && this.cells.every((v, i) => v === other.cells[i]);
  }

  /** Mirrors left to right, in place. Returns the changed cells. */
  flipH(): Cell[] {
    return this.remap((x, y) => [this.width - 1 - x, y]);
  }
  /** Mirrors top to bottom, in place. Returns the changed cells. */
  flipV(): Cell[] {
    return this.remap((x, y) => [x, this.height - 1 - y]);
  }

  /** Moves every pixel by (dx, dy), in place. Pixels pushed off an edge are lost (wrap = false) or come round the other side (wrap = true). */
  shift(dx: number, dy: number, wrap = false): Cell[] {
    if (!isInt(dx) || !isInt(dy) || !this.cells.length) return [];
    const w = this.width, h = this.height;
    return this.remap((x, y) => {
      const nx = x + dx, ny = y + dy;
      return wrap ? [((nx % w) + w) % w, ((ny % h) + h) % h] : [nx, ny];
    });
  }

  // Moves each source pixel to where `to` says; cells nothing lands on become transparent.
  private remap(to: (x: number, y: number) => [number, number]): Cell[] {
    const before = this.cells.slice();
    const next = new Uint8Array(this.cells.length);
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const [nx, ny] = to(x, y);
        if (this.inRange(nx, ny)) next[ny * this.width + nx] = before[y * this.width + x];
      }
    }
    const out: Cell[] = [];
    for (let i = 0; i < next.length; i++) {
      if (next[i] !== before[i]) out.push({ i, old: before[i], new: next[i] });
      this.cells[i] = next[i];
    }
    return out;
  }

  /** Applies a patch forwards (`to: "new"`) or backwards (`to: "old"`). Cells outside the grid are ignored. */
  apply(cells: readonly Cell[], to: "new" | "old"): void {
    for (const c of cells) if (isInt(c.i) && c.i >= 0 && c.i < this.cells.length) this.cells[c.i] = clean(c[to]);
  }
}

const validColor = (c: number): boolean => isInt(c) && c >= 0 && c <= COLOR_COUNT;
const clean = (c: number): number => (validColor(c) ? c : 0);
