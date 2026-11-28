// Throwaway generator for the FINAL issue 201 close-ups: the nine chosen alebrijes, written straight into art/src as trinket-alebrije-<name>-close.sprite.
// Run: node art/options/alebrije/gen-final.mjs  (from the repo root). Built from gen-polished.mjs (issue 198): the helpers are the same; 18C, 17B, 4B and 5C are kept from it, the rest are redrawn.
// The small in-room sprites are hand-drawn in art/src; this script only draws the 48x48 close-ups.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "src");
const N = 48;

const RAMP = { f: { d: "e", l: "d" }, c: { d: "b", l: "d" }, d: { d: "c", l: "6" }, g: { d: "h", l: "i" }, h: { d: "j", l: "i" }, j: { d: "3", l: "k" }, 6: { d: "5" }, b: { d: "7", l: "c" }, k: { d: "b", l: "6" }, a: { d: "9", l: "6" }, i: { d: "g", l: "6" }, 8: { d: "7", l: "9" }, 9: { d: "8", l: "a" } };
class C {
  constructor() { this.g = Array.from({ length: N }, () => Array(N).fill(".")); this.set = null; }
  px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= N || y >= N) return; this.g[y][x] = c; if (this.set) this.set.add(y * N + x); }
  get(x, y) { return x < 0 || y < 0 || x >= N || y >= N ? "." : this.g[y][x]; }
  R(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c); }
  E(cx, cy, rx, ry, c) { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / (rx + .3)) ** 2 + ((y - cy) / (ry + .3)) ** 2 <= 1) this.px(x, y, c); }
  P(pts, c) { const ys = pts.map((p) => p[1]); for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) { const xs = []; for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length]; if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) xs.push(x1 + (y - y1) / (y2 - y1) * (x2 - x1)); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) this.px(x, y, c); } }
  L(x1, y1, x2, y2, c, w = 1) { const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1); for (let i = 0; i <= n; i++) { const x = x1 + (x2 - x1) * i / n, y = y1 + (y2 - y1) * i / n; if (w <= 1) this.px(x, y, c); else this.E(x, y, (w - 1) / 2, (w - 1) / 2, c); } }
  begin() { this.set = new Set(); }
  end() { const s = this.set; this.set = null; const ink = []; const before = new Map(); for (const k of s) before.set(k, this.g[(k / N) | 0][k % N]); for (const k of s) { const x = k % N, y = (k / N) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (!s.has(ny * N + nx) && this.get(nx, ny) !== ".") { ink.push([x, y]); break; } } } for (const [x, y] of ink) this.g[y][x] = "1"; this.shade(s, before); }
  shade(s, before) {
    const cnt = new Map(); for (const v of before.values()) cnt.set(v, (cnt.get(v) ?? 0) + 1);
    const base = [...cnt.entries()].sort((a, b) => b[1] - a[1])[0][0]; const r = RAMP[base];
    if (!r || s.size < 24) return;
    const out = (x, y) => !s.has(y * N + x) || this.g[y]?.[x] === "1";
    const upd = [];
    for (const k of s) { const x = k % N, y = (k / N) | 0; if (this.g[y][x] !== base) continue;
      if (out(x, y + 1) || out(x + 1, y) || (s.size > 160 && out(x + 1, y + 1))) { if (r.d) upd.push([x, y, r.d]); }
      else if (r.l && (out(x - 1, y) || out(x, y - 1))) upd.push([x, y, r.l]); }
    for (const [x, y, c] of upd) this.g[y][x] = c; }
  part(fn) { this.begin(); fn(); this.end(); }
  pat(base, fn) { const snap = this.g.map((r) => r.slice()); const r = RAMP[base] ?? {}; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = snap[y][x]; if (v !== base && v !== r.d && v !== r.l) continue; const c = fn(x, y); if (!c) continue; const q = RAMP[c] ?? {}; this.g[y][x] = v === r.d ? (q.d ?? c) : v === r.l ? (q.l ?? c) : c; } }
  mirror() { for (let y = 0; y < N; y++) for (let x = 0; x < 24; x++) this.g[y][N - 1 - x] = this.g[y][x]; }
  outline() { const add = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (this.g[y][x] === ".") for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (this.get(x + dx, y + dy) !== ".") { add.push([x, y]); break; } for (const [x, y] of add) this.g[y][x] = "1"; }
  eye(x, y, big = false) { if (big) { this.R(x, y, 4, 4, "6"); this.R(x + 1, y + 1, 2, 2, "1"); } else { this.R(x, y, 3, 3, "6"); this.px(x + 1, y + 1, "1"); } }
  text(title) { return `# ${title}\nsize: 48x48\n${this.g.map((r) => r.join("")).join("\n")}\n`; }
}
// pattern helpers
const tri = (x, p) => { const m = ((x % p) + p) % p; return m < p / 2 ? m : p - m; };
const zig = (col, p = 6, band = 6) => (x, y) => { const t = Math.round(tri(x, p) * (band - 2) / (p / 2)); const m = ((y % band) + band) % band; return m === t || m === t + 1 ? col : null; };
const stripe = (col, w = 2, p = 6) => (x, y) => ((x + y) % p < w ? col : null);
const vstripe = (col, w = 2, p = 5) => (x, y) => (x % p < w ? col : null);
const wave = (col, p = 8, amp = 2, band = 6) => (x, y) => (((y % band) + band) % band === Math.round(amp + amp * Math.sin(x * Math.PI * 2 / p)) % band ? col : null);
const stars = (c, pts, col = "d") => { for (const [x, y] of pts) { c.px(x, y, col); c.px(x - 1, y, col); c.px(x + 1, y, col); c.px(x, y - 1, col); c.px(x, y + 1, col); } };
const flower = (c, x, y, petal = "k", mid = "d") => { c.E(x, y, 2.5, 2.5, petal); c.px(x, y, mid); c.px(x - 1, y, mid); c.px(x + 1, y, mid); c.px(x, y - 1, mid); c.px(x, y + 1, mid); };
const dots = (c, pts, col = "6") => { for (const [x, y] of pts) c.px(x, y, col); };
const vine = (c, x1, y1, x2, y2, col = "f", leaf = "e", amp = 2, per = 8) => { const n = Math.abs(x2 - x1) > Math.abs(y2 - y1) ? Math.abs(x2 - x1) : Math.abs(y2 - y1); let last = 0; for (let i = 0; i <= n; i++) { const t = i / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t, o = Math.sin(i * Math.PI * 2 / per) * amp; const horiz = Math.abs(x2 - x1) > Math.abs(y2 - y1); c.px(horiz ? x : x + o, horiz ? y + o : y, col); if (i % 4 === 2) { const lx = horiz ? x : x + o, ly = horiz ? y + o : y; c.E(lx + (i % 8 < 4 ? 2 : -2), ly + (i % 8 < 4 ? -2 : 2), 1, 1, leaf); } } };

const out = [];
function make(name, title, fn) { const c = new C(); fn(c); c.outline(); const file = `trinket-alebrije-${name}-close`; writeFileSync(join(here, file + ".sprite"), c.text(title)); out.push(file); }
const legs = (c, xs, y0, h, col, foot = "d", w = 3) => { for (const x of xs) c.part(() => { c.R(x, y0, w, h, col); c.R(x - 1, y0 + h - 1, w + 2, 2, foot); }); };
const petals = (c, cx, cy, n = 5, r = 5, col = "k") => { for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n - Math.PI / 2; c.E(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2, 2, col); } c.E(cx, cy, 1.5, 1.5, "d"); };
const fishTail = (c, x, y, flip = 1) => { c.part(() => { c.L(x, y, x - 6 * flip, y - 4, "g", 4); c.L(x - 6 * flip, y - 4, x - 7 * flip, y - 10, "g", 4); c.P([[x - 7 * flip, y - 10], [x - 14 * flip, y - 18], [x - 8 * flip, y - 19], [x - 6 * flip, y - 23], [x - 3 * flip, y - 19], [x + 2 * flip, y - 18]], "i"); }); };
const zig2 = (a, b, p = 6, band = 8) => (x, y) => { const t = Math.round(tri(x, p) * (band - 3) / (p / 2)); const m = ((y % band) + band) % band; if (m === t || m === t + 1) return a; const m2 = (m + 4) % band; return m2 === t && x % 2 === 0 ? b : null; };
const bloom = (c, x, y, petal = "k", mid = "d", leaf = "f") => { for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 - Math.PI / 2; c.E(x + Math.cos(a) * 2.7, y + Math.sin(a) * 2.7, 1.5, 1.5, petal); } c.E(x, y, 1.3, 1.3, mid); c.px(x, y, "j"); c.px(x - 4, y + 2, leaf); c.px(x + 4, y + 2, leaf); c.px(x - 3, y + 3, leaf); c.px(x + 3, y + 3, leaf); };
const eyeS = (c, x, y, ring = "d") => { c.R(x, y, 3, 3, "6"); c.px(x + 1, y + 1, "1"); c.R(x, y - 1, 3, 1, ring); c.px(x + 2, y + 2, "5"); };
const eyeB = (c, x, y, ring = "j") => { c.R(x - 1, y - 1, 6, 6, ring); c.R(x, y, 4, 4, "1"); c.px(x + 1, y + 1, "6"); c.px(x + 2, y + 2, "4"); };
const toes = (c, x, y, n = 3, step = 2) => { for (let i = 0; i < n; i++) c.px(x + i * step, y, "1"); };
const sparkle = (c, pts, col = "d") => stars(c, pts, col);


// ---- 4B frog-turtle from above (favourite): keep the look, add detail
make("frog-turtle", "Alebrije frog-turtle seen from above, a flowered shell (issue 201 close-up).", (c) => {
  c.part(() => { c.E(8, 14, 5, 3, "f"); c.E(40, 14, 5, 3, "f"); c.E(8, 36, 5, 3, "f"); c.E(40, 36, 5, 3, "f"); });
  for (const [x, y] of [[4, 13], [6, 12], [8, 11], [44, 13], [42, 12], [40, 11], [4, 35], [6, 34], [8, 33], [44, 35], [42, 34], [40, 33]]) c.px(x, y, "1");
  c.part(() => c.E(24, 9, 7, 6, "f"));
  c.R(16, 2, 5, 4, "f"); c.R(27, 2, 5, 4, "f");
  eyeS(c, 17, 3, "d"); c.R(17, 3, 3, 3, "6"); c.px(18, 4, "1"); eyeS(c, 28, 3, "d"); c.R(28, 3, 3, 3, "6"); c.px(29, 4, "1");
  c.R(21, 12, 6, 1, "1"); c.px(21, 11, "1"); c.px(26, 11, "1"); c.px(22, 8, "1"); c.px(25, 8, "1"); c.px(19, 9, "k"); c.px(28, 9, "k"); c.px(20, 9, "k"); c.px(27, 9, "k");
  c.part(() => c.E(24, 27, 15, 15, "g"));
  c.E(24, 27, 13, 13, "e"); c.E(24, 27, 11.5, 11.5, "g");
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; c.px(24 + Math.cos(a) * 13.6, 27 + Math.sin(a) * 13.6, i % 2 ? "d" : "i"); }
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; c.L(24 + Math.cos(a) * 6, 27 + Math.sin(a) * 6, 24 + Math.cos(a) * 11, 27 + Math.sin(a) * 11, "i"); }
  bloom(c, 24, 27, "k", "d"); bloom(c, 16, 19, "6", "d"); bloom(c, 32, 19, "6", "d"); bloom(c, 16, 35, "d", "b"); bloom(c, 32, 35, "d", "b");
  c.part(() => { c.E(24, 44, 2, 2, "f"); });
});

// ---- 17B peacock, full display (favourite)
const fan2 = (c, cx, cy, r, n, a0, a1) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1); const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; c.part(() => { c.L(cx, cy, cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3), "h", 5); c.E(x, y, 4, 4.5, "h"); }); c.E(x, y, 3, 3.5, "g"); c.E(x, y, 2, 2.5, "d"); c.E(x, y, 1.2, 1.5, "j"); c.px(x, y - 1, "i"); c.L(cx + Math.cos(a) * 5, cy + Math.sin(a) * 5, cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6), "d"); c.px(cx + Math.cos(a) * (r - 8) + 1, cy + Math.sin(a) * (r - 8), "f"); } };
make("peacock", "Alebrije peacock facing you with its tail fan open (issue 201 close-up).", (c) => {
  fan2(c, 24, 30, 21, 9, Math.PI * 1.02, Math.PI * 1.98);
  c.part(() => c.E(24, 37, 8, 8, "h"));
  c.part(() => c.E(24, 24, 3, 8, "g")); c.part(() => c.E(24, 18, 5, 5, "g"));
  c.part(() => c.P([[22, 19], [26, 19], [24, 24]], "b")); c.px(24, 22, "7");
  c.L(24, 14, 24, 8, "b"); for (const [x, y] of [[22, 6], [24, 5], [26, 6], [23, 8], [25, 8]]) c.px(x, y, "k"); c.px(24, 7, "j");
  eyeS(c, 19, 17, "d"); eyeS(c, 26, 17, "d");
  c.R(20, 43, 3, 2, "8"); c.R(26, 43, 3, 2, "8"); toes(c, 19, 45, 2, 2); toes(c, 26, 45, 2, 2);
  bloom(c, 24, 37, "b", "d", "f");
  for (const [x, y] of [[18, 33], [30, 33], [17, 38], [31, 38], [19, 42], [29, 42], [24, 31]]) c.px(x, y, "6");
  for (let x = 17; x <= 31; x += 2) c.px(x, 29 + Math.abs(x - 24) / 3 | 0, "i");
});

const crest = (c, x0, x1, yb, h = 6) => { for (let x = x0; x < x1; x += 4) { c.part(() => c.P([[x, yb], [x + 2, yb - h], [x + 4, yb]], "g")); c.px(x + 2, yb - h + 1, "i"); } };
const comb = (c, pts) => { for (const [x, y, rx, ry] of pts) c.part(() => c.E(x, y, rx, ry, "b")); };
// ---- 5 rabbit (vines), 5B and 5C
const rabbitVine = (c, a, b, per = 8, amp = 2) => vine(c, a[0], a[1], b[0], b[1], "f", "e", amp, per);
make("rabbit-leaf", "Alebrije rabbit with huge leaf ears, vines and flowers (issue 201 close-up).", (c) => {
  c.part(() => c.E(24, 40, 9, 6, "6"));
  c.part(() => c.E(24, 28, 9, 7, "6"));
  c.part(() => c.P([[16, 25], [9, 8], [12, 1], [20, 12], [22, 23]], "h")); c.part(() => c.P([[16, 24], [12, 9], [13, 5], [19, 13]], "g"));
  c.part(() => c.P([[32, 25], [39, 8], [36, 1], [28, 12], [26, 23]], "h")); c.part(() => c.P([[32, 24], [36, 9], [35, 5], [29, 13]], "g"));
  c.L(14, 22, 13, 7, "e"); c.L(34, 22, 35, 7, "e");
  for (let y = 9; y < 23; y += 3) { c.L(14, y + 1, 17, y - 1, "d"); c.L(34, y + 1, 31, y - 1, "d"); }
  bloom(c, 24, 21, "k", "d", "f");
  eyeB(c, 16, 25); eyeB(c, 28, 25);
  c.R(22, 29, 4, 2, "g"); c.px(23, 31, "1"); c.px(24, 31, "1"); c.px(25, 31, "1");
  for (const [x, y] of [[14, 30], [14, 31], [13, 29], [33, 30], [34, 31], [35, 29]]) c.px(x, y, "5");
  c.px(15, 29, "k"); c.px(32, 29, "k"); c.px(16, 29, "k"); c.px(31, 29, "k");
  c.R(17, 43, 5, 2, "k"); c.R(26, 43, 5, 2, "k"); toes(c, 18, 44, 2, 2); toes(c, 27, 44, 2, 2);
  vine(c, 14, 38, 34, 42, "f", "e", 2, 8); vine(c, 34, 36, 16, 43, "f", "e", 2, 6);
  for (const [x, y, p] of [[18, 37, "k"], [30, 40, "j"], [24, 37, "d"]]) c.E(x, y, 1.4, 1.4, p);
});

const goatHorn = (c, pts) => { for (let i = 0; i + 1 < pts.length; i++) c.L(...pts[i], ...pts[i + 1], "d", 3); for (const [x, y] of pts) c.px(x, y + 1, "c"); };
const patch = (c, x, y, rx, ry, col, dotcol = "6") => { c.E(x, y, rx, ry, col); for (let i = 0; i < 14; i++) { const a = i * Math.PI * 2 / 14; c.px(x + Math.cos(a) * (rx + 1.3), y + Math.sin(a) * (ry + 1.3), dotcol); } };
const collar = (c, pts) => { for (const [x, y] of pts) { c.px(x, y, "j"); } };
make("dog", "Alebrije dog in a play bow, a painted coat (issue 201 close-up).", (c) => {
  c.part(() => { c.L(8, 24, 5, 10, "c", 3); c.E(5, 8, 2, 3, "a"); });
  for (const y of [12, 15, 18, 21]) c.px(6, y, "b");
  c.part(() => { c.L(11, 28, 9, 43, "c", 4); c.R(7, 43, 6, 2, "a"); });
  c.R(8, 36, 3, 1, "b"); c.R(8, 39, 3, 1, "b"); toes(c, 8, 44, 3, 2);
  c.part(() => c.L(12, 25, 30, 35, "c", 9));
  c.part(() => { c.L(29, 38, 39, 42, "c", 3); c.R(38, 41, 5, 3, "a"); }); toes(c, 39, 43, 3, 2);
  c.R(32, 39, 2, 1, "b"); c.R(35, 40, 2, 1, "b");
  c.part(() => c.E(37, 33, 6, 5, "c")); c.part(() => c.E(43, 37, 3, 2.5, "a")); c.px(46, 36, "1"); c.px(45, 36, "1");
  c.part(() => c.P([[33, 28], [35, 20], [39, 28]], "8")); c.part(() => c.P([[38, 28], [42, 21], [42, 30]], "8")); c.px(35, 24, "k"); c.px(41, 25, "k");
  eyeS(c, 35, 30, "b"); c.px(40, 36, "1"); c.R(41, 39, 3, 1, "6");
  patch(c, 18, 28, 3.5, 3, "k"); patch(c, 26, 33, 2.5, 2, "d"); patch(c, 15, 33, 2, 2, "j", "d");
  dots(c, [[22, 29], [23, 31], [29, 31], [13, 28], [20, 25], [24, 27], [17, 24]], "d");
  c.R(33, 37, 5, 1, "j"); c.px(34, 37, "d"); c.px(36, 37, "d");
});

// ---- 11B bat-dragon facing you, wings spread: a calm smooth belly, big diamond stars
const star = (c, x, y, col = "d") => { for (const [dx, dy] of [[0, -2], [-1, -1], [0, -1], [1, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [0, 2]]) c.px(x + dx, y + dy, col); c.px(x, y, "6"); };
make("bat-dragon", "Alebrije bat-dragon facing you with its wings spread, big stars on the wings (issue 201 close-up).", (c) => {
  c.part(() => c.P([[19, 20], [2, 6], [5, 18], [3, 26], [8, 30], [7, 38], [17, 34], [20, 34]], "h"));
  for (const [x1, y1, x2, y2] of [[19, 22, 3, 7], [19, 26, 4, 26], [19, 30, 8, 36]]) c.L(x1, y1, x2, y2, "j", 1);
  c.part(() => c.E(24, 29, 6, 11, "j"));
  c.part(() => c.E(24, 31, 4, 8, "k"));
  c.R(23, 26, 2, 1, "a"); c.R(23, 30, 2, 1, "a");
  legs(c, [19, 26], 40, 5, "j", "d");
  c.part(() => c.E(24, 14, 6, 6, "j"));
  c.part(() => c.P([[18, 11], [14, 2], [21, 8]], "d")); c.part(() => c.P([[30, 11], [34, 2], [27, 8]], "d"));
  c.part(() => c.P([[17, 15], [11, 11], [17, 11]], "j")); c.part(() => c.P([[31, 15], [37, 11], [31, 11]], "j"));
  c.mirror();
  eyeS(c, 19, 12, "d"); eyeS(c, 26, 12, "d"); c.R(20, 13, 1, 1, "b"); c.R(27, 13, 1, 1, "b");
  c.E(24, 18, 2, 1, "b"); c.px(23, 17, "1"); c.px(25, 17, "1"); c.px(23, 20, "6"); c.px(25, 20, "6");
  for (const [x, y] of [[9, 14], [12, 26], [7, 33]]) { star(c, x, y); star(c, 47 - x, y); }
  c.part(() => c.E(24, 44, 2, 1, "j"));
});

// ---- 12C goat with a fish tail, asleep: a tan goat, big tapered ridged horns, a beard; the fish tail stands up behind it
const taper = (c, pts, r0, r1, col) => { const segs = pts.length - 1; for (let i = 0; i < segs; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1); for (let k = 0; k <= n; k++) { const t = (i + k / n) / segs; c.E(x1 + (x2 - x1) * k / n, y1 + (y2 - y1) * k / n, r0 + (r1 - r0) * t, r0 + (r1 - r0) * t, col); } } };
make("goat", "Alebrije goat resting, head up, big swept-back horns, a beard, a tan coat with painted swirls and a scaled fish tail with a two-lobed fluke (issue 201 close-up).", (c) => {
  // fish tail: a scaled stalk from the rump up to a two-lobed fluke
  c.part(() => taper(c, [[10, 41], [8, 34], [9, 28]], 2.6, 1.8, "g"));
  c.part(() => c.P([[9, 29], [4, 26], [1, 19], [0, 9], [5, 12], [9, 19], [13, 12], [18, 9], [17, 19], [14, 26]], "i"));
  for (const [x2, y2] of [[2, 12], [4, 16], [9, 15], [14, 16], [16, 12]]) c.L(9, 27, x2, y2, "g");
  for (const [x, y] of [[8, 32], [10, 35], [8, 37], [10, 39]]) { c.px(x, y, "i"); c.px(x - 1, y + 1, "i"); c.px(x + 1, y + 1, "i"); }
  // body: a loaf with a cream belly
  c.part(() => c.E(21, 38, 14, 7, "9"));
  c.part(() => c.E(23, 42, 10, 2.4, "a"));
  c.pat("9", wave("g", 8, 1.6, 6));
  for (const [x, y, k] of [[14, 37, "k"], [21, 35, "d"], [27, 38, "k"]]) { c.E(x, y, 1.6, 1.6, k); c.px(x, y, "b"); }
  // neck and raised head
  c.part(() => c.L(30, 36, 36, 25, "9", 8));
  c.part(() => c.R(28, 41, 10, 3, "9")); c.R(35, 41, 3, 3, "7"); c.R(28, 41, 1, 3, "7");
  c.part(() => c.E(37, 19, 6, 5.5, "a"));
  c.part(() => c.E(42, 22, 4, 3.4, "6")); c.px(45, 21, "7"); c.px(46, 22, "7"); c.R(41, 24, 4, 1, "1");
  // sideways ear
  c.part(() => c.P([[33, 18], [25, 18], [32, 22]], "8")); c.px(30, 19, "k"); c.px(29, 19, "k");
  // horns: thick at the base, tapering, ridged, sweeping back
  c.part(() => taper(c, [[40, 15], [40, 8], [35, 3]], 1.8, 0.8, "d"));
  c.part(() => taper(c, [[35, 15], [32, 7], [26, 3], [20, 4]], 2.4, 0.8, "d"));
  for (const [x, y] of [[34, 12], [31, 7], [26, 4], [40, 11]]) c.px(x, y, "c");
  // eye with a sideways pupil
  eyeS(c, 38, 17, "d"); c.px(39, 18, "1"); c.px(40, 18, "1"); c.px(38, 18, "d");
  // beard
  c.part(() => c.P([[41, 26], [43, 34], [46, 26]], "8")); c.px(43, 29, "7"); c.px(44, 31, "7");
  c.px(41, 15, "k");
});

// ---- 1D rooster-lizard walking with its head turned back: one clean zigzag band, a plain belly
make("rooster-lizard", "Alebrije rooster-lizard walking, its head turned back to look at you, one clean zigzag band (issue 201 close-up).", (c) => {
  c.part(() => { c.L(14, 32, 8, 29, "f", 4); c.L(8, 29, 6, 23, "f", 3); c.P([[3, 22], [6, 14], [9, 22], [6, 24]], "b"); });
  c.L(6, 22, 6, 17, "d");
  legs(c, [16, 21, 31, 36], 35, 9, "e");
  for (const x of [16, 21, 31, 36]) toes(c, x - 1, 43, 3, 2);
  c.part(() => c.E(26, 31, 13, 6, "f"));
  c.part(() => c.E(26, 36, 10, 2, "a"));
  c.part(() => c.E(37, 25, 4, 8, "f"));
  c.part(() => c.E(33, 15, 6, 5, "f"));
  c.part(() => c.P([[28, 14], [21, 17], [28, 19]], "d")); c.R(22, 17, 6, 1, "1");
  comb(c, [[31, 9, 2, 3], [34, 8, 2, 3], [37, 10, 2, 2]]); c.part(() => c.E(29, 21, 2, 3, "b"));
  eyeS(c, 31, 13, "d");
  crest(c, 17, 35, 29, 5);
  // one zigzag band down the flank, in brick, and butter dots above it
  const zz = new Set(); for (let x = 14; x <= 37; x++) zz.add(x + "," + (30 + Math.round(tri(x, 6) / 1.5)));
  c.pat("f", (x, y) => (zz.has(x + "," + y) || zz.has(x + "," + (y - 1)) ? "b" : null));
  for (const [x, y] of [[18, 28], [24, 28], [30, 28], [36, 21], [36, 26], [11, 29]]) c.px(x, y, "d");
  c.px(34, 14, "d");
});

// ---- 8E butterfly-lion walking, a big lion, two petal wings held up together like a resting butterfly
const petalWing = (c, base, tip, w, col, inner, bloomCol) => {
  const [bx, by] = base, [tx, ty] = tip, dx = tx - bx, dy = ty - by, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
  const at = (t, s, ww = w) => [bx + dx * t + nx * s * ww, by + dy * t + ny * s * ww];
  c.part(() => c.P([at(0, 0), at(0.2, -0.6), at(0.5, -1), at(0.8, -0.65), at(1, 0), at(0.78, 0.62), at(0.5, 0.95), at(0.2, 0.55)], col));
  c.P([at(0.16, 0), at(0.3, -0.38), at(0.52, -0.62), at(0.76, -0.3), at(0.88, 0), at(0.74, 0.3), at(0.5, 0.58), at(0.3, 0.34)], inner);
  c.L(...at(0.1, 0), ...at(0.9, 0), col);
  for (const t of [0.4, 0.62]) { const [x, y] = at(t, 0); c.E(x, y, 2.4, 2.4, bloomCol); for (const [ox, oy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) c.px(x + ox, y + oy, "d"); c.px(x, y, "b"); }
};
make("lion", "Alebrije butterfly-lion walking, a big lion, two petal wings up together (issue 201 close-up).", (c) => {
  petalWing(c, [19, 31], [10, 2], 8, "j", "k", "6");
  petalWing(c, [22, 31], [31, 2], 8, "h", "i", "6");
  c.part(() => { c.L(9, 35, 4, 31, "d", 3); c.E(3, 28, 3, 4, "c"); });
  legs(c, [11, 16, 26, 30], 36, 8, "d", "c", 4);
  c.part(() => c.E(20, 34, 13, 6, "d"));
  for (let x = 11; x < 30; x += 4) { c.px(x, 31, "c"); c.px(x + 2, 36, "c"); }
  for (const x of [11, 16, 26, 30]) toes(c, x, 44, 2, 2);
  c.part(() => c.E(37, 30, 10, 10, "c"));
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; c.px(37 + Math.cos(a) * 9.2, 30 + Math.sin(a) * 9.2, i % 2 ? "b" : "d"); }
  c.part(() => c.E(37, 32, 7, 7, "d"));
  c.part(() => c.P([[30, 24], [31, 20], [35, 23]], "d")); c.part(() => c.P([[44, 24], [43, 20], [39, 23]], "d"));
  eyeS(c, 32, 28, "b"); eyeS(c, 39, 28, "b");
  c.E(37, 33, 2, 1.5, "b"); c.px(37, 32, "1"); c.R(35, 36, 5, 1, "1"); c.px(36, 37, "6"); c.px(38, 37, "6");
  for (const [x, y] of [[30, 33], [31, 34], [44, 33], [43, 34]]) c.px(x, y, "c");
});

// ---- 5D the jackalope: a different alebrije, a tan rabbit leaping, clear branching bone-white antlers, a brick zigzag band and teal dots
make("rabbit-antler", "Alebrije jackalope leaping, tall branching antlers, a tan coat with a zigzag band (issue 201 close-up).", (c) => {
  c.part(() => { c.L(14, 34, 6, 41, "9", 5); c.R(2, 40, 8, 3, "a"); });
  c.part(() => { c.L(32, 30, 43, 34, "9", 3); c.R(41, 33, 5, 3, "a"); });
  c.part(() => c.L(13, 33, 32, 27, "9", 10));
  c.part(() => c.E(23, 34, 8, 2.6, "a"));
  c.part(() => c.E(9, 31, 3.5, 3.5, "6"));
  c.part(() => c.L(33, 20, 15, 18, "a", 4)); c.L(31, 20, 18, 18, "k", 1);
  c.part(() => c.L(34, 18, 17, 11, "a", 4)); c.L(32, 17, 20, 12, "k", 1);
  c.part(() => c.E(38, 23, 6.5, 6, "9"));
  c.part(() => c.E(42, 26, 4, 3.2, "a")); c.E(45, 25, 1.3, 1, "7");
  // antlers: thick, bone-white, three tines each, up and out
  const antler = (x0, dir) => { c.part(() => { c.L(x0, 18, x0 + 3 * dir, 8, "a", 3); c.L(x0 + 2 * dir, 12, x0 + 8 * dir, 8, "a", 3); c.L(x0 + 3 * dir, 8, x0 + 1 * dir, 1, "a", 3); c.L(x0 + 3 * dir, 8, x0 + 8 * dir, 2, "a", 2); }); };
  antler(35, -1); antler(40, 1);
  c.eye(38, 21); c.px(38, 22, "1");
  const zz = new Set(); for (let x = 12; x <= 32; x++) zz.add(x + "," + Math.round(31 - (x - 12) * 0.3 + tri(x, 6) / 1.5));
  c.pat("9", (x, y) => (zz.has(x + "," + y) || zz.has(x + "," + (y - 1)) ? "b" : null));
  for (const [x, y] of [[16, 28], [22, 27], [28, 26], [14, 34], [20, 36], [26, 33]]) c.px(x, y, "g");
  c.pat("9", (x, y) => (x < 10 && (x + y) % 4 === 0 ? "b" : null));
});

console.log(out.length, "sprites written");
