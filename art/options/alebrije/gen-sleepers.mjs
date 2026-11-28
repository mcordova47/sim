// Throwaway generator for the issue 202 rough close-up drafts: sleeping alebrijes (S1 to S4, S9) and howlers (H1 to H3).
// Run: node art/options/alebrije/gen-sleepers.mjs  It writes ordinary 48x48 .sprite text files next to itself (s*.sprite, h*.sprite; palette keys only).
// The options page reads those files, not this script. Rough drafts: flat colour blocks, a silhouette and one painted pattern.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const N = 48;

class C {
  constructor() { this.g = Array.from({ length: N }, () => Array(N).fill(".")); this.set = null; }
  px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= N || y >= N) return; this.g[y][x] = c; if (this.set) this.set.add(y * N + x); }
  get(x, y) { return x < 0 || y < 0 || x >= N || y >= N ? "." : this.g[y][x]; }
  R(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c); }
  E(cx, cy, rx, ry, c) { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / (rx + .3)) ** 2 + ((y - cy) / (ry + .3)) ** 2 <= 1) this.px(x, y, c); }
  P(pts, c) { const ys = pts.map((p) => p[1]); for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) { const xs = []; for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length]; if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) xs.push(x1 + (y - y1) / (y2 - y1) * (x2 - x1)); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) this.px(x, y, c); } }
  L(x1, y1, x2, y2, c, w = 1) { const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1); for (let i = 0; i <= n; i++) { const x = x1 + (x2 - x1) * i / n, y = y1 + (y2 - y1) * i / n; if (w <= 1) this.px(x, y, c); else this.E(x, y, (w - 1) / 2, (w - 1) / 2, c); } }
  begin() { this.set = new Set(); }
  end() { const s = this.set; this.set = null; const ink = []; for (const k of s) { const x = k % N, y = (k / N) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (!s.has(ny * N + nx) && this.get(nx, ny) !== ".") { ink.push([x, y]); break; } } } for (const [x, y] of ink) this.g[y][x] = "1"; }
  part(fn) { this.begin(); fn(); this.end(); }
  pat(base, fn) { const snap = this.g.map((r) => r.slice()); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (snap[y][x] === base) { const c = fn(x, y); if (c) this.g[y][x] = c; } }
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

// ============ 1 axolotl-cat lying flat (spots), feathery gills
make("s1a-axolotl-cat-flat", "Draft S1A, axolotl-cat lying flat in profile, chin on its paws, gills fanned up (issue 202 rough close-up, candidate only).", (c) => {
  tube(c, [[28, 38], [36, 40], [41, 38], [46, 33]], 5.5, 1.5, "k");
  c.part(() => c.E(23, 37, 13, 6, "k"));
  c.part(() => c.E(33, 42, 5, 2.5, "k"));
  c.part(() => c.E(11, 37, 8, 6, "k"));
  c.part(() => c.E(14, 42, 7, 2.5, "k"));
  for (const [x, y, x2, y2] of [[15, 32, 11, 18], [18, 32, 19, 17], [21, 33, 27, 20]]) c.part(() => gill(c, x, y, x2, y2));
  c.part(() => c.P([[4, 33], [4, 27], [9, 31]], "k")); c.part(() => c.P([[9, 31], [11, 26], [14, 32]], "k"));
  c.px(5, 30, "b"); c.px(11, 29, "b");
  closedEye(c, 7, 36); c.px(2, 38, "b"); c.L(3, 40, 9, 41, "1");
  c.pat("k", (x, y) => (y > 34 && (x * 3 + y * 5) % 17 === 0 ? "c" : null));
  flower(c, 20, 35, "c", "d"); flower(c, 28, 38, "c", "d"); flower(c, 36, 40, "c", "d");
});
make("s1b-axolotl-cat-top", "Draft S1B, axolotl-cat lying flat seen from above, legs splayed, a feathery gill fan each side of the head.", (c) => {
  tube(c, [[24, 36], [23, 43], [29, 46], [37, 43]], 4.5, 1.5, "k");
  for (const sx of [-1, 1]) {
    const X = (x) => 24 + sx * x;
    tube(c, [[X(6), 22], [X(13), 24], [X(17), 22]], 2.5, 3, "k", 0, false);
    tube(c, [[X(6), 36], [X(12), 38], [X(15), 41]], 2.5, 3, "k", 0, false);
  }
  c.part(() => c.E(24, 29, 8, 13, "k"));
  c.part(() => c.E(24, 12, 8, 6, "k"));
  for (const sx of [-1, 1]) { const X = (x) => 24 + sx * x; c.part(() => c.P([[X(7), 8], [X(7), 2], [X(2), 6]], "k")); c.px(X(6), 5, "b"); for (const [y2, x2] of [[5, 18], [11, 21], [17, 18]]) c.part(() => gill(c, X(8), 12, X(x2), y2)); }
  closedEye(c, 17, 11); closedEye(c, 28, 11); c.px(24, 14, "b"); c.L(21, 16, 27, 16, "1");
  flower(c, 24, 24, "c", "d"); flower(c, 20, 32, "c", "d"); flower(c, 28, 32, "c", "d"); flower(c, 24, 38, "c", "d");
});

// ============ 2 dragon-cat curled round its own tail (stripes)
const dragonCatSpikes = (c, cx, cy, rx, ry, a, b) => spikesOnEllipse(c, cx, cy, rx, ry, a, b, 4, 5, "b");
make("s2a-dragon-cat-curl", "Draft S2A, dragon-cat curled up, its banded tail ringed round the front with an arrow tip by the chin.", (c) => {
  c.part(() => c.E(24, 31, 17, 10, "g"));
  dragonCatSpikes(c, 24, 31, 17, 10, 12, 38);
  c.part(() => c.E(32, 35, 6, 5, "g"));
  c.part(() => c.P([[17, 24], [25, 14], [34, 22], [31, 28]], "j")); c.L(20, 24, 26, 17, "i"); c.L(24, 25, 29, 19, "i"); c.L(28, 26, 32, 22, "i");
  c.pat("g", stripe("d", 2, 7));
  tube(c, [[39, 33], [36, 41], [25, 44], [15, 42]], 3.4, 2, (i) => (i % 10 < 5 ? "d" : "b"));
  c.part(() => c.P([[17, 38], [10, 42], [17, 46]], "b"));
  c.part(() => c.E(11, 33, 7, 6, "g"));
  c.part(() => c.E(6, 36, 4, 3, "g"));
  c.part(() => c.P([[9, 29], [9, 21], [14, 27]], "g")); c.part(() => c.P([[13, 28], [17, 21], [18, 28]], "d"));
  closedEye(c, 9, 33); c.px(3, 36, "b"); c.L(14, 36, 17, 38, "d");
});
make("s2b-dragon-cat-loop", "Draft S2B, dragon-cat stretched out on its side, head on its paws, the tail looped into a ring behind it.", (c) => {
  c.part(() => c.E(19, 36, 14, 6, "g"));
  c.part(() => c.E(30, 41, 5, 2.5, "g"));
  tube(c, [[31, 36], [36, 28], [43, 25], [45, 32], [40, 36], [34, 32]], 2.6, 2.2, (i) => (i % 10 < 5 ? "d" : "b"));
  c.part(() => c.P([[31, 28], [36, 23], [34, 31]], "b"));
  c.part(() => c.E(11, 37, 7, 5.5, "g"));
  c.part(() => c.E(13, 42, 7, 2.5, "g"));
  spikesOnEllipse(c, 19, 36, 14, 6, 12, 30, 4, 4, "b");
  c.part(() => c.P([[11, 33], [11, 26], [16, 31]], "g")); c.part(() => c.P([[6, 33], [4, 26], [10, 32]], "d"));
  c.part(() => c.P([[14, 31], [22, 22], [30, 31]], "j")); c.L(17, 30, 22, 24, "i"); c.L(22, 30, 26, 25, "i");
  c.pat("g", stripe("d", 2, 7));
  closedEye(c, 8, 36); c.px(5, 39, "b");
});

// ============ 3 armadillo-lizard, banded ball (bands + dots)
const bandCols = ["c", "d", "b", "g", "d", "c", "h"];
const bandBall = (c, cx, cy, R, clipY, k = 0.6, w = 6) => {
  c.part(() => { for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) { if (y > clipY) continue; if (((x - cx) / R) ** 2 + ((y - cy) / R) ** 2 > 1) continue; const u = (x - cx) + R + k * (y - cy) ** 2 / R; const b = Math.floor(u / w); c.px(x, y, bandCols[b % bandCols.length]); if (Math.floor(u) % w === 0) c.px(x, y, "1"); else if (Math.floor(u) % w === Math.floor(w / 2) && (y % 5 === 0)) c.px(x, y, "6"); } });
};
make("s3a-armadillo-lizard-ball", "Draft S3A, armadillo-lizard rolled into a ball of painted bands, snout and lizard tail peeking out at the base.", (c) => {
  tube(c, [[33, 41], [41, 43], [45, 37], [41, 33]], 3.4, 1.5, "f");
  for (const [x, y] of [[36, 43], [41, 42], [44, 38]]) c.part(() => c.P([[x - 1, y], [x, y - 4], [x + 2, y]], "e"));
  bandBall(c, 23, 28, 15, 99);
  c.part(() => c.E(9, 41, 5, 3.5, "f")); c.part(() => c.E(5, 43, 3, 2, "f"));
  closedEye(c, 8, 40, 2); c.px(3, 43, "1");
  c.part(() => c.P([[11, 43], [14, 46], [17, 43]], "d"));
});
make("s3b-armadillo-lizard-dome", "Draft S3B, armadillo-lizard asleep as a low banded dome, snout tucked at the front, the lizard tail laid round the back.", (c) => {
  tube(c, [[38, 41], [44, 42], [46, 36], [42, 33]], 3.4, 1.5, "f");
  for (const [x, y] of [[40, 42], [45, 40], [45, 35]]) c.part(() => c.P([[x - 1, y], [x, y - 3], [x + 2, y]], "e"));
  c.part(() => { for (let y = 20; y <= 44; y++) for (let x = 6; x <= 42; x++) { const t = ((x - 24) / 18) ** 2 + ((y - 44) / 24) ** 2; if (t > 1) continue; const u = (x - 6) + 0.5 * (y - 44) ** 2 / 24; const b = Math.floor(u / 6); c.px(x, y, bandCols[b % bandCols.length]); if (Math.floor(u) % 6 === 0) c.px(x, y, "1"); else if (Math.floor(u) % 6 === 3 && y % 5 === 0) c.px(x, y, "6"); } });
  c.part(() => c.E(7, 41, 5, 3.5, "f")); c.part(() => c.E(4, 43, 3, 2, "f"));
  closedEye(c, 6, 40, 2); c.px(1, 43, "1");
  c.part(() => c.E(13, 45, 3, 1.5, "d"));
});

// ============ 4 xolo-style hairless dog, painted coat (flowers + stripes)
const xoloBase = "4";
const xoloPaint = (c) => { c.pat(xoloBase, (x, y) => ((x + y) % 9 < 2 ? "b" : null)); };
make("s4a-xolo-curl", "Draft S4A, hairless xolo-style dog curled in a ring, big bat ears up, a painted coat of brick stripes and marigolds.", (c) => {
  const s = ring(24, 31, 9, 170, 500, 28);
  tube(c, s, 5.8, 3, xoloBase, 0, false);
  c.part(() => c.E(15, 34, 6.5, 5.5, xoloBase)); c.part(() => c.E(19, 40, 4, 3, xoloBase));
  c.part(() => c.P([[8, 30], [3, 17], [14, 27]], xoloBase)); c.part(() => c.P([[12, 28], [17, 16], [19, 27]], xoloBase));
  c.P([[8, 27], [5, 20], [11, 26]], "k"); c.P([[14, 26], [16, 20], [17, 26]], "k");
  xoloPaint(c);
  flower(c, 30, 21, "d", "c"); flower(c, 36, 30, "d", "c"); flower(c, 28, 42, "d", "c");
  closedEye(c, 11, 34); c.E(18, 43, 1.5, 1.2, "1");
});
make("s4b-xolo-loaf", "Draft S4B, hairless xolo-style dog lying as a loaf, chin on its paws, bat ears up, tail wrapped round the rump.", (c) => {
  tube(c, [[36, 42], [44, 41], [45, 34]], 2.4, 1.2, xoloBase);
  c.part(() => c.E(27, 36, 14, 9, xoloBase));
  c.part(() => c.E(15, 42, 9, 3, xoloBase));
  c.part(() => c.E(11, 36, 7, 6, xoloBase)); c.part(() => c.E(6, 40, 4, 2.5, xoloBase));
  c.part(() => c.P([[7, 32], [4, 19], [13, 30]], xoloBase)); c.part(() => c.P([[12, 31], [17, 19], [19, 31]], xoloBase));
  c.P([[7, 29], [5, 22], [11, 29]], "k"); c.P([[14, 29], [16, 22], [17, 29]], "k");
  xoloPaint(c);
  flower(c, 24, 33, "d", "c"); flower(c, 33, 38, "d", "c");
  closedEye(c, 9, 36); c.px(2, 39, "1");
});

// ============ 9 long dragon coiled, tiny head on its coils (bands)
make("s9a-coil-dragon-stack", "Draft S9A, long dragon in a stacked coil, a tiny horned head resting on the top ring, the tail tip out at one side.", (c) => {
  tube(c, [[40, 41], [44, 37], [46, 31]], 2.4, 1, "g"); c.part(() => c.P([[44, 31], [46, 26], [48, 31]], "b"));
  for (const [y, rx, cols] of [[38, 19, ["g", "d"]], [30, 15, ["g", "d"]], [23, 11, ["g", "d"]]]) { c.part(() => c.E(24, y, rx, 5.5, "g")); }
  c.pat("g", (x, y) => (Math.floor((x + (y > 33 ? 0 : 0)) / 3) % 2 === 0 && (x + y) % 6 < 3 ? "d" : null));
  for (const x of [12, 20, 28, 36]) c.R(x, 41, 2, 1, "b");
  c.part(() => c.E(17, 18, 4.5, 3.5, "g")); c.part(() => c.E(13, 20, 3, 2, "g"));
  c.part(() => c.P([[17, 16], [17, 11], [20, 15]], "b")); c.part(() => c.P([[20, 16], [23, 11], [23, 17]], "b"));
  closedEye(c, 15, 18, 2);
});
make("s9b-coil-dragon-spiral", "Draft S9B, long dragon coiled in a flat spiral seen from above, a tiny horned head resting in the middle.", (c) => {
  const s = []; const turns = 2.3;
  for (let i = 0; i <= 60; i++) { const t = i / 60, a = (Math.PI * 2 * turns * t) + 0.5, r = 19 - 14 * t; s.push([24 + r * Math.cos(a), 24 + r * Math.sin(a)]); }
  const n = s.length;
  for (let a = 0; a < n - 1; a += 5) c.part(() => { for (let i = a; i < Math.min(n, a + 6); i++) { const r = 1.6 + 1.8 * i / (n - 1); c.E(s[i][0], s[i][1], r, r, Math.floor(a / 5) % 2 ? "d" : "g"); } });
  c.part(() => c.E(24, 24, 4.5, 4, "g"));
  c.part(() => c.P([[20, 22], [16, 17], [22, 20]], "b")); c.part(() => c.P([[28, 22], [32, 17], [26, 20]], "b"));
  closedEye(c, 21, 24, 2); closedEye(c, 26, 24, 2); c.px(24, 27, "1");
});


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
make("h1a-dog-stand-howl", "Draft H1A, dog standing on all four legs, back arched and muzzle thrown up to howl, tail up (issue 202 rough close-up, candidate only).", (c) => {
  standHowl(c, { body: "c", leg: "c", paw: "d", ear: "j", tail: "c", tailTip: "d", chest: "a", muz: "a", paint: (c) => { c.pat("c", zig("b", 6, 5)); } });
});
make("h3a-moon-wolf-stand-howl", "Draft H3A, wolf-hybrid alebrije standing and howling at a painted moon, a night-blue coat with a butter crescent and stars on its flank.", (c) => {
  standHowl(c, { body: "h", leg: "h", paw: "j", ear: "j", chest: "5", muz: "5", tail: "h", tailTip: "6", len: 11, paint: (c) => {
    c.E(21, 33, 5.5, 5.5, "d"); c.E(23.5, 32, 4.5, 4.5, "h");
    for (const [x, y] of [[13, 31], [28, 38], [16, 40], [34, 33], [26, 30]]) { c.px(x, y, "d"); c.px(x - 1, y, "d"); c.px(x + 1, y, "d"); c.px(x, y - 1, "d"); c.px(x, y + 1, "d"); }
  } });
});
const sitHowl = (c, o) => {
  tube(c, [[14, 42], [6, 42], [3, 36], [5, 30]], 3.2, 2, o.tail ?? o.body); if (o.tailTip) c.part(() => c.E(5, 29, 2.8, 3, o.tailTip));
  c.part(() => c.E(19, 36, 9, 9, o.body));
  c.part(() => c.E(15, 42, 7, 3, o.body));
  c.part(() => { c.R(31, 28, 5, 16, o.body); c.R(30, 43, 7, 2, o.paw ?? o.body); });
  c.part(() => c.E(29, 32, 7, 9, o.chest ?? o.body));
  tube(c, [[27, 30], [33, 25], [33, 21], [31, 18]], 5, 4.4, o.body, 0, true);
  hhead(c, 31, 16, o.d ?? -72, { len: o.len ?? 11, col: o.body, ear: o.ear, muz: o.muz });
  o.paint?.(c);
};
make("h2a-wolf-sit-howl", "Draft H2A, wolf sitting in profile, long neck arched and muzzle pointed straight up, a pale ruff at the throat.", (c) => {
  sitHowl(c, { body: "4", chest: "5", paw: "5", ear: "3", muz: "5", tailTip: "6", len: 12, paint: (c) => { c.pat("4", (x, y) => ((x * 2 + y * 3) % 11 === 0 ? "5" : null)); c.pat("4", (x, y) => (y > 33 && (x + y) % 9 === 0 ? "d" : null)); c.E(32, 24, 3, 4, "5"); } });
});
const sitFront = (c, o) => {
  tube(c, [[33, 42], [42, 42], [44, 34]], 3, 1.6, o.tail ?? o.body); if (o.tailTip) c.part(() => c.E(44, 33, 2.6, 3, o.tailTip));
  c.part(() => c.E(24, 37, 11, 9, o.body));
  c.part(() => { c.R(18, 30, 5, 14, o.body); c.R(17, 43, 7, 2, o.paw ?? o.body); }); c.part(() => { c.R(26, 30, 5, 14, o.body); c.R(25, 43, 7, 2, o.paw ?? o.body); });
  c.part(() => c.E(24, 29, 7, 6, o.chest ?? o.body));
  tube(c, [[24, 28], [26, 24], [28, 20]], 5, 4.4, o.body, 0, true);
  hhead(c, o.hx ?? 28, o.hy ?? 17, o.d ?? -58, { len: o.len ?? 11, col: o.body, ear: o.ear, ear2: o.ear2, muz: o.muz });
  o.paint?.(c);
};
make("h1b-dog-sit-front-howl", "Draft H1B, dog sitting facing you, chest out, muzzle tipped up and to the side to howl.", (c) => {
  sitFront(c, { body: "c", chest: "a", paw: "d", ear: "j", ear2: "j", muz: "a", tailTip: "d", paint: (c) => { c.pat("c", stripe("b", 2, 6)); } });
});
make("h2b-wolf-three-quarter-howl", "Draft H2B, wolf in three-quarter view, chest turned to you and the head thrown up and back, a deep ruff.", (c) => {
  sitFront(c, { body: "4", chest: "5", paw: "5", ear: "3", ear2: "3", tailTip: "6", d: -72, hx: 27, hy: 17, len: 12, paint: (c) => { c.pat("4", (x, y) => ((x * 2 + y * 3) % 11 === 0 ? "5" : null)); c.E(24, 29, 6, 6, "5"); c.E(24, 29, 3, 3, "6"); } });
});
make("h3b-butterfly-wolf-howl", "Draft H3B, wolf-hybrid alebrije sitting and howling, butterfly wings spread wide behind it. Depends on the wings.", (c) => {
  c.part(() => c.P([[24, 34], [2, 12], [0, 28], [10, 36]], "k")); c.part(() => c.P([[24, 34], [46, 12], [48, 28], [38, 36]], "k"));
  c.part(() => c.P([[22, 38], [5, 38], [12, 44]], "g")); c.part(() => c.P([[26, 38], [43, 38], [36, 44]], "g"));
  for (const sx of [-1, 1]) { const X = (x) => 24 + sx * x; c.E(X(15), 20, 3, 3, "d"); c.E(X(10), 29, 2.5, 2.5, "d"); c.E(X(19), 29, 2, 2, "b"); c.px(X(15), 20, "b"); }
  sitFront(c, { body: "4", chest: "5", paw: "5", ear: "3", ear2: "3", tailTip: "6", d: -72, hx: 27, hy: 17, len: 12, paint: (c) => { c.pat("4", (x, y) => ((x * 2 + y * 3) % 11 === 0 ? "d" : null)); c.E(24, 29, 5, 5, "5"); } });
});
make("h4a-xolo-stand-howl", "Draft H4A, xolo-style hairless dog standing slim in profile, throat arched and muzzle raised, a long thin tail, big upright ear, painted coat.", (c) => {
  c.part(() => c.E(23, 33, 14, 5, "j"));
  tube(c, [[9, 33], [3, 30], [2, 22], [5, 15]], 2, 1, "j");
  for (const x of [11, 16, 30, 35]) c.part(() => { c.R(x, 36, 2, 9, "j"); c.R(x - 1, 44, 4, 2, "b"); });
  c.part(() => c.E(32, 30, 5, 6, "j"));
  tube(c, [[30, 30], [34, 25], [34, 21], [32, 18]], 4, 3.4, "j");
  hhead(c, 33, 15, -62, { len: 10, col: "j", sk: 5, ear: "j", muz: "k" });
  c.pat("j", (x, y) => ((x + y) % 8 < 2 ? "d" : null));
  flower(c, 21, 32, "k", "b"); flower(c, 28, 30, "k", "b");
});
make("h4b-xolo-sit-howl", "Draft H4B, xolo-style hairless dog sitting in three-quarter view, tipped back to howl, huge upright ears, painted marigolds.", (c) => {
  sitFront(c, { body: "j", chest: "j", paw: "b", ear: "j", ear2: "j", muz: "k", tailTip: "d", d: -64, hx: 27, hy: 17, len: 11, paint: (c) => { c.pat("j", (x, y) => ((x + y) % 8 < 2 ? "d" : null)); flower(c, 24, 36, "k", "b"); flower(c, 24, 29, "k", "b"); } });
});

console.log(out.length, "sprites written");
