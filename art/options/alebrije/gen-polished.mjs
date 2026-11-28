// Throwaway generator for the POLISHED issue 198 close-ups (14 chosen poses): shaded parts (light from the upper left), richer patterns.
// Run: node art/options/alebrije/gen-polished.mjs  It writes ordinary 48x48 .sprite files (p*.sprite); the options page reads those, not this script.
// It writes ordinary 48x48 .sprite text files next to itself (palette keys only). The options page reads those files, not this script.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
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
function make(file, title, fn) { const c = new C(); fn(c); c.outline(); writeFileSync(join(here, file + ".sprite"), c.text(title)); out.push(file); }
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
make("p04b-frog-turtle-top", "Polished 4B, frog-turtle from above (issue 198 polished close-up, candidate only).", (c) => {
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

// ---- 11B bat-dragon with wings spread (favourite)
make("p11b-bat-dragon-spread", "Polished 11B, bat-dragon facing you with wings spread, stars (candidate only).", (c) => {
  c.part(() => c.P([[19, 20], [2, 6], [5, 18], [3, 26], [8, 30], [7, 38], [17, 34], [20, 34]], "h"));
  for (const [x1, y1, x2, y2] of [[19, 22, 3, 7], [19, 26, 4, 26], [19, 30, 8, 36]]) c.L(x1, y1, x2, y2, "j", 1);
  c.part(() => c.E(24, 29, 6, 11, "j"));
  c.part(() => c.E(24, 31, 4, 8, "k"));
  for (let y = 24; y < 38; y += 3) c.R(21, y, 6, 1, "j");
  legs(c, [19, 26], 40, 5, "j", "d");
  c.part(() => c.E(24, 14, 6, 6, "j"));
  c.part(() => c.P([[18, 11], [14, 2], [21, 8]], "d")); c.part(() => c.P([[30, 11], [34, 2], [27, 8]], "d"));
  c.part(() => c.P([[17, 15], [11, 11], [17, 11]], "j")); c.part(() => c.P([[31, 15], [37, 11], [31, 11]], "j"));
  c.mirror();
  eyeS(c, 19, 12, "d"); eyeS(c, 26, 12, "d"); c.R(20, 13, 1, 1, "b"); c.R(27, 13, 1, 1, "b");
  c.E(24, 18, 2, 1, "b"); c.px(23, 17, "1"); c.px(25, 17, "1"); c.px(23, 20, "6"); c.px(25, 20, "6");
  sparkle(c, [[9, 14], [13, 25], [8, 31], [39, 14], [35, 25], [40, 31], [24, 28], [24, 35]], "d");
  c.part(() => c.E(24, 44, 2, 1, "j"));
});

// ---- 17B peacock, full display (favourite)
const fan2 = (c, cx, cy, r, n, a0, a1) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1); const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; c.part(() => { c.L(cx, cy, cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3), "h", 5); c.E(x, y, 4, 4.5, "h"); }); c.E(x, y, 3, 3.5, "g"); c.E(x, y, 2, 2.5, "d"); c.E(x, y, 1.2, 1.5, "j"); c.px(x, y - 1, "i"); c.L(cx + Math.cos(a) * 5, cy + Math.sin(a) * 5, cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6), "d"); c.px(cx + Math.cos(a) * (r - 8) + 1, cy + Math.sin(a) * (r - 8), "f"); } };
make("p17b-peacock-display", "Polished 17B, peacock facing you with the full tail fan open (candidate only).", (c) => {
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

// ---- 1 rooster-lizard (zigzags), three poses
const crest = (c, x0, x1, yb, h = 6) => { for (let x = x0; x < x1; x += 4) { c.part(() => c.P([[x, yb], [x + 2, yb - h], [x + 4, yb]], "g")); c.px(x + 2, yb - h + 1, "i"); } };
const comb = (c, pts) => { for (const [x, y, rx, ry] of pts) c.part(() => c.E(x, y, rx, ry, "b")); };
make("p01c-rooster-lizard-asleep", "Polished 1C, rooster-lizard curled up asleep (candidate only).", (c) => {
  c.part(() => { c.L(8, 38, 24, 43, "f", 4); c.L(24, 43, 40, 40, "f", 4); c.L(40, 40, 42, 33, "f", 3); });
  c.P([[40, 34], [43, 30], [44, 35]], "b");
  c.pat("f", (x, y) => (y > 36 && x % 6 < 2 ? "d" : null));
  c.part(() => c.E(24, 34, 16, 9, "f"));
  crest(c, 20, 40, 27, 7);
  c.part(() => c.E(13, 30, 7, 6, "f"));
  c.part(() => c.P([[8, 29], [1, 32], [8, 34]], "d")); c.R(2, 32, 6, 1, "1");
  comb(c, [[16, 23, 2, 3], [13, 24, 2, 3], [10, 25, 2, 2]]); c.part(() => c.E(7, 36, 2, 3, "b"));
  c.R(10, 28, 4, 1, "1"); c.px(10, 27, "1"); c.px(13, 27, "1"); c.px(11, 31, "k"); c.px(12, 31, "k");
  c.pat("f", zig2("b", "d"));
  c.pat("f", (x, y) => (y >= 38 && y < 41 && (x + y) % 3 === 0 ? "d" : null));
  for (let x = 16; x < 36; x += 5) c.px(x, 41, "1");
  for (const [x, y] of [[14, 35], [24, 36], [34, 36]]) c.px(x, y, "g");
});
make("p01d-rooster-lizard-look-back", "Polished 1D, rooster-lizard walking, head turned back (candidate only).", (c) => {
  c.part(() => { c.L(14, 32, 8, 29, "f", 4); c.L(8, 29, 6, 23, "f", 3); c.P([[3, 22], [6, 15], [9, 22], [6, 24]], "b"); });
  c.pat("f", (x, y) => (x < 13 && (x + y) % 4 === 0 ? "d" : null));
  legs(c, [16, 21, 31, 36], 35, 9, "e");
  for (const x of [16, 21, 31, 36]) toes(c, x - 1, 43, 3, 2);
  c.part(() => c.E(26, 31, 13, 6, "f"));
  c.part(() => c.E(26, 34, 11, 3, "d")); for (let x = 17; x < 36; x += 3) c.px(x, 34, "c");
  c.part(() => c.E(37, 25, 4, 8, "f"));
  c.part(() => c.E(33, 15, 6, 5, "f"));
  c.part(() => c.P([[28, 14], [21, 17], [28, 19]], "d")); c.R(22, 17, 6, 1, "1");
  comb(c, [[31, 9, 2, 3], [34, 8, 2, 3], [37, 10, 2, 2]]); c.part(() => c.E(29, 21, 2, 3, "b"));
  eyeS(c, 31, 13, "d");
  crest(c, 17, 35, 26, 5);
  c.pat("f", zig2("b", "d"));
});
make("p01e-rooster-lizard-crowing-sit", "Polished 1E, rooster-lizard sitting up, crowing, tail a fan (candidate only).", (c) => {
  c.part(() => c.P([[14, 40], [2, 36], [1, 24], [6, 28], [8, 17], [14, 30], [19, 36]], "g"));
  for (const [x2, y2] of [[3, 27], [8, 22], [13, 32]]) c.L(15, 38, x2, y2, "i");
  for (const [x, y] of [[4, 31], [8, 26], [12, 33], [6, 22]]) c.px(x, y, "d");
  c.part(() => c.E(26, 35, 9, 9, "f"));
  c.part(() => c.E(26, 37, 6, 6, "d")); for (let y = 33; y < 43; y += 3) c.R(22, y, 8, 1, "c");
  c.part(() => c.E(19, 39, 6, 5, "f"));
  legs(c, [30], 34, 10, "f"); toes(c, 29, 43, 3, 2);
  c.part(() => c.L(29, 28, 34, 15, "f", 7));
  c.part(() => c.E(35, 11, 5, 4, "f"));
  c.part(() => c.P([[38, 9], [46, 2], [43, 12]], "d")); c.L(40, 9, 45, 3, "c");
  comb(c, [[31, 7, 2, 3], [34, 5, 2, 3]]); c.part(() => c.E(36, 17, 2, 3, "b"));
  eyeS(c, 32, 9, "d");
  c.pat("f", zig2("b", "d")); c.pat("g", zig("d", 4, 5));
});

// ---- 5 rabbit (vines), 5B and 5C
const rabbitVine = (c, a, b, per = 8, amp = 2) => vine(c, a[0], a[1], b[0], b[1], "f", "e", amp, per);
make("p05b-rabbit-antlers-front", "Polished 5B, rabbit with antlers sitting facing you, vines (candidate only).", (c) => {
  c.part(() => c.E(24, 36, 10, 9, "6"));
  c.part(() => c.E(24, 38, 5, 6, "a"));
  c.part(() => c.E(24, 21, 8, 7, "6"));
  c.part(() => c.P([[16, 18], [14, 4], [20, 6], [21, 16]], "6")); c.part(() => c.P([[32, 18], [34, 4], [28, 6], [27, 16]], "6"));
  c.L(17, 7, 17, 15, "k", 2); c.L(31, 7, 31, 15, "k", 2); c.px(18, 8, "b"); c.px(30, 8, "b");
  const ant = (x0, dir) => { c.L(x0, 14, x0 + 11 * dir, 6, "d", 2); c.L(x0 + 4 * dir, 9, x0 + 9 * dir, 10, "d"); c.L(x0 + 6 * dir, 8, x0 + 7 * dir, 2, "d"); c.L(x0 + 10 * dir, 6, x0 + 12 * dir, 2, "d"); c.px(x0 + 12 * dir, 2, "6"); c.px(x0 + 7 * dir, 2, "6"); };
  ant(21, -1); ant(27, 1);
  eyeB(c, 16, 18); eyeB(c, 27, 18);
  c.E(24, 25, 1.5, 1, "k"); c.px(24, 27, "1"); c.px(22, 25, "5"); c.px(26, 25, "5"); c.px(21, 24, "k"); c.px(27, 24, "k");
  c.R(18, 42, 5, 3, "a"); c.R(26, 42, 5, 3, "a"); toes(c, 19, 44, 2, 2); toes(c, 27, 44, 2, 2);
  rabbitVine(c, [15, 44], [17, 28], 7); rabbitVine(c, [33, 44], [31, 28], 7); rabbitVine(c, [17, 32], [31, 42], 8);
  for (const [x, y, p] of [[16, 30, "k"], [32, 31, "j"], [24, 40, "k"], [20, 36, "d"]]) c.E(x, y, 1.4, 1.4, p);
});
make("p05c-rabbit-leaf-ears", "Polished 5C, rabbit with huge leaf ears and a clear face, antlers, vines (candidate only).", (c) => {
  c.part(() => c.E(24, 40, 9, 6, "6"));
  c.part(() => c.E(24, 28, 9, 7, "6"));
  c.part(() => c.P([[16, 25], [9, 8], [12, 1], [20, 12], [22, 23]], "h")); c.part(() => c.P([[16, 24], [12, 9], [13, 5], [19, 13]], "g"));
  c.part(() => c.P([[32, 25], [39, 8], [36, 1], [28, 12], [26, 23]], "h")); c.part(() => c.P([[32, 24], [36, 9], [35, 5], [29, 13]], "g"));
  c.L(14, 22, 13, 7, "e"); c.L(34, 22, 35, 7, "e");
  for (let y = 9; y < 23; y += 3) { c.L(14, y + 1, 17, y - 1, "d"); c.L(34, y + 1, 31, y - 1, "d"); }
  c.L(22, 22, 20, 14, "d", 2); c.L(21, 17, 17, 14, "d"); c.L(26, 22, 28, 14, "d", 2); c.L(27, 17, 31, 14, "d"); c.px(17, 13, "6"); c.px(31, 13, "6"); c.px(20, 13, "6"); c.px(28, 13, "6");
  eyeB(c, 16, 25); eyeB(c, 28, 25);
  c.R(22, 29, 4, 2, "g"); c.px(23, 31, "1"); c.px(24, 31, "1"); c.px(25, 31, "1");
  for (const [x, y] of [[14, 30], [14, 31], [13, 29], [33, 30], [34, 31], [35, 29]]) c.px(x, y, "5");
  c.px(15, 29, "k"); c.px(32, 29, "k"); c.px(16, 29, "k"); c.px(31, 29, "k");
  c.R(17, 43, 5, 2, "k"); c.R(26, 43, 5, 2, "k"); toes(c, 18, 44, 2, 2); toes(c, 27, 44, 2, 2);
  vine(c, 14, 38, 34, 42, "f", "e", 2, 8); vine(c, 34, 36, 16, 43, "f", "e", 2, 6);
  for (const [x, y, p] of [[18, 37, "k"], [30, 40, "j"], [24, 37, "d"]]) c.E(x, y, 1.4, 1.4, p);
});

// ---- 8A butterfly-lion standing: bigger lion, structured wings
make("p08a-butterfly-lion-stand", "Polished 8A, butterfly-lion standing in profile, big lion, petal-veined wings (candidate only).", (c) => {
  const kite = (bx, by, a, len, w, col) => { const dx = Math.cos(a), dy = Math.sin(a), px = -dy, py = dx, m = 0.55; c.P([[bx, by], [bx + dx * len * m + px * w / 2, by + dy * len * m + py * w / 2], [bx + dx * len, by + dy * len], [bx + dx * len * m - px * w / 2, by + dy * len * m - py * w / 2]], col); };
  const fanP = (bx, by, angs, len, outer, inner, tip) => { for (const deg of angs) { const a = deg * Math.PI / 180; c.part(() => kite(bx, by, a, len, 11, outer)); kite(bx + Math.cos(a) * 3, by + Math.sin(a) * 3, a, len * 0.78, 5, inner); c.px(bx + Math.cos(a) * len * 0.62, by + Math.sin(a) * len * 0.62, tip); c.px(bx + Math.cos(a) * len * 0.4, by + Math.sin(a) * len * 0.4, tip); } };
  fanP(19, 31, [-160, -118, -80], 25, "j", "k", "d");
  fanP(26, 31, [-62, -30], 24, "h", "i", "d");
  petals(c, 15, 22, 5, 2, "d");
  c.part(() => { c.L(10, 35, 4, 31, "d", 3); c.E(3, 28, 3, 4, "c"); });
  legs(c, [12, 17, 27, 32], 36, 8, "d", "c", 4);
  for (const x of [12, 17, 27, 32]) toes(c, x, 44, 2, 2);
  c.part(() => c.E(22, 34, 13, 6, "d"));
  for (let x = 12; x < 33; x += 4) { c.px(x, 31, "c"); c.px(x + 2, 36, "c"); }
  c.part(() => c.E(38, 27, 8, 8, "c")); c.part(() => c.E(39, 29, 5.5, 6, "d"));
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; c.px(38 + Math.cos(a) * 7.5, 27 + Math.sin(a) * 7.5, i % 2 ? "b" : "d"); }
  c.part(() => c.P([[33, 21], [34, 17], [38, 20]], "d"));
  eyeS(c, 40, 26, "b"); c.E(43, 31, 1.5, 1, "b"); c.px(41, 33, "1"); c.px(43, 33, "1"); c.R(40, 34, 4, 1, "1");
  c.px(38, 31, "k");
});

// ---- 12 goat with a fish tail (waves): tan face and legs so it reads as a goat
const goatHorn = (c, pts) => { for (let i = 0; i + 1 < pts.length; i++) c.L(...pts[i], ...pts[i + 1], "d", 3); for (const [x, y] of pts) c.px(x, y + 1, "c"); };
make("p12b-goat-fish-tail-front", "Polished 12B, goat facing you, curved horns, beard, fish tail with scales (candidate only).", (c) => {
  c.part(() => { c.L(33, 42, 38, 38, "g", 4); c.L(38, 38, 40, 30, "g", 4); c.P([[40, 30], [34, 20], [40, 17], [43, 11], [46, 17], [47, 20]], "i"); });
  c.pat("g", (x, y) => ((x + y) % 4 === 0 ? "i" : null));
  for (const [x2, y2] of [[36, 20], [41, 15], [45, 19]]) c.L(40, 29, x2, y2, "g");
  c.part(() => c.E(23, 33, 9, 11, "6"));
  legs(c, [18, 25], 40, 5, "9", "7", 3);
  c.part(() => c.E(23, 17, 6, 7, "6"));
  c.part(() => c.E(23, 21, 4, 4, "9"));
  c.part(() => c.P([[17, 14], [10, 15], [13, 20], [17, 18]], "9")); c.part(() => c.P([[29, 14], [36, 15], [33, 20], [29, 18]], "9"));
  goatHorn(c, [[18, 11], [14, 6], [14, 1]]); goatHorn(c, [[28, 11], [32, 6], [32, 1]]);
  c.part(() => c.P([[21, 25], [23, 32], [25, 25]], "9")); c.px(23, 28, "7");
  eyeS(c, 17, 15, "d"); eyeS(c, 24, 15, "d"); c.px(18, 16, "1"); c.px(25, 16, "1"); c.px(17, 16, "d"); c.px(19, 16, "d");
  c.E(23, 21, 1.5, 1, "k"); c.px(22, 22, "1"); c.px(24, 22, "1");
  c.pat("6", wave("g", 8, 1.6, 6)); c.pat("6", (x, y) => (y > 30 && (x + y) % 9 === 0 ? "h" : null));
});
make("p12c-goat-fish-tail-asleep", "Polished 12C, goat asleep with horns, beard and a scaled fish tail round its feet (candidate only).", (c) => {
  c.part(() => { c.L(8, 40, 18, 44, "g", 3); c.L(18, 44, 34, 44, "g", 3); c.P([[33, 44], [38, 37], [46, 37], [43, 41], [46, 45], [38, 45]], "i"); });
  c.pat("g", (x, y) => ((x + y) % 4 === 0 ? "i" : null));
  for (const [x2, y2] of [[44, 38], [44, 41], [44, 44]]) c.L(36, 42, x2, y2, "g");
  c.part(() => c.E(21, 35, 14, 8, "6"));
  c.part(() => c.E(35, 34, 6, 6, "9")); c.part(() => c.E(41, 37, 4, 3, "9"));
  c.part(() => c.P([[30, 30], [24, 33], [29, 35]], "9")); // ear laid back
  goatHorn(c, [[34, 29], [30, 22], [24, 20], [19, 24]]); goatHorn(c, [[37, 29], [38, 23]]);
  c.part(() => c.P([[40, 39], [42, 44], [43, 39]], "9")); c.px(42, 41, "7");
  c.R(34, 33, 4, 1, "1"); c.px(34, 34, "1"); c.px(37, 34, "1"); c.px(44, 36, "1"); c.px(43, 35, "k");
  c.R(28, 41, 5, 3, "9"); c.R(28, 43, 5, 1, "7");
  c.pat("6", wave("g", 8, 1.6, 6)); c.pat("6", (x, y) => (y > 36 && (x + y) % 8 === 0 ? "h" : null));
  for (const [x, y] of [[10, 33], [14, 31], [19, 31], [25, 32]]) c.px(x, y, "j");
});

// ---- 18 dog: painted coat
const patch = (c, x, y, rx, ry, col, dotcol = "6") => { c.E(x, y, rx, ry, col); for (let i = 0; i < 14; i++) { const a = i * Math.PI * 2 / 14; c.px(x + Math.cos(a) * (rx + 1.3), y + Math.sin(a) * (ry + 1.3), dotcol); } };
const collar = (c, pts) => { for (const [x, y] of pts) { c.px(x, y, "j"); } };
make("p18c-dog-play-bow", "Polished 18C, dog in a play bow, painted coat (candidate only).", (c) => {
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
make("p18d-dog-howl", "Polished 18D, dog sitting up and howling, painted coat (candidate only).", (c) => {
  c.part(() => { c.L(12, 41, 4, 38, "c", 4); c.L(4, 38, 3, 31, "c", 3); c.L(3, 31, 5, 26, "c", 2); });
  for (const [x, y] of [[8, 39], [4, 35], [3, 31], [4, 28]]) c.px(x, y, "b");
  c.part(() => c.E(19, 36, 9, 8, "c"));
  c.part(() => c.E(15, 41, 7, 3, "c")); toes(c, 10, 44, 3, 2);
  c.part(() => { c.R(26, 33, 4, 11, "c"); c.R(25, 43, 6, 2, "a"); }); toes(c, 26, 44, 3, 2); c.R(26, 37, 4, 1, "b"); c.R(26, 40, 4, 1, "b");
  c.part(() => c.L(27, 30, 33, 19, "c", 6));
  c.R(29, 24, 6, 1, "j"); for (const x of [30, 32, 34]) c.px(x, 24, "d");
  c.part(() => c.E(34, 14, 5, 4, "c"));
  c.part(() => c.P([[37, 14], [46, 8], [44, 16]], "a")); c.px(46, 8, "1"); c.px(45, 8, "1"); c.R(38, 15, 6, 1, "6");
  c.part(() => c.P([[29, 15], [29, 7], [34, 12]], "8")); c.px(30, 11, "k");
  eyeS(c, 32, 11, "b"); c.px(33, 12, "6");
  patch(c, 17, 36, 4, 4, "k"); patch(c, 23, 33, 2, 2, "d", "k");
  dots(c, [[22, 38], [13, 38], [19, 41], [26, 29], [29, 27], [10, 35], [14, 33], [23, 36], [20, 31]], "d");
});
make("p18e-dog-trot-look-back", "Polished 18E, dog trotting with its head turned back, painted coat (candidate only).", (c) => {
  c.part(() => { c.L(14, 30, 9, 24, "c", 3); c.L(9, 24, 10, 17, "c", 3); });
  for (const [x, y] of [[12, 28], [10, 24], [10, 21], [10, 18]]) c.px(x, y, "b"); c.E(10, 15, 2, 3, "a");
  legs(c, [15, 19, 29, 34], 34, 10, "c", "a");
  for (const x of [15, 19, 29, 34]) { c.R(x, 38, 3, 1, "b"); toes(c, x - 1, 44, 3, 2); }
  c.part(() => c.E(24, 31, 12, 6, "c"));
  c.part(() => c.L(34, 28, 34, 20, "c", 6));
  c.R(31, 25, 6, 1, "j"); for (const x of [32, 34, 36]) c.px(x, 25, "d");
  c.part(() => c.E(31, 15, 6, 5, "c")); c.part(() => c.E(25, 17, 4, 3, "a")); c.px(22, 16, "1"); c.px(23, 16, "1"); c.R(24, 19, 4, 1, "6");
  c.part(() => c.P([[32, 10], [38, 8], [37, 18]], "8")); c.px(35, 12, "k");
  eyeS(c, 29, 13, "b");
  patch(c, 20, 30, 4, 3, "k"); patch(c, 29, 32, 2.5, 2.5, "d", "k");
  dots(c, [[14, 31], [24, 27], [26, 34], [17, 34], [34, 24], [33, 30], [12, 30], [22, 34], [25, 30]], "d");
});
console.log(out.length, "sprites written");
