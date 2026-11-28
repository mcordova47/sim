// Throwaway tool for issue 201: the nine small in-room alebrije sprites. Each is drawn here as an interior of at most 8x6 pixels
// ('.' is empty); the one-pixel ink outline is added around it, so the finished art is at most 10x8 and sits inside the cell with its foot on
// row 12 (the trinket size policy of issue 173: cell cols 3 to 12, rows 5 to 12). Each is a simplified version of its close-up with the one
// feature that makes it recognisable. Run from the repo root: node art/options/alebrije/gen-small.mjs  (writes art/src/trinket-alebrije-<name>.sprite).
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "src");

export const SMALL = {
  // a play bow: tail and rump up, head low, a pricked ear, a cream muzzle
  dog: [
    "a.......",
    "cc....8.",
    "ckc..c88",
    ".cccccca",
    ".c.c.caa",
    ".c.c.cc.",
  ],
  // the fan: a wide half circle of blue with butter eyes over a small teal body
  peacock: [
    "h.d..d.h",
    "hhhhhhhh",
    "hdhddhdh",
    ".hhgghh.",
    "..hggh..",
    "..b..b..",
  ],
  // a goat resting with its head up, horns swept back and a beard, a fish tail standing up behind
  goat: [
    "i.i.dd..",
    "iii..daa",
    ".g...a1a",
    ".g.aaaaa",
    ".gaaaaa8",
    ".9999999",
  ],
  // facing you, wings spread wide, two butter horns
  "bat-dragon": [
    "hd.jj.dh",
    "h.jddj.h",
    "hhhjjhhh",
    "hdhkkhdh",
    "hhhkkhhh",
    "...jj...",
  ],
  // a big maned lion walking, two petal wings held up together
  lion: [
    "jj.hh...",
    "jkjhih..",
    ".jkhhccc",
    "dddddcdc",
    "dddddcbc",
    ".c.c.c.c",
  ],
  // a white rabbit with two huge leaf ears
  "rabbit-leaf": [
    "hh....hh",
    "hdh..hdh",
    ".hh66hh.",
    ".616616.",
    "..6kk6..",
    "..b66b..",
  ],
  // a jackalope: a leaping tan rabbit with branching antlers
  "rabbit-antler": [
    "...d.d.d",
    "..a.ddd.",
    ".aaaaaaa",
    "6aaaaa17",
    "a.9..9aa",
    "..9....9",
  ],
  // the frog-turtle from above: a flowered shell, a green head and four flippers
  "frog-turtle": [
    "..6ff6..",
    "ff.ff.ff",
    "ffggggff",
    ".ggkdgg.",
    "ffggggff",
    "ff.gg.ff",
  ],
  // walking, the head turned back to look at you, a brick tail tip and a red comb
  "rooster-lizard": [
    ".....bb.",
    "b..d1ff.",
    "bf..fff.",
    ".ffbfbff",
    ".fffffff",
    ".e.e.e.e",
  ],
  // issue 204: curled asleep, a plum wing and a brick ridge on a teal back with butter stripes, the banded tail round the front
  "dragon-cat": [
    "j.jjj.b.",
    ".jjjjjbb",
    "gdgdgdgc",
    "ggdgdgdd",
    "kgggggdc",
    ".ccdccd.",
  ],
  // three teal rings with cream belly bands, a small head with two brick horns on top, the tail tip out at the side
  "coil-dragon": [
    "b.b.....",
    ".ggg....",
    ".gdgdg..",
    "aaaaaaag",
    "gdgdgdgg",
    "aaaaaaab",
  ],
  // a flat spiral from above: an orange and plum body round a plum head, a butter rattle tip
  "spiral-snake": [
    ".cjcjc..",
    "c1jjjj1j",
    "j1jkkj1c",
    "c1jjjj1j",
    ".cjcjcjd",
    "..cjc...",
  ],
  // sitting in profile, muzzle straight up, a blush ear, a long thin tail to the left, brick paws
  "xolo-wolf": [
    "...kj...",
    "....jj..",
    "...jjj..",
    "c.jjjjj.",
    "cjjkjjj.",
    "bjjjjjb.",
  ],
};

const only = process.argv.slice(2);
if (process.argv[1] === fileURLToPath(import.meta.url)) for (const [name, rows] of Object.entries(SMALL)) {
  if (only.length && !only.includes(name)) continue;
  const w = Math.max(...rows.map((r) => r.length)), h = rows.length;
  if (w > 8 || h > 6) throw new Error(`${name}: the interior is ${w}x${h}, the most is 8x6`);
  const W = w + 2, H = h + 2;
  const box = Array.from({ length: H }, () => Array(W).fill("."));
  rows.forEach((r, y) => [...r.padEnd(w, ".")].forEach((ch, x) => { box[y + 1][x + 1] = ch; }));
  const out = box.map((r) => r.slice());
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (box[y][x] === ".") for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (box[y + dy]?.[x + dx] && box[y + dy][x + dx] !== ".") { out[y][x] = "1"; break; }
  const grid = Array.from({ length: 16 }, () => Array(16).fill("."));
  const ox = 3 + Math.floor((10 - W) / 2), oy = 13 - H;
  out.forEach((r, y) => r.forEach((ch, x) => { grid[oy + y][ox + x] = ch; }));
  writeFileSync(join(dir, `trinket-alebrije-${name}.sprite`), `# Alebrije ${name.replace("-", " ")}, the small in-room sprite (issue 201): a simplified version of the close-up. Box ${W}x${H}, foot on cell row 12.\nsize: 16x16\n${grid.map((r) => r.join("")).join("\n")}\n`);
}
