// Renders sample drawings to PNG files so they can be looked at (issue 259). Never part of the game; nothing in src imports this.
// Run: npm run tools -- drawings [out-folder] [scale]     (default: dist-drawings/ and 6x; the folder is git-ignored by the dist- rule if you keep that name)
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
// @ts-ignore a plain .mjs module with no types
import { encodeIndexedPng } from "./sprite-tool.mjs";
import { FRAME, isLump, make, PAGE, PAPER, SUBJECTS, type DrawSize } from "../src/game/drawing/index";

const args = process.argv.slice(2).filter((a) => a !== "--");
const out = resolve(args[0] ?? "dist-drawings");
const scale = Number(args[1] ?? 6);
mkdirSync(out, { recursive: true });

const SLATE = "3";
const blank = (w: number, h: number): string[][] => Array.from({ length: h }, () => Array<string>(w).fill(SLATE));
const paste = (sheet: string[][], rows: string[], x0: number, y0: number) => rows.forEach((r, y) => [...r].forEach((c, x) => { sheet[y0 + y][x0 + x] = c; }));
const up = (sheet: string[][], s: number): string[] => sheet.flatMap((r) => { const line = r.flatMap((c) => Array<string>(s).fill(c)).join(""); return Array<string>(s).fill(line); });
const save = (name: string, sheet: string[][], s: number) => {
  const rows = up(sheet, s);
  writeFileSync(join(out, name), encodeIndexedPng({ width: rows[0].length, height: rows.length, rows }));
  console.log(name, `${rows[0].length}x${rows.length}`);
};
const gap = 3;
const LUMP = [4, 6, 9, 11].map((x) => x);
const plainSeed = 1;
if (!isLump(LUMP[0]) || isLump(plainSeed)) throw new Error("the sample seeds changed");

// 1. every subject (rows) at every level (columns): the mock-up's ladder, with both snakes
const rows = [...SUBJECTS.filter((s) => s !== "snake").map((s, r) => [s, 11 + r] as const), ["snake", plainSeed] as const, ["snake", LUMP[0]] as const];
const cw = PAGE.w + gap, ch = PAGE.h + gap;
const ladder = blank(cw * 6 + gap, ch * rows.length + gap);
rows.forEach(([s, seed], r) => { for (let l = 1; l <= 6; l++) paste(ladder, make(0, s, seed, l), gap + (l - 1) * cw, gap + r * ch); });
save("01-ladder-all-subjects-by-level.png", ladder, scale);

// 2. each subject alone, large, levels 1 to 6 (three by two)
for (const [s, seed] of rows) {
  const sh = blank(cw * 3 + gap, ch * 2 + gap);
  for (let l = 1; l <= 6; l++) paste(sh, make(0, s, seed, l), gap + ((l - 1) % 3) * cw, gap + Math.floor((l - 1) / 3) * ch);
  save(`02-${s}${s === "snake" ? (isLump(seed) ? "-lump" : "-plain") : ""}-levels-1-to-6.png`, sh, scale + 2);
}

// 3. the three sizes: for every subject but the snake, levels 1 to 6 at 32x24 (top), 16x12 and 8x6 (below), same seed
const sizes: DrawSize[] = [PAGE, FRAME, PAPER];
const sheet = blank(6 * (PAGE.w + gap) + gap, SUBJECTS.length * (PAGE.h + FRAME.h + PAPER.h + gap * 4) + gap);
let y = gap;
for (const [s, seed] of rows.filter(([s]) => s !== "snake")) {
  for (const z of sizes) {
    for (let l = 1; l <= 6; l++) paste(sheet, make(0, s, seed, l, z), gap + (l - 1) * (PAGE.w + gap), y);
    y += z.h + gap;
  }
  y += gap;
}
save("03-three-sizes-by-level.png", sheet.slice(0, y + gap), scale);

// 4. six seeds of one subject at level 1 and level 6: no two alike
const six = blank(cw * 6 + gap, ch * 4 + gap);
[["cat", 1], ["cat", 6], ["mug", 1], ["mug", 6]].forEach(([s, l], r) => { for (let i = 0; i < 6; i++) paste(six, make(0, s as string, 100 + i * 13, l as number), gap + i * cw, gap + r * ch); });
save("04-six-seeds-cat-and-mug-levels-1-and-6.png", six, scale - 2);

// 5. the snakes: twelve seeds at level 4 and level 6, the lumps marked by a brick bar on the left edge of the sheet row
const snakes = blank(cw * 6 + gap, ch * 4 + gap);
[3, 6].forEach((l, r) => { for (let i = 0; i < 12; i++) paste(snakes, make(0, "snake", i, l), gap + (i % 6) * cw, gap + (r * 2 + Math.floor(i / 6)) * ch); });
save("05-snakes-seeds-0-to-11-levels-3-and-6.png", snakes, scale - 2);

// 6. the same seeds the mock-ups used for their large sheets (cat 21, house 22, plant 23), and the lump snake at seed 26, so they can be set beside the mock-ups
for (const [s, seed] of [["cat", 21], ["house", 22], ["plant", 23], ["snake", 26]] as const) {
  const sh = blank(cw * 3 + gap, ch * 2 + gap);
  for (let l = 1; l <= 6; l++) paste(sh, make(0, s, seed, l), gap + ((l - 1) % 3) * cw, gap + Math.floor((l - 1) / 3) * ch);
  save(`06-mockup-seed-${s}-${seed}-levels-1-to-6.png`, sh, scale + 2);
}
