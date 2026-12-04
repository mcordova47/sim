import { describe, expect, it } from "vitest";
// @ts-expect-error plain .mjs with no types
import { parseSprite as libParse, colors as libColors, paletteData } from "../../scripts/sprite-lib.mjs";
// @ts-expect-error plain .mjs with no types
import { serializeSprite as toolSerialise } from "../../scripts/sprite-tool.mjs";
import { COLOR_COUNT, KEYS, TIERS, History, PixelGrid, gridFromRows, hexOf, indexOf, keyOf, parseSprite, rowsFromGrid, serialiseSprite, tierColors } from "./index";

// Node modules, test only (the pixel code itself imports none).
// @ts-ignore node module, test only
const fs = (await import("node:fs")) as { readdirSync(d: string): string[]; readFileSync(p: string, e: string): string };
const dir = new URL("../../art/src/", import.meta.url).pathname;
const files = fs.readdirSync(dir).filter((f: string) => f.endsWith(".sprite")).sort();
const readFileSync = (p: string, e: string): string => fs.readFileSync(p, e);
const join = (a: string, b: string): string => a + b;

describe("the module", () => {
  it("imports no node module and touches no DOM (browser-safe)", () => {
    const names = ["palette", "grid", "history", "sprite-text", "index"];
    for (const n of names) {
      const src = readFileSync(new URL(`./${n}.ts`, import.meta.url).pathname, "utf8");
      expect(src, n).not.toMatch(/from "node:|require\(|\bdocument\.|\bwindow\.|\bHTMLCanvas/);
    }
  });
});

describe("Palette", () => {
  it("has the 22 keys of art/palette.json in order, as indices 1 to 22", () => {
    expect(KEYS).toEqual([...libColors.keys()]);
    expect(COLOR_COUNT).toBe(22);
    KEYS.forEach((k, i) => { expect(indexOf(k)).toBe(i + 1); expect(keyOf(i + 1)).toBe(k); });
    expect(indexOf(".")).toBe(0);
    expect(keyOf(0)).toBe(".");
    expect(indexOf("z")).toBeUndefined();
    expect(keyOf(23)).toBeUndefined();
    expect(keyOf(-1)).toBeUndefined();
    expect(keyOf(1.5)).toBeUndefined();
  });
  it("gives the hex of the file", () => {
    KEYS.forEach((k, i) => expect(hexOf(i + 1)).toBe(paletteData.colors[k].hex));
    expect(hexOf(0)).toBeUndefined();
    expect(hexOf(23)).toBeUndefined();
  });
  it("has tiers of 12, 18 and 22 colours, each inside the next, from the design's lists", () => {
    expect(TIERS.map((t) => t.length)).toEqual([12, 18, 22]);
    TIERS.forEach((t, n) => { if (n) expect(TIERS[n - 1].every((c) => t.includes(c))).toBe(true); expect(new Set(t).size).toBe(t.length); });
    expect(TIERS[2]).toEqual(Array.from({ length: 22 }, (_, i) => i + 1));
    expect(TIERS[0].map((i) => keyOf(i)).sort().join("")).toBe([..."1645 8bcdfhik".replace(" ", "")].sort().join(""));
    expect(tierColors(0)).toBe(TIERS[0]);
    expect(tierColors(99)).toBe(TIERS[2]);
    expect(tierColors(NaN)).toBe(TIERS[0]);
  });
});

describe("PixelGrid", () => {
  it("reads and writes cells, and is safe out of range", () => {
    const g = new PixelGrid(4, 3);
    expect(g.set(1, 2, 5)).toEqual({ i: 9, old: 0, new: 5 });
    expect(g.get(1, 2)).toBe(5);
    expect(g.set(1, 2, 5)).toBeNull();
    for (const [x, y] of [[-1, 0], [0, -1], [4, 0], [0, 3], [1.5, 1], [NaN, 0]]) {
      expect(g.set(x, y, 3)).toBeNull();
      expect(g.get(x, y)).toBe(0);
    }
    expect(g.set(0, 0, 23)).toBeNull();
    expect(g.set(0, 0, -1)).toBeNull();
    expect(g.cells.reduce((a, b) => a + b, 0)).toBe(5);
  });
  it("copes with silly sizes and cells", () => {
    expect(new PixelGrid(-3, 2).cells.length).toBe(0);
    expect(new PixelGrid(2.5, 2).cells.length).toBe(0);
    expect(new PixelGrid(0, 0).fill(0, 0, 1)).toEqual([]);
    const g = new PixelGrid(2, 1, new Uint8Array([1, 200, 9]));
    expect([...g.cells]).toEqual([1, 0]);
  });
  it("fills 4-way: not through a diagonal gap", () => {
    const g = gridFromRows(5, 5, [".....", ".111.", ".1.1.", ".111.", "....."]);
    const inside = g.fill(2, 2, 2);
    expect(inside.length).toBe(1);
    expect(g.get(2, 2)).toBe(2);
    const diag = gridFromRows(3, 3, ["1..", ".1.", "..1"]);
    expect(diag.fill(1, 0, 3).length).toBe(3); // (1,0), (2,0), (2,1); and then the other side
    // the two sides of a diagonal are different 4-connected areas: top-right 3 cells, bottom-left 3 cells
    expect(diag.get(0, 2)).toBe(0);
    expect(diag.get(2, 1)).toBe(3);
  });
  it("fills a whole empty grid, a big one without overflowing the stack, and does nothing for the same colour", () => {
    const g = new PixelGrid(300, 300);
    expect(g.fill(10, 10, 4).length).toBe(90000);
    expect(g.fill(0, 0, 4)).toEqual([]);
    expect(g.fill(-1, 0, 5)).toEqual([]);
    expect(g.fill(0, 0, 99)).toEqual([]);
  });
  it("draws lines in any direction with both ends, clipped at the edge", () => {
    const g = new PixelGrid(8, 8);
    g.line(0, 0, 7, 7, 1);
    for (let i = 0; i < 8; i++) expect(g.get(i, i)).toBe(1);
    const h = new PixelGrid(8, 8);
    expect(h.line(6, 2, 1, 2, 2).length).toBe(6);
    expect(h.line(3, 1, 3, 1, 2).length).toBe(1);
    const v = new PixelGrid(4, 4);
    expect(v.line(2, 3, 2, 0, 5).map((c) => c.i).sort((a, b) => a - b)).toEqual([2, 6, 10, 14]);
    const clip = new PixelGrid(4, 4);
    expect(clip.line(-5, 1, 10, 1, 3).length).toBe(4);
    expect(clip.line(0, 0, 1e9, 0, 3)).toEqual([]); // absurdly long: refused at once, never a hang
  });
  it("draws a line the same both ways round", () => {
    const a = new PixelGrid(20, 20), b = new PixelGrid(20, 20);
    a.line(2, 3, 17, 9, 1);
    b.line(17, 9, 2, 3, 1);
    expect(a.cells.reduce((s, v) => s + v, 0)).toBe(b.cells.reduce((s, v) => s + v, 0));
    expect(a.get(2, 3)).toBe(1);
    expect(a.get(17, 9)).toBe(1);
  });
  it("draws rects, outline or filled, corners in any order, clipped", () => {
    const g = new PixelGrid(6, 6);
    expect(g.rect(4, 4, 1, 1, 2).length).toBe(12);
    expect(g.get(2, 2)).toBe(0);
    expect(g.get(1, 4)).toBe(2);
    const f = new PixelGrid(6, 6);
    expect(f.rect(1, 1, 4, 4, 2, true).length).toBe(16);
    const c = new PixelGrid(6, 6);
    expect(c.rect(-3, -3, 1, 1, 2, true).length).toBe(4);
    expect(c.rect(-3, -3, -1, -1, 2, true)).toEqual([]);
    expect(new PixelGrid(6, 6).rect(-3, 2, 9, 2, 2).length).toBe(6);
    expect(new PixelGrid(6, 6).rect(-3, 2, 9, 4, 2).length).toBe(12); // an outline's top and bottom rows only, the sides are off the grid
  });
  it("clears, clones (independent copy) and compares", () => {
    const g = new PixelGrid(3, 3);
    g.rect(0, 0, 2, 2, 7, true);
    const c = g.clone();
    expect(c.equals(g)).toBe(true);
    expect(g.clear().length).toBe(9);
    expect(g.get(1, 1)).toBe(0);
    expect(c.get(1, 1)).toBe(7);
    expect(c.equals(g)).toBe(false);
    expect(g.clear()).toEqual([]);
    expect(c.clear(3).length).toBe(9);
    expect(c.clear(99)).toEqual([]);
  });
  it("flips both ways; flipping twice is the identity, odd sizes included", () => {
    const g = gridFromRows(3, 2, ["12.", "..3"]);
    const orig = g.clone();
    g.flipH();
    expect(rowsFromGrid(g)).toEqual([".21", "3.."]);
    g.flipH();
    expect(g.equals(orig)).toBe(true);
    g.flipV();
    expect(rowsFromGrid(g)).toEqual(["..3", "12."]);
    g.flipV();
    expect(g.equals(orig)).toBe(true);
    expect(new PixelGrid(0, 0).flipH()).toEqual([]);
  });
  it("shifts, dropping what falls off, or wrapping", () => {
    const g = gridFromRows(4, 2, ["1234", "5678"]);
    g.shift(1, 0);
    expect(rowsFromGrid(g)).toEqual([".123", ".567"]);
    g.shift(-2, 1);
    expect(rowsFromGrid(g)).toEqual(["....", "23.."]);
    const w = gridFromRows(4, 2, ["1234", "5678"]);
    w.shift(1, 1, true);
    expect(rowsFromGrid(w)).toEqual(["8567", "4123"]);
    w.shift(-1, -1, true);
    expect(rowsFromGrid(w)).toEqual(["1234", "5678"]);
    const big = gridFromRows(2, 2, ["12", "34"]);
    big.shift(10, 0);
    expect(rowsFromGrid(big)).toEqual(["..", ".."]);
    big.shift(1.5, 0);
    expect(big.shift(NaN, 0)).toEqual([]);
    const wb = gridFromRows(2, 2, ["12", "34"]);
    wb.shift(-7, 5, true);
    expect(rowsFromGrid(wb)).toEqual(["43", "21"]);
  });
  it("reports flips and shifts as patches that undo them", () => {
    const g = gridFromRows(3, 3, ["123", "456", "789"]);
    const orig = g.clone();
    const h = new History();
    h.stroke(() => g.shift(1, 1, true));
    h.stroke(() => g.flipH());
    expect(g.equals(orig)).toBe(false);
    h.undo(g);
    h.undo(g);
    expect(g.equals(orig)).toBe(true);
  });
});

describe("History", () => {
  const dab = (g: PixelGrid, h: History, x: number, color: number) => { h.begin(); h.record([g.set(x, 0, color)]); h.end(); };
  it("undoes and redoes strokes, a stroke being one pen-down run", () => {
    const g = new PixelGrid(8, 1), h = new History();
    h.begin();
    for (let x = 0; x < 5; x++) h.record([g.set(x, 0, 3)]);
    h.end();
    h.stroke(() => g.fill(5, 0, 4));
    expect([...g.cells]).toEqual([3, 3, 3, 3, 3, 4, 4, 4]);
    expect(h.undo(g)).toBe(true);
    expect([...g.cells]).toEqual([3, 3, 3, 3, 3, 0, 0, 0]);
    expect(h.undo(g)).toBe(true);
    expect([...g.cells]).toEqual(new Array(8).fill(0));
    expect(h.undo(g)).toBe(false);
    expect(h.redo(g)).toBe(true);
    expect(h.redo(g)).toBe(true);
    expect([...g.cells]).toEqual([3, 3, 3, 3, 3, 4, 4, 4]);
    expect(h.redo(g)).toBe(false);
  });
  it("clears the redo side on a new stroke", () => {
    const g = new PixelGrid(3, 1), h = new History();
    dab(g, h, 0, 1);
    dab(g, h, 1, 2);
    h.undo(g);
    expect(h.canRedo).toBe(true);
    dab(g, h, 2, 3);
    expect(h.canRedo).toBe(false);
    expect(h.redo(g)).toBe(false);
  });
  it("is bounded at 64 strokes, dropping the oldest", () => {
    const g = new PixelGrid(100, 1), h = new History();
    for (let x = 0; x < 80; x++) dab(g, h, x, 1);
    expect(h.undoDepth).toBe(64);
    let n = 0;
    while (h.undo(g)) n++;
    expect(n).toBe(64);
    expect(g.cells.slice(0, 16).every((v) => v === 1)).toBe(true); // the 16 oldest can no longer be undone
    expect(g.cells.slice(16, 80).every((v) => v === 0)).toBe(true);
  });
  it("keeps first old and last new when a stroke crosses a cell twice, and drops strokes that change nothing", () => {
    const g = new PixelGrid(2, 1), h = new History();
    h.begin();
    h.record([g.set(0, 0, 1)]);
    h.record([g.set(0, 0, 2)]);
    h.end();
    h.begin();
    h.record([g.set(1, 0, 3)]);
    h.record([g.set(1, 0, 0)]); // back where it began
    h.end();
    h.begin();
    h.record([g.set(0, 0, 2)]); // no change: null
    h.end();
    expect(h.undoDepth).toBe(1);
    h.undo(g);
    expect(g.get(0, 0)).toBe(0);
  });
  it("copes with record without begin, end twice, undo mid-stroke, and reset", () => {
    const g = new PixelGrid(2, 1), h = new History();
    h.record([g.set(0, 0, 1)]);
    h.end();
    expect(h.canUndo).toBe(false);
    h.begin();
    h.record([g.set(1, 0, 2)]);
    expect(h.inStroke).toBe(true);
    expect(h.undo(g)).toBe(true); // closes the open stroke first, then undoes it
    expect(g.get(1, 0)).toBe(0);
    h.reset();
    expect(h.canRedo || h.canUndo || h.inStroke).toBe(false);
    expect(h.undo(g)).toBe(false);
  });
  it("undo of a clear brings the page back exactly", () => {
    const g = new PixelGrid(10, 10), h = new History();
    h.stroke(() => g.rect(1, 1, 8, 8, 6, true));
    const before = g.clone();
    h.stroke(() => g.clear());
    h.undo(g);
    expect(g.equals(before)).toBe(true);
  });
  it("ignores a bad patch index on apply", () => {
    const g = new PixelGrid(2, 1);
    g.apply([{ i: 99, old: 0, new: 1 }, { i: -1, old: 0, new: 1 }, { i: 0, old: 0, new: 77 }], "new");
    expect([...g.cells]).toEqual([0, 0]);
  });
});

describe("sprite text", () => {
  it("has sprites to test", () => expect(files.length).toBeGreaterThan(100));
  it("agrees with scripts/sprite-lib.mjs on every sprite in art/src (size, rows, errors)", () => {
    for (const f of files) {
      const text = readFileSync(join(dir, f), "utf8");
      const lib = libParse(f, text);
      const ours = parseSprite(f, text);
      expect(ours.errors, f).toEqual(lib.errors);
      expect([ours.width, ours.height, ours.rows], f).toEqual([lib.width, lib.height, lib.rows]);
      expect(rowsFromGrid(ours.grid!), f).toEqual(lib.rows);
    }
  });
  it("round trips every sprite: parse then serialise gives the same text as the tool's serialiser and as the file", () => {
    for (const f of files) {
      const text = readFileSync(join(dir, f), "utf8");
      const p = parseSprite(f, text);
      const out = serialiseSprite(p.grid!, p.comments);
      expect(out, f).toBe(toolSerialise({ width: p.width, height: p.height, rows: p.rows }, p.comments));
      expect(out, f).toBe(text); // the files are written in this canonical shape
      expect(parseSprite(f, out).grid!.equals(p.grid!), f).toBe(true);
    }
  });
  it("agrees with the reader on bad input", () => {
    const cases: [string, string][] = [
      ["Bad_Name.sprite", "size: 16x16\n" + "1".repeat(16) + "\n"],
      ["a.sprite", "no size line\n"],
      ["a.sprite", ""],
      ["a.sprite", "size: 16x20\n" + Array(20).fill("1".repeat(16)).join("\n")],
      ["a.sprite", "size: 16x16\n" + Array(15).fill("1".repeat(16)).join("\n")],
      ["a.sprite", "size: 16x16\n" + Array(16).fill("1".repeat(15) + "z").join("\r\n") + "\r\n\r\n\r\n"],
      ["icon-x.sprite", "# hi\nsize: 2x1\n1.\n# mid\n"],
      ["icon-x.sprite", "size:  2x1  \n1.\n"],
    ];
    for (const [f, t] of cases) {
      const lib = libParse(f, t), ours = parseSprite(f, t);
      expect(ours.errors, `${f} ${JSON.stringify(t)}`).toEqual(lib.errors);
      expect(ours.rows).toEqual(lib.rows ?? []);
    }
  });
  it("refuses a huge declared size at once, without throwing, allocating or looping", () => {
    for (const size of ["99999999999x99999999999", "40000x40000", "1025x16", "16x1025", "1e3x2"]) {
      const p = parseSprite("a.sprite", `size: ${size}\n1111\n`);
      expect(p.errors.length, size).toBeGreaterThan(0);
      expect(p.grid, size).toBeUndefined();
    }
    const edge = parseSprite("icon-a.sprite", `size: 1024x1\n${"1".repeat(1024)}\n`);
    expect(edge.errors).toEqual([]);
    expect(edge.grid!.width).toBe(1024);
    expect(new PixelGrid(1e9, 1e9).cells.length).toBe(0);
    expect(new PixelGrid(1025, 1).cells.length).toBe(0);
  });
  it("keeps comments, and an unknown key reads as transparent", () => {
    const p = parseSprite("icon-x.sprite", "# one\n# two\nsize: 3x1\n1z6\n");
    expect(p.comments).toEqual(["# one", "# two"]);
    expect(p.errors.length).toBe(1);
    expect(rowsFromGrid(p.grid!)).toEqual(["1.6"]);
    expect(serialiseSprite(p.grid!, p.comments)).toBe("# one\n# two\nsize: 3x1\n1.6\n");
  });
  it("makes a grid from ragged rows without throwing", () => {
    expect(rowsFromGrid(gridFromRows(3, 2, ["1"]))).toEqual(["1..", "..."]);
    expect(rowsFromGrid(gridFromRows(1, 1, ["123", "456"]))).toEqual(["1"]);
  });
});
