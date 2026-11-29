// Generates the goldfish bowl sprites (issue 215): `node art/options/goldfish/gen.mjs`.
// - trinket-goldfish-bowl        16x16, the bowl with a fish resting at the fixed spot (what every still place shows)
// - trinket-goldfish-bowl-empty  16x16, the same bowl with no fish (the room draws the swimming fish over it)
// - trinket-goldfish-fish        16x16 sheet of 3x2 frames: right A, B, turn at y 0; left A, B, turn at y 3; a bubble at (12,0)
// - trinket-goldfish-bowl-close  48x48 close-up for the Examine card
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const out = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "src");

const blank = (w, h) => Array.from({ length: h }, () => Array(w).fill("."));
const put = (g, x, y, c) => { if (y >= 0 && y < g.length && x >= 0 && x < g[0].length) g[y][x] = c; };
const stamp = (g, x, y, rows) => rows.forEach((r, j) => [...r].forEach((c, i) => c !== "." && put(g, x + i, y + j, c)));
const write = (name, g, comment) =>
  writeFileSync(join(out, `${name}.sprite`), `# ${comment}\nsize: ${g[0].length}x${g.length}\n${g.map((r) => r.join("")).join("\n")}\n`);

// The bowl, 10x8, in cell columns 3 to 12 and rows 5 to 12 (the trinket size box).
const BOWL = [
  "..111111..",
  ".1ii5iii1.",
  "1ii5iiiii1",
  "1i5iiiiii1",
  "1iiiiiiii1",
  "1gggggggg1",
  ".1aamaaa1.",
  "..111111..",
];
// Fish frames, 3x2, facing right (tail on the left).
const FISH = { A: ["cc1", ".dc"], B: ["ac1", "cdc"].map((r) => r.replace("a", ".")), T: ["c1c", ".c."] };
const flip = (rows) => rows.map((r) => [...r].reverse().join(""));
export const FIXED = { x: 3, y: 3 }; // the resting spot, in the bowl's own 10x8 (src/game/goldfish.ts says the same)

const cell = (withFish) => {
  const g = blank(16, 16);
  stamp(g, 3, 5, BOWL);
  if (withFish) stamp(g, 3 + FIXED.x, 5 + FIXED.y, FISH.A);
  return g;
};
write("trinket-goldfish-bowl", cell(true), "A goldfish bowl with a fish resting in it (issue 215): glass with a glint, sky-blue water, a sandy floor. Box 10x8, foot on cell row 12. Every still place shows this; the room draws the swimming fish over trinket-goldfish-bowl-empty.");
write("trinket-goldfish-bowl-empty", cell(false), "The goldfish bowl with no fish (issue 215), the layer under the swimming fish. Same box as trinket-goldfish-bowl.");

const sheet = blank(16, 16);
stamp(sheet, 0, 0, FISH.A); stamp(sheet, 4, 0, FISH.B); stamp(sheet, 8, 0, FISH.T);
stamp(sheet, 0, 3, flip(FISH.A)); stamp(sheet, 4, 3, flip(FISH.B)); stamp(sheet, 8, 3, flip(FISH.T));
put(sheet, 12, 0, "6");
write("trinket-goldfish-fish", sheet, "Frames of the swimming goldfish (issue 215), cut with drawRegion: 3x2 each at x 0, 4, 8; swimming right A, B and a turn on row y 0, the same facing left on row y 3; a bubble pixel at (12,0). Never drawn whole.");

// The close-up, 48x48.
const g = blank(48, 48);
const inEll = (x, y, cx, cy, rx, ry) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
// the desk shadow
for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (y >= 42 && inEll(x, y, 24, 44, 17, 3) <= 1) put(g, x, y, "3");
const cx = 24, cy = 26, rx = 18, ry = 16;
for (let y = 0; y < 48; y++) {
  for (let x = 0; x < 48; x++) {
    const e = inEll(x, y, cx, cy, rx, ry);
    if (y < 11) continue; // the open top
    if (e <= 1) {
      const inner = inEll(x, y, cx, cy, rx - 1.2, ry - 1.2);
      if (inner > 1) put(g, x, y, "1");
      else if (y < 13) { /* above the waterline: clear glass */ }
      else put(g, x, y, y > 36 ? "g" : "i");
    }
  }
}
// the rim: a lip line across the top and the waterline
for (let y = 6; y < 16; y++) for (let x = 0; x < 48; x++) {
  const e = inEll(x, y, cx, 11, 13.5, 3.2);
  if (e <= 1) put(g, x, y, inEll(x, y, cx, 11, 12.3, 2.1) <= 1 ? "." : "1");
}
for (let x = 12; x <= 35; x++) put(g, x, 14, "6");
// the sand floor with pebbles
for (let y = 36; y < 46; y++) for (let x = 0; x < 48; x++) if (inEll(x, y, cx, cy, rx - 1.2, ry - 1.2) <= 1 && y >= 38) put(g, x, y, "a");
for (const [x, y] of [[14, 40], [19, 41], [30, 39], [34, 41], [25, 42]]) { put(g, x, y, "m"); put(g, x + 1, y, "m"); }
// weeds
for (const [x, h] of [[13, 10], [16, 7], [33, 9]]) for (let k = 0; k < h; k++) { put(g, x + (k % 4 < 2 ? 0 : 1), 37 - k, "f"); if (k > 2 && k % 3 === 0) put(g, x + 2, 37 - k, "e"); }
// glass glint on the left
for (let y = 17; y <= 29; y++) { const x = Math.round(cx - rx * Math.sqrt(Math.max(0, 1 - ((y + 0.5 - cy) / ry) ** 2)) + 3); put(g, x, y, "6"); if (y % 3 === 0) put(g, x + 1, y, "6"); }
put(g, 12, 19, "6"); put(g, 11, 22, "6");
// the fish, big, facing right, in the middle of the water
const fx = 17, fy = 22;
for (let y = 0; y < 12; y++) for (let x = 0; x < 16; x++) {
  const body = inEll(x, y, 9, 6, 6.5, 4.6);
  if (body <= 1) put(g, fx + x, fy + y, inEll(x, y, 9, 6, 5.2, 3.5) <= 1 ? (y > 7 ? "d" : "c") : "1");
}
// tail and fins
stamp(g, fx - 1, fy + 1, [".11", "1cc", "1cc", ".1c", ".1c", "1cc", "1cc", ".11"].map((r) => r.padEnd(4, ".")));
stamp(g, fx + 6, fy - 1, ["1c1", "1cc1"]);
stamp(g, fx + 6, fy + 9, ["1cc1", ".11."]);
// eye and gill
stamp(g, fx + 12, fy + 4, ["11", "16"]);
put(g, fx + 9, fy + 5, "b"); put(g, fx + 9, fy + 6, "b");
// bubbles
for (const [x, y, s] of [[34, 22, 2], [36, 17, 1], [35, 29, 1]]) { put(g, x, y, "6"); if (s === 2) { put(g, x + 1, y, "5"); put(g, x, y + 1, "5"); put(g, x + 1, y + 1, "6"); } }
write("trinket-goldfish-bowl-close", g, "A goldfish in a round bowl (issue 215 close-up, 48x48): one orange fish with a butter belly, weeds, sand and a few bubbles in sky-blue water. Palette only, no text.");
