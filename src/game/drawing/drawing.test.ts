import { describe, expect, it } from "vitest";
import palette from "../../../art/palette.json";
import golden from "./golden/drawings.json";
import { draw, drawableAt, FRAME, isLump, make, makeMark, MAX_SEED, MEDIUM_DRAWING, PAGE, PAPER, SIZES, SUBJECTS, type DrawSize } from "./index";
import { cos, sin } from "./noise";

// Issue 259: the drawing generator ported from the mock-up (docs/drawing-design.md section 4).

const KEYS = new Set(Object.keys(palette.colors));
const fits = (rows: string[], z: DrawSize) => rows.length === z.h && rows.every((r) => r.length === z.w);
const sizesOf = (subject: string): readonly DrawSize[] => (subject === "snake" ? [PAGE] : SIZES);
const colours = (rows: string[]) => new Set(rows.join("")).size;

describe("repeatable and palette-only", () => {
  it("draws the same rows twice, in the right size, only in palette colours, for every subject, level and size", () => {
    for (const s of SUBJECTS) for (const z of sizesOf(s)) for (let level = 1; level <= 6; level++) for (let seed = 0; seed < 12; seed++) {
      const big = (seed * 1013904223) >>> 0;
      const a = make(MEDIUM_DRAWING, s, big, level, z);
      expect(make(MEDIUM_DRAWING, s, big, level, z), `${s} ${seed} ${level}`).toEqual(a);
      expect(fits(a, z)).toBe(true);
      const off = [...new Set(a.join(""))].filter((c) => !KEYS.has(c));
      expect(off, `${s} ${seed} ${level} uses colours outside the palette`).toEqual([]);
    }
  });
  it("draws a different picture for a different seed", () => {
    for (const s of SUBJECTS) expect(new Set([1, 2, 3, 4, 5, 6].map((seed) => draw(s, seed, 6).join("|"))).size).toBeGreaterThan(3);
  });
  it("draws the same page whichever way the subject is named (name or number)", () => {
    SUBJECTS.forEach((s, k) => expect(draw(k, 77, 4)).toEqual(draw(s, 77, 4)));
  });
  it("never calls a trig, power or other function whose last digit can differ between browsers", () => {
    const sources = import.meta.glob("./*.ts", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
    for (const [file, text] of Object.entries(sources)) {
      if (file.endsWith(".test.ts")) continue;
      const code = text.replace(/\/\/.*$/gm, "");
      expect(code, file).not.toMatch(/Math\.(sin|cos|tan|asin|acos|atan2?|exp|expm1|log\d*|log1p|pow|hypot|sinh|cosh|tanh|cbrt|random)\b/);
      expect(code, file).not.toMatch(/\*\*/);
    }
  });
  it("has a sine that agrees with the real one to 1e-6 and a cosine to match", () => {
    for (let x = -60; x <= 60; x += 0.173) {
      expect(Math.abs(sin(x) - Math.sin(x))).toBeLessThan(1e-6);
      expect(Math.abs(cos(x) - Math.cos(x))).toBeLessThan(1e-6);
    }
    expect(sin(0)).toBe(0);
  });
});

describe("golden pictures", () => {
  // Recorded from this port, which matched the mock-up generator on every picture compared (see the issue log). To record again (only after a
  // deliberate new version of the look): UPDATE_GOLDEN=1 npm test. A changed look for an old version breaks every saved drawing: do not.
  const SEEDS = [1, 424242, 4294967295];
  const LUMPS = [4, 6, 9, 4294967294];
  const cases: [string, number, number, DrawSize][] = [];
  for (const s of SUBJECTS) {
    for (const seed of s === "snake" ? [...SEEDS, ...LUMPS] : SEEDS) for (const level of [1, 3, 6]) cases.push([s, seed, level, PAGE]);
    if (s !== "snake") {
      cases.push([s, 1, 5, FRAME], [s, 424242, 2, FRAME], [s, 1, 4, PAPER], [s, 424242, 6, PAPER]);
    }
  }
  const key = (s: string, seed: number, level: number, z: DrawSize) => `${s} ${seed} L${level} ${z.w}x${z.h}`;
  it("draws exactly the recorded pixels", async () => {
    const now: Record<string, string[]> = {};
    for (const [s, seed, level, z] of cases) now[key(s, seed, level, z)] = make(MEDIUM_DRAWING, s, seed, level, z);
    const env = (globalThis as unknown as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};
    if (env.UPDATE_GOLDEN === "1") {
      // @ts-ignore node module, only used when asked to write the file
      const fs = await import("node:fs");
      fs.writeFileSync(new URL("./golden/drawings.json", import.meta.url), JSON.stringify(now, null, 0).replace(/\],"/g, "],\n\"") + "\n");
      return;
    }
    expect(Object.keys(golden).length).toBe(cases.length);
    for (const k of Object.keys(now)) expect((golden as Record<string, string[]>)[k], k).toEqual(now[k]);
  });
});

describe("every level adds something", () => {
  // The note's table (section 4.3). Not strictly more of everything at every step (a level 3 cat swaps its pen for ink and fills, which can use
  // fewer colours than a level 2 one that slips colour about), so each way is tested as the table states it.
  const seeds = Array.from({ length: 24 }, (_, i) => i * 7919 + 3);
  const ring = (rows: string[]) => {
    const out = new Set<string>();
    for (let x = 0; x < PAGE.w; x++) { out.add(rows[0][x]); out.add(rows[PAGE.h - 1][x]); }
    for (let y = 0; y < PAGE.h; y++) { out.add(rows[y][0]); out.add(rows[y][PAGE.w - 1]); }
    return out;
  };
  it("level 1 is one pen on paper (with ink for the eyes): at most three colours", () => {
    for (const s of SUBJECTS) for (const seed of seeds) expect(colours(draw(s, seed, 1)), `${s} ${seed}`).toBeLessThanOrEqual(3);
  });
  it("a ground from level 4 (the bottom corner is no longer bare paper), and not before", () => {
    for (const s of SUBJECTS) for (const seed of seeds) for (let level = 1; level <= 6; level++) {
      const bare = draw(s, seed, level)[PAGE.h - 1][0] === "6";
      expect(bare, `${s} ${seed} L${level}`).toBe(level < 4);
    }
  });
  it("a border of cream only at level 6", () => {
    for (const s of SUBJECTS) for (const seed of seeds) for (let level = 1; level <= 6; level++) {
      const r = ring(draw(s, seed, level));
      expect(r.size === 1 && r.has("a"), `${s} ${seed} L${level}`).toBe(level === 6);
    }
  });
  it("uses more colours two levels on, on average, and many more at level 6 than level 1", () => {
    for (const s of SUBJECTS) {
      const mean = Array.from({ length: 6 }, (_, i) => seeds.reduce((t, seed) => t + colours(draw(s, seed, i + 1)), 0) / seeds.length);
      for (let i = 0; i + 2 < 6; i++) expect(mean[i + 2], `${s} L${i + 3} over L${i + 1}`).toBeGreaterThan(mean[i]);
      expect(mean[5], s).toBeGreaterThan(mean[0] + 3);
    }
  });
});

describe("the snake", () => {
  it("is the one with the lump for about one seed in six, chosen by the seed alone", () => {
    let n = 0;
    for (let seed = 0; seed < 12000; seed++) if (isLump(seed)) n++;
    expect(n / 12000).toBeGreaterThan(0.15);
    expect(n / 12000).toBeLessThan(0.185);
    expect(LUMP_SEEDS.every(isLump)).toBe(true);
    expect(isLump(1)).toBe(false);
  });
  const LUMP_SEEDS = [4, 6, 9, 11];
  it("shows the grey elephant at levels 3 to 6 only for the seeds that chose the lump", () => {
    for (let seed = 0; seed < 60; seed++) for (let level = 3; level <= 6; level++) {
      const grey = draw("snake", seed, level).join("").includes("5");
      expect(grey, `${seed} L${level}`).toBe(isLump(seed));
    }
  });
  it("is a hat at levels 1 and 2 for the lump, with the same seed and a different picture at level 3", () => {
    for (const seed of LUMP_SEEDS) {
      expect(draw("snake", seed, 1)).not.toEqual(draw("snake", seed, 3));
      expect(colours(draw("snake", seed, 1))).toBeLessThanOrEqual(3);
    }
  });
  it("is only drawn on the page", () => {
    expect(() => make(MEDIUM_DRAWING, "snake", 1, 3, FRAME)).toThrow(RangeError);
    expect(() => make(MEDIUM_DRAWING, "snake", 1, 3, PAPER)).toThrow(RangeError);
    expect(drawableAt("snake", PAGE)).toBe(true);
    expect(drawableAt("snake", FRAME)).toBe(false);
    expect(drawableAt("cat", PAPER)).toBe(true);
  });
});

describe("bad input is refused up front, not drawn", () => {
  const bad = (f: () => unknown) => expect(f).toThrow(RangeError);
  it("refuses a fractional, NaN, infinite or out of range level", () => {
    for (const level of [2.5, 0.5, Number.NaN, Infinity, -Infinity, 0, 7, -1, 1e9]) bad(() => draw("cat", 1, level));
    expect(() => draw("cat", 1, "3" as unknown as number)).toThrow(RangeError);
  });
  it("refuses an unknown or malformed subject", () => {
    for (const s of ["dragon", "", "snake-lump", "Cat", "toString", "__proto__", 9, -1, 1.5, Number.NaN]) bad(() => draw(s, 1, 3));
  });
  it("refuses a bad seed", () => {
    for (const seed of [-1, 1.5, Number.NaN, Infinity, MAX_SEED + 1, 1e20]) bad(() => draw("cat", seed, 3));
    expect(draw("cat", MAX_SEED, 3)).toHaveLength(24);
    expect(draw("cat", 0, 3)).toHaveLength(24);
  });
  it("refuses an unknown medium and an unsupported size", () => {
    for (const m of [1, 2, -1, 0.5, Number.NaN]) bad(() => make(m, "cat", 1, 3));
    for (const z of [{ w: 10, h: 10 }, { w: 32, h: 12 }, { w: 0, h: 0 }, { w: Number.NaN, h: 6 }]) bad(() => draw("cat", 1, 3, z));
    bad(() => draw("cat", 1, 3, null as unknown as DrawSize));
  });
  it("draws a stored mark again, or answers null for one it cannot draw", () => {
    expect(makeMark({ s: 5, k: 0, l: 3 })).toEqual(draw("cat", 5, 3));
    expect(makeMark({ s: 5, k: 0, l: 3, v: 1 })).toEqual(draw("cat", 5, 3));
    expect(makeMark({ s: 5, k: 0, l: 3 }, PAPER)).toEqual(draw("cat", 5, 3, PAPER));
    expect(makeMark({ s: 5, k: 0, l: 3, v: 2 })).toBeNull();
    expect(makeMark({ s: 5, k: 0, l: 3, m: 1 })).toBeNull();
    expect(makeMark({ s: 5, k: 99, l: 3 })).toBeNull();
    expect(makeMark({ s: 5, k: 0, l: 3.5 })).toBeNull();
    expect(makeMark({ s: 5, k: 8, l: 3 }, FRAME)).toBeNull();
  });
});
