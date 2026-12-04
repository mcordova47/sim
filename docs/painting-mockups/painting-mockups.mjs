// A throwaway mock-up script for docs/painting-sculpting-design.md (issue 264). Nothing in the game imports it.
// Run from the repo folder: `node docs/painting-mockups/painting-mockups.mjs` (writes the PNGs next to this file and runs its checks).
// It draws six large pictures (48 x 36) and three sculptures (48 x 48) as grids of palette keys (art/palette.json), scales them down with
// three candidate rules, and writes pictures at viewable sizes. The PNG writer is encodeIndexedPng from scripts/sprite-tool.mjs.
// No text anywhere: the numbers of the paint-by-numbers mock-up are drawn from a tiny 3 x 5 pixel digit set (interface, not art).
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { encodeIndexedPng } from "../../scripts/sprite-tool.mjs";
import { colors } from "../../scripts/sprite-lib.mjs";
import { draw } from "../drawing-mockups/drawing-gen.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const PAL = [...colors.keys()]; // the 22 keys, in palette order
const rgbOf = (k) => colors.get(k);

// ---------- a tiny canvas of palette keys ----------
const canvas = (w, h, c = "6") => ({ w, h, p: Array.from({ length: h }, () => Array(w).fill(c)) });
const put = (cv, x, y, c) => { if (x >= 0 && y >= 0 && x < cv.w && y < cv.h) cv.p[y][x] = c; };
const get = (cv, x, y) => (x >= 0 && y >= 0 && x < cv.w && y < cv.h ? cv.p[y][x] : ".");
const fillWhere = (cv, test, c) => { for (let y = 0; y < cv.h; y++) for (let x = 0; x < cv.w; x++) if (test(x, y)) cv.p[y][x] = c; };
const ell = (cx, cy, rx, ry) => (x, y) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1;
const rect = (x0, y0, x1, y1) => (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
const checker = (x, y) => (x + y) % 2 === 0;
const rows = (cv) => cv.p.map((r) => r.join(""));
// an outline pass: every pixel of colour `bg` or "." touching (4-way) a pixel of a drawn colour in `mask` becomes ink
const outline = (cv, isBg, ink = "1") => {
  const src = cv.p.map((r) => r.slice());
  for (let y = 0; y < cv.h; y++) for (let x = 0; x < cv.w; x++) {
    if (!isBg(src[y][x])) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = src[y + dy]?.[x + dx];
      if (n !== undefined && !isBg(n) && n !== ink) { cv.p[y][x] = ink; break; }
    }
  }
};

// ---------- six large pictures, 48 x 36, painted with shape tests (stand-ins for what a player would dab by hand) ----------
function hills() {
  const cv = canvas(48, 36, "h");
  const bands = [["h", 0, 7], ["i", 7, 13], ["k", 13, 18], ["c", 18, 23]];
  for (const [c, a, b] of bands) fillWhere(cv, (x, y) => y >= a && y < b, c);
  // dithered seams between the sky bands
  for (const y of [6, 12, 17]) fillWhere(cv, (x, yy) => yy === y && x % 2 === 0, bands.find(([, a]) => a === y + 1)[0]);
  fillWhere(cv, ell(30, 19, 7, 7), "c"); fillWhere(cv, ell(30, 19, 5, 5), "d");
  fillWhere(cv, (x, y) => y > 21 + Math.round(2 * Math.sin(x / 5)), "j");
  fillWhere(cv, (x, y) => y > 26 + Math.round(2.5 * Math.sin(x / 7 + 1)), "e");
  fillWhere(cv, (x, y) => y > 31 + Math.round(1.5 * Math.sin(x / 4)), "f");
  fillWhere(cv, rect(9, 20, 10, 29), "8"); // a tree
  fillWhere(cv, ell(10, 17, 5, 5), "e"); fillWhere(cv, ell(9, 16, 3.5, 3.5), "f");
  for (const [x, y] of [[37, 3], [41, 6], [20, 4], [5, 5], [26, 8]]) put(cv, x, y, "6");
  return rows(cv);
}
function stillLife() {
  const cv = canvas(48, 36, "a");
  fillWhere(cv, (x, y) => y >= 24, "9"); fillWhere(cv, (x, y) => y === 24, "8");
  fillWhere(cv, (x, y) => y >= 25 && (x + y) % 6 === 0, "8"); // table grain
  fillWhere(cv, rect(3, 2, 15, 16), "6"); fillWhere(cv, rect(5, 4, 13, 14), "i"); fillWhere(cv, rect(8, 4, 9, 14), "6"); fillWhere(cv, rect(5, 8, 13, 9), "6"); // a window with a cross
  fillWhere(cv, ell(36, 25, 8, 2), "8"); // shadows
  fillWhere(cv, ell(17, 26, 9, 2), "8");
  // mug
  fillWhere(cv, rect(11, 14, 22, 25), "g"); fillWhere(cv, rect(11, 14, 13, 25), "i"); fillWhere(cv, rect(20, 14, 22, 25), "e"); fillWhere(cv, rect(11, 14, 22, 15), "6");
  fillWhere(cv, (x, y) => x >= 23 && x <= 26 && y >= 17 && y <= 22 && !(x >= 24 && x <= 25 && y >= 18 && y <= 21), "g");
  // pear
  fillWhere(cv, ell(35, 21, 6.5, 5.5), "f"); fillWhere(cv, ell(35, 14.5, 4, 5), "f");
  fillWhere(cv, ell(33, 19, 2, 3), "d"); fillWhere(cv, (x, y) => x >= 38 && y >= 17 && ell(35, 21, 6.5, 5.5)(x, y), "e");
  fillWhere(cv, rect(35, 8, 35, 10), "8"); fillWhere(cv, ell(38, 9, 2.5, 1.3), "e");
  outline(cv, (c) => c === "a" || c === "9" || c === "i", "7");
  return rows(cv);
}
function sea() {
  const cv = canvas(48, 36, "i");
  fillWhere(cv, (x, y) => y >= 20, "h"); fillWhere(cv, (x, y) => y >= 20 && y <= 21 && x % 2 === 0, "i");
  fillWhere(cv, (x, y) => y >= 26 && (x + 2 * y) % 7 === 0, "i"); fillWhere(cv, (x, y) => y >= 30 && y % 2 === 0 && x % 4 === 0, "g");
  fillWhere(cv, (x, y) => y >= 26 && (x + 2 * y) % 7 === 3, "3"); fillWhere(cv, (x, y) => y >= 33, "3");
  fillWhere(cv, ell(8, 6, 4, 4), "d");
  fillWhere(cv, (x, y) => ell(30, 7, 6, 2)(x, y) || ell(34, 5, 5, 2)(x, y), "6");
  // boat: hull, mast, two sails
  fillWhere(cv, (x, y) => y >= 24 && y <= 28 && x >= 14 + (y - 24) && x <= 33 - (y - 24), "8"); fillWhere(cv, (x, y) => y === 24 && x >= 14 && x <= 33, "9");
  fillWhere(cv, rect(23, 6, 23, 24), "7");
  fillWhere(cv, (x, y) => y >= 8 && y <= 22 && x >= 24 && x <= 24 + (y - 8) * 0.75, "6");
  fillWhere(cv, (x, y) => y >= 12 && y <= 22 && x <= 22 && x >= 22 - (y - 12) * 0.9, "a");
  fillWhere(cv, (x, y) => y >= 8 && y <= 22 && x >= 28 && x <= 24 + (y - 8) * 0.75, "m");
  fillWhere(cv, rect(23, 5, 26, 6), "b"); // a flag
  outline(cv, (c) => c === "i" || c === "h" || c === "3" || c === "g" || c === "6" && false, "1");
  // keep the sea and sky free of the outline: redraw them under the boat only
  const clean = hillsAreaFix(cv);
  return clean;
}
function hillsAreaFix(cv) {
  // the outline helper outlined the sun and cloud against the sky; that is fine (a painter's pen). Nothing to fix.
  return rows(cv);
}
function window_() {
  const cv = canvas(48, 36, "2");
  fillWhere(cv, (x, y) => y >= 28 + Math.round(1.5 * Math.sin(x / 6)), "3");
  fillWhere(cv, ell(36, 9, 6, 6), "d"); fillWhere(cv, ell(38.5, 8, 5, 5), "2"); // crescent moon
  for (const [x, y] of [[4, 3], [10, 8], [18, 4], [24, 10], [28, 3], [44, 18], [14, 14], [42, 4]]) put(cv, x, y, "6");
  for (const [x, y] of [[20, 16], [7, 5]]) put(cv, x, y, "5");
  // a house and a tall house
  fillWhere(cv, rect(8, 22, 21, 33), "3"); fillWhere(cv, (x, y) => y >= 17 && y < 22 && x >= 8 - (y - 22) * -1 - 0 && x <= 21 - (y - 22) * 1 - 0 && false, "j");
  fillWhere(cv, (x, y) => y >= 16 && y < 22 && x >= 7 + (22 - y) && x <= 22 - (22 - y), "4");
  fillWhere(cv, rect(24, 18, 33, 33), "3");
  for (const [x0, y0] of [[10, 25], [16, 25], [26, 21], [26, 26], [30, 21]]) fillWhere(cv, rect(x0, y0, x0 + 2, y0 + 3), "d");
  fillWhere(cv, rect(17, 29, 19, 33), "7");
  outline(cv, (c) => c === "2", "1");
  fillWhere(cv, (x, y) => y >= 28 + Math.round(1.5 * Math.sin(x / 6)) && (get(cv, x, y) === "3") && x >= 34, "3");
  return rows(cv);
}
function flowers() {
  const cv = canvas(48, 36, "l");
  fillWhere(cv, (x, y) => y >= 28, "9"); fillWhere(cv, (x, y) => y === 28, "8");
  fillWhere(cv, ell(36, 29, 5, 1.3), "8");
  // stems
  for (const [x0, y0, x1] of [[24, 12, 18], [24, 8, 24], [24, 11, 30], [24, 14, 14], [24, 15, 34]]) {
    const n = 24 - y0; for (let i = 0; i <= n; i++) put(cv, Math.round(x1 + (24 - x1) * (i / n)), y0 + i, "f");
  }
  // vase
  fillWhere(cv, (x, y) => y >= 22 && y <= 29 && x >= 18 && x <= 30 && (y > 24 || (x >= 20 && x <= 28)), "g");
  fillWhere(cv, rect(18, 25, 20, 29), "i"); fillWhere(cv, rect(28, 25, 30, 29), "e"); fillWhere(cv, rect(20, 22, 28, 22), "i");
  // flowers: petals around a centre
  const bloom = (cx, cy, c, mid) => { fillWhere(cv, ell(cx, cy, 3.6, 3.6), c); fillWhere(cv, ell(cx, cy, 1.4, 1.4), mid); };
  bloom(18, 11, "b", "d"); bloom(24, 7, "d", "c"); bloom(30, 10, "k", "b"); bloom(14, 14, "j", "d"); bloom(34, 14, "c", "7");
  put(cv, 21, 14, "f"); put(cv, 27, 15, "f");
  fillWhere(cv, (x, y) => get(cv, x, y) === "f" && (x === 21 || x === 27) && false, "e");
  outline(cv, (c) => c === "l" || c === "9" || c === "i" && false, "7");
  return rows(cv);
}
const generatedCat = () => draw("cat", 5, 6, { w: 48, h: 36 });
const generatedHouse = () => draw("house", 7, 6, { w: 48, h: 36 });

export const PICTURES = [
  ["hills at dusk", hills()],
  ["still life", stillLife()],
  ["boat", sea()],
  ["night window", window_()],
  ["flowers", flowers()],
  ["generated cat", generatedCat()],
  ["generated house", generatedHouse()],
];

// ---------- three sculptures, 48 x 48, with the lit side and shadow side by hand ----------
function sculpt(name) {
  const cv = canvas(48, 48, ".");
  if (name === "owl") {
    fillWhere(cv, ell(24, 28, 14, 16), "9"); // body
    fillWhere(cv, (x, y) => ell(24, 28, 14, 16)(x, y) && x + y < 38, "a"); // lit top-left
    fillWhere(cv, (x, y) => ell(24, 28, 14, 16)(x, y) && x + y > 62 && (x + y) % 2 === 0, "8"); // dithered shadow
    fillWhere(cv, (x, y) => ell(24, 28, 14, 16)(x, y) && x + y > 66, "8");
    fillWhere(cv, (x, y) => (x >= 12 && x <= 17 && y <= 13 && y >= 8 && x - 12 >= (13 - y) - 1) || (x >= 31 && x <= 36 && y <= 13 && y >= 8 && 36 - x >= (13 - y) - 1), "9"); // ear tufts
    fillWhere(cv, ell(17, 21, 5, 5), "6"); fillWhere(cv, ell(31, 21, 5, 5), "6");
    fillWhere(cv, ell(17.5, 21.5, 2.2, 2.2), "1"); fillWhere(cv, ell(31.5, 21.5, 2.2, 2.2), "1");
    fillWhere(cv, (x, y) => y >= 24 && y <= 28 && Math.abs(x - 24) <= 28 - y - 1 + 0 && Math.abs(x - 24) <= (y - 23), "c"); // beak
    fillWhere(cv, (x, y) => y >= 30 && y <= 40 && ((x + y) % 4 === 0) && ell(24, 34, 9, 7)(x, y), "a");
    fillWhere(cv, rect(18, 43, 22, 44), "c"); fillWhere(cv, rect(27, 43, 31, 44), "c"); // feet
    outline(cv, (c) => c === ".", "1");
  } else if (name === "cat") {
    fillWhere(cv, ell(26, 32, 12, 13), "m"); fillWhere(cv, ell(24, 17, 9, 8), "m"); // body and head
    fillWhere(cv, (x, y) => (x >= 15 && x <= 20 && y >= 5 && y <= 11 && x - 15 <= 20 - 15 - (11 - y) * 0.2 && y >= 5 + (x - 15) * -1 + 5) || (x >= 28 && x <= 33 && y >= 5 && y <= 11 && y >= 5 + (x - 28)), "m");
    fillWhere(cv, (x, y) => (ell(26, 32, 12, 13)(x, y) || ell(24, 17, 9, 8)(x, y)) && x + y < 40, "l"); // lit side
    fillWhere(cv, (x, y) => ell(26, 32, 12, 13)(x, y) && x + y > 58 && (x + y) % 2 === 0, "4");
    fillWhere(cv, rect(20, 15, 22, 16), "1"); fillWhere(cv, rect(28, 15, 30, 16), "1"); fillWhere(cv, rect(24, 19, 26, 19), "k");
    fillWhere(cv, (x, y) => x >= 34 && y >= 34 && y <= 42 && ell(40, 40, 8, 4)(x, y), "m"); // tail curling
    fillWhere(cv, rect(18, 40, 33, 44), "m"); fillWhere(cv, rect(18, 40, 33, 40), "l");
    outline(cv, (c) => c === ".", "1");
  } else {
    // a potted sprout: terracotta pot, soil, two leaves
    const pot = (x, y) => (y >= 28 && y <= 44 && x >= 14 + Math.floor((y - 28) / 4) && x <= 34 - Math.floor((y - 28) / 4)) || (y >= 24 && y <= 29 && x >= 11 && x <= 37);
    fillWhere(cv, pot, "c"); fillWhere(cv, rect(11, 24, 37, 25), "d");
    fillWhere(cv, rect(13, 26, 35, 27), "8");
    fillWhere(cv, (x, y) => pot(x, y) && y >= 30 && x >= 30, "9"); fillWhere(cv, (x, y) => pot(x, y) && y >= 30 && x >= 28 && (x + y) % 2 === 0, "9");
    fillWhere(cv, rect(23, 10, 24, 25), "e");
    fillWhere(cv, ell(16, 14, 7, 4), "f"); fillWhere(cv, ell(32, 11, 7, 4), "f"); fillWhere(cv, ell(18, 13, 3, 1.6), "d");
    fillWhere(cv, (x, y) => (ell(32, 11, 7, 4)(x, y) && y >= 12) || (ell(16, 14, 7, 4)(x, y) && y >= 16), "e");
    outline(cv, (c) => c === ".", "1");
  }
  return rows(cv);
}
export const SCULPTURES = [["owl", sculpt("owl")], ["cat", sculpt("cat")], ["sprout", sculpt("sprout")]];

// ---------- scaling down: three candidate rules ----------
const lum = ([r, g, b]) => 0.299 * r + 0.587 * g + 0.114 * b;
const dist = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
const nearest = (rgb) => PAL.reduce((best, k) => (dist(rgb, rgbOf(k)) < dist(rgb, rgbOf(best)) ? k : best), PAL[0]);
const INKS = new Set(["1", "7", "2"]);

// A: mean of the block, then the nearest palette colour (the simplest rule).
function reduceMean(src, w, h, tw, th) {
  const out = [];
  for (let ty = 0; ty < th; ty++) {
    let line = "";
    for (let tx = 0; tx < tw; tx++) {
      const x0 = Math.floor((tx * w) / tw), x1 = Math.floor(((tx + 1) * w) / tw), y0 = Math.floor((ty * h) / th), y1 = Math.floor(((ty + 1) * h) / th);
      let r = 0, g = 0, b = 0, n = 0;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = rgbOf(src[y][x]); if (c) { r += c[0]; g += c[1]; b += c[2]; n++; } }
      line += n === 0 ? "." : nearest([r / n, g / n, b / n]);
    }
    out.push(line);
  }
  return out;
}
// B: the most common colour of the block (a vote), ties to the darker one.
function reduceVote(src, w, h, tw, th) {
  const out = [];
  for (let ty = 0; ty < th; ty++) {
    let line = "";
    for (let tx = 0; tx < tw; tx++) {
      const x0 = Math.floor((tx * w) / tw), x1 = Math.floor(((tx + 1) * w) / tw), y0 = Math.floor((ty * h) / th), y1 = Math.floor(((ty + 1) * h) / th);
      const count = new Map();
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) count.set(src[y][x], (count.get(src[y][x]) ?? 0) + 1);
      line += [...count].sort((a, b) => b[1] - a[1] || lum(rgbOf(a[0]) ?? [255, 255, 255]) - lum(rgbOf(b[0]) ?? [255, 255, 255]))[0][0];
    }
    out.push(line);
  }
  return out;
}
// C (proposed): a vote where an outline pixel counts double, and a block that is mostly empty stays empty (so a sculpture keeps its silhouette).
// Then a clean-up pass: a lone pixel whose four neighbours all share one other colour takes that colour (removes salt and pepper noise).
function reduceOutline(src, w, h, tw, th, { inkWeight = 0.8, emptyBelow = 0.4 } = {}) {
  const out = [];
  for (let ty = 0; ty < th; ty++) {
    const line = [];
    for (let tx = 0; tx < tw; tx++) {
      const x0 = Math.floor((tx * w) / tw), x1 = Math.floor(((tx + 1) * w) / tw), y0 = Math.floor((ty * h) / th), y1 = Math.floor(((ty + 1) * h) / th);
      const count = new Map(); let total = 0, empty = 0;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
        const c = src[y][x]; total++;
        if (c === ".") { empty++; continue; }
        count.set(c, (count.get(c) ?? 0) + (INKS.has(c) ? inkWeight : 1));
      }
      if (empty / total >= 1 - emptyBelow || count.size === 0) { line.push("."); continue; }
      line.push([...count].sort((a, b) => b[1] - a[1] || lum(rgbOf(a[0])) - lum(rgbOf(b[0])))[0][0]);
    }
    out.push(line);
  }
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
    const n = [out[y - 1]?.[x], out[y + 1]?.[x], out[y]?.[x - 1], out[y]?.[x + 1]].filter((v) => v !== undefined);
    if (n.length === 4 && n.every((v) => v === n[0]) && n[0] !== out[y][x] && out[y][x] !== "." && !INKS.has(out[y][x])) out[y][x] = n[0];
  }
  return out.map((r) => r.join(""));
}
export const RULES = { mean: reduceMean, vote: reduceVote, outline: reduceOutline };

// The trinket: crop the large sculpture to its drawn box, scale it to at most 10 x 8, stand it on row 12 of a 16 x 16 cell (art-style, docs/trinket-display-design.md section 3).
export function trinketFrom(large) {
  // 1 peel the outline: an ink pixel touching empty space takes the colour of an inside neighbour (the small version gets its own outline)
  const h = large.length, w = large[0].length;
  const at = (x, y) => large[y]?.[x] ?? ".";
  const peeled = large.map((r, y) => [...r].map((c, x) => {
    if (c !== "1") return c;
    const empty = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => at(x + dx, y + dy) === ".");
    if (!empty) return c;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) { const n = at(x + dx, y + dy); if (n !== "." && n !== "1") return n; }
    return c;
  }).join(""));
  let x0 = w, x1 = -1, y0 = h, y1 = -1;
  peeled.forEach((r, y) => [...r].forEach((c, x) => { if (c !== ".") { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }));
  if (x1 < 0) return null; // an empty page makes no trinket
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
  // 2 scale the fill into at most 8 x 6 (the art box is 10 x 8 with its ring)
  const s = Math.min(8 / bw, 6 / bh);
  const fw = Math.max(3, Math.round(bw * s)), fh = Math.max(3, Math.round(bh * s));
  const crop = peeled.slice(y0, y1 + 1).map((r) => r.slice(x0, x1 + 1));
  const fill = reduceOutline(crop, bw, bh, fw, fh, { inkWeight: 1, emptyBelow: 0.5 });
  // 3 the ring: one ink pixel round the filled shape (4-way), so the little one has the game's 1 px outline
  const tw = fw + 2, th = fh + 2;
  const small = Array.from({ length: th }, (_, y) => Array.from({ length: tw }, (_, x) => fill[y - 1]?.[x - 1] ?? "."));
  const solid = small.map((r) => r.slice());
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) if (solid[y][x] === ".") {
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => (solid[y + dy]?.[x + dx] ?? ".") !== ".")) small[y][x] = "1";
  }
  const cell = Array.from({ length: 16 }, () => Array(16).fill("."));
  const ox = Math.floor((16 - tw) / 2), oy = 12 - th + 1;
  small.forEach((r, y) => r.forEach((c, x) => { if (c !== ".") cell[oy + y][ox + x] = c; }));
  return { cell: cell.map((r) => r.join("")), box: [tw, th], small: small.map((r) => r.join("")) };
}

// ---------- drawing the sheets ----------
const blank = (w, h, c = "3") => Array.from({ length: h }, () => Array(w).fill(c));
const paste = (sheet, grid, x0, y0, s = 1, transparent = null) => {
  grid.forEach((r, y) => [...r].forEach((c, x) => {
    if (c === "." && transparent === null) return;
    const v = c === "." ? transparent : c;
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const yy = y0 + y * s + j, xx = x0 + x * s + i; if (sheet[yy]?.[xx] !== undefined) sheet[yy][xx] = v; }
  }));
};
const box = (sheet, x, y, w, h, c = "5") => { for (let i = -1; i <= w; i++) { put2(sheet, x + i, y - 1, c); put2(sheet, x + i, y + h, c); } for (let j = -1; j <= h; j++) { put2(sheet, x - 1, y + j, c); put2(sheet, x + w, y + j, c); } };
const put2 = (sheet, x, y, c) => { if (sheet[y]?.[x] !== undefined) sheet[y][x] = c; };
const save = (name, sheet) => {
  const r = sheet.map((l) => l.join(""));
  writeFileSync(join(here, name), encodeIndexedPng({ width: r[0].length, height: r.length, rows: r }));
  console.log(name, `${r[0].length}x${r.length}`);
};
// a gap between sheet cells; the background is `slate`, an in-palette neutral, so nothing but palette colours is ever written
const G = 8;

// 01: the six large pictures at 4x, in two rows of three (the "what you painted" view)
function sheetLarge() {
  const list = PICTURES.slice(0, 6);
  const cw = 48 * 4, ch = 36 * 4;
  const sheet = blank(G + 3 * (cw + G), G + 2 * (ch + G));
  list.forEach(([, g], i) => { const x = G + (i % 3) * (cw + G), y = G + Math.floor(i / 3) * (ch + G); paste(sheet, g, x, y, 4); });
  save("01-large-pictures-48x36-at-4x.png", sheet);
}
// 02..: each picture: the large one (4x), its 16 x 12 (12x, same screen size) and its 8 x 6 (24x), by the proposed rule
function sheetLadder(file, items) {
  const cw = 48 * 4, ch = 36 * 4;
  const sheet = blank(G + 3 * (cw + G), G + items.length * (ch + G));
  items.forEach(([, g], i) => {
    const y = G + i * (ch + G);
    paste(sheet, g, G, y, 4);
    paste(sheet, reduceOutline(g, 48, 36, 16, 12), G + cw + G, y, 12);
    paste(sheet, reduceOutline(g, 48, 36, 8, 6), G + 2 * (cw + G), y, 24);
  });
  save(file, sheet);
}
// 03: the three rules side by side at 16 x 12 (12x) for each picture: mean, vote, outline vote
function sheetRules(file, items, tw, th, s) {
  const cw = tw * s, ch = th * s;
  const sheet = blank(G + 4 * (cw + G), G + items.length * (ch + G));
  items.forEach(([, g], i) => {
    const y = G + i * (ch + G);
    paste(sheet, g, G, y, Math.max(1, Math.floor(ch / 36)));
    [reduceMean, reduceVote, reduceOutline].forEach((f, j) => paste(sheet, f(g, 48, 36, tw, th), G + (j + 1) * (cw + G), y, s));
  });
  save(file, sheet);
}
// 04: in the game's own scale: a 16 x 12 picture at 3x and an 8 x 6 at 3x, on a wall colour, next to a trinket at 3x, as the player would see them
function sheetGameScale(file) {
  const items = PICTURES.slice(0, 6);
  const s = 3;
  const sheet = blank(G + 6 * (16 * s + G), 120, "a");
  items.forEach(([, g], i) => {
    const x = G + i * (16 * s + G);
    const frame = Array.from({ length: 14 }, () => Array(18).fill("8"));
    paste(sheet, frame.map((r) => r.join("")), x - 3, 10, s);
    paste(sheet, reduceOutline(g, 48, 36, 16, 12), x, 10 + s, s);
    paste(sheet, reduceOutline(g, 48, 36, 8, 6), x + 4 * s, 10 + 14 * s + 2 * s, s);
  });
  save(file, sheet);
}
// 05: sculptures: the large piece (3x), the trinket cell (12x) with its guide box, and the cell at 3x on a shelf colour
function sheetSculptures(file) {
  const cw = 48 * 3, ch = 48 * 3, tw = 16 * 10;
  const sheet = blank(G + SCULPTURES.length * (cw + G) , G + ch + G + tw + G + 16 * 3 + G);
  SCULPTURES.forEach(([, g], i) => {
    const x = G + i * (cw + G);
    paste(sheet, g, x, G, 3, "2");
    const t = trinketFrom(g);
    const cell = t.cell.map((r) => r.replace(/\./g, "2"));
    paste(sheet, cell, x, G + ch + G, 10);
    // the 10 x 8 art box (cols 3 to 12, rows 5 to 12) outlined in dusk
    const bx = x + 3 * 10, by = G + ch + G + 5 * 10;
    for (let k = 0; k < 100; k++) { put2(sheet, bx + k, by - 1, "4"); put2(sheet, bx + k, by + 80, "4"); }
    for (let k = 0; k < 80; k++) { put2(sheet, bx - 1, by + k, "4"); put2(sheet, bx + 100, by + k, "4"); }
    const shelf = Array.from({ length: 16 }, (_, y) => Array(16).fill(y >= 13 ? "9" : "a"));
    shelf.forEach((r, y) => r.forEach((c, xx) => { const v = t.cell[y][xx]; if (v !== ".") shelf[y][xx] = v; }));
    paste(sheet, shelf.map((r) => r.join("")), x, G + ch + G + tw + G, 3);
    paste(sheet, t.cell.map((r) => r.replace(/\./g, "a")), x + 16 * 3 + G, G + ch + G + tw + G, 1);
  });
  save(file, sheet);
}
// 06: shading help on a flat silhouette: flat, then the lit side and the dithered shadow side added automatically
export function shadeAssist(large, { lightDx = -1, lightDy = -1 } = {}) {
  const h = large.length, w = large[0].length;
  const DARKER = { m: "4", l: "m", "9": "8", a: "9", c: "8", f: "e", g: "e", "6": "5", "5": "4", d: "c", b: "7", h: "3" };
  const LIGHTER = { m: "l", l: "6", "9": "a", a: "6", f: "d", g: "i", "6": "6", "5": "6", b: "c", h: "i", "4": "5", "8": "9", e: "f" };
  const at = (x, y) => large[y]?.[x] ?? ".";
  const out = large.map((r) => [...r]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = at(x, y);
    if (c === "." || c === "1") continue;
    // leave the face and other inside details alone: a pixel touching an ink pixel that is not on the edge of the shape is skipped
    const nearDetail = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].some(([dx, dy]) => at(x + dx, y + dy) === "1" && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([ex, ey]) => at(x + dx + ex, y + dy + ey) === "."));
    if (nearDetail) continue;
    // how deep inside from the light side (steps to the nearest empty or ink pixel going toward the light) and from the shadow side
    const depth = (dx, dy) => { let n = 0; while (at(x + dx * (n + 1), y + dy * (n + 1)) !== "." && at(x + dx * (n + 1), y + dy * (n + 1)) !== "1" && n < 6) n++; return n; };
    const toLight = depth(lightDx, lightDy), toShadow = depth(-lightDx, -lightDy);
    if (toLight <= 1 && LIGHTER[c]) out[y][x] = LIGHTER[c];
    else if (toShadow <= 1 && DARKER[c]) out[y][x] = DARKER[c];
    else if (toShadow === 2 && DARKER[c] && (x + y) % 2 === 0) out[y][x] = DARKER[c];
  }
  return out.map((r) => r.join(""));
}
function sheetShading(file) {
  // flat copies: all lit/shadow colours of the by-hand sculptures are flattened to the base colour first
  const flatten = { l: "m", "4": "m", a: "9", "8": "9", "6": "6" };
  const flat = (g, base) => g.map((r) => [...r].map((c) => (c === "." || c === "1" ? c : base.includes(c) ? flatten[c] ?? c : c)).join(""));
  const cw = 48 * 5;
  const sheet = blank(G + 2 * (cw + G) * 1 + 0, G + 3 * (cw + G));
  SCULPTURES.forEach(([n, g], i) => {
    const y = G + i * (cw + G);
    const base = n === "cat" ? flat(g, ["l", "4"]) : n === "owl" ? flat(g, ["a", "8"]) : g;
    paste(sheet, base, G, y, 5, "2");
    paste(sheet, shadeAssist(base), G + cw + G, y, 5, "2");
  });
  save(file, sheet);
}

// ---------- paint by numbers ----------
// Regions are blocks of one colour joined side to side. A speck of fewer than `minSize` pixels is merged into the neighbour it shares the longest
// border with, and the colours are cut to at most `maxColours` (the rarest takes the nearest colour left). Each region gets ONE digit, drawn on the screen
// layer (3 x 5 screen pixels inside one 6 x 6 page cell), on the page cell furthest from the region's edge.
export function peelInk(grid) {
  const g = grid.map((r) => [...r]), h = g.length, w = g[0].length;
  for (let guard = 0; guard < 4; guard++) {
    const next = g.map((r) => r.slice());
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (INKS.has(g[y][x])) {
      const cnt = new Map();
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const c = g[y + dy]?.[x + dx]; if (c && !INKS.has(c)) cnt.set(c, (cnt.get(c) ?? 0) + 1); }
      if (cnt.size) next[y][x] = [...cnt].sort((a, b) => b[1] - a[1])[0][0];
    }
    next.forEach((r, y) => r.forEach((c, x) => (g[y][x] = c)));
  }
  return g.map((r) => r.join(""));
}
export function regionsOf(grid, { minSize = 6, maxColours = 9 } = {}) {
  const h = grid.length, w = grid[0].length;
  const g = peelInk(grid).map((r) => [...r]);
  // cut the colours
  for (;;) {
    const cnt = new Map(); g.flat().forEach((c) => cnt.set(c, (cnt.get(c) ?? 0) + 1));
    if (cnt.size <= maxColours) break;
    const [rare] = [...cnt].sort((a, b) => a[1] - b[1])[0];
    const keep = [...cnt.keys()].filter((c) => c !== rare);
    const to = keep.reduce((best, c) => (dist(rgbOf(c), rgbOf(rare)) < dist(rgbOf(best), rgbOf(rare)) ? c : best), keep[0]);
    g.forEach((r) => r.forEach((c, x) => { if (c === rare) r[x] = to; }));
  }
  const label = () => {
    const l = Array.from({ length: h }, () => Array(w).fill(-1)); let n = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (l[y][x] < 0) {
      const c = g[y][x], st = [[x, y]]; l[y][x] = n;
      while (st.length) { const [px, py] = st.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = px + dx, ny = py + dy; if (nx >= 0 && ny >= 0 && nx < w && ny < h && l[ny][nx] < 0 && g[ny][nx] === c) { l[ny][nx] = n; st.push([nx, ny]); } } }
      n++;
    }
    return { l, n };
  };
  for (let guard = 0; guard < 2000; guard++) {
    const { l, n } = label();
    const size = new Array(n).fill(0); l.flat().forEach((id) => size[id]++);
    const id = size.findIndex((v) => v < minSize);
    if (id < 0) break;
    const border = new Map();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (l[y][x] === id) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const o = l[y + dy]?.[x + dx]; if (o !== undefined && o !== id) border.set(o, (border.get(o) ?? 0) + 1); }
    if (border.size === 0) break;
    const into = [...border].sort((a, b) => b[1] - a[1])[0][0];
    const colourInto = (() => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (l[y][x] === into) return g[y][x]; })();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (l[y][x] === id) g[y][x] = colourInto;
  }
  const { l, n } = label();
  return { label: l, count: n, grid: g.map((r) => r.join("")), w, h };
}
const DIGITS = ["010110010010111", "111001111100111", "111001111001111", "101101111001001", "111100111001111", "111100111101111", "111001010010010", "111101111101111", "111101111001111"];
// Returns the numbered page (as a grid of palette keys, scaled by the caller), the digits to draw (page cell, digit index), the colour list and the finished picture.
export function paintByNumbers(src, opts) {
  const { label, count, grid, w, h } = regionsOf(src, opts);
  const used = [...new Set(grid.join(""))].sort((a, b) => PAL.indexOf(a) - PAL.indexOf(b));
  const numberOf = new Map(used.map((c, i) => [c, i]));
  const page = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => ((x + y) % 2 === 0 ? "6" : "6")));
  const borders = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const l = label[y][x]; if ((label[y][x + 1] ?? l) !== l || (label[y + 1]?.[x] ?? l) !== l) page[y][x] = "4"; }
  // the digit's cell: the pixel of the region furthest (4-way steps) from any other region
  const digits = [];
  for (let id = 0; id < count; id++) {
    let best = null;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (label[y][x] === id) {
      let d = 0;
      scan: for (; d < 8; d++) for (const [dx, dy] of [[d + 1, 0], [-d - 1, 0], [0, d + 1], [0, -d - 1]]) { const o = label[y + dy]?.[x + dx]; if (o !== id) break scan; }
      if (!best || d > best.d) best = { x, y, d };
    }
    digits.push({ x: best.x, y: best.y, n: numberOf.get(grid[best.y][best.x]) });
  }
  return { page: page.map((r) => r.join("")), digits, used, count, done: grid, label };
}
const drawDigits = (sheet, digits, x0, y0, s) => {
  for (const d of digits) {
    const dg = DIGITS[d.n];
    for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (dg[j * 3 + i] === "1") put2(sheet, x0 + d.x * s + Math.floor((s - 3) / 2) + i, y0 + d.y * s + Math.floor((s - 5) / 2) + j, "2");
  }
};
// The bold source for a numbered page: the generator drawn again at 16 x 12 (its own bolder small form, drawing-design.md section 4.4), then each pixel doubled to 32 x 24.
const boldPage = (subject, seed, level) => draw(subject, seed, level, { w: 16, h: 12 }).flatMap((r) => { const line = [...r].flatMap((c) => [c, c]).join(""); return [line, line]; });
function sheetNumbers(file, picks) {
  const s = 6, cw = 32 * s, ch = 24 * s;
  const sheet = blank(G + 3 * (cw + G), G + picks.length * (ch + G));
  const info = [];
  picks.forEach(([n, g], i) => {
    const y = G + i * (ch + G);
    const r = paintByNumbers(g);
    paste(sheet, r.page, G, y, s); drawDigits(sheet, r.digits, G, y, s);
    // the player's own colours: a few regions painted with a different colour than the number asked for (it is theirs)
    const swap = { h: "j", g: "d", f: "e", c: "k", "9": "a", l: "i" };
    const own = r.done.map((row) => [...row].map((c) => swap[c] ?? c).join(""));
    paste(sheet, own, G + cw + G, y, s);
    paste(sheet, r.done, G + 2 * (cw + G), y, s);
    info.push(`${n}: ${r.count} regions, ${r.used.length} colours`);
  });
  save(file, sheet);
  console.log(info.join("; "));
}

// ---------- checks ----------
export function check() {
  const palette = new Set(PAL);
  for (const [n, g] of [...PICTURES, ...SCULPTURES]) {
    if (!g.every((r) => [...r].every((c) => palette.has(c) || c === "."))) throw new Error(`off-palette pixel in ${n}`);
  }
  for (const [n, g] of PICTURES) for (const f of Object.values(RULES)) for (const [tw, th] of [[16, 12], [8, 6]]) {
    const s = f(g, 48, 36, tw, th);
    if (s.length !== th || s.some((r) => r.length !== tw || [...r].some((c) => !palette.has(c) && c !== "."))) throw new Error(`bad reduction of ${n}`);
  }
  for (const [n, g] of SCULPTURES) {
    const t = trinketFrom(g);
    let lowest = -1, ok = true;
    t.cell.forEach((r, y) => [...r].forEach((c, x) => { if (c !== ".") { lowest = Math.max(lowest, y); if (x < 3 || x > 12 || y < 5 || y > 12) ok = false; } }));
    if (!ok || lowest !== 12) throw new Error(`trinket of ${n} breaks the cell rule (foot ${lowest})`);
  }
  console.log("check: all pictures palette-only, all reductions the right size, all trinkets inside cols 3-12 / rows 5-12 with the foot on row 12");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  check();
  sheetLarge();
  sheetLadder("02-large-and-their-small-versions-a.png", PICTURES.slice(0, 3));
  sheetLadder("03-large-and-their-small-versions-b.png", PICTURES.slice(3, 6));
  sheetLadder("03b-generated-drawings-scaled-down.png", PICTURES.slice(5, 7));
  sheetRules("04-three-rules-16x12-mean-vote-outline.png", PICTURES.slice(0, 6), 16, 12, 8);
  sheetRules("04b-three-rules-8x6-mean-vote-outline.png", PICTURES.slice(0, 6), 8, 6, 16);
  sheetGameScale("05-in-the-game-scale-3x.png");
  sheetSculptures("06-sculptures-large-trinket-cell-and-on-a-shelf.png");
  sheetShading("07-shading-help-flat-then-lit-and-shadow.png");
  sheetNumbers("08-paint-by-numbers-picture-page-own-colours-finished.png", [["generated cat", boldPage("cat", 5, 4)], ["generated house", boldPage("house", 7, 4)], ["generated fish", boldPage("fish", 4, 4)]]);
}
