// A grid as RGBA bytes (issue 267): what the game hands a canvas to make a picture drawn at run time. Palette only: each index maps to its colour in
// art/palette.json, 0 (and anything out of range) is fully transparent. No DOM, no node:fs.
import { PixelGrid } from "./grid";
import { hexOf } from "./palette";

/** Four bytes a pixel (red, green, blue, alpha), row by row. */
export function toRgba(grid: PixelGrid): Uint8ClampedArray {
  const out = new Uint8ClampedArray(grid.width * grid.height * 4);
  const cache = new Map<number, number>();
  for (let i = 0; i < grid.cells.length; i++) {
    const c = grid.cells[i];
    let rgb = cache.get(c);
    if (rgb === undefined) {
      const hex = hexOf(c);
      rgb = hex ? parseInt(hex.slice(1), 16) : -1;
      cache.set(c, rgb);
    }
    if (rgb < 0) continue;
    out[i * 4] = rgb >> 16;
    out[i * 4 + 1] = (rgb >> 8) & 255;
    out[i * 4 + 2] = rgb & 255;
    out[i * 4 + 3] = 255;
  }
  return out;
}
