// A throwaway mock-up generator for docs/drawing-design.md (issue 256). Nothing in the game imports it.
// A drawing is `draw(subject, seed, level)`: a 32 x 24 grid of the game's palette keys (art/palette.json), the same
// grid every time for the same three inputs. The save would hold only those three small numbers.
// Run it from the repo folder: `node docs/drawing-mockups/drawing-gen.mjs` (writes the PNGs next to this file).
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { encodeIndexedPng } from "../../scripts/sprite-tool.mjs";

export const W = 32;
export const H = 24;
export const SUBJECTS = ["cat", "plant", "mug", "house", "sun", "face", "fish", "lamp", "snake-lump"];
export const LEVELS = 6;

// A small seeded random generator (mulberry32). The same seed always gives the same run of numbers.
export function rng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.pick = (list) => list[Math.floor(next() * list.length)];
  next.range = (lo, hi) => lo + next() * (hi - lo);
  return next;
}

// Palette keys by name (art/palette.json). Each colour's own darker and lighter neighbour, for outlines and shading.
const K = { ink: "1", night: "2", slate: "3", dusk: "4", mist: "5", paper: "6", walnut: "7", oak: "8", tan: "9", cream: "a", brick: "b", tangerine: "c", butter: "d", fern: "e", leaf: "f", teal: "g", denim: "h", sky: "i", plum: "j", blush: "k", putty: "l", taupe: "m" };
const DARK = { c: "8", "5": "4", "9": "8", "3": "2", f: "e", g: "e", h: "3", j: "3", k: "j", b: "7", d: "c", i: "g", l: "m", a: "9", "6": "5", e: "1", "8": "7" };
const LIGHT = { c: "d", "5": "6", "9": "a", "3": "4", f: "d", g: "i", h: "i", j: "k", k: "6", b: "c", d: "6", i: "6", l: "6", a: "6", e: "f", "8": "9", "4": "5" };
const dark = (c) => DARK[c] ?? "1";
// The colour a shaded patch is dithered with: for orange the outline brown is too heavy, so it uses tan.
const shade = (c) => (c === "c" ? "9" : c === "d" ? "c" : dark(c));
const light = (c) => LIGHT[c] ?? "6";

// --- Shapes: a shape is a test (x, y) -> true when the pixel centre is inside ---------------------------------------------
const ell = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const box = (x0, y0, x1, y1) => (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
const poly = (pts) => (x, y) => {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
const seg = (x0, y0, x1, y1, t = 0.8) => (x, y) => {
  const dx = x1 - x0, dy = y1 - y0;
  const u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - (x0 + u * dx), y - (y0 + u * dy)) <= t / 2;
};
const path = (pts, t = 0.8) => {
  const parts = pts.slice(1).map((p, i) => seg(pts[i][0], pts[i][1], p[0], p[1], t));
  return (x, y) => parts.some((f) => f(x, y));
};
const union = (...fs) => (x, y) => fs.some((f) => f(x, y));
const minus = (a, b) => (x, y) => a(x, y) && !b(x, y);
const wave = (x0, y0, x1, y1, amp, turns, t = 1) => {
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    pts.push([x0 + (x1 - x0) * u + Math.sin(u * turns * Math.PI * 2) * amp, y0 + (y1 - y0) * u]);
  }
  return path(pts, t);
};

// How wobbly, how misplaced and how plain a drawing is at each level. This table is the whole idea of skill.
const LOOK = [
  { wobble: 1.5, size: 0.74, shift: 3, fill: "none", detail: 1 }, // 1: one pen, outlines only
  { wobble: 1.0, size: 0.82, shift: 2.2, fill: "off", detail: 2 }, //  2: colouring that slips outside the lines
  { wobble: 0.6, size: 0.92, shift: 1.2, fill: "on", detail: 3 }, //  3: tidy fills, ink outline, a face
  { wobble: 0.42, size: 1, shift: 0.6, fill: "on", detail: 4 }, //    4: a ground, more parts
  { wobble: 0.22, size: 1, shift: 0.3, fill: "on", detail: 5 }, //    5: composed, shadows, darker outlines
  { wobble: 0.08, size: 1, shift: 0, fill: "on", detail: 6 }, //      6: dithered shading, a scene, a border
];

// `out` is the size it is drawn at: the full 32 x 24 page by default, or a smaller native render (16 x 12 for a frame, 8 x 6 for the fridge),
// which is drawn again from the same shapes at that size rather than shrunk, so its outline stays one pixel and the drawing stays bold.
export function draw(subject, seed, level, out = { w: W, h: H }) {
  const OW = out.w, OH = out.h, F = OW / W;
  const R = rng(seed * 7919 + SUBJECTS.indexOf(subject) * 104729 + 17);
  const L = Math.max(1, Math.min(LEVELS, level));
  const look = LOOK[L - 1];
  const D = look.detail;
  const grid = Array.from({ length: OH }, () => Array(OW).fill(K.paper));
  const view = { s: look.size * R.range(0.93, 1.03), dx: R.range(-look.shift, look.shift), dy: R.range(-look.shift * 0.7, look.shift * 0.7) };
  const pen = R.pick([K.ink, K.denim, K.brick, K.fern, K.plum, K.slate]); // the one pen a beginner has
  const ph = () => R.range(0, 6.28);
  const shared = [ph(), ph(), ph(), ph()]; // one slow wobble for the whole page, so the parts of a thing move together
  const mask = (test, wob) => {
    // A wobbly shape: the plane is warped by a few slow sines, so every shape slips a little from its neighbours.
    const [p1, p2, p3, p4] = [ph(), ph(), ph(), ph()];
    const a = look.wobble * wob * (L <= 2 ? 0.55 : 0.3); // this shape's own slip
    const b = look.wobble * (L <= 2 ? 0.6 : 0.75); // the page's shared bend
    const [q1, q2, q3, q4] = shared;
    return (x, y) => {
      const ux = (x - 16 - view.dx) / view.s + 16, uy = (y - 12 - view.dy) / view.s + 12;
      const wx = a * (Math.sin(uy * 0.45 + p1) + 0.5 * Math.sin(ux * 0.9 + p2)) + b * (Math.sin(uy * 0.3 + q1) + 0.5 * Math.sin(ux * 0.6 + q2));
      const wy = a * (Math.sin(ux * 0.4 + p3) + 0.5 * Math.sin(uy * 1.0 + p4)) + b * (Math.sin(ux * 0.3 + q3) + 0.5 * Math.sin(uy * 0.6 + q4));
      return test(ux + wx, uy + wy);
    };
  };
  const cells = (f) => { const hit = []; for (let y = 0; y < OH; y++) for (let x = 0; x < OW; x++) if (f((x + 0.5) / F, (y + 0.5) / F)) hit.push([x, y]); return hit; };
  const set = (x, y, c) => { if (x >= 0 && x < OW && y >= 0 && y < OH) grid[y][x] = c; };

  // Paint a filled shape. Levels 1: outline in the pen only. Level 2: a pen outline, the fill slipping out of it. Level 3 on: fill, then an ink
  // (level 5 on: a darker shade of the fill) outline. `line: false` leaves the outline out (a shine, a shadow).
  const shape = (test, fill, { line = true, wob = 1, ring, holes = true } = {}) => {
    const m = mask(test, wob);
    const inside = new Set(cells(m).map(([x, y]) => y * OW + x));
    const edge = [...inside].filter((i) => { const x = i % OW, y = (i / OW) | 0; return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !inside.has((y + b) * OW + x + a) || x + a < 0 || x + a >= OW); });
    if (look.fill === "off") {
      const ox = R.pick([-1, 1]), oy = R.pick([0, 1]);
      for (const i of inside) if (!holes || ((i * 2654435761) >>> 0) % 11 !== 0) set((i % OW) + ox, ((i / OW) | 0) + oy, fill);
    } else if (look.fill === "on") for (const i of inside) set(i % OW, (i / OW) | 0, fill);
    if (!line) return inside;
    // on a small render a tiny shape would be all outline, so it has none, and the rest are outlined in a shade of their own colour
    if (F < 1 && inside.size < 10) return inside;
    const col = ring ?? (L <= 2 ? pen : L >= 5 || F < 1 ? dark(fill) : K.ink);
    for (const i of edge) set(i % OW, (i / OW) | 0, col);
    return inside;
  };
  const stroke = (test, col, wob = 1) => {
    // a thin line would fall between the pixel centres of a small render, so it is thickened to about one output pixel
    const d = F < 1 ? 0.45 / F : 0;
    const t = d ? (x, y) => test(x, y) || test(x + d, y) || test(x - d, y) || test(x, y + d) || test(x, y - d) : test;
    for (const [x, y] of cells(mask(t, wob))) set(x, y, L <= 2 ? pen : col);
  };
  const dot = (x, y, c = K.ink) => { const ux = Math.floor(((x - 16) * view.s + 16 + view.dx) * F), uy = Math.floor(((y - 12) * view.s + 12 + view.dy) * F); set(ux, uy, c); };
  const dither = (inside, test, c) => { for (const i of inside) { const x = i % OW, y = (i / OW) | 0; if ((x + y) % 2 === 0 && test((x + 0.5) / F, (y + 0.5) / F)) set(x, y, c); } };
  const tint = (x0, y0, x1, y1, c) => { for (let y = Math.round(y0 * F); y < Math.round((y1 + 1) * F); y++) for (let x = Math.round(x0 * F); x < Math.round((x1 + 1) * F); x++) set(x, y, c); };
  const border = (c) => { if (F < 1) return; for (let x = 0; x < OW; x++) { set(x, 0, c); set(x, OH - 1, c); } for (let y = 0; y < OH; y++) { set(0, y, c); set(OW - 1, y, c); } };

  SUBJECT[subject]({ F, R, L, D, shape, stroke, dot, dither, tint, border, grid, set, pen, mask });
  return grid.map((r) => r.join(""));
}

// --- Subjects. Each reads D (how much it knows how to draw) and L (the level) -------------------------------------------------
const SUBJECT = {
  cat({ R, L, D, shape, stroke, dot, dither, tint, border }) {
    const fur = R.pick([K.tangerine, K.mist, K.tan, K.slate, K.putty]);
    const lit = light(fur);
    if (L >= 4) tint(0, 18, 31, 23, K.cream); // the floor
    if (L >= 6) tint(0, 0, 31, 17, K.paper) && tint(21, 3, 28, 10, K.sky);
    if (L >= 5) shape(ell(16, 21.5, 8.5, 1.4), L >= 6 ? K.tan : K.putty, { line: false });
    // tail first, so the body sits over it
    const tail = path([[21.5, 19], [25, 17], [26.5, 13], [25, 9.5]], D >= 3 ? 2.2 : 2);
    shape(tail, fur, { wob: 1.2 });
    const body = shape(ell(16, 16.5, 6, 5.4), fur);
    if (D >= 2) shape(ell(16, 18, 3, 3.4), D >= 4 ? lit : fur, { line: false, ring: undefined });
    if (D >= 3) { shape(ell(12.5, 21, 2, 1.3), fur); shape(ell(19.5, 21, 2, 1.3), fur); }
    const head = shape(ell(16, 10.4, 5.4, 4.5), fur);
    shape(poly([[11, 8.8], [11.3, 3.5], [15, 6.4]]), fur);
    shape(poly([[21, 8.8], [20.7, 3.5], [17, 6.4]]), fur);
    if (D >= 3) { shape(poly([[12, 7.6], [12.2, 5], [14, 6.6]]), K.blush, { line: false }); shape(poly([[20, 7.6], [19.8, 5], [18, 6.6]]), K.blush, { line: false }); }
    dot(13.6, 10, K.ink); dot(18.4, 10, K.ink);
    if (D >= 2) { dot(16, 11.7, K.blush); }
    if (D >= 3) { dot(13.6, 9.3, K.paper); dot(18.4, 9.3, K.paper); dot(16, 12.8, K.ink); }
    if (D >= 4) { for (const [a, b, c] of [[10, 11.5, 12.4], [10.4, 13.5, 12.4], [22, 11.5, 19.6], [21.6, 13.5, 19.6]]) stroke(seg(a, b, c, b, 0.6), L >= 5 ? K.dusk : K.ink, 0.1); }
    if (D >= 4) { stroke(seg(14.2, 7, 14.2, 8.4), dark(fur), 0.4); stroke(seg(16, 6.4, 16, 8), dark(fur), 0.4); stroke(seg(17.8, 7, 17.8, 8.4), dark(fur), 0.4); }
    if (D >= 5) { dither(body, (x) => x > 18, shade(fur)); stroke(seg(11, 15.2, 12.6, 15.5, 0.7), shade(fur), 0.2); stroke(seg(10.6, 17.2, 12.4, 17.4, 0.7), shade(fur), 0.2); }
    if (D >= 5) { shape(ell(23, 22, 1.4, 1.4), K.brick, { ring: K.ink }); stroke(path([[22, 22], [24, 21.3]], 1), K.brick, 0.2); }
    if (L >= 6) { border(K.cream); dither(head, (x, y) => y < 8 && x < 15, lit); }
  },

  plant({ F, R, L, D, shape, stroke, dot, dither, tint, border }) {
    const pot = R.pick([K.tangerine, K.teal, K.brick, K.tan]);
    const leafPick = R.pick([K.leaf, K.fern]);
    const leaf = F < 1 ? K.leaf : leafPick; // a small render keeps the lighter green, so the outline does not swallow it
    if (L >= 4) tint(0, 20, 31, 23, K.cream);
    if (L >= 6) { for (let x = 2; x < 32; x += 4) for (let y = 0; y < 20; y++) tint(x, y, x, y, K.putty); }
    if (L >= 5) shape(ell(16, 21.4, 7, 1.3), K.putty, { line: false });
    // stems and leaves
    stroke(path([[16, 16], [16, 9]], 1.5), K.fern, 0.5);
    if (D >= 2) { stroke(path([[16, 14.5], [11, 11]], 1.4), K.fern, 0.5); stroke(path([[16, 14.5], [21, 10]], 1.4), K.fern, 0.5); }
    const leaves = [[16, 7.4, 3, 4.4], [10, 10.4, 4, 2.4], [22, 9.2, 4, 2.4]];
    if (D >= 3) leaves.push([12.5, 5, 2.8, 2], [19.8, 5.6, 2.2, 2.6]);
    if (D >= 5) leaves.push([8.2, 7, 2, 2.4], [24.5, 12, 2.5, 1.8]);
    const ins = leaves.map(([x, y, a, b]) => shape(ell(x, y, a, b), leaf));
    if (D >= 4) leaves.slice(0, 3).forEach(([x, y, a], i) => stroke(i === 0 ? seg(x, y - 3, x, y + 3) : seg(x - a * 0.7, y, x + a * 0.7, y), dark(leaf), 0.3));
    if (D >= 6) ins.forEach((m, i) => dither(m, (x, y) => x < leaves[i][0] && y < leaves[i][1] + 0.5, light(leaf)));
    if (D >= 5) shape(ell(16, 3.2, 1.7, 1.7), K.blush, { ring: K.plum }), dot(16, 3.2, K.butter);
    // pot
    shape(poly([[11, 16.5], [21, 16.5], [19.2, 22.4], [12.8, 22.4]]), pot);
    shape(box(10, 15, 22, 17), pot);
    if (D >= 3) stroke(seg(13, 19, 19, 19), dark(pot), 0.2);
    if (D >= 5) dither(shape(box(18, 17.5, 20, 22), pot, { line: false }), () => true, shade(pot));
    if (D >= 4) shape(ell(16, 22.7, 5.4, 1.1), K.tan, { line: false });
    if (L >= 6) border(K.cream);
  },

  mug({ R, L, D, shape, stroke, dot, dither, tint, border }) {
    const col = R.pick([K.denim, K.brick, K.butter, K.teal, K.blush, K.plum]);
    if (L >= 4) tint(0, 19, 31, 23, K.cream);
    if (L >= 6) { tint(0, 0, 31, 18, K.paper); tint(0, 0, 31, 2, K.putty); }
    if (L >= 5) shape(ell(16.5, 20.6, 9, 1.5), K.putty, { line: false });
    if (D >= 3) { stroke(wave(13.5, 8, 13.5, 1.5, 1.1, 1.5, 1), K.mist, 0.4); stroke(wave(17.5, 8, 17.5, 2.5, 1.1, 1.5, 1), K.mist, 0.4); }
    if (D >= 5) stroke(wave(21, 8, 21, 3.5, 1, 1.2, 1), K.mist, 0.3);
    // handle, then body
    const handle = minus(ell(22.4, 14, 4, 4.4), ell(22.4, 14, 2, 2.6));
    shape(handle, col, { wob: 1.2 });
    const body = shape(poly([[9, 9], [22, 9], [21, 18], [19.5, 19.8], [11.5, 19.8], [10, 18]]), col);
    if (D >= 2) shape(ell(15.5, 9.2, 6.5, 1.5), D >= 3 ? K.walnut : col, { line: D >= 3 });
    if (D >= 4) shape(poly([[15.5, 16.5], [13.5, 14], [14.4, 12.8], [15.5, 13.6], [16.6, 12.8], [17.5, 14]]), K.paper, { line: false });
    if (D >= 5) dither(body, (x) => x > 17.8, shade(col));
    if (D >= 5) shape(ell(21.5, 20.9, 3, 0.9), K.paper, { line: false });
    if (D >= 6) dither(body, (x, y) => x < 12.2 && y > 11, light(col));
    if (L >= 6) border(K.cream);
  },

  house({ R, L, D, shape, stroke, dot, dither, tint, border }) {
    const wall = R.pick([K.cream, K.blush, K.butter, K.sky, K.putty]);
    const roof = R.pick([K.brick, K.denim, K.plum, K.oak]);
    if (L >= 4) tint(0, 19, 31, 23, K.leaf);
    if (L >= 5) tint(0, 0, 31, 18, K.sky) && tint(0, 12, 31, 18, K.paper);
    if (L >= 6) { tint(0, 0, 31, 4, K.sky); tint(0, 5, 31, 9, K.sky); dither(new Set(), () => true, K.sky); }
    if (L >= 5) shape(ell(26, 4.5, 2.4, 2.4), K.butter, { ring: K.butter, line: false });
    if (D >= 5) { shape(ell(7, 5, 3.4, 1.5), K.paper, { line: false }); shape(ell(9.5, 4.4, 2.2, 1.4), K.paper, { line: false }); }
    if (D >= 3) shape(box(19, 3.4, 21.8, 9), K.brick); // chimney
    const w = shape(box(8, 10, 24, 20.5), wall);
    shape(poly([[6, 10.4], [16, 3], [26, 10.4]]), roof);
    shape(box(13.5, 14, 18, 20.5), D >= 3 ? K.oak : wall); // door
    if (D >= 3) dot(17, 17.4, K.butter);
    if (D >= 2) { shape(box(9.6, 12.4, 12.6, 15.4), K.sky); }
    if (D >= 2) { shape(box(19.4, 12.4, 22.4, 15.4), K.sky); }
    if (D >= 4) { for (const x of [9.6, 19.4]) { stroke(seg(x + 1.5, 12.4, x + 1.5, 15.4), K.ink, 0.3); stroke(seg(x, 13.9, x + 3, 13.9), K.ink, 0.3); } }
    if (D >= 4) { shape(ell(4.4, 17, 2.4, 3), K.fern); stroke(seg(4.4, 19, 4.4, 20.6), K.walnut, 0.2); }
    if (D >= 5) { stroke(wave(21, 2.6, 24, -1, 1, 1, 1), K.mist, 0.3); stroke(path([[15.5, 20.5], [14, 22], [11, 23]], 1.4), K.putty, 0.4); }
    if (D >= 6) { dither(w, (x) => x > 20.5, shade(wall)); for (let i = 0; i < 3; i++) stroke(seg(8 + i * 1.5, 22.8 - (i % 2), 8.8 + i * 1.5, 22 - (i % 2)), K.blush, 0.1); }
    if (L >= 6) border(K.cream);
  },

  sun({ R, L, D, shape, stroke, dot, dither, tint, border }) {
    const hill = R.pick([K.leaf, K.fern]);
    if (L >= 5) tint(0, 0, 31, 23, K.sky) && tint(0, 0, 31, 4, K.paper);
    if (L >= 6) { tint(0, 0, 31, 6, K.paper); tint(0, 7, 31, 9, K.sky); }
    const cy = L >= 4 ? 10 : 12;
    const n = D >= 3 ? 10 : 7;
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.2; stroke(seg(16 + Math.cos(a) * 7.2, cy + Math.sin(a) * 7.2, 16 + Math.cos(a) * 10.2, cy + Math.sin(a) * 9.4, 1), K.tangerine, 0.8); }
    if (D >= 5) shape(ell(16, cy, 8.4, 8.4), K.cream, { line: false });
    const disc = shape(ell(16, cy, 5.6, 5.6), K.butter);
    if (D >= 2) { dot(13.8, cy - 1, K.ink); dot(18.2, cy - 1, K.ink); }
    if (D >= 3) { stroke(path([[13.4, cy + 2], [15, cy + 3.2], [17, cy + 3.2], [18.6, cy + 2]], 1), K.brick, 0.2); dot(12.4, cy + 1.3, K.blush); dot(19.6, cy + 1.3, K.blush); }
    if (D >= 6) dither(disc, (x, y) => x > 18 || y > cy + 3, K.tangerine);
    if (D >= 4) { shape(poly([[-2, 20.6], [6, 17.6], [13, 17.2], [21, 19], [34, 17.2], [34, 26], [-2, 26]]), hill, { wob: 0.6 }); }
    if (D >= 5) { shape(ell(26, 5.5, 3.6, 1.6), K.paper, { line: false }); shape(ell(23.8, 6.4, 2.2, 1.2), K.paper, { line: false }); stroke(path([[5, 4.4], [6, 3.6], [7, 4.4]], 1), K.ink, 0.2); stroke(path([[8.6, 6.4], [9.6, 5.6], [10.6, 6.4]], 1), K.ink, 0.2); }
    if (L >= 6) border(K.cream);
  },

  face({ R, L, D, shape, stroke, dot, dither, tint, border }) {
    const skin = R.pick([K.cream, K.tan, K.blush, K.putty]);
    const hair = R.pick([K.walnut, K.butter, K.oak, K.ink, K.plum]);
    if (L >= 4) tint(0, 0, 31, 23, K.sky);
    if (L >= 5) tint(0, 0, 31, 23, K.mist);
    if (L >= 6) { tint(0, 0, 31, 23, K.putty); tint(0, 20, 31, 23, K.tan); }
    if (D >= 3) shape(ell(16, 10.8, 9.8, 9.6), hair, { wob: 1.2 }); // hair behind
    shape(box(13.6, 18, 18.4, 23), skin); // neck
    const head = shape(ell(16, 12.4, 7.6, 8.6), skin);
    if (D >= 4) { shape(ell(8.2, 12.8, 1.4, 2), skin); shape(ell(23.8, 12.8, 1.4, 2), skin); }
    if (D >= 2) shape(path([[8.6, 8], [10.4, 4.2], [15.2, 3.4], [20.8, 4.4], [23.4, 8], [19, 6.4], [13, 7.2]]), hair, { wob: 1.2 });
    dot(13, 12, K.ink); dot(19, 12, K.ink);
    if (D >= 3) { dot(13, 11.1, K.paper); dot(19, 11.1, K.paper); stroke(seg(11.6, 10, 14.2, 10), K.ink, 0.3); stroke(seg(17.8, 10, 20.4, 10), K.ink, 0.3); }
    stroke(path([[12.6, 16], [14.4, 17.4], [17.6, 17.4], [19.4, 16]], 1), D >= 3 ? K.brick : K.ink, 0.3);
    if (D >= 2) dot(16, 14.6, dark(skin) === K.ink ? K.oak : dark(skin));
    if (D >= 4) { dot(11, 14.4, K.blush); dot(21, 14.4, K.blush); dot(10.8, 14.4, K.blush); dot(21.2, 14.4, K.blush); }
    if (D >= 5) { shape(poly([[8, 21], [12.5, 20.5], [16, 24], [19.5, 20.5], [24, 21], [26, 24], [6, 24]]), K.denim, { wob: 0.6 }); }
    if (D >= 6) dither(head, (x) => x > 19.4, shade(skin));
    if (L >= 6) border(K.cream);
  },

  fish({ R, L, D, shape, stroke, dot, dither, tint, border }) {
    const body = R.pick([K.tangerine, K.butter, K.brick, K.blush]);
    if (L >= 4) tint(0, 0, 31, 23, K.sky);
    if (L >= 5) { tint(0, 0, 31, 3, K.paper); tint(0, 20, 31, 23, K.tan); }
    if (L >= 6) { tint(0, 4, 31, 6, K.paper); tint(0, 17, 31, 19, K.teal); tint(0, 20, 31, 23, K.tan); }
    if (D >= 5) { stroke(wave(5, 20, 5, 11, 1.2, 1.5, 1.4), K.fern, 0.6); stroke(wave(7.6, 20, 7.6, 14, 1, 1.2, 1.4), K.leaf, 0.6); }
    shape(poly([[22, 12], [29, 6.4], [28, 12], [29, 17.6]]), body, { wob: 1.2 }); // tail
    if (D >= 3) { shape(poly([[13, 7.6], [17, 4], [20, 8]]), body); shape(poly([[14, 16], [16, 19.6], [19.4, 16.6]]), body); }
    const b = shape(ell(15.6, 12, 8.4, 5.6), body);
    dot(10.8, 10.6, K.ink); if (D >= 2) dot(10.8, 9.8, K.paper);
    if (D >= 2) stroke(path([[8.2, 13.4], [9.2, 14.4]], 1), K.brick, 0.2);
    if (D >= 4) { stroke(path([[17, 8.6], [18.6, 12], [17, 15.4]], 1), dark(body), 0.4); stroke(path([[20, 9.4], [21, 12], [20, 14.6]], 1), dark(body), 0.4); }
    if (D >= 4) { shape(ell(24, 6, 1.2, 1.2), K.paper, { ring: K.teal }); shape(ell(26, 3.4, 0.9, 0.9), K.paper, { ring: K.teal }); }
    if (D >= 6) dither(b, (x, y) => y > 14 || (x > 20 && y > 12), shade(body));
    if (D >= 6) dither(b, (x, y) => y < 9.4 && x > 11 && x < 19, light(body));
    if (L >= 6) border(K.cream);
  },

  lamp({ R, L, D, shape, stroke, dot, dither, tint, border }) {
    const shade = R.pick([K.butter, K.tangerine, K.blush, K.cream]);
    if (L >= 4) tint(0, 19, 31, 23, K.cream);
    if (L >= 5) tint(0, 0, 31, 23, K.night);
    if (L >= 6) { tint(0, 0, 31, 23, K.slate); tint(0, 19, 31, 23, K.night); }
    if (D >= 5) { shape(ell(16, 9, 12, 9.6), K.slate, { line: false }); const glow = shape(ell(16, 9, 9, 7.4), K.dusk, { line: false }); if (D >= 6) dither(glow, (x, y) => (x - 16) ** 2 / 81 + (y - 9) ** 2 / 55 > 0.45, K.butter); shape(ell(16, 9, 6.4, 5.2), D >= 6 ? K.butter : K.dusk, { line: false }); }
    if (D >= 5) { dot(4, 3, K.paper); dot(27, 5, K.paper); dot(5, 12, K.paper); dot(28, 2, K.butter); }
    // base, stem, shade, bulb
    shape(box(14.4, 11, 17.6, 19), K.mist);
    shape(ell(16, 19.6, 5, 2), K.slate);
    shape(poly([[9.5, 12.2], [11.8, 3.4], [20.2, 3.4], [22.5, 12.2]]), shade);
    if (D >= 2) stroke(seg(12.2, 5, 11.2, 11), light(shade), 0.3);
    if (D >= 3) { stroke(seg(16, 11, 16, 13.6), K.ink, 0.2); dot(16, 14.4, K.butter); }
    if (D >= 3) stroke(seg(10.4, 12.2, 21.6, 12.2), dark(shade), 0.2);
    if (D >= 5) stroke(path([[17.8, 12.4], [18.2, 16], [18.2, 17.6]], 1), K.dusk, 0.2);
    if (L >= 6) border(K.cream);
  },

  // A snake that has had a big meal, drawn three ways as the drawer improves. Levels 1 and 2: a smooth dome with a tiny head and a
  // thin tail, which looks like a hat. Levels 3 and 4: the same dome as a thin snake skin round a clearly drawn elephant in profile.
  // Levels 5 and 6: the snake coiled in a short stack of rings round a small elephant whose head sticks out of the top.
  // Nothing in the picture says what; the shapes do. Made for the 32 x 24 page only (the elephant cannot be read smaller).
  "snake-lump"({ R, L, D, shape, stroke, dot, dither, tint, border }) {
    const skin = R.pick([K.fern, K.teal, K.leaf]);
    const hat = R.pick([K.oak, K.walnut, K.denim]);
    const trunkSkin = L <= 2 ? hat : skin;
    if (L >= 4) tint(0, 20, 31, 23, K.cream);
    if (L >= 5) tint(0, 0, 31, 19, K.sky) && tint(0, 13, 31, 19, K.paper);
    if (L >= 5) shape(ell(16, 21.2, 11, 1), K.putty, { line: false });
    const grey = K.mist, edge = K.slate;
    if (L <= 4) {
      const w = L <= 2 ? 1 : 0;
      // the thin tail on the left and the small head on the right, either side of the dome
      shape(union(path([[0.6, 19], [3.4, 19.1]], 1.1), path([[3.4, 19.1], [8, 19.2]], 1.7)), trunkSkin, { wob: w, holes: false });
      shape(union(ell(29.4, 18.3, 2.2, 1.7), path([[26, 18.8], [28, 18.6]], 2.2)), trunkSkin, { wob: w, holes: false });
      dot(30, 17.7, K.ink); if (D >= 3) stroke(seg(31, 18.4, 31.9, 18.4, 0.7), K.brick, 0);
      // the dome: a smooth round back, a rounder front, and a flat base down to the ground
      const dome = union(ell(17.2, 13, 8.8, 6.3), ell(11.2, 12.8, 4.4, 4.8), box(7, 15, 26, 19.6));
      shape(dome, trunkSkin, { wob: w, holes: false });
      if (D >= 3) {
        // inside the skin: a pale space and the elephant, every part inside the dome
        shape(union(ell(17.2, 13.2, 7.1, 4.7), ell(11.2, 12.9, 3.6, 3.7), box(8.6, 15, 24.8, 19)), K.paper, { wob: 0, line: false, holes: false });
        const back = ell(17.6, 12.8, 6.2, 3.6), head = ell(11.4, 12.8, 3, 3.2);
        const trunk = path([[10, 14.8], [8.9, 17.4], [9.2, 18.8], [10.4, 18.8]], 1.6);
        const legs = [box(12.6, 15.4, 14.8, 18.8), box(15.4, 15.4, 17.6, 18.8), box(19.4, 15.4, 21.6, 18.8), box(22.2, 15.4, 24.4, 18.8)];
        const tail = path([[23.4, 11.6], [24.2, 15]], 1);
        for (const l of legs) shape(l, grey, { wob: 0, ring: edge, holes: false });
        shape(union(back, head, trunk, tail), grey, { wob: 0, ring: edge, holes: false });
        shape(ell(13.6, 13, 2.1, 3), K.putty, { wob: 0, ring: edge, holes: false }); // the big ear
        dot(10.8, 11.8, K.ink);
      }
      if (D >= 4) for (const x of [3, 5.2]) stroke(seg(x, 18.6, x, 19.6, 0.5), dark(trunkSkin), 0.1); // bands on the tail
    } else {
      // the coil: a calf behind, then three rings of snake, bottom to top, so the top ring holds it round the middle
      shape(ell(16, 10.2, 3.7, 3.4), grey, { wob: 0.4, ring: edge, holes: false });
      shape(ell(16, 6.6, 3.3, 3.1), grey, { wob: 0.4, ring: edge, holes: false });
      shape(ell(13.4, 7, 1.7, 2.5), K.putty, { wob: 0.4, ring: edge, holes: false });
      shape(path([[18.6, 7.8], [20, 9.6], [19.2, 11.2]], 1.5), grey, { wob: 0.4, ring: edge, holes: false });
      dot(15.2, 5.8, K.ink);
      stroke(path([[10, 19], [6.6, 19.6], [3.4, 18.8], [1.2, 17], [0.8, 15.2]], 1.3), skin, 0.2); // the tail trailing off
      const rings = [[17.4, 8], [14.6, 7.4], [11.8, 6.6]];
      const sets = rings.map(([y, rx]) => shape(ell(16, y, rx, 2.3), skin, { wob: 0.4, holes: false }));
      shape(union(path([[10, 11.8], [8.4, 9.4], [8.8, 6.8]], 2.4), ell(9.4, 6.4, 2.6, 1.9)), skin, { wob: 0.4, holes: false }); // the neck and the head turned to the calf
      dot(9, 5.8, K.ink); stroke(seg(11.8, 6.6, 12.8, 6.8, 0.6), K.brick, 0);
      for (const m of sets) dither(m, (x) => x % 4 < 2, light(skin));
      if (D >= 6) for (const m of sets) dither(m, (x) => x > 19, shade(skin));
    }
    if (L >= 6) border(K.cream);
  },
};

// --- Rendering ----------------------------------------------------------------------------------------------------------------
const here = dirname(fileURLToPath(import.meta.url));
const blank = (w, h, c = K.slate) => Array.from({ length: h }, () => Array(w).fill(c));
const paste = (sheet, rows, x0, y0) => rows.forEach((r, y) => [...r].forEach((c, x) => (sheet[y0 + y][x0 + x] = c)));
const scaleUp = (rows, s) => rows.flatMap((r) => { const line = [...r].flatMap((c) => Array(s).fill(c)).join(""); return Array(s).fill(line); });
const savePng = (name, rows, scale) => {
  const big = scaleUp(rows.map((r) => (Array.isArray(r) ? r.join("") : r)), scale);
  writeFileSync(join(here, name), encodeIndexedPng({ width: big[0].length, height: big.length, rows: big }));
  console.log(name, big[0].length + "x" + big.length);
};
// A 2 x 2 reduction for the fridge: each block gives its most common colour, the paper only when it is a tie with nothing.
export function mini(rows) {
  const out = [];
  for (let y = 0; y < rows.length; y += 2) {
    let line = "";
    for (let x = 0; x < rows[0].length; x += 2) {
      const block = [rows[y][x], rows[y][x + 1], rows[y + 1][x], rows[y + 1][x + 1]];
      const count = {};
      block.forEach((c) => (count[c] = (count[c] ?? 0) + 1));
      line += Object.entries(count).sort((a, b) => b[1] - a[1] || (a[0] === K.paper) - (b[0] === K.paper) || (a[0] === K.ink ? -1 : 1))[0][0];
    }
    out.push(line);
  }
  return out;
}

function ladder() {
  // every subject (rows) at every level (columns), one seed per subject
  const gap = 3, cw = W + gap, ch = H + gap;
  const sheet = blank(cw * LEVELS + gap, ch * SUBJECTS.length + gap);
  SUBJECTS.forEach((s, r) => { for (let l = 1; l <= LEVELS; l++) paste(sheet, draw(s, 11 + r, l), gap + (l - 1) * cw, gap + r * ch); });
  savePng("01-ladder-all-subjects-by-level-4x.png", sheet, 4);
  // six subjects, two levels per image, bigger, so each drawing can be judged on its own
  [["cat", 21], ["house", 22], ["plant", 23], ["snake-lump", 24]].forEach(([s, seed], i) => {
    const sh = blank(cw * 3 + gap, ch * 2 + gap);
    for (let l = 1; l <= LEVELS; l++) paste(sh, draw(s, seed, l), gap + ((l - 1) % 3) * cw, gap + Math.floor((l - 1) / 3) * ch);
    savePng(`${i < 3 ? "0" + (2 + i) : "09"}-${s}-levels-1-to-6-8x.png`, sh, 8);
  });
}

function variety() {
  // the same subject and level with different seeds: no two drawings alike
  const gap = 3, cw = W + gap, ch = H + gap;
  const sh = blank(cw * 6 + gap, ch * 4 + gap);
  [["cat", 1], ["cat", 6], ["mug", 1], ["mug", 6]].forEach(([s, l], r) => { for (let i = 0; i < 6; i++) paste(sh, draw(s, 100 + i * 13, l), gap + i * cw, gap + r * ch); });
  savePng("05-six-seeds-cat-and-mug-levels-1-and-6-4x.png", sh, 4);
}

const fridgeSprite = () => {
  const text = readFileSync(join(here, "..", "..", "art", "src", "fridge.sprite"), "utf8").split("\n").filter((l) => !l.startsWith("#") && !l.startsWith("size:") && l.trim());
  return text.slice(0, 32);
};

function fridge() {
  // 06: the real fridge sprite (art/src/fridge.sprite, 32 x 32) with papers of 8 x 6 drawn from the same seed at that size on the door strip, and magnets.
  const sh = fridgeSprite().map((r) => r.split(""));
  const hang = [["cat", 31, 3, 2, 1, K.brick], ["mug", 34, 4, 12, 1, K.denim], ["sun", 33, 2, 22, 1, K.butter]];
  hang.forEach(([s, seed, l, x, y, mag]) => {
    const small = draw(s, seed, l, { w: 8, h: 6 }).map((r) => r.replaceAll(K.paper, K.cream));
    paste(sh, small, x, y);
    sh[y - 1]?.splice(x + 3, 2, mag, mag);
  });
  savePng("06-fridge-with-three-papers-8x.png", sh.map((r) => r.join("")), 8);
  // 06b: the same fridge, at the three scales it would be seen: the room (1x), then the door as the Examine-style close-up (2x of the 32 x 24 pages)
  const w = 74, h = 74;
  const card = blank(w, h, K.mist);
  const pics = [["cat", 31, 3, 2, 2], ["mug", 34, 4, 38, 2], ["sun", 33, 2, 2, 38], ["plant", 35, 5, 38, 38]];
  pics.forEach(([s, seed, l, x, y]) => {
    for (let j = -1; j <= 24; j++) for (let i = -1; i <= 32; i++) if (card[y + j + 1] && (j < 0 || j >= 24 || i < 0 || i >= 32)) card[y + j][x + i] = K.paper;
    paste(card, draw(s, seed, l), x, y);
  });
  [[16, 0, K.brick], [50, 0, K.denim], [16, 36, K.butter], [52, 36, K.teal]].forEach(([x, y, c]) => paste(card, [[K.ink, c, c, K.ink], [c, light(c), c, c], [K.ink, c, c, K.ink]].map((r) => r.join("")), x, y));
  savePng("06b-fridge-door-closeup-at-2x.png", card, 4);
}

function frames() {
  // a framed drawing on the wall: a 20 x 16 frame (1 px ink, 1 px wood) round a native 16 x 12 drawing. Two frames fit one 32 x 16 art slot.
  const make = (rows, wood) => {
    const w = 20, h = 16;
    const f = blank(w, h, K.cream);
    for (let x = 0; x < w; x++) for (let k = 0; k < 2; k++) { f[k][x] = wood; f[h - 1 - k][x] = wood; }
    for (let y = 0; y < h; y++) for (let k = 0; k < 2; k++) { f[y][k] = wood; f[y][w - 1 - k] = wood; }
    for (let x = 0; x < w; x++) { f[0][x] = K.ink; f[h - 1][x] = K.ink; }
    for (let y = 0; y < h; y++) { f[y][0] = K.ink; f[y][w - 1] = K.ink; }
    paste(f, rows, 2, 2);
    return f.map((r) => r.join(""));
  };
  const wall = blank(160, 32, K.mist);
  [["cat", 41, 6, K.oak], ["house", 42, 5, K.walnut], ["plant", 43, 4, K.tan], ["sun", 44, 6, K.oak], ["fish", 45, 5, K.walnut]].forEach(([s, seed, l, wood], i) => paste(wall, make(draw(s, seed, l, { w: 16, h: 12 }), wood), 4 + i * 31, 8));
  savePng("07-framed-on-the-wall-4x.png", wall, 4);
  // the same five at 1x beside their full-size pages, to show the small one is the same drawing
  const sh = blank(5 * 36 + 4, 24 + 12 + 24 + 12, K.slate);
  [["cat", 41, 6], ["house", 42, 5], ["plant", 43, 4], ["sun", 44, 6], ["fish", 45, 5]].forEach(([s, seed, l], i) => { paste(sh, draw(s, seed, l), 4 + i * 36, 4); paste(sh, draw(s, seed, l, { w: 16, h: 12 }), 4 + i * 36, 34); });
  savePng("07b-page-and-its-16x12-twin-6x.png", sh, 6);
}

function pageStrips() {
  // a sketchbook: the last eight drawings you made, oldest to newest, at their levels at the time, as a player might see them.
  const gap = 3, cw = W + gap, ch = H + gap;
  const sh = blank(cw * 4 + gap, ch * 2 + gap);
  const run = [["mug", 1], ["cat", 1], ["sun", 2], ["plant", 2], ["house", 3], ["fish", 4], ["face", 5], ["lamp", 6]];
  run.forEach(([s, l], i) => paste(sh, draw(s, 200 + i, l), gap + (i % 4) * cw, gap + Math.floor(i / 4) * ch));
  savePng("08-a-sketchbook-of-eight-4x.png", sh, 4);
}

// Checks the two promises the design rests on: the same inputs give the same drawing, and every pixel is one of the 22 colours.
export function check() {
  const palette = new Set(Object.keys(JSON.parse(readFileSync(join(here, "..", "..", "art", "palette.json"), "utf8")).colors));
  let n = 0;
  for (const s of SUBJECTS) for (let seed = 0; seed < 40; seed++) for (let l = 1; l <= LEVELS; l++) for (const out of [{ w: 32, h: 24 }, { w: 16, h: 12 }, { w: 8, h: 6 }]) {
    const a = draw(s, seed, l, out), b = draw(s, seed, l, out);
    if (a.join("|") !== b.join("|")) throw new Error(`not repeatable: ${s} ${seed} ${l}`);
    if (a.length !== out.h || a.some((r) => r.length !== out.w || [...r].some((c) => !palette.has(c)))) throw new Error(`bad drawing: ${s} ${seed} ${l} ${out.w}`);
    n++;
  }
  console.log(`check: ${n} drawings, all repeatable and palette-only`);
}

if (import.meta.url === `file://${process.argv[1]}`) { check(); ladder(); variety(); fridge(); frames(); pageStrips(); }
