// Throwaway generator for the issue 198 rough close-up drafts. Run: node art/options/alebrije/gen-drafts.mjs
// It writes ordinary 48x48 .sprite text files next to itself (palette keys only). The options page reads those files, not this script.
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

// ---- 1 rooster-lizard (zigzags)
make("d01a-rooster-lizard-stand", "Draft 1A, rooster-lizard standing in profile (issue 198 rough close-up, candidate only).", (c) => {
  c.part(() => { c.L(12, 33, 6, 37, "f", 5); c.L(6, 37, 4, 42, "f", 4); c.L(4, 42, 8, 44, "f", 3); });
  legs(c, [15, 19, 29, 33], 36, 7, "e");
  c.part(() => c.E(23, 32, 13, 7, "f"));
  c.part(() => c.E(34, 27, 5, 7, "f"));
  c.part(() => c.E(38, 22, 6, 5, "f"));
  c.part(() => c.P([[42, 21], [47, 23], [42, 26]], "d"));
  c.E(34, 17, 2, 3, "b"); c.E(37, 16, 2, 4, "b"); c.E(40, 18, 2, 3, "b"); c.E(40, 27, 2, 3, "b");
  c.eye(38, 19);
  c.pat("f", zig("b")); c.E(23, 37, 8, 2, "d");
  for (let x = 11; x < 32; x += 4) c.P([[x, 25], [x + 2, 21], [x + 4, 25]], "g");
});
make("d01b-rooster-lizard-crow", "Draft 1B, rooster-lizard rearing up, frill spread, facing you.", (c) => {
  c.part(() => { c.L(30, 41, 40, 41, "f", 4); c.L(40, 41, 44, 36, "f", 3); c.L(44, 36, 41, 32, "f", 2); });
  c.part(() => c.P([[18, 24], [3, 14], [5, 26], [2, 34], [18, 36]], "g"));
  c.part(() => c.P([[30, 24], [45, 14], [43, 26], [46, 34], [30, 36]], "g"));
  c.part(() => c.E(24, 31, 8, 12, "f"));
  legs(c, [18, 26], 40, 5, "e");
  c.part(() => c.E(24, 14, 6, 6, "f"));
  c.part(() => c.P([[21, 15], [27, 15], [24, 21]], "d"));
  c.E(24, 6, 2, 3, "b"); c.E(20, 8, 2, 2, "b"); c.E(28, 8, 2, 2, "b"); c.E(24, 24, 2, 3, "b");
  c.eye(19, 11); c.eye(26, 11);
  c.pat("f", zig("b")); c.pat("g", zig("d", 4, 5));
});

// ---- 3 dog with snake tail (stripes)
const snake = (c, pts, w = 3) => { c.part(() => { for (let i = 0; i + 1 < pts.length; i++) c.L(...pts[i], ...pts[i + 1], "f", w); }); const [hx, hy] = pts[pts.length - 1]; c.part(() => c.E(hx, hy - 1, 3, 2.5, "f")); c.px(hx + 1, hy - 1, "d"); c.px(hx, hy - 4, "b"); c.px(hx - 1, hy - 5, "b"); c.px(hx + 1, hy - 5, "b"); c.pat("f", (x, y) => ((x * 2 + y) % 7 === 0 ? "d" : null)); };
make("d03a-dog-snake-tail-stand", "Draft 3A, dog with a snake tail standing in profile, striped.", (c) => {
  snake(c, [[11, 31], [6, 27], [10, 22], [5, 17], [9, 12]]);
  legs(c, [14, 18, 29, 33], 35, 9, "j", "8");
  c.part(() => c.E(23, 31, 13, 7, "c"));
  c.part(() => c.E(35, 24, 6, 6, "c"));
  c.part(() => c.E(42, 27, 4, 3, "a")); c.px(46, 26, "1"); c.px(45, 26, "1");
  c.part(() => c.P([[30, 17], [34, 18], [33, 27], [28, 24]], "j"));
  c.eye(37, 21);
  c.pat("c", stripe("b", 2, 6));
});
make("d03b-dog-snake-tail-sit", "Draft 3B, dog with a snake tail sitting, facing you.", (c) => {
  snake(c, [[33, 42], [40, 38], [35, 33], [41, 28], [36, 22], [40, 15]]);
  c.part(() => c.E(24, 35, 10, 9, "c"));
  legs(c, [18, 27], 38, 6, "a", "a", 4);
  c.part(() => c.E(24, 17, 8, 7, "c"));
  c.part(() => c.P([[13, 10], [18, 12], [17, 26], [12, 22]], "j"));
  c.part(() => c.P([[35, 10], [30, 12], [31, 26], [36, 22]], "j"));
  c.part(() => c.E(24, 21, 4, 3, "a")); c.R(23, 19, 3, 2, "1");
  c.eye(18, 14); c.eye(27, 14);
  c.pat("c", stripe("b", 2, 6));
});

// ---- 4 frog-turtle (flowers)
make("d04a-frog-turtle-profile", "Draft 4A, frog-turtle in profile, shell covered in flowers.", (c) => {
  legs(c, [12, 30], 36, 8, "f", "d", 5);
  c.part(() => c.E(22, 30, 14, 10, "g"));
  c.part(() => c.E(38, 31, 6, 5, "f"));
  c.part(() => c.E(36, 25, 3.5, 3.5, "f")); c.part(() => c.E(41, 26, 3, 3, "f"));
  c.eye(35, 23); c.eye(40, 24);
  c.R(37, 33, 7, 1, "1");
  c.R(8, 30, 28, 2, "e");
  flower(c, 14, 27); flower(c, 22, 24, "6", "d"); flower(c, 29, 28); flower(c, 19, 34, "k"); flower(c, 27, 35, "6");
  c.E(8, 36, 3, 2, "f");
});
make("d04b-frog-turtle-top", "Draft 4B, frog-turtle seen from above, flower shell.", (c) => {
  c.part(() => { c.E(8, 14, 5, 3, "f"); c.E(40, 14, 5, 3, "f"); c.E(8, 36, 5, 3, "f"); c.E(40, 36, 5, 3, "f"); });
  c.part(() => c.E(24, 9, 7, 6, "f"));
  c.part(() => c.E(24, 27, 15, 15, "g"));
  c.eye(16, 3); c.eye(28, 3);
  c.R(21, 12, 6, 1, "1");
  c.E(24, 27, 12, 12, "e"); c.E(24, 27, 10.5, 10.5, "g");
  flower(c, 24, 26, "k"); flower(c, 17, 20, "6"); flower(c, 31, 20, "6"); flower(c, 17, 33, "6"); flower(c, 31, 33, "6");
  c.E(24, 44, 2, 2, "f");
});

// ---- 5 rabbit with antlers and vines
make("d05a-rabbit-antlers-sit", "Draft 5A, rabbit with antlers sitting in profile, wrapped in vines.", (c) => {
  c.part(() => c.E(20, 36, 11, 8, "6"));
  c.part(() => c.E(9, 39, 3, 3, "k"));
  c.part(() => c.E(27, 38, 4, 6, "a"));
  c.part(() => c.E(31, 25, 6, 6, "6"));
  c.part(() => c.P([[24, 21], [26, 7], [31, 9], [30, 20]], "6")); c.L(27, 10, 28, 18, "k", 2);
  c.part(() => c.P([[30, 20], [35, 8], [39, 11], [35, 21]], "6")); c.L(36, 12, 35, 19, "k", 2);
  c.L(29, 13, 23, 6, "d", 2); c.L(25, 8, 21, 8, "d", 1); c.L(25, 8, 24, 3, "d", 1); c.L(34, 13, 41, 6, "d", 2); c.L(38, 9, 42, 9, "d"); c.L(38, 9, 39, 3, "d");
  c.eye(33, 23); c.E(38, 27, 1.5, 1.5, "k");
  vine(c, 10, 42, 30, 31, "f", "e", 2, 8); vine(c, 12, 33, 24, 44, "f", "e", 2, 7);
});
make("d05b-rabbit-antlers-front", "Draft 5B, rabbit with big antlers sitting, facing you, vines up the sides.", (c) => {
  c.part(() => c.E(24, 36, 10, 9, "6"));
  c.part(() => c.E(24, 21, 8, 7, "6"));
  c.part(() => c.P([[16, 18], [14, 4], [20, 6], [21, 16]], "6")); c.part(() => c.P([[32, 18], [34, 4], [28, 6], [27, 16]], "6"));
  c.L(17, 7, 17, 15, "k", 2); c.L(31, 7, 31, 15, "k", 2);
  c.L(21, 14, 10, 6, "d", 2); c.L(14, 9, 9, 10, "d"); c.L(11, 7, 10, 2, "d"); c.L(27, 14, 38, 6, "d", 2); c.L(34, 9, 39, 10, "d"); c.L(37, 7, 38, 2, "d");
  c.eye(18, 18); c.eye(27, 18); c.E(24, 24, 1.5, 1.5, "k");
  c.R(19, 41, 4, 4, "a"); c.R(26, 41, 4, 4, "a");
  vine(c, 15, 44, 17, 28, "f", "e", 2, 7); vine(c, 33, 44, 31, 28, "f", "e", 2, 7); vine(c, 17, 32, 31, 42, "f", "e", 2, 8);
});

// ---- 8 butterfly-lion (petals)
const petals = (c, cx, cy, n = 5, r = 5, col = "k") => { for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n - Math.PI / 2; c.E(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2, 2, col); } c.E(cx, cy, 1.5, 1.5, "d"); };
make("d08a-butterfly-lion-stand", "Draft 8A, butterfly-lion standing in profile, butterfly wing on its back.", (c) => {
  c.part(() => { c.L(11, 33, 5, 30, "d", 2); c.E(4, 27, 3, 3, "c"); });
  legs(c, [14, 18, 29, 33], 36, 8, "d", "c");
  c.part(() => c.E(23, 33, 12, 6, "d"));
  c.part(() => c.P([[14, 30], [9, 18], [8, 10], [12, 5], [19, 5], [25, 10], [29, 20], [28, 30]], "j"));
  c.part(() => c.P([[24, 30], [26, 16], [30, 8], [36, 5], [41, 9], [41, 18], [37, 26], [31, 31]], "h"));
  petals(c, 17, 17, 5, 5, "k"); petals(c, 32, 17, 5, 5, "d");
  c.part(() => c.E(37, 27, 7, 7, "c")); c.part(() => c.E(39, 29, 5, 5, "d"));
  c.eye(40, 27); c.px(44, 31, "1"); c.px(45, 31, "1");
});
make("d08b-butterfly-lion-wings", "Draft 8B, butterfly-lion sitting, facing you, wings spread.", (c) => {
  c.part(() => c.P([[17, 26], [3, 6], [3, 22], [8, 30], [17, 34]], "j"));
  c.part(() => c.P([[17, 30], [4, 26], [6, 40], [18, 40]], "h"));
  c.part(() => c.E(24, 35, 8, 9, "d"));
  legs(c, [18, 26], 40, 5, "d", "c", 4);
  c.part(() => c.E(24, 20, 10, 10, "c")); c.part(() => c.E(24, 21, 7, 7, "d"));
  c.mirror();
  c.eye(19, 18); c.eye(26, 18); c.E(24, 24, 2, 1.5, "b");
  petals(c, 10, 14, 5, 3, "k"); petals(c, 38, 14, 5, 3, "k"); petals(c, 10, 33, 5, 3, "d"); petals(c, 38, 33, 5, 3, "d");
});

// ---- 11 bat-dragon (stars)
make("d11a-bat-dragon-stand", "Draft 11A, bat-dragon standing in profile, wing up, starry.", (c) => {
  c.part(() => { c.L(12, 34, 6, 38, "j", 4); c.L(6, 38, 4, 43, "j", 3); c.P([[1, 41], [4, 38], [7, 43], [4, 46]], "b"); });
  legs(c, [16, 20, 29, 33], 37, 7, "j", "d");
  c.part(() => c.E(23, 32, 12, 6, "j"));
  c.part(() => c.P([[17, 28], [4, 6], [12, 12], [18, 2], [24, 12], [30, 4], [31, 26]], "h"));
  c.part(() => c.E(34, 26, 4, 7, "j"));
  c.part(() => c.E(39, 21, 5, 4, "j")); c.part(() => c.P([[42, 20], [47, 22], [42, 25]], "j"));
  c.P([[36, 14], [38, 8], [40, 16]], "d"); c.P([[40, 16], [43, 11], [44, 18]], "d");
  c.eye(39, 18); c.px(45, 21, "b");
  stars(c, [[14, 15], [20, 20], [25, 12], [27, 22], [10, 12]], "d"); c.pat("j", (x, y) => ((x + y * 3) % 9 === 0 ? "k" : null));
});
make("d11b-bat-dragon-spread", "Draft 11B, bat-dragon facing you with wings spread wide.", (c) => {
  c.part(() => c.P([[19, 20], [2, 6], [5, 18], [3, 26], [8, 30], [7, 38], [17, 34], [20, 34]], "h"));
  c.part(() => c.E(24, 29, 6, 11, "j"));
  legs(c, [19, 26], 40, 5, "j", "d");
  c.part(() => c.E(24, 14, 6, 6, "j"));
  c.P([[18, 11], [15, 3], [21, 8]], "d"); c.P([[30, 11], [33, 3], [27, 8]], "d");
  c.mirror();
  c.eye(19, 12); c.eye(26, 12); c.E(24, 18, 2, 1, "b");
  stars(c, [[9, 14], [13, 26], [8, 32], [39, 14], [35, 26], [40, 32], [24, 30]], "d");
});

// ---- 12 goat with a fish tail (waves)
const fishTail = (c, x, y, flip = 1) => { c.part(() => { c.L(x, y, x - 6 * flip, y - 4, "g", 4); c.L(x - 6 * flip, y - 4, x - 7 * flip, y - 10, "g", 4); c.P([[x - 7 * flip, y - 10], [x - 14 * flip, y - 18], [x - 8 * flip, y - 19], [x - 6 * flip, y - 23], [x - 3 * flip, y - 19], [x + 2 * flip, y - 18]], "i"); }); };
make("d12a-goat-fish-tail-stand", "Draft 12A, goat with a fish tail standing in profile, painted with waves.", (c) => {
  fishTail(c, 11, 31);
  legs(c, [14, 18, 29, 33], 35, 9, "6", "7");
  c.part(() => c.E(23, 30, 12, 6, "6"));
  c.part(() => c.E(35, 23, 5, 6, "6")); c.part(() => c.E(41, 24, 4, 3, "6"));
  c.part(() => c.P([[33, 18], [30, 12], [35, 9], [37, 17]], "d"));
  c.R(38, 27, 2, 4, "6"); c.R(39, 31, 1, 2, "6");
  c.eye(37, 21); c.px(45, 25, "1");
  c.pat("6", wave("g", 8, 1.5, 7));
  c.R(12, 30, 5, 1, "6");
});
make("d12b-goat-fish-tail-front", "Draft 12B, goat facing you, horns up, fish tail curling beside it.", (c) => {
  c.part(() => { c.L(33, 42, 38, 38, "g", 4); c.L(38, 38, 40, 30, "g", 4); c.P([[40, 30], [34, 20], [40, 17], [43, 11], [46, 17], [47, 20]], "i"); });
  c.part(() => c.E(23, 33, 9, 11, "6"));
  legs(c, [18, 25], 40, 5, "6", "7", 3);
  c.part(() => c.E(23, 17, 6, 7, "6"));
  c.part(() => c.P([[17, 14], [12, 4], [8, 8], [12, 7], [18, 11]], "d")); c.part(() => c.P([[29, 14], [34, 4], [38, 8], [34, 7], [28, 11]], "d"));
  c.part(() => c.P([[22, 24], [24, 30], [26, 24]], "6"));
  c.eye(17, 15); c.eye(24, 15); c.E(23, 21, 2, 1, "k");
  c.pat("6", wave("g", 8, 1.5, 7));
});

// ---- 14 dragon-cat with a long tail
make("d14a-dragon-cat-sit", "Draft 14A, dragon-cat sitting in profile with a very long scaled tail along the ground.", (c) => {
  c.part(() => { c.L(14, 43, 3, 43, "g", 4); c.L(3, 43, 2, 37, "g", 3); c.P([[0, 36], [2, 30], [5, 36], [2, 38]], "b"); });
  c.part(() => c.E(22, 35, 10, 9, "g"));
  c.part(() => c.E(30, 38, 4, 6, "i"));
  c.part(() => c.E(30, 21, 7, 7, "g"));
  c.part(() => c.P([[24, 16], [26, 5], [31, 14]], "g")); c.part(() => c.P([[30, 14], [34, 5], [37, 16]], "g")); c.P([[26, 11], [26, 7], [29, 12]], "k");
  c.P([[27, 13], [29, 6], [31, 13]], "d");
  for (let i = 0; i < 4; i++) c.P([[14 + i * 3, 30 + i], [16 + i * 3, 25 + i], [18 + i * 3, 30 + i]], "b");
  c.eye(32, 19); c.px(37, 24, "k"); c.R(34, 25, 4, 1, "1");
  c.pat("g", (x, y) => ((x + (y % 2) * 2) % 4 === 0 && y % 2 === 0 ? "d" : null));
});
make("d14b-dragon-cat-front", "Draft 14B, dragon-cat standing facing you, its long tail wrapped round in a big S.", (c) => {
  c.part(() => { c.L(30, 40, 44, 40, "g", 4); c.L(44, 40, 44, 30, "g", 4); c.L(44, 30, 38, 24, "g", 3); c.L(38, 24, 41, 16, "g", 3); c.P([[39, 16], [41, 8], [46, 15], [43, 17]], "b"); });
  c.part(() => c.E(22, 32, 9, 11, "g"));
  legs(c, [16, 24], 40, 5, "i", "i", 4);
  c.part(() => c.E(22, 16, 8, 7, "g"));
  c.part(() => c.P([[15, 14], [13, 3], [20, 10]], "g")); c.part(() => c.P([[29, 14], [31, 3], [24, 10]], "g")); c.P([[15, 10], [14, 6], [18, 9]], "k"); c.P([[29, 10], [30, 6], [26, 9]], "k");
  c.E(22, 8, 1, 2, "d");
  c.eye(16, 14); c.eye(24, 14); c.E(22, 20, 1.5, 1, "k");
  c.pat("g", (x, y) => ((x + (y % 2) * 2) % 4 === 0 && y % 2 === 0 ? "d" : null));
});

// ---- 16 turtle with a cactus shell
const cactus = (c, x, y, h) => { c.part(() => { c.R(x, y, 4, h, "e"); c.R(x - 3, y + 3, 3, 2, "e"); c.R(x - 3, y, 2, 5, "e"); c.R(x + 4, y + 5, 3, 2, "e"); c.R(x + 5, y + 2, 2, 5, "e"); }); for (let j = y + 1; j < y + h; j += 3) { c.px(x + 1, j, "6"); c.px(x + 3, j + 1, "6"); } c.px(x + 1, y - 1, "k"); c.px(x + 2, y - 1, "k"); c.px(x + 2, y, "k"); };
make("d16a-cactus-turtle-profile", "Draft 16A, turtle in profile, cactus growing from its shell.", (c) => {
  legs(c, [12, 28], 37, 7, "f", "d", 5);
  c.part(() => c.E(23, 33, 15, 9, "8"));
  c.part(() => c.E(41, 34, 5, 4, "f")); c.eye(42, 31);
  c.part(() => c.P([[6, 38], [2, 40], [6, 42]], "f"));
  c.pat("8", (x, y) => (((x + y) % 7 === 0) ? "9" : null));
  cactus(c, 15, 10, 22); cactus(c, 27, 14, 18); cactus(c, 34, 22, 11);
  c.R(8, 33, 30, 1, "7");
});
make("d16b-cactus-turtle-top", "Draft 16B, turtle from above: a spiny shell with a cactus in the middle.", (c) => {
  c.part(() => { c.E(8, 14, 5, 3, "f"); c.E(40, 14, 5, 3, "f"); c.E(8, 38, 5, 3, "f"); c.E(40, 38, 5, 3, "f"); });
  c.part(() => c.E(24, 7, 5, 5, "f")); c.eye(19, 5); c.eye(26, 5);
  c.part(() => c.E(24, 28, 15, 15, "e"));
  c.part(() => c.E(24, 28, 11, 11, "f"));
  c.pat("f", (x, y) => ((x + y) % 4 === 0 && (x % 2 === 0)) ? "6" : null);
  c.part(() => { c.E(24, 28, 5, 6, "e"); c.E(24, 28, 3, 8, "e"); });
  flower(c, 24, 28, "k", "d");
});

// ---- peacock
const fan = (c, cx, cy, r, n, a0, a1) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1); const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; c.part(() => { c.L(cx, cy, cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3), "h", 4); c.E(x, y, 3.5, 4, "h"); }); c.E(x, y, 2, 2.5, "g"); c.E(x, y, 1, 1.5, "d"); c.px(x, y, "j"); c.L(cx + Math.cos(a) * 4, cy + Math.sin(a) * 4, cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6), "d", 1); } };
make("d17a-peacock-profile", "Draft 17A, peacock sitting in profile, tail fanned behind with eye feathers.", (c) => {
  fan(c, 20, 34, 21, 6, Math.PI * 1.05, Math.PI * 1.7);
  c.part(() => c.E(23, 37, 11, 8, "h"));
  c.part(() => c.E(33, 26, 4, 9, "h")); c.part(() => c.E(36, 19, 5, 4, "h"));
  c.part(() => c.P([[39, 18], [46, 21], [39, 23]], "b"));
  c.L(35, 15, 34, 8, "b", 1); c.px(33, 8, "k"); c.px(35, 8, "k"); c.px(36, 9, "k");
  c.eye(35, 17);
  c.part(() => c.E(15, 42, 3, 2, "7"));
  c.part(() => c.R(24, 43, 10, 2, "7"));
  flower(c, 23, 36, "b", "d"); dots(c, [[17, 33], [19, 31], [22, 32], [27, 33], [30, 36], [29, 40], [32, 31]]);
});
make("d17b-peacock-display", "Draft 17B, peacock facing you with the full tail fan open behind.", (c) => {
  fan(c, 24, 30, 21, 9, Math.PI * 1.02, Math.PI * 1.98);
  c.part(() => c.E(24, 37, 8, 8, "h"));
  c.part(() => c.E(24, 24, 3, 8, "g")); c.part(() => c.E(24, 18, 5, 5, "g"));
  c.part(() => c.P([[22, 19], [26, 19], [24, 24]], "b"));
  c.L(24, 14, 24, 8, "b"); c.px(23, 7, "k"); c.px(25, 7, "k"); c.px(24, 6, "k");
  c.eye(20, 16); c.eye(25, 16);
  c.R(20, 43, 3, 2, "7"); c.R(26, 43, 3, 2, "7");
  flower(c, 24, 37, "b", "d");
});

// ---- plain dog
make("d18a-dog-sit-profile", "Draft 18A, a sitting dog in profile with a painted coat (patches and dots).", (c) => {
  c.part(() => { c.L(12, 42, 4, 40, "c", 3); c.L(4, 40, 3, 34, "c", 3); });
  c.part(() => c.E(20, 34, 11, 10, "c"));
  c.part(() => c.E(29, 40, 3, 5, "a"));
  c.part(() => c.E(30, 22, 7, 7, "c")); c.part(() => c.E(37, 26, 5, 3.5, "a")); c.R(41, 24, 3, 3, "1");
  c.part(() => c.P([[24, 14], [29, 16], [27, 29], [22, 24]], "8"));
  c.eye(32, 19);
  c.part(() => c.E(15, 43, 4, 2, "a"));
  c.E(16, 33, 4, 4, "k"); c.E(24, 32, 2.5, 3, "d");
  dots(c, [[10, 28], [14, 40], [20, 28], [23, 38], [12, 36], [18, 40], [27, 33], [31, 14], [33, 15]]);
  c.pat("c", (x, y) => ((x * 3 + y * 2) % 11 === 0 ? "d" : null));
});
make("d18b-dog-lying", "Draft 18B, a dog lying down in profile, head up, painted coat.", (c) => {
  c.part(() => { c.L(8, 38, 2, 32, "c", 3); c.L(2, 32, 3, 28, "c", 2); });
  c.part(() => c.E(22, 36, 15, 7, "c"));
  c.part(() => c.E(37, 41, 7, 3, "a"));
  c.part(() => c.E(36, 26, 7, 7, "c")); c.part(() => c.E(43, 30, 4, 3.5, "a")); c.R(45, 28, 2, 3, "1");
  c.part(() => c.P([[31, 20], [35, 21], [34, 34], [28, 29]], "8"));
  c.eye(38, 23);
  c.R(9, 43, 5, 2, "a");
  dots(c, [[12, 33], [18, 31], [24, 32], [30, 34], [15, 38], [21, 38], [27, 39]]);
  c.E(18, 35, 5, 3, "k");
  c.pat("c", (x, y) => ((x * 3 + y * 2) % 11 === 0 ? "d" : null));
});
// ---- round 2: more poses for 1, 5, 8, 12 and 18 (Marc, 2026-11-28)
make("d01c-rooster-lizard-asleep", "Draft 1C, rooster-lizard curled up asleep, tail round the front.", (c) => {
  c.part(() => { c.L(8, 38, 24, 43, "f", 4); c.L(24, 43, 40, 40, "f", 4); c.L(40, 40, 42, 33, "f", 3); });
  c.part(() => c.E(24, 34, 16, 9, "f"));
  for (let x = 20; x < 40; x += 4) c.P([[x, 27], [x + 2, 21], [x + 4, 27]], "g");
  c.part(() => c.E(13, 30, 7, 6, "f"));
  c.part(() => c.P([[8, 29], [1, 32], [8, 34]], "d"));
  c.E(16, 23, 2, 3, "b"); c.E(13, 24, 2, 3, "b"); c.E(10, 25, 2, 2, "b"); c.E(7, 36, 2, 3, "b");
  c.R(11, 28, 3, 1, "1");
  c.pat("f", zig("b"));
});
make("d01d-rooster-lizard-look-back", "Draft 1D, rooster-lizard walking, head turned to look back over its shoulder.", (c) => {
  c.part(() => { c.L(14, 32, 8, 29, "f", 4); c.L(8, 29, 6, 23, "f", 3); c.P([[3, 22], [6, 15], [9, 22], [6, 24]], "b"); });
  legs(c, [16, 21, 31, 36], 35, 9, "e");
  c.part(() => c.E(26, 31, 13, 6, "f"));
  c.part(() => c.E(37, 25, 4, 8, "f"));
  c.part(() => c.E(33, 15, 6, 5, "f"));
  c.part(() => c.P([[28, 14], [21, 17], [28, 19]], "d"));
  c.E(31, 9, 2, 3, "b"); c.E(34, 8, 2, 3, "b"); c.E(37, 10, 2, 2, "b"); c.E(29, 21, 2, 3, "b");
  c.eye(32, 13);
  for (let x = 17; x < 34; x += 4) c.P([[x, 26], [x + 2, 22], [x + 4, 26]], "g");
  c.pat("f", zig("b"));
});
make("d01e-rooster-lizard-crowing-sit", "Draft 1E, rooster-lizard sitting up on its haunches, beak thrown back to crow, tail a fan.", (c) => {
  c.part(() => c.P([[14, 40], [2, 36], [1, 24], [6, 28], [8, 17], [14, 30], [19, 36]], "g"));
  c.part(() => c.E(26, 35, 9, 9, "f"));
  c.part(() => c.E(19, 39, 6, 5, "f"));
  legs(c, [30], 34, 10, "f");
  c.part(() => c.L(29, 28, 34, 15, "f", 7));
  c.part(() => c.E(35, 11, 5, 4, "f"));
  c.part(() => c.P([[38, 9], [46, 2], [43, 12]], "d"));
  c.E(31, 7, 2, 3, "b"); c.E(34, 5, 2, 3, "b"); c.E(36, 16, 2, 3, "b");
  c.eye(33, 9);
  c.pat("f", zig("b")); c.pat("g", zig("d", 4, 5));
});

make("d05c-rabbit-leaf-ears", "Draft 5C, rabbit sitting, three-quarter front, huge leaf-shaped ears with veins, small antlers, vines.", (c) => {
  c.part(() => c.E(24, 38, 9, 7, "6"));
  c.part(() => c.E(24, 26, 7, 6, "6"));
  c.part(() => c.P([[17, 24], [11, 8], [14, 2], [21, 14], [22, 22]], "h")); c.part(() => c.P([[17, 22], [14, 9], [15, 5], [20, 15]], "g"));
  c.part(() => c.P([[31, 24], [37, 8], [34, 2], [27, 14], [26, 22]], "h")); c.part(() => c.P([[31, 22], [34, 9], [33, 5], [28, 15]], "g"));
  c.L(23, 20, 22, 14, "d", 2); c.L(22, 16, 18, 13, "d"); c.L(25, 20, 26, 14, "d", 2); c.L(26, 16, 30, 13, "d");
  c.eye(19, 24, true); c.eye(25, 24, true); c.R(23, 29, 3, 2, "g");
  c.R(18, 42, 4, 3, "k"); c.R(26, 42, 4, 3, "k");
  c.pat("g", (x, y) => ((x + y) % 4 === 0 ? "d" : null));
  vine(c, 16, 35, 32, 44, "f", "e", 2, 8); vine(c, 32, 33, 18, 42, "f", "e", 2, 7);
});
make("d05d-rabbit-leap", "Draft 5D, rabbit with antlers leaping, ears flying back, vines trailing.", (c) => {
  c.part(() => { c.L(14, 32, 5, 41, "6", 4); c.R(2, 40, 6, 3, "a"); });
  c.part(() => { c.L(34, 27, 44, 31, "6", 3); c.R(42, 30, 4, 3, "a"); });
  c.part(() => c.L(13, 32, 34, 25, "6", 9));
  c.part(() => c.E(9, 31, 3, 3, "k"));
  c.part(() => c.E(38, 21, 5, 5, "6"));
  c.part(() => c.P([[34, 18], [18, 8], [17, 13], [33, 22]], "6")); c.L(31, 18, 22, 11, "k", 1);
  c.part(() => c.P([[36, 16], [24, 3], [21, 7], [34, 20]], "6")); c.L(32, 15, 25, 6, "k", 1);
  c.L(40, 16, 43, 9, "d", 2); c.L(42, 11, 46, 10, "d"); c.L(42, 12, 39, 8, "d");
  c.eye(38, 19); c.E(43, 24, 1.5, 1.5, "k");
  vine(c, 14, 36, 36, 29, "f", "e", 2, 8);
});
make("d05e-rabbit-asleep", "Draft 5E, rabbit with antlers asleep in a loaf, ears folded back, vines round it.", (c) => {
  c.part(() => c.E(24, 36, 17, 9, "6"));
  c.part(() => c.E(8, 38, 3, 3, "k"));
  c.part(() => c.E(36, 34, 6, 6, "6"));
  c.part(() => c.P([[33, 30], [16, 25], [15, 29], [31, 34]], "6")); c.L(30, 30, 19, 27, "k", 1);
  c.L(37, 29, 37, 20, "d", 2); c.L(37, 23, 42, 20, "d"); c.L(37, 23, 32, 19, "d"); c.L(32, 19, 31, 15, "d");
  c.R(36, 33, 4, 1, "1"); c.E(41, 36, 1.5, 1.5, "k");
  vine(c, 8, 42, 40, 38, "f", "e", 2, 8); vine(c, 14, 30, 30, 44, "f", "e", 2, 7);
});

make("d08c-butterfly-lion-asleep", "Draft 8C, butterfly-lion asleep, the two wings folded over its back like a blanket.", (c) => {
  c.part(() => { c.L(8, 41, 3, 38, "d", 2); c.E(2, 36, 3, 3, "c"); });
  c.part(() => c.E(22, 38, 15, 6, "d"));
  c.part(() => c.P([[7, 40], [9, 32], [18, 27], [26, 31], [26, 41]], "j"));
  c.part(() => c.P([[19, 41], [20, 31], [28, 27], [34, 32], [32, 41]], "h"));
  petals(c, 15, 34, 5, 3, "k"); petals(c, 27, 34, 5, 3, "d");
  c.part(() => c.E(37, 36, 7, 7, "c")); c.part(() => c.E(38, 38, 5, 5, "d"));
  c.R(36, 37, 3, 1, "1"); c.px(42, 39, "1");
});
make("d08d-butterfly-lion-play-bow", "Draft 8D, butterfly-lion in a play bow, rump and tail up, wings half open.", (c) => {
  c.part(() => c.P([[14, 26], [4, 14], [8, 8], [16, 10], [24, 22]], "j"));
  c.part(() => c.P([[22, 28], [22, 14], [28, 8], [35, 12], [33, 28]], "h"));
  petals(c, 12, 15, 5, 3, "k"); petals(c, 29, 16, 5, 3, "d");
  c.part(() => { c.L(10, 30, 4, 26, "d", 2); });
  c.part(() => { c.L(9, 31, 8, 43, "d", 4); c.R(6, 43, 6, 2, "c"); c.L(16, 33, 15, 43, "d", 4); c.R(13, 43, 6, 2, "c"); });
  c.part(() => c.L(12, 29, 32, 36, "d", 9));
  c.part(() => { c.L(30, 38, 40, 43, "d", 3); c.R(38, 42, 5, 3, "c"); });
  c.L(8, 28, 6, 16, "d", 2); c.E(5, 13, 3, 3, "c");
  c.part(() => c.E(38, 32, 6, 6, "c")); c.part(() => c.E(41, 35, 4, 4, "d")); c.eye(38, 31); c.px(45, 36, "1");
});
make("d08e-butterfly-lion-wings-closed", "Draft 8E, butterfly-lion walking, face turned to you, wings held up together like a resting butterfly.", (c) => {
  c.part(() => { c.L(11, 34, 6, 30, "d", 2); c.E(5, 28, 3, 3, "c"); });
  legs(c, [14, 18, 27, 31], 36, 8, "d", "c");
  c.part(() => c.E(22, 34, 11, 5, "d"));
  c.part(() => c.P([[10, 32], [10, 14], [13, 4], [20, 2], [23, 12], [24, 32]], "j"));
  c.part(() => c.P([[18, 32], [21, 10], [27, 3], [33, 5], [33, 14], [29, 32]], "h"));
  petals(c, 16, 12, 5, 4, "k"); petals(c, 27, 12, 5, 4, "d"); petals(c, 18, 24, 5, 3, "d"); petals(c, 26, 24, 5, 3, "k");
  c.part(() => c.E(37, 30, 7, 7, "c")); c.part(() => c.E(37, 32, 5, 5, "d"));
  c.eye(33, 29); c.eye(38, 29); c.R(36, 34, 3, 2, "b");
});

make("d12c-goat-fish-tail-asleep", "Draft 12C, goat asleep in a loaf, the fish tail curled round its feet.", (c) => {
  c.part(() => { c.L(8, 40, 18, 44, "g", 3); c.L(18, 44, 34, 44, "g", 3); c.P([[33, 44], [38, 38], [46, 38], [43, 41], [46, 45], [38, 45]], "i"); });
  c.part(() => c.E(21, 35, 14, 8, "6"));
  c.part(() => c.E(35, 33, 5, 5, "6")); c.part(() => c.E(40, 36, 4, 3, "6"));
  c.L(34, 29, 30, 22, "d", 2); c.L(30, 22, 25, 21, "d", 2); c.L(36, 29, 38, 22, "d", 2);
  c.R(34, 33, 3, 1, "1"); c.px(43, 36, "1");
  c.pat("6", wave("g", 8, 1.5, 7));
});
make("d12d-goat-fish-tail-leap", "Draft 12D, goat leaping, legs out, the fish tail trailing behind it like a swimmer's.", (c) => {
  c.part(() => { c.L(14, 30, 7, 24, "g", 4); c.P([[7, 24], [1, 16], [7, 15], [8, 9], [13, 16], [14, 22]], "i"); });
  c.part(() => { c.L(14, 31, 6, 38, "6", 3); c.R(3, 38, 4, 2, "7"); });
  c.part(() => { c.L(33, 27, 43, 31, "6", 3); c.R(42, 31, 4, 2, "7"); });
  c.part(() => c.L(13, 31, 33, 25, "6", 9));
  c.part(() => c.E(38, 20, 5, 5, "6")); c.part(() => c.E(43, 22, 3, 3, "6"));
  c.L(36, 16, 32, 8, "d", 2); c.L(32, 8, 28, 8, "d", 1); c.L(39, 15, 41, 8, "d", 2);
  c.R(41, 26, 2, 3, "6"); c.eye(37, 18);
  c.pat("6", wave("g", 8, 1.5, 7));
});
make("d12e-goat-fish-tail-rearing", "Draft 12E, goat rearing up with raised hooves, its lower half a fish tail curling out to a fin.", (c) => {
  c.part(() => { c.L(23, 28, 23, 36, "g", 8); c.L(23, 36, 29, 41, "g", 6); c.P([[29, 42], [38, 34], [37, 43], [46, 42], [32, 46]], "i"); });
  c.part(() => { c.L(18, 19, 11, 12, "6", 3); c.R(8, 9, 4, 3, "7"); });
  c.part(() => { c.L(28, 19, 35, 12, "6", 3); c.R(34, 9, 4, 3, "7"); });
  c.part(() => c.E(23, 21, 7, 9, "6"));
  c.part(() => c.E(23, 10, 5, 5, "6"));
  c.part(() => c.P([[18, 8], [11, 4], [13, 0], [19, 5]], "d")); c.part(() => c.P([[28, 8], [35, 4], [33, 0], [27, 5]], "d"));
  c.P([[21, 14], [23, 20], [25, 14]], "6"); c.eye(19, 9); c.eye(24, 9);
  c.pat("6", wave("g", 8, 1.5, 7)); c.pat("g", (x, y) => ((x + y) % 4 === 0 ? "i" : null));
});

make("d18c-dog-play-bow", "Draft 18C, dog in a play bow: front low, rump and tail up, ears pricked.", (c) => {
  c.part(() => { c.L(8, 24, 5, 10, "c", 3); c.E(5, 8, 2, 3, "a"); });
  c.part(() => { c.L(11, 28, 9, 43, "c", 4); c.R(7, 43, 6, 2, "a"); });
  c.part(() => c.L(12, 25, 30, 35, "c", 9));
  c.part(() => { c.L(29, 38, 39, 42, "c", 3); c.R(38, 41, 5, 3, "a"); });
  c.part(() => c.E(37, 33, 6, 5, "c")); c.part(() => c.E(43, 37, 3, 2.5, "a")); c.px(46, 36, "1");
  c.part(() => c.P([[33, 28], [35, 20], [39, 28]], "8")); c.part(() => c.P([[38, 28], [42, 21], [42, 30]], "8"));
  c.eye(36, 31);
  c.E(18, 28, 4, 3, "k"); c.E(26, 34, 3, 2, "d");
  dots(c, [[15, 31], [22, 31], [14, 26], [19, 25], [26, 29], [30, 31], [12, 38], [10, 34]]);
});
make("d18d-dog-howl", "Draft 18D, dog sitting up with its head thrown back, howling.", (c) => {
  c.part(() => { c.L(12, 41, 4, 38, "c", 4); c.L(4, 38, 3, 31, "c", 3); c.L(3, 31, 5, 26, "c", 2); });
  c.part(() => c.E(19, 36, 9, 8, "c"));
  c.part(() => c.E(15, 41, 7, 3, "c"));
  c.part(() => { c.R(26, 33, 4, 11, "c"); c.R(25, 43, 6, 2, "a"); });
  c.part(() => c.L(27, 30, 33, 19, "c", 6));
  c.part(() => c.E(34, 14, 5, 4, "c"));
  c.part(() => c.P([[37, 14], [46, 8], [44, 16]], "a")); c.px(46, 8, "1");
  c.part(() => c.P([[29, 15], [29, 7], [34, 12]], "8"));
  c.eye(33, 12);
  c.E(17, 36, 4, 4, "k"); dots(c, [[22, 33], [13, 38], [19, 41], [27, 28], [30, 25], [24, 38], [10, 35]]);
});
make("d18e-dog-trot-look-back", "Draft 18E, dog trotting with its head turned back to look at you.", (c) => {
  c.part(() => { c.L(14, 30, 9, 24, "c", 3); c.L(9, 24, 10, 17, "c", 3); });
  legs(c, [15, 19, 29, 34], 34, 10, "c", "a");
  c.part(() => c.E(24, 31, 12, 6, "c"));
  c.part(() => c.L(34, 28, 34, 20, "c", 6));
  c.part(() => c.E(31, 15, 6, 5, "c")); c.part(() => c.E(25, 17, 4, 3, "a")); c.px(22, 16, "1");
  c.part(() => c.P([[32, 10], [38, 8], [37, 18]], "8"));
  c.eye(29, 13);
  c.E(20, 30, 4, 3, "k"); c.E(29, 32, 2.5, 2.5, "d"); dots(c, [[14, 31], [24, 27], [26, 33], [17, 34], [34, 24], [33, 30]]);
});
console.log(out.length, "sprites written");
