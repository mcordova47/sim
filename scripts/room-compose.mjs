// Composes the real main room (issue 166 options page): the map and legend of src/game/apartment.ts and the sprites of
// art/src, at 1x, in the order the game draws: floor, walls, floor props (rugs), then the pieces and the player sorted by
// the bottom edge of their footprint. Review aid only (like scripts/main-room-mockup.mjs); it does not touch the game.
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { root, parseSprite, rasterize } from "./sprite-lib.mjs";

const T = 16;
const src = readFileSync(join(root, "src", "game", "apartment.ts"), "utf8");
export const MAP = src.match(/const MAIN_MAP = \[([\s\S]*?)\];/)[1].match(/"([^"]*)"/g).map((s) => s.slice(1, -1));
const defs = src.match(/const MAIN: [^=]*= \{([\s\S]*?)\n\};/)[1];
const shared = { WINDOW_BLINDS: "window-blinds", UPPER_WINDOW: "window-blinds", LOWER_WINDOW: "window-blinds" };
export const spriteOf = {};
export const nameOf = {};
export const hasTasks = {};
for (const m of defs.matchAll(/^\s+(?:"(\w)"|(\w)): (WINDOW_BLINDS|UPPER_WINDOW|LOWER_WINDOW),/gm)) { spriteOf[m[1] ?? m[2]] = shared[m[3]]; nameOf[m[1] ?? m[2]] = "window"; }
for (const m of defs.matchAll(/^\s+(?:"(\w)"|(\w)): \{[^{}]*?sprite: "([\w-]+)"/gm)) spriteOf[m[1] ?? m[2]] = m[3];
for (const m of defs.matchAll(/^\s+(?:"(\w)"|(\w)): \{[^\n]*?name: "([^"]+)"/gm)) nameOf[m[1] ?? m[2]] = m[3];
for (const m of defs.matchAll(/^\s+(?:"(\w)"|(\w)): \{(?:[^{}]|\{[^{}]*\})*?tasks: \[/gm)) hasTasks[m[1] ?? m[2]] = true;
for (const [k, v] of Object.entries({ T: "dining table", B: "queen bed", G: "guitar", x: "package tile" })) nameOf[k] ??= v;
export { T };
export const COLS = MAP[0].length, ROWS = MAP.length;

export const load = (name, path) => {
  const f = path ?? join(root, "art", "src", `${name}.sprite`);
  if (!existsSync(f)) return null;
  return rasterize(parseSprite(`${name}.sprite`, readFileSync(f, "utf8")));
};

// `trinket`: { img } for the desk's right corner (slot trinket-desk, issue 167), drawn at (140, 17) over the desk. `playerAt`: { c, r, sprite? } puts the player on that tile instead of the start (and a sprite name such as player-idle-right). `props`: draw what sits on the furniture (the phone, the three pots, issue 192). `pose`: "type-desk", "sit-sofa" or "read-sofa" draws that pose over its piece instead of the player. `swap`: { spriteName: img } draws that image in place of a piece's sprite (a replacement furniture, issue 172). `rugs`: [{ img, x, y }] in pixels. `sleep`: draw the sleeping pose over the bed. `box`: a package waiting by the door.
export function composeMainRoom({ rugs = [], sleep = false, box = false, player = true, trinket = null, swap = {}, playerAt = null, props = false, pose = null, closed = false, sill = null } = {}) {
  const W = COLS * T, H = ROWS * T;
  const rgba = Buffer.alloc(W * H * 4);
  const blit = (img, ox, oy) => {
    for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) {
      const i = (y * img.width + x) * 4, px = ox + x, py = oy + y;
      if (img.rgba[i + 3] && px >= 0 && py >= 0 && px < W && py < H) img.rgba.copy(rgba, (py * W + px) * 4, i, i + 4);
    }
  };
  const isWallCh = (ch, c) => ch === "#" || ch === "p" || ch === "q" || ch === "u" || ch === "f" || (/[wW12]/.test(ch) && (c === COLS - 1 || c === 0));
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const ch = MAP[r][c];
    if (ch === "#") continue;
    if (ch === "p" || ch === "q" || ch === "u" || ch === "f" || /[wW]/.test(ch) && c === COLS - 1) continue;
    blit(load("floor-wood"), c * T, r * T);
  }
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const ch = MAP[r][c];
    if (!isWallCh(ch, c)) continue;
    const name = r === 0 ? "wall-back" : c === COLS - 1 ? "wall-side-right" : c === 0 ? "wall-side-left" : "wall-front";
    blit(load(name), c * T, r * T);
  }
  for (const rug of rugs) blit(rug.img, rug.x, rug.y);
  const boxes = {};
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const ch = MAP[r][c];
    if (!spriteOf[ch]) continue;
    const b = (boxes[ch] ??= { ch, c, r, c2: c, r2: r });
    b.c = Math.min(b.c, c); b.r = Math.min(b.r, r); b.c2 = Math.max(b.c2, c); b.r2 = Math.max(b.r2, r);
  }
  const things = [];
  for (const b of Object.values(boxes)) {
    let name = spriteOf[b.ch];
    if (name === "bed-made") name = sleep ? "player-sleep-bed" : "bed-made";
    if (name === "window-blinds") name = closed ? "window-blinds-closed" : "window-blinds-open";
    const img = swap[name] ?? load(name);
    if (!img) continue;
    things.push({ img, x: b.c * T, y: b.r * T, bottom: (b.r2 + 1) * T });
  }
  if (props) {
    const on = (ch) => boxes[ch];
    const prop = (ch, name, dx, dy) => { const b = on(ch), img = load(name); if (b && img) things.push({ img, x: b.c * T + dx, y: b.r * T + dy, bottom: (b.r2 + 1) * T + 0.5 }); };
    prop("N", "phone-charger", 18, 0);
    prop("H", "plant-vase-dried", 0, 0); prop("H", "plant-bowl-empty", 0, 16); prop("H", "plant-0", 0, 36);
  }
  const POSES = { "type-desk": { ch: "D", at: [32, 16] }, "sit-sofa": { ch: "S", at: [61, 0] }, "read-sofa": { ch: "S", at: [45, 0] } };
  if (pose) {
    const d = POSES[pose], b = boxes[d.ch], img = load(`player-${pose}`);
    if (b && img) things.push({ img, x: b.c * T + d.at[0], y: b.r * T + d.at[1], bottom: (b.r2 + 1) * T + 1 });
  }
  // The window sill (issue 235): `sill` = { lower, upper } images (16x16) drawn on the two east windows' places, over the windows.
  if (sill) {
    if (sill.lower) things.push({ img: sill.lower, x: 288, y: 108, bottom: 8 * T + 0.5 });
    if (sill.upper) things.push({ img: sill.upper, x: 288, y: 60, bottom: 5 * T + 0.5 });
  }
  if (trinket) things.push({ img: trinket.img, x: 140, y: 17, bottom: 48 });
  if (box) things.push({ img: load("delivery-box"), x: 10 * T, y: 8 * T, bottom: 9 * T });
  const start = playerAt ? { c: playerAt.c, r: playerAt.r } : MAP.flatMap((row, r) => [...row].map((ch, c) => (ch === "@" ? { c, r } : null))).find(Boolean);
  const pl = load(playerAt?.sprite ?? "player-idle-down");
  if (player && !pose && start && pl) things.push({ img: pl, x: start.c * T, y: start.r * T, bottom: (start.r + 1) * T });
  things.sort((a, b) => a.bottom - b.bottom);
  for (const t of things) blit(t.img, t.x, t.y);
  return { width: W, height: H, rgba };
}

// A crop of an image, then scaled up whole (nearest neighbour).
export function cropScale(img, x, y, w, h, scale) {
  x = Math.max(0, x); y = Math.max(0, y);
  w = Math.min(w, img.width - x); h = Math.min(h, img.height - y);
  const out = Buffer.alloc(w * scale * h * scale * 4);
  for (let yy = 0; yy < h * scale; yy++) for (let xx = 0; xx < w * scale; xx++) {
    const i = ((y + ((yy / scale) | 0)) * img.width + x + ((xx / scale) | 0)) * 4;
    img.rgba.copy(out, (yy * w * scale + xx) * 4, i, i + 4);
  }
  return { width: w * scale, height: h * scale, rgba: out };
}

// The bath (issue 184 options page): the real BATH_MAP of src/game/apartment.ts with the real floor, walls, door, tub, toilet and vanity,
// at 1x. `figures`: [{ img, c, r }] drawn on those tiles, sorted with the pieces by their bottom edge (the game's order).
export function composeBath({ figures = [] } = {}) {
  const rows = src.match(/export const BATH_MAP = \[([\s\S]*?)\];/)[1].match(/"([^"]*)"/g).map((x) => x.slice(1, -1));
  const R = rows.length, C = rows[0].length, W = C * T, H = R * T;
  const rgba = Buffer.alloc(W * H * 4);
  const blit = (img, ox, oy) => {
    for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) {
      const i = (y * img.width + x) * 4, px = ox + x, py = oy + y;
      if (img.rgba[i + 3] && px >= 0 && py >= 0 && px < W && py < H) img.rgba.copy(rgba, (py * W + px) * 4, i, i + 4);
    }
  };
  const at = (c, r) => (rows[r] ?? "")[c] ?? "#";
  const legend = { U: "tub", Q: "toilet", V: "vanity" };
  const things = [], seen = new Set();
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (!"#123".includes(at(c, r))) blit(load("floor-bath"), c * T, r * T);
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    const ch = at(c, r);
    if (ch === "#") {
      const open = (cc, rr) => at(cc, rr) !== "#";
      if (open(c, r + 1) && !open(c, r - 1)) blit(load("wall-back-bath"), c * T, r * T);
      else if (open(c + 1, r)) blit(load("wall-side-left-bath"), c * T, r * T);
      else if (open(c - 1, r)) blit(load("wall-side-right-bath"), c * T, r * T);
      else if (open(c, r - 1)) blit(load("wall-front-bath"), c * T, r * T);
    } else if (/[123]/.test(ch)) blit(load("doorway-right-bath"), c * T, r * T);
    else if (legend[ch] && !seen.has(`${c},${r}`)) {
      const img = load(legend[ch]);
      for (let j = 0; j < Math.round(img.height / T); j++) for (let i = 0; i < img.width / T; i++) seen.add(`${c + i},${r + j}`);
      things.push({ img, x: c * T, y: r * T, bottom: r * T + img.height });
    }
  }
  for (const f of figures) things.push({ img: f.img, x: f.c * T, y: f.r * T, bottom: (f.r + 1) * T + 0.5 });
  things.sort((a, b) => a.bottom - b.bottom);
  for (const t of things) blit(t.img, t.x, t.y);
  return { width: W, height: H, rgba };
}
