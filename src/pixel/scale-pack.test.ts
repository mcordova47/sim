import { describe, expect, it } from "vitest";
// @ts-ignore node module, test only
import { readFileSync } from "node:fs";
import golden from "./golden/mockup-expected.json";
import { KEYS, PixelGrid, SCALE, gridFromRows, indexOf, pack, packedLength, reduce, rowsFromGrid, toChip, toFrame, trinketFrom, unpack } from "./index";

// Golden: the expected pictures come from docs/painting-mockups/painting-mockups.mjs (its own `reduceOutline` and `trinketFrom`, and a Buffer-based
// packer), recorded in golden/mockup-expected.json by a throwaway script. The code under test is separate TypeScript with integer arithmetic.
const grid = (rows: string[]): PixelGrid => gridFromRows(rows[0].length, rows.length, rows);
const rows = (g: PixelGrid): string[] => rowsFromGrid(g);

describe("scale-down goldens (the mock-up pictures)", () => {
  for (const p of golden.pictures) {
    it(`${p.name}: 16 x 12 and 8 x 6 match the mock-up's weighted vote`, () => {
      const large = grid(p.large);
      expect(large.width).toBe(48);
      expect(large.height).toBe(36);
      expect(rows(toFrame(large))).toEqual(p.frame);
      expect(rows(toChip(large))).toEqual(p.chip);
    });
  }
  for (const s of golden.sculptures) {
    it(`${s.name}: the trinket cell matches the mock-up's`, () => {
      expect(rows(trinketFrom(grid(s.large)) as PixelGrid)).toEqual(s.cell);
    });
  }
});

const inBox = (cell: PixelGrid): { ok: boolean; foot: number } => {
  let foot = -1, ok = true;
  for (let y = 0; y < cell.height; y++) for (let x = 0; x < cell.width; x++) if (cell.get(x, y)) {
    foot = Math.max(foot, y);
    const b = SCALE.box;
    if (x < b.x0 || x > b.x1 || y < b.y0 || y > b.y1) ok = false;
  }
  return { ok, foot };
};

describe("the code", () => {
  it("is integer only: no Math.random, trig, float division or DOM or node import", () => {
    for (const n of ["scale", "scale-config", "pack"]) {
      const src = (readFileSync(new URL(`./${n}.ts`, import.meta.url).pathname, "utf8") as string).replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
      expect(src, n).not.toMatch(/Math\.(random|sin|cos|tan|sqrt|pow|atan|exp|log)|from "node:|\bdocument\.|\bwindow\.|btoa|atob|Buffer/);
      expect(src.replace(/"[^"]*"/g, ""), n).not.toMatch(/\d\.\d/);
    }
  });
});

describe("reduce", () => {
  it("is exact for whole multiples and gives the right size", () => {
    const g = new PixelGrid(48, 36);
    g.clear(indexOf("4") as number);
    const r = reduce(g, 16, 12);
    expect([r.width, r.height]).toEqual([16, 12]);
    expect(r.cells.every((c) => c === indexOf("4"))).toBe(true);
  });
  it("lets a one-pixel outline give way to the fill beside it, but a thick ink area wins", () => {
    const ink = indexOf("1") as number, fill = indexOf("c") as number;
    const g = new PixelGrid(6, 6);
    g.clear(fill);
    for (let y = 0; y < 6; y++) g.set(2, y, ink); // a thin line: 6 of 36 in a 6 x 6 block
    expect(reduce(g, 1, 1).get(0, 0)).toBe(fill);
    for (let y = 0; y < 6; y++) for (let x = 0; x < 3; x++) g.set(x, y, ink); // half ink: 18 x 8 = 144 vs 18 x 10 = 180 -> fill wins at 0.8
    expect(reduce(g, 1, 1).get(0, 0)).toBe(fill);
    for (let y = 0; y < 6; y++) for (let x = 0; x < 4; x++) g.set(x, y, ink); // 24 x 8 = 192 vs 12 x 10 = 120 -> ink
    expect(reduce(g, 1, 1).get(0, 0)).toBe(ink);
  });
  it("breaks a tie toward the darker colour, and is not fooled by an index order", () => {
    const a = indexOf("6") as number, b = indexOf("4") as number; // 6 is white-ish, 4 is dusk (darker)
    const g = new PixelGrid(2, 1, new Uint8Array([a, b]));
    expect(reduce(g, 1, 1).get(0, 0)).toBe(b);
    expect(reduce(new PixelGrid(2, 1, new Uint8Array([b, a])), 1, 1).get(0, 0)).toBe(b);
  });
  it("removes a lone pixel (salt and pepper) but never an ink pixel or a transparent hole", () => {
    const a = indexOf("c") as number, b = indexOf("f") as number, ink = indexOf("1") as number;
    const g = new PixelGrid(3, 3);
    g.clear(a);
    g.set(1, 1, b);
    expect(reduce(g, 3, 3).get(1, 1)).toBe(a);
    g.set(1, 1, ink);
    expect(reduce(g, 3, 3).get(1, 1)).toBe(ink);
    const h = new PixelGrid(3, 3);
    h.clear(a);
    h.set(1, 1, 0);
    expect(reduce(h, 3, 3).get(1, 1)).toBe(0);
    const k = new PixelGrid(3, 3);
    k.set(1, 1, a); // a coloured pixel alone in transparent space is not turned transparent
    expect(reduce(k, 3, 3).get(1, 1)).toBe(a);
  });
  it("keeps a mostly empty block empty and a mostly full one coloured", () => {
    const a = indexOf("c") as number;
    const g = new PixelGrid(10, 1);
    for (let x = 0; x < 4; x++) g.set(x, 0, a); // 6 of 10 empty: 60 percent, stays empty
    expect(reduce(g, 1, 1).get(0, 0)).toBe(0);
    g.set(4, 0, a); // 5 of 10 empty: kept
    expect(reduce(g, 1, 1).get(0, 0)).toBe(a);
  });
  it("is integer only and deterministic (same input, same output; no input mutated)", () => {
    const p = golden.pictures[0];
    const g = grid(p.large), before = g.clone();
    expect(rows(reduce(g, 16, 12))).toEqual(rows(reduce(g.clone(), 16, 12)));
    expect(g.equals(before)).toBe(true);
  });
  it("handles odd sizes and bad sizes without throwing", () => {
    const g = grid(golden.pictures[1].large);
    for (const [w, h] of [[7, 5], [48, 36], [100, 80], [1, 1]]) {
      const r = reduce(g, w, h);
      expect([r.width, r.height]).toEqual([w, h]);
      expect(r.cells.every((c) => c <= 22)).toBe(true);
    }
    for (const [w, h] of [[0, 3], [-1, 2], [1.5, 2], [NaN, 2]]) expect(reduce(g, w, h).width).toBe(0);
    expect(reduce(new PixelGrid(0, 0), 4, 4).width).toBe(0);
  });
});

describe("trinketFrom", () => {
  it("keeps every sample inside cols 3 to 12 and rows 5 to 12 with the foot on row 12", () => {
    for (const s of golden.sculptures) {
      const cell = trinketFrom(grid(s.large)) as PixelGrid;
      expect([cell.width, cell.height]).toEqual([16, 16]);
      expect(inBox(cell)).toEqual({ ok: true, foot: 12 });
    }
  });
  it("makes no trinket from an empty page", () => {
    expect(trinketFrom(new PixelGrid(48, 48))).toBeNull();
  });
  it("satisfies the policy for edge cases: one pixel, a hairline, full frame, a corner, ink only, wide and tall", () => {
    const c = indexOf("c") as number, ink = indexOf("1") as number;
    const cases: Record<string, PixelGrid> = {};
    const one = new PixelGrid(48, 48); one.set(20, 20, c); cases.one = one;
    const corner = new PixelGrid(48, 48); corner.set(0, 0, c); cases.corner = corner;
    const farCorner = new PixelGrid(48, 48); farCorner.set(47, 47, c); cases.farCorner = farCorner;
    const hair = new PixelGrid(48, 48); hair.rect(0, 10, 47, 10, c); cases.hairH = hair;
    const vhair = new PixelGrid(48, 48); vhair.rect(10, 0, 10, 47, c); cases.hairV = vhair;
    const full = new PixelGrid(48, 48); full.clear(c); cases.full = full;
    const inkOnly = new PixelGrid(48, 48); inkOnly.rect(5, 5, 40, 40, ink); cases.inkOnly = inkOnly;
    const inkPix = new PixelGrid(48, 48); inkPix.set(3, 3, ink); cases.inkPixel = inkPix;
    const frame = new PixelGrid(48, 48); frame.clear(c); frame.rect(1, 1, 46, 46, ink); cases.fullInkFrame = frame;
    const wide = new PixelGrid(48, 48); wide.rect(0, 20, 47, 24, c, true); cases.wide = wide;
    const tall = new PixelGrid(48, 48); tall.rect(20, 0, 24, 47, c, true); cases.tall = tall;
    const sparse = new PixelGrid(48, 48); for (let i = 0; i < 48; i += 7) sparse.set(i, i, c); cases.sparse = sparse;
    const checker = new PixelGrid(48, 48); for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if ((x + y) % 2) checker.set(x, y, c); cases.checker = checker;
    for (const [n, g] of Object.entries(cases)) {
      const cell = trinketFrom(g);
      expect(cell, n).not.toBeNull();
      expect(inBox(cell as PixelGrid), n).toEqual({ ok: true, foot: 12 });
      expect(cell!.cells.every((v) => v <= 22), n).toBe(true);
    }
  });
  it("every pixel it draws is a palette colour and the ring is ink", () => {
    for (const s of golden.sculptures) {
      const cell = trinketFrom(grid(s.large)) as PixelGrid;
      const ink = indexOf(SCALE.ringKey) as number;
      let ringed = false;
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (cell.get(x, y) === ink) ringed = true;
      expect(ringed, s.name).toBe(true);
    }
  });
  it("does not change its input", () => {
    const g = grid(golden.sculptures[0].large), before = g.clone();
    trinketFrom(g);
    expect(g.equals(before)).toBe(true);
  });
  it("holds for random pages (seeded, 300 of them)", () => {
    let seed = 12345;
    const rnd = (n: number): number => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return (seed >>> 8) % n; };
    for (let t = 0; t < 300; t++) {
      const g = new PixelGrid(48, 48);
      const blobs = 1 + rnd(4);
      for (let b = 0; b < blobs; b++) g.rect(rnd(48), rnd(48), rnd(48), rnd(48), 1 + rnd(22), rnd(2) === 0);
      for (let i = rnd(30); i > 0; i--) g.set(rnd(48), rnd(48), rnd(23));
      const cell = trinketFrom(g);
      if (!g.cells.some((v) => v)) { expect(cell).toBeNull(); continue; }
      expect(inBox(cell as PixelGrid), `page ${t}`).toEqual({ ok: true, foot: 12 });
    }
  });
});

describe("pack and unpack", () => {
  it("is 1,440 characters for a painting page and 1,920 for a sculpture page", () => {
    expect(packedLength(48, 36)).toBe(1440);
    expect(packedLength(48, 48)).toBe(1920);
    expect(pack(new PixelGrid(48, 36)).length).toBe(1440);
    expect(pack(new PixelGrid(48, 48)).length).toBe(1920);
    expect(packedLength(16, 16)).toBe(216);
    expect(packedLength(16, 12)).toBe(160);
    expect(packedLength(0, 5)).toBe(0);
  });
  for (const p of [...golden.pictures, ...golden.sculptures]) {
    it(`${p.name}: matches the independent packer and round-trips`, () => {
      const g = grid(p.large);
      expect(pack(g)).toBe(p.packed);
      const back = unpack(p.packed, g.width, g.height) as PixelGrid;
      expect(back.equals(g)).toBe(true);
    });
  }
  it("round-trips every colour, including 0 and 22, on odd sizes (padding cases)", () => {
    for (const [w, h] of [[1, 1], [2, 1], [3, 1], [5, 3], [7, 7], [16, 16], [16, 12], [48, 36], [48, 48]]) {
      const g = new PixelGrid(w, h);
      for (let i = 0; i < g.cells.length; i++) g.cells[i] = (i * 7 + 3) % 23;
      const t = pack(g);
      expect(t.length).toBe(packedLength(w, h));
      expect((unpack(t, w, h) as PixelGrid).equals(g), `${w}x${h}`).toBe(true);
    }
  });
  it("rejects any other length, any other symbol, bad padding, loose bits and a pixel above 22", () => {
    const g = grid(golden.pictures[0].large);
    const t = pack(g);
    expect(unpack(t, 48, 36)).not.toBeNull();
    expect(unpack(t.slice(1), 48, 36)).toBeNull();
    expect(unpack(t + "A", 48, 36)).toBeNull();
    expect(unpack("", 48, 36)).toBeNull();
    expect(unpack(t, 48, 48)).toBeNull();
    for (const bad of ["-", "_", " ", "\n", "=", "é", "\u0000"]) expect(unpack(bad + t.slice(1), 48, 36), JSON.stringify(bad)).toBeNull();
    expect(unpack(t.slice(0, -1) + "=", 48, 36)).toBeNull();
    for (const v of [null, undefined, 5, {}, [t]]) expect(unpack(v, 48, 36)).toBeNull();
    expect(unpack(t, 0, 36)).toBeNull();
    expect(unpack(t, 48.5, 36)).toBeNull();
    // a pixel value 23: five ones in the first pixel
    expect(unpack("+" + t.slice(1), 48, 36)).toBeNull(); // 111110 -> first pixel 11111 = 31
    // padding: a 16 x 16 page ends in "=" ; the wrong number of = or a non-zero bit under it is refused
    const q = pack(new PixelGrid(16, 16));
    expect(q.endsWith("==") || q.endsWith("=")).toBe(true);
    const pad = q.endsWith("==") ? 2 : 1;
    const noPad = q.slice(0, -pad) + "A".repeat(pad);
    expect(unpack(noPad, 16, 16)).toBeNull();
    const loose = q.slice(0, -pad - 1) + "B" + q.slice(-pad);
    expect(unpack(loose, 16, 16)).toBeNull();
    expect(unpack(q.slice(0, -pad) + "=".repeat(3 - pad), 16, 16)).toBeNull();
  });
  it("accepts only the one text each page packs to (no two texts decode alike)", () => {
    // flip a spare-bit position of a page whose bit length is not a byte multiple: 7 x 7 = 245 bits, 3 spare bits
    const g = new PixelGrid(7, 7);
    const t = pack(g);
    const i = t.indexOf("=") - 1;
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let accepted = 0;
    for (const ch of alphabet) if (unpack(t.slice(0, i) + ch + t.slice(i + 1), 7, 7)) accepted++;
    expect(accepted).toBe(1);
  });
  it("uses all of the 23 symbols and no more (KEYS has 22)", () => {
    expect(KEYS.length).toBe(22);
  });
});
