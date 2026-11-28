// Throwaway generator for the issue 203 POLISHED round 2 close-ups: S2A dragon-cat curl, S9A coil dragon, a snake from the shape of S9B, and a howler (H2A sitting body, H4A colour and tail).
// Run: node art/options/alebrije/gen-polished2.mjs  It writes ordinary 48x48 .sprite files (p2-*.sprite; palette keys only). The options page reads those, not this script.
// Same shading and ink method as gen-polished.mjs (issue 198); shapes start from gen-sleepers.mjs (issue 202).
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const N = 48;

const RAMP = { 4: { d: "3", l: "5" }, 5: { d: "4", l: "6" }, 3: { d: "2" }, f: { d: "e", l: "d" }, c: { d: "b", l: "d" }, d: { d: "c", l: "6" }, g: { d: "h", l: "i" }, h: { d: "j", l: "i" }, j: { d: "3", l: "k" }, 6: { d: "5" }, b: { d: "7", l: "c" }, k: { d: "b", l: "6" }, a: { d: "9", l: "6" }, i: { d: "g", l: "6" }, 8: { d: "7", l: "9" }, 9: { d: "8", l: "a" } };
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
C.prototype.flip = function () { for (const r of this.g) r.reverse(); };
// Catmull-Rom sampled path through pts
const curve = (pts, per = 8) => { const out = []; const P = [pts[0], ...pts, pts[pts.length - 1]]; for (let i = 1; i < P.length - 2; i++) for (let k = 0; k < per; k++) { const t = k / per, t2 = t * t, t3 = t2 * t; const f = (a, b, c2, d) => 0.5 * ((2 * b) + (-a + c2) * t + (2 * a - 5 * b + 4 * c2 - d) * t2 + (-a + 3 * b - 3 * c2 + d) * t3); out.push([f(P[i - 1][0], P[i][0], P[i + 1][0], P[i + 2][0]), f(P[i - 1][1], P[i][1], P[i + 1][1], P[i + 2][1])]); } out.push(pts[pts.length - 1]); return out; };
// a tapering tube along pts; colFn(i, n) picks the colour of sample i; chunk > 0 makes each run of `chunk` samples its own inked part
const tube = (c, pts, r0, r1, colFn, chunk = 0, smooth = true) => {
  const s = smooth ? curve(pts, 6) : pts; const n = s.length;
  const draw = (a, b) => { for (let i = a; i < b; i++) { const r = r0 + (r1 - r0) * i / (n - 1); c.E(s[i][0], s[i][1], r, r, typeof colFn === "function" ? colFn(i, n) : colFn); } };
  if (!chunk) { c.part(() => draw(0, n)); return s; }
  for (let a = 0; a < n; a += chunk) c.part(() => draw(a, Math.min(n, a + chunk + 1)));
  return s;
};
const ring = (cx, cy, r, a0, a1, k = 24) => Array.from({ length: k + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / k) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const closedEye = (c, x, y, w = 3) => { c.R(x, y, w, 1, "1"); c.px(x - 1, y - 1, "1"); c.px(x + w, y - 1, "1"); };
const gill = (c, x1, y1, x2, y2, col = "b", tip = "c") => { c.L(x1, y1, x2, y2, col, 2); const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; for (let t = 0.3; t < 1; t += 0.22) for (const s of [-1, 1]) { const bx = x1 + dx * t, by = y1 + dy * t; c.L(bx, by, bx + nx * s * 3 + dx / L, by + ny * s * 3 + dy / L, col); } c.E(x2, y2, 1.2, 1.2, tip); };
const spikesOnEllipse = (c, cx, cy, rx, ry, xa, xb, step, h, col) => { for (let x = xa; x <= xb; x += step) { const t = (x - cx) / rx; if (Math.abs(t) >= 1) continue; const y = cy - ry * Math.sqrt(1 - t * t) + 1; c.part(() => c.P([[x, y], [x + step / 2, y - h], [x + step, y + .5]], col)); } };
const bbox = (c) => c; // placeholder
// ============ howlers. hhead: a canine head whose muzzle points along d degrees (screen coords, -90 = straight up); v+ is the throat side.
const hhead = (c, x, y, d, o) => {
  const a = d * Math.PI / 180, T = ([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)];
  const L = o.len ?? 11, col = o.col, muz = o.muz ?? col;
  c.part(() => c.P([[0, 1.5], [L - 3, 6], [L - 3, 7.6], [-1, 6]].map(T), muz)); // lower jaw, dropped open
  c.part(() => c.E(...T([0, 0]), o.sk ?? 5, o.sk ?? 5, col));
  c.part(() => c.P([[0, -3], [L, -2.4], [L + .6, -.4], [L - 1, .8], [0, 2.6]].map(T), muz)); // upper jaw, long and narrow
  c.P([[2, 1.8], [L - 2, .9], [L - 3.5, 5], [1, 3.6]].map(T), "7"); // dark open mouth
  const [nx, ny] = T([L, -1.6]); c.R(Math.round(nx) - 1, Math.round(ny) - 1, 2, 2, "1");
  const [ex, ey] = T([1, -2.5]); c.px(ex, ey, "1"); c.px(ex - 1, ey + 1, "1");
  if (o.ear) c.part(() => c.P([[-1, -3], [-8, -9], [3, -4.2]].map(T), o.ear));
  if (o.ear2) c.part(() => c.P([[-2.5, 1.5], [-10, -2], [-.5, -2.5]].map(T), o.ear2));
};
// standing profile, facing right, back arched, neck rising to a raised muzzle
const standHowl = (c, o) => {
  const body = o.body, leg = o.leg ?? body;
  tube(c, [[9, 34], [3, 29], [2, 22]], 2.6, 1.6, o.tail ?? body); if (o.tailTip) c.part(() => c.E(2, 21, 2.4, 3, o.tailTip));
  for (const x of [13, 18, 29, 34]) c.part(() => { c.R(x, 36, 3, 8, leg); c.R(x - 1, 43, 5, 2, o.paw ?? leg); });
  c.part(() => c.E(23, 34, 14, 7, body));
  c.part(() => c.E(30, 31, 6, 7, o.chest ?? body));
  tube(c, [[29, 30], [33, 25], [33, 20], [32, 17]], 5, 4.4, body, 0, true);
  hhead(c, 33, 15, o.d ?? -60, { len: o.len ?? 10, col: body, ear: o.ear, muz: o.muz });
  o.paint?.(c);
};

// ============ P2-A: S2A dragon-cat curled round its tail, polished
make("p2-s2a-dragon-cat-curl", "Polished S2A, dragon-cat curled up asleep, banded tail ringed round the front (issue 203 polished close-up, candidate only).", (c) => {
  c.part(() => c.E(24, 31, 17, 10, "g"));
  spikesOnEllipse(c, 24, 31, 17, 10, 12, 38, 4, 5, "b");
  for (let x = 14; x <= 36; x += 4) { const t = (x + 2 - 24) / 17; if (Math.abs(t) < 1) c.px(x + 2, 31 - 10 * Math.sqrt(1 - t * t) - 3, "d"); }
  c.part(() => c.E(32, 35, 6, 5, "g"));
  c.part(() => c.P([[17, 24], [25, 14], [34, 22], [31, 28]], "j"));
  for (const [x1, y1, x2, y2] of [[20, 24, 26, 16], [24, 25, 30, 18], [28, 26, 33, 21]]) c.L(x1, y1, x2, y2, "k");
  c.L(22, 15, 22, 18, "k"); c.px(26, 14, "6");
  c.pat("g", (x, y) => ((x + y) % 7 < 2 && y > 22 ? "d" : null));
  tube(c, [[39, 33], [36, 41], [25, 44], [15, 42]], 3.5, 2.2, (i) => (i % 12 < 6 ? "d" : "b"), 6);
  // dots on the tail bands
  const tl = curve([[39, 33], [36, 41], [25, 44], [15, 42]], 6); tl.forEach(([x, y], i) => { if (i % 12 === 3) c.px(x, y, "b"); if (i % 12 === 9) c.px(x, y, "d"); });
  c.part(() => c.P([[17, 38], [9, 42], [17, 47]], "b")); c.L(16, 40, 12, 43, "d"); c.px(14, 44, "k");
  c.part(() => c.E(11, 33, 7, 6, "g"));
  c.part(() => c.E(6, 36, 4, 3, "g"));
  c.part(() => c.E(15, 40, 3, 1.6, "g"));
  c.part(() => c.P([[9, 29], [9, 21], [14, 27]], "g")); c.px(10, 25, "k"); c.px(10, 26, "k"); c.px(11, 27, "k");
  c.part(() => c.P([[13, 28], [18, 20], [19, 28]], "d")); c.px(17, 24, "k"); c.px(17, 25, "k");
  closedEye(c, 9, 33); c.px(7, 32, "1"); c.R(12, 35, 2, 1, "k"); c.px(2, 35, "6"); c.px(1, 36, "6"); c.px(3, 36, "k"); c.L(14, 36, 17, 38, "d");
});

// ============ P2-B: S9A coil dragon, polished
make("p2-s9a-coil-dragon-stack", "Polished S9A, long dragon in a stacked coil, tiny horned head resting on the top ring (issue 203 polished close-up, candidate only).", (c) => {
  tube(c, [[40, 41], [44, 37], [46, 31]], 2.6, 1, "g"); c.part(() => c.P([[44, 31], [46, 25], [49, 31]], "b")); c.px(46, 28, "d");
  const rings = [[38, 19], [30, 15], [23, 11]];
  for (const [y, rx] of rings) {
    c.part(() => c.E(24, y, rx, 5.6, "g"));
    c.pat("g", (x, yy) => { const dy = yy - y; if (Math.abs(dy) > 6 || Math.abs(x - 24) > rx) return null; if (dy >= 4) return "a"; if (Math.floor(x / 3) % 2 === 0 && (x + yy) % 6 < 3) return "d"; return null; });
    for (let x = 24 - rx + 3; x < 24 + rx - 2; x += 3) { const dd = ((x - 24) / rx); const yy = y + 5.6 * Math.sqrt(Math.max(0, 1 - dd * dd)) - 2; c.px(x, yy, "8"); }
  }
  c.part(() => c.E(17, 18, 5, 4, "g")); c.part(() => c.E(12, 20.5, 3.4, 2.2, "g"));
  c.part(() => c.P([[15, 16], [12, 8], [19, 14]], "b")); c.part(() => c.P([[19, 15], [25, 8], [25, 17]], "b")); c.px(13, 10, "d"); c.px(24, 10, "d");
  closedEye(c, 15, 18, 3); c.px(10, 20, "1"); c.px(9, 21, "k"); c.R(12, 22, 4, 1, "a"); c.px(18, 15, "d"); c.px(19, 16, "d");
  c.px(8, 22, "k"); c.px(7, 23, "k"); c.px(6, 24, "k");
});

// ============ P2-C: a snake alebrije from the shape of S9B (flat spiral from above, head resting in the middle): own colours and pattern
make("p2-snake-spiral", "Polished snake alebrije from the shape of S9B, coiled in a flat spiral seen from above, head resting in the middle, tangerine with plum diamonds (issue 203 polished close-up, candidate only).", (c) => {
  const K = 120, turns = 1.8, path = [];
  for (let i = 0; i <= K; i++) { const t = i / K, a = Math.PI * 2 * turns * t + 0.5, r = 21 - 13.5 * t; path.push([24 + r * Math.cos(a), 24 + r * Math.sin(a), 1.3 + 1.7 * Math.min(1, t * 1.5)]); }
  const len = [0]; for (let i = 1; i <= K; i++) len.push(len[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  c.part(() => { for (const [x, y, r] of path) c.E(x, y, r, r, "c"); });
  for (let L = 4; L < len[K - 9]; L += 8.5) {
    let i = 1; while (i < K && len[i] < L) i++;
    const [x, y, w] = path[i], dx = path[i + 1][0] - path[i - 1][0], dy = path[i + 1][1] - path[i - 1][1], D = Math.hypot(dx, dy), tx = dx / D, ty = dy / D, nx = -ty, ny = tx;
    const dia = (hl, hw, col) => c.P([[x + tx * hl, y + ty * hl], [x + nx * hw, y + ny * hw], [x - tx * hl, y - ty * hl], [x - nx * hw, y - ny * hw]], col);
    dia(4.0, w * 0.9, "j"); dia(1.6, w * 0.35, "k");
  }
  const [tx, ty] = path[0];
  c.part(() => c.E(tx, ty, 2.3, 2.3, "d")); c.px(tx - 1, ty - 1, "6");
  const hx = 24, hy = 23;
  c.part(() => c.P([[hx - 9, hy - 3], [hx - 5, hy - 8], [hx + 5, hy - 8], [hx + 9, hy - 3], [hx + 6, hy + 4], [hx + 3, hy + 8], [hx - 3, hy + 8], [hx - 6, hy + 4]], "j"));
  for (const [dx, dy] of [[0, -6], [-1, -5], [1, -5], [-2, -4], [2, -4], [0, -3]]) c.px(hx + dx, hy + dy, "d");
  for (const sx of [-1, 1]) { c.R(hx + sx * 5 - 1, hy - 3, 3, 1, "1"); c.px(hx + sx * 5 - 2 * (sx < 0 ? -1 : 1) + (sx < 0 ? -2 : 2), hy - 2, "1"); c.R(hx + sx * 5 - 1, hy - 4, 3, 1, "k"); c.px(hx + sx * 6, hy + 1, "k"); c.px(hx + sx * 5, hy + 2, "k"); }
  c.px(hx - 1, hy + 6, "1"); c.px(hx + 1, hy + 6, "1"); c.px(hx - 2, hy + 3, "k"); c.px(hx + 2, hy + 3, "k");
  c.L(hx, hy + 8, hx, hy + 11, "b"); c.px(hx - 1, hy + 12, "b"); c.px(hx + 1, hy + 12, "b");
});

// ============ P2-D: howler: the SITTING body of H2A (wolf), the colour and tail of H4A (xolo: plum, blush muzzle, butter stripes, brick paws, long thin tail)
make("p2-howler-sit-xolo", "Polished howler, the sitting body of the H2A wolf in the plum and blush coat of the H4A xolo with its long thin tail, muzzle straight up (issue 203 polished close-up, candidate only).", (c) => {
  const body = "j";
  // long thin tail, laid along the ground and flicking up at the tip
  tube(c, [[13, 42], [6, 44], [2, 39], [2, 31], [5, 25]], 2.6, 1.1, body);
  const tp = curve([[13, 42], [6, 44], [2, 39], [2, 31], [5, 25]], 6); tp.forEach(([x, y], i) => { if (i % 8 < 3 && i > 3 && i < tp.length - 4) c.px(x, y, "d"); });
  c.part(() => c.E(19, 36, 9, 9, body));
  c.part(() => c.E(15, 42, 7, 3, body));
  c.part(() => { c.R(31, 28, 5, 16, body); c.R(30, 43, 7, 2, "b"); });
  c.part(() => c.E(29, 32, 7, 9, body));
  tube(c, [[27, 30], [33, 25], [33, 21], [31, 18]], 5, 4.4, body, 0, true);
  hhead(c, 31, 16, -72, { len: 12, col: body, ear: "j", muz: "k" });
  // coat: butter diagonal stripes, plum marks, blush marigolds
  c.pat("j", (x, y) => ((x + y) % 8 < 2 && y > 26 ? "d" : null));
  c.pat("j", (x, y) => ((x + y) % 8 < 2 && y <= 26 && x > 26 && y > 14 ? "d" : null));
  flower(c, 18, 36, "k", "b"); flower(c, 29, 33, "k", "b");
  c.L(13, 29, 16, 30, "k");
  // haunch line and paw toes
  c.L(12, 40, 17, 33, "3"); c.L(17, 33, 23, 33, "3");
  for (const x of [8, 12, 16]) c.px(x, 44, "1");
  for (const x of [32, 34]) c.px(x, 44, "1");
  c.px(34, 38, "3"); c.px(34, 34, "3");
});
