// Parse and serialise the .sprite text, browser-safe (issue 265, split out for issue 242). It reads exactly what scripts/sprite-lib.mjs reads and
// gives the same error messages; the tests compare the two over every sprite in art/src. No DOM, no node:fs.
import { MAX_SIDE, PixelGrid } from "./grid";
import { TILE, TRANSPARENT_KEY, indexOf, keyOf } from "./palette";

export type ParsedSprite = {
  width: number;
  height: number;
  /** The picture rows as palette keys, as written. */
  rows: string[];
  /** The "#" comment lines, in order, as written. */
  comments: string[];
  errors: string[];
  /** The pixels as indices; unknown keys read as transparent, so check `errors` first. Absent when the size line is missing. */
  grid?: PixelGrid;
};

const SPRITE_NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** `file` is the file name (for the name and icon rules and the messages); `text` the file's content. */
export function parseSprite(file: string, text: string): ParsedSprite {
  const errors: string[] = [];
  const all = text.split(/\r?\n/);
  const comments = all.filter((l) => l.startsWith("#"));
  if (!SPRITE_NAME.test(file.replace(/\.sprite$/, ""))) {
    errors.push(`${file}: name must be lowercase kebab-case (letters, digits, single hyphens)`);
  }
  const lines = all.filter((l) => !l.startsWith("#"));
  while (lines.length && lines[lines.length - 1].trim() === "") lines.pop();

  const header = lines.shift() ?? "";
  const m = /^size:\s*(\d+)x(\d+)\s*$/.exec(header);
  if (!m) return { width: 0, height: 0, rows: [], comments, errors: [`${file}: first non-comment line must be "size: WxH"`] };
  const width = Number(m[1]);
  const height = Number(m[2]);
  if (!(width <= MAX_SIDE && height <= MAX_SIDE)) {
    errors.push(`${file}: size ${m[1]}x${m[2]} is too big (the most is ${MAX_SIDE} on a side)`);
    return { width: 0, height: 0, rows: [], comments, errors };
  }

  const isIcon = file.startsWith("icon-");
  if (!isIcon && (width % TILE || height % TILE)) {
    errors.push(`${file}: size ${width}x${height} is not a multiple of the ${TILE}px tile`);
  }
  if (lines.length !== height) {
    errors.push(`${file}: declared height ${height} but found ${lines.length} rows`);
  }

  const rows: string[] = [];
  lines.forEach((line, y) => {
    if (line.length !== width) errors.push(`${file}: row ${y + 1} is ${line.length} wide, expected ${width}`);
    for (let x = 0; x < line.length; x++) {
      if (indexOf(line[x]) === undefined) errors.push(`${file}: row ${y + 1}, col ${x + 1}: "${line[x]}" is not in the palette`);
    }
    rows.push(line);
  });
  return { width, height, rows, comments, errors, grid: gridFromRows(width, height, rows) };
}

/** Rows of palette keys to a grid; short rows and unknown keys read as transparent, extra rows and columns are cut. */
export function gridFromRows(width: number, height: number, rows: readonly string[]): PixelGrid {
  const grid = new PixelGrid(width, height);
  for (let y = 0; y < grid.height; y++) {
    const row = rows[y] ?? "";
    for (let x = 0; x < grid.width; x++) grid.set(x, y, indexOf(row[x] ?? TRANSPARENT_KEY) ?? 0);
  }
  return grid;
}

/** A grid back to rows of palette keys. */
export function rowsFromGrid(grid: PixelGrid): string[] {
  const rows: string[] = [];
  for (let y = 0; y < grid.height; y++) {
    let row = "";
    for (let x = 0; x < grid.width; x++) row += keyOf(grid.get(x, y)) ?? TRANSPARENT_KEY;
    rows.push(row);
  }
  return rows;
}

/** The .sprite text: the comment lines (each starting with "#"), the size line, the rows, a final newline. Matches serializeSprite in sprite-tool.mjs. */
export function serialiseSprite(grid: PixelGrid, comments: readonly string[] = []): string {
  return [...comments, `size: ${grid.width}x${grid.height}`, ...rowsFromGrid(grid)].join("\n") + "\n";
}
