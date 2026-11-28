// Issue 199: renders the slot-visual mockups. A design aid only: nothing in the game imports it.
//
//   npx vite-node ~/Dev/repos/mcordova47/sim-worktrees/199-slot-visuals/docs/outfit-slot-visuals-mockups/render.ts
//
// The page underneath is the REAL `drawOutfits` (the game's own layout, font, palette, borders and the real `.sprite`
// files, through the repo's `SoftCanvas`). Each idea then redraws the four slot boxes with a socket added, using a copy
// of the slot-drawing lines of `outfits-draw.ts`; with no idea the copy must equal the real page pixel for pixel
// (checked below), so the mockups show what the real page would look like. Every colour an idea uses is read from
// art/palette.json and the whole output is checked to contain palette colours only.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { COLOR } from "../../src/render/colors";
import { fitLabel } from "../../src/render/dialog-box";
import { GLYPH_H, drawText, textWidth } from "../../src/render/font";
import { DESKTOP_VIEW, NARROW_VIEW, setView } from "../../src/game/config";
import { Decor } from "../../src/game/decor";
import { OUTFITS, OUTFIT_SLOTS, outfitItemId } from "../../src/game/outfits";
import { SoftCanvas, installSoftDocument } from "../../src/game/achievements/soft-canvas";
import { drawOutfits, outfitsLayout, outfitsRows, listStart, type OutfitsLayout, type OutfitsView } from "../../src/game/achievements/outfits-draw";
import type { SpriteDrawer } from "../../src/render/sprites";
// @ts-expect-error plain .mjs helpers of the repo's sprite pipeline
import { root, parseSprite, rasterize, encodePng } from "../../scripts/sprite-lib.mjs";

const OUT = join(root, "docs", "outfit-slot-visuals-mockups");
mkdirSync(OUT, { recursive: true });
installSoftDocument();

// ---- palette -------------------------------------------------------------------------------------------------------
const palette = JSON.parse(readFileSync(join(root, "art", "palette.json"), "utf8")).colors as Record<string, { name: string; hex: string }>;
const HEX: Record<string, string> = Object.fromEntries(Object.entries(palette).map(([k, v]) => [k, v.hex]));
const BY_NAME: Record<string, string> = Object.fromEntries(Object.values(palette).map((v) => [v.name, v.hex]));
const PALETTE_SET = new Set(Object.values(HEX).map((h) => h.toLowerCase()));

// ---- main colours: the data the ideas read (what `main` in OutfitDef would hold; see the design doc) ------------------
// `main` is a palette letter; `swatch` is [outer, second, third] for the strip idea. Taken by hand from the garment
// (art/outfits.json torso.outer; the white tee of the cardigan, denim jacket and blazer is NOT the main colour).
const MAIN: Record<string, { main: string; swatch: [string, string, string] }> = {
  home: { main: "h", swatch: ["h", "i", "4"] },
  casual: { main: "e", swatch: ["e", "f", "h"] },
  out: { main: "b", swatch: ["b", "7", "k"] },
  pajamas: { main: "g", swatch: ["g", "i", "6"] },
  "casual-cardigan": { main: "e", swatch: ["e", "6", "7"] },
  "casual-hoodie": { main: "l", swatch: ["l", "m", "h"] },
  "casual-denim-jacket": { main: "h", swatch: ["h", "6", "3"] },
  "out-jacket-scarf": { main: "4", swatch: ["4", "b", "2"] },
  "out-button-up": { main: "i", swatch: ["i", "6", "5"] },
  "out-blazer": { main: "m", swatch: ["m", "6", "8"] },
  "out-peacoat": { main: "3", swatch: ["3", "d", "2"] },
  "pajamas-striped": { main: "i", swatch: ["i", "6", "h"] },
  "pajamas-robe": { main: "6", swatch: ["6", "c", "a"] },
  towel: { main: "i", swatch: ["i", "6", "a"] },
};

// ---- sprites ---------------------------------------------------------------------------------------------------------
const cache = new Map<string, { width: number; height: number; rgba: Buffer }>();
function sprite(name: string) {
  let s = cache.get(name);
  if (!s) {
    s = rasterize(parseSprite(`${name}.sprite`, readFileSync(join(root, "art", "src", `${name}.sprite`), "utf8")));
    cache.set(name, s!);
  }
  return s!;
}
const hex2 = (r: number, g: number, b: number) => `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
const sprites: SpriteDrawer = {
  has: () => true,
  draw: (ctx, name, x, y) => paint(ctx, name, x, y, 1),
  drawRegion: (ctx, name, _from, into) => paint(ctx, name, 0, 0, into.width / 16),
};
function paint(ctx: CanvasRenderingContext2D, name: string, x: number, y: number, scale: number) {
  const s = sprite(name);
  for (let j = 0; j < s.height; j++) for (let i = 0; i < s.width; i++) {
    const k = (j * s.width + i) * 4;
    if (!s.rgba[k + 3]) continue;
    ctx.fillStyle = hex2(s.rgba[k], s.rgba[k + 1], s.rgba[k + 2]);
    ctx.fillRect(x + i * scale, y + j * scale, scale, scale);
  }
}

// ---- the data of the page --------------------------------------------------------------------------------------------
const decor = new Decor();
for (const o of OUTFITS) decor.own(outfitItemId(o));
const item = (id: string) => decor.item(`outfit-${id}`)!;
const idOf = (itemId: string) => itemId.replace(/^outfit-/, "");

export type SlotState = "empty" | "filled" | "worn";
interface Sample { name: string; outfit?: string }
// What each slot holds in the mockups. "empty" = no outfit owned for the slot (a fresh game: PAJAMAS and GOING OUT).
const FILLED = ["casual-hoodie", "pajamas-striped", "pajamas-robe", "out-peacoat"];
const choicesOf = (slot: number) => decor.slotChoices(OUTFIT_SLOTS[slot].id);

interface Scene {
  // Per slot: the outfit id equipped (undefined = empty) and whether it is the one worn.
  slots: Array<{ outfit?: string; worn: boolean }>;
  slot: number; // the cursor
  focus: "slots" | "list";
  row: number;
}

function viewOf(sc: Scene): OutfitsView {
  const choices = choicesOf(sc.slot);
  const eq = sc.slots[sc.slot].outfit;
  return {
    focus: sc.focus, slot: sc.slot, row: sc.row, facing: 0,
    slots: OUTFIT_SLOTS.map((s, i) => ({ name: s.name, outfit: sc.slots[i].outfit ? item(sc.slots[i].outfit!) : undefined, worn: sc.slots[i].worn })),
    choices, equippedId: eq ? `outfit-${eq}` : undefined,
    note: (sc.focus === "list" ? choices[sc.row] : eq ? item(eq) : undefined)?.note,
    previewId: sc.focus === "list" ? choices[sc.row]?.id ?? "outfit-home" : eq ? `outfit-${eq}` : "outfit-home",
    touch: false, sprites,
  };
}

// ---- ideas -----------------------------------------------------------------------------------------------------------
interface Socket { picked: boolean; state: SlotState; letters: [string, string, string]; slot: number; styleOfOutfit?: string }
interface Idea {
  id: string;
  title: string;
  // The cell (w x h, the room a socket needs on the name row) and whether it sits at the box's left edge on every view.
  cell: { w: number; h: number } | null;
  draw: (ctx: SoftCanvasContext, x: number, y: number, s: Socket) => void;
  // A full-height stripe inside the box instead of a cell.
  edge?: boolean;
  listOrbs?: boolean;
}
type SoftCanvasContext = ReturnType<SoftCanvas["getContext"]>;
// SoftContext has no translate (the real drawer's drawRegion uses one): a thin wrapper that adds it.
function withTranslate(inner: SoftCanvasContext): SoftCanvasContext {
  let ox = 0, oy = 0;
  const stack: Array<[number, number]> = [];
  return new Proxy(inner, {
    get(t, k) {
      if (k === "translate") return (x: number, y: number) => { ox += x; oy += y; };
      if (k === "save") return () => { stack.push([ox, oy]); t.save(); };
      if (k === "restore") return () => { [ox, oy] = stack.pop() ?? [0, 0]; t.restore(); };
      if (k === "fillRect") return (x: number, y: number, w: number, h: number) => t.fillRect(x + ox, y + oy, w, h);
      const v = (t as never)[k];
      return typeof v === "function" ? v.bind(t) : v;
    },
    set(t, k, v) { (t as never)[k] = v; return true; },
  });
}
const fill = (ctx: SoftCanvasContext, c: string, x: number, y: number, w = 1, h = 1) => {
  ctx.fillStyle = c;
  ctx.fillRect(x, y, w, h);
};
const mask = (ctx: SoftCanvasContext, rows: string[], x: number, y: number, map: Record<string, string>) =>
  rows.forEach((r, j) => [...r].forEach((ch, i) => { if (map[ch]) fill(ctx, map[ch], x + i, y + j); }));

const ORB = [
  "..ooooo..",
  ".offfffo.",
  "offfffffo",
  "offfffffo",
  "offfffffo",
  "offfffffo",
  "offfffffo",
  ".offfffo.",
  "..ooooo..",
];
const GEM = [
  "....o....",
  "...ofo...",
  "..offfo..",
  ".offfffo.",
  "offfffffo",
  ".offfffo.",
  "..offfo..",
  "...ofo...",
  "....o....",
];
// Bezel: dusk when empty, mist when filled (so a dark main colour such as the peacoat's slate still reads as filled), butter when
// worn; one step lighter while the cursor is on the slot (mist empty, paper filled).
const bezel = (s: Socket) => (s.state === "worn" ? HEX.d : s.state === "empty" ? (s.picked ? HEX["5"] : HEX["4"]) : s.picked ? HEX["6"] : HEX["5"]);
const mainHex = (s: Socket) => HEX[s.letters[0]];
const TICKS: Array<[number, number]> = [[5, 0], [0, 5], [10, 5], [5, 10]];

const IDEAS: Idea[] = [
  {
    id: "a-orb",
    title: "A: round socket",
    cell: { w: 11, h: 11 },
    draw(ctx, x, y, s) {
      mask(ctx, ORB, x + 1, y + 1, { o: bezel(s), f: s.state === "empty" ? HEX["1"] : mainHex(s) });
      if (s.state === "empty") fill(ctx, HEX["3"], x + 3, y + 3, 2, 1); // the hollow's one soft highlight
      else fill(ctx, HEX["6"], x + 3, y + 3, 2, 1), fill(ctx, HEX["6"], x + 3, y + 4);
      if (s.state === "worn") for (const [i, j] of TICKS) fill(ctx, HEX.d, x + i, y + j);
    },
  },
  {
    id: "b-gem",
    title: "B: gem",
    cell: { w: 11, h: 11 },
    draw(ctx, x, y, s) {
      mask(ctx, GEM, x + 1, y + 1, { o: bezel(s), f: s.state === "empty" ? HEX["1"] : mainHex(s) });
      if (s.state === "empty") fill(ctx, HEX["3"], x + 4, y + 4);
      else {
        fill(ctx, HEX["6"], x + 3, y + 4, 1, 2); // the lit facet, upper left
        fill(ctx, HEX["6"], x + 4, y + 3);
        fill(ctx, HEX["1"], x + 7, y + 6, 1, 2); // the shadow facet, lower right
        fill(ctx, HEX["1"], x + 6, y + 7);
      }
      if (s.state === "worn") for (const [i, j] of [[0, 0], [10, 0], [0, 10], [10, 10]]) fill(ctx, HEX.d, x + i, y + j);
    },
  },
  {
    id: "c-strip",
    title: "C: swatch strip",
    cell: { w: 22, h: 11 },
    draw(ctx, x, y, s) {
      const chips = s.state === "empty" ? [HEX["1"], HEX["1"], HEX["1"]] : s.letters.map((l) => HEX[l]);
      fill(ctx, bezel(s), x + 1, y + 2, 20, 7);
      chips.forEach((c, i) => fill(ctx, c, x + 2 + i * 6, y + 3, 6, 5));
      if (s.state !== "empty") [0, 1, 2].forEach((i) => fill(ctx, HEX["6"], x + 2 + i * 6, y + 3, 1, 1));
      if (s.state === "worn") for (const [i, j, w, h] of [[0, 0, 3, 1], [0, 0, 1, 3], [19, 0, 3, 1], [21, 0, 1, 3], [0, 10, 3, 1], [0, 8, 1, 3], [19, 10, 3, 1], [21, 8, 1, 3]]) fill(ctx, HEX.d, x + i, y + j, w, h);
    },
  },
  {
    id: "d-pair",
    title: "D: linked pair",
    cell: { w: 21, h: 11 },
    draw(ctx, x, y, s) {
      // Two 7 x 7 sockets joined by a bar. EVERYDAY takes two styles (home, casual): the half of the equipped outfit's
      // style fills, the other stays dark. The other slots take one style: a single socket.
      const two = s.slot === 0;
      const small = ["..ooo..", ".offfo.", "offfffo", "offfffo", "offfffo", ".offfo.", "..ooo.."];
      const style = s.styleOfOutfit;
      const half = (i: number, on: boolean) => mask(ctx, small, x + (two ? 1 + i * 12 : 7), y + 2, { o: bezel(s), f: on && s.state !== "empty" ? mainHex(s) : HEX["1"] });
      if (two) {
        fill(ctx, s.state === "worn" ? HEX.d : HEX["4"], x + 8, y + 5, 5, 1);
        fill(ctx, s.state === "worn" ? HEX.d : HEX["4"], x + 8, y + 4, 5, 1, ); // a 2 px link
        half(0, style === "home");
        half(1, style === "casual");
        if (s.state === "worn") { fill(ctx, HEX.d, x + 10, y + 1); fill(ctx, HEX.d, x + 10, y + 9); }
      } else {
        half(0, true);
        if (s.state === "worn") for (const [i, j] of [[10, 1], [10, 9], [5, 5], [15, 5]]) fill(ctx, HEX.d, x + i, y + j);
      }
    },
  },
  {
    id: "e-edge",
    title: "E: edge tab",
    cell: null,
    edge: true,
    draw(ctx, x, y, s) {
      // x, y = the box's inner top-left; the tab is the whole left edge, 3 px wide.
      const h = (s as Socket & { h: number }).h;
      if (s.state === "empty") {
        for (let j = 0; j < h; j++) for (let i = 0; i < 3; i++) fill(ctx, (i + j) % 2 ? HEX["2"] : HEX["1"], x + i, y + j);
        return;
      }
      fill(ctx, mainHex(s), x, y, 3, h);
      if (s.state === "worn") for (let j = 0; j < h; j += 2) fill(ctx, HEX.d, x + 3, y + j); // a stitched butter seam beside it
      if (s.picked) fill(ctx, HEX["6"], x, y, 1, h);
    },
  },
];
export const IDEA_IDS = IDEAS.map((i) => i.id);

// ---- drawing a slot (a copy of the slot lines of drawOutfits, with the idea added) ------------------------------------
function box(ctx: SoftCanvasContext, r: { x: number; y: number; w: number; h: number }, border: string, fillc: string) {
  fill(ctx, border, r.x, r.y, r.w, r.h);
  fill(ctx, fillc, r.x + 1, r.y + 1, r.w - 2, r.h - 2);
}
function pointer(ctx: SoftCanvasContext, x: number, y: number, c: string) {
  fill(ctx, c, x, y, 1, 5); fill(ctx, c, x + 1, y + 1, 1, 3); fill(ctx, c, x + 2, y + 2);
}

function drawSlot(ctx: SoftCanvasContext, L: OutfitsLayout, v: OutfitsView, i: number, idea: Idea | null, ids: Array<string | undefined>) {
  const s = v.slots[i];
  const r = L.slots[i];
  const picked = i === v.slot;
  const inSlots = v.focus === "slots";
  box(ctx, r, picked ? (inSlots ? COLOR.butter : COLOR.dusk) : COLOR.ink, picked && inSlots ? COLOR.night : COLOR.slate);
  const nameColor = picked ? (inSlots ? COLOR.butter : COLOR.paper) : COLOR.mist;
  const cell = idea?.cell;
  // On the phone the cell is at the left and the text moves over; on the desktop it sits in the free stretch of the name row.
  const shift = L.narrow && cell ? cell.w + 3 : 0;
  const dx = L.narrow ? r.x + 8 : r.x + 72;
  const dy = L.narrow ? r.y + 1 : r.y + 3;
  if (picked) pointer(ctx, r.x + 4, r.y + (L.narrow ? 4 : 5), inSlots ? COLOR.butter : COLOR.mist);
  const widest = Math.max(...OUTFIT_SLOTS.map((d) => textWidth(d.name)));
  const tx = r.x + 10 + shift;
  drawText(ctx as unknown as CanvasRenderingContext2D, s.name, tx, r.y + (L.narrow ? 4 : 5), { color: nameColor, shadow: null });
  const worn = s.worn ? textWidth("WORN") : 0;
  if (s.worn) drawText(ctx as unknown as CanvasRenderingContext2D, "WORN", r.x + r.w - 4, r.y + (L.narrow ? 4 : 5), { color: COLOR.butter, shadow: null, align: "right" });
  const name = s.outfit?.name ?? "-";
  const color = s.outfit ? COLOR.paper : COLOR.mist;
  if (L.narrow) {
    const col = tx + widest + 6;
    drawText(ctx as unknown as CanvasRenderingContext2D, fitLabel(name, r.x + r.w - 4 - worn - 4 - col), col, r.y + 4, { color, shadow: null });
  } else drawText(ctx as unknown as CanvasRenderingContext2D, fitLabel(name, r.w - 8), r.x + 4, r.y + 5 + GLYPH_H + 5, { color, shadow: null });
  if (!idea) return;
  const id = ids[i];
  const data = id ? MAIN[id] : undefined;
  const state: SlotState = !s.outfit ? "empty" : s.worn ? "worn" : "filled";
  const sock: Socket & { h: number } = {
    picked: picked && inSlots, state, slot: i, h: r.h - 2,
    letters: data ? data.swatch : ["1", "1", "1"],
    styleOfOutfit: id ? OUTFITS.find((o) => o.id === id)?.style : undefined,
  };
  if (idea.edge) idea.draw(ctx, r.x + 1, r.y + 1, sock);
  else idea.draw(ctx, dx, dy, sock);
}

// The list rows with an orb per owned outfit (the d1 option 2 idea).
function drawListOrbs(ctx: SoftCanvasContext, L: OutfitsLayout, v: OutfitsView) {
  const rows = outfitsRows(v);
  for (const { index, rect } of rows) {
    const o = v.choices[index];
    const id = idOf(o.id);
    const here = index === v.row;
    const inList = v.focus === "list";
    // repaint the row (the real drawer drew text at x+13; the orb pushes it to x+23)
    fill(ctx, COLOR.slate, rect.x, rect.y, rect.w, rect.h);
    if (here && inList) fill(ctx, COLOR.night, rect.x, rect.y, rect.w, rect.h);
    const ty = rect.y + Math.floor((rect.h - GLYPH_H) / 2);
    if (here) pointer(ctx, rect.x + 3, ty, inList ? COLOR.butter : COLOR.mist);
    if (o.id === v.equippedId) fill(ctx, COLOR.butter, rect.x + 8, ty + 2, 3, 3);
    const small = ["..ooo..", ".offfo.", "offfffo", "offfffo", "offfffo", ".offfo.", "..ooo.."];
    mask(ctx, small, rect.x + 13, rect.y + Math.floor((rect.h - 7) / 2), { o: HEX["4"], f: HEX[MAIN[id].main] });
    drawText(ctx as unknown as CanvasRenderingContext2D, fitLabel(o.name, rect.w - 24), rect.x + 23, ty, { color: here && inList ? COLOR.butter : COLOR.paper, shadow: null });
  }
  // the scroll arrows the real drawer put at the right edge
  const start = listStart(v.row, v.choices.length);
  void start;
}

function page(sc: Scene, idea: Idea | null, narrow: boolean, opts: { listOrbs?: boolean; skipBase?: boolean } = {}): SoftCanvas {
  setView(narrow ? NARROW_VIEW : DESKTOP_VIEW);
  const L = outfitsLayout();
  const v = viewOf(sc);
  const cv = new SoftCanvas(narrow ? NARROW_VIEW.width : DESKTOP_VIEW.width, narrow ? NARROW_VIEW.height : DESKTOP_VIEW.height);
  const ctx = withTranslate(cv.getContext());
  drawOutfits(ctx as unknown as CanvasRenderingContext2D, v);
  const ids = sc.slots.map((s) => s.outfit);
  OUTFIT_SLOTS.forEach((_, i) => drawSlot(ctx, L, v, i, idea, ids));
  if (opts.listOrbs) drawListOrbs(ctx, L, v);
  return cv;
}

// ---- PNG helpers -----------------------------------------------------------------------------------------------------
function toRgba(cv: SoftCanvas) {
  return { width: cv.width, height: cv.height, rgba: Buffer.from(cv.data) };
}
function scaleUp(img: { width: number; height: number; rgba: Buffer }, k: number) {
  const w = img.width * k, h = img.height * k;
  const rgba = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) img.rgba.copy(rgba, (y * w + x) * 4, ((Math.floor(y / k)) * img.width + Math.floor(x / k)) * 4, ((Math.floor(y / k)) * img.width + Math.floor(x / k)) * 4 + 4);
  return { width: w, height: h, rgba };
}
function write(name: string, img: { width: number; height: number; rgba: Buffer }) {
  writeFileSync(join(OUT, name), encodePng(img));
}
const paletteViolations = new Set<string>();
function checkPalette(cv: SoftCanvas) {
  for (let i = 0; i < cv.data.length; i += 4) {
    const h = hex2(cv.data[i], cv.data[i + 1], cv.data[i + 2]);
    if (!PALETTE_SET.has(h)) paletteViolations.add(h);
  }
}
function crop(cv: SoftCanvas, r: { x: number; y: number; w: number; h: number }): Uint8ClampedArray {
  const out = new Uint8ClampedArray(r.w * r.h * 4);
  for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) out.set(cv.data.subarray(((r.y + y) * cv.width + r.x + x) * 4, ((r.y + y) * cv.width + r.x + x) * 4 + 4), (y * r.w + x) * 4);
  return out;
}
function blit(dst: SoftCanvas, src: Uint8ClampedArray, w: number, h: number, ox: number, oy: number) {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) dst.data.set(src.subarray((y * w + x) * 4, (y * w + x) * 4 + 4), ((oy + y) * dst.width + ox + x) * 4);
}
function label(cv: SoftCanvas, text: string, x: number, y: number) {
  const ctx = cv.getContext();
  drawText(ctx as unknown as CanvasRenderingContext2D, text, x, y, { color: COLOR.mist, shadow: null });
}
function bg(cv: SoftCanvas) {
  const ctx = cv.getContext();
  fill(ctx, COLOR.ink, 0, 0, cv.width, cv.height);
}

// ---- scenes ---------------------------------------------------------------------------------------------------------
// The page as a player might see it: GREY HOODIE worn (EVERYDAY), PAJAMAS empty (none owned yet), the BATH TOWEL in ROBE, the PEACOAT in GOING OUT.
const PAGE: Scene = {
  slots: [{ outfit: "casual-hoodie", worn: true }, { worn: false }, { outfit: "towel", worn: false }, { outfit: "out-peacoat", worn: false }],
  slot: 0, focus: "slots", row: 0,
};
// Same, with the cursor in GOING OUT's list on the BLAZER (owning two there).
const PAGE_LIST: Scene = { slots: PAGE.slots, slot: 3, focus: "list", row: 0 };

function stateScene(state: SlotState | "cursor", cursor = 0): Scene {
  const filled = FILLED;
  return {
    slots: filled.map((id, i) => (state === "empty" ? { worn: false } : { outfit: id, worn: state === "worn" })),
    slot: state === "cursor" ? cursor : (cursor + 1) % 4,
    focus: "slots",
    row: 0,
  };
}

// ---- the checks ------------------------------------------------------------------------------------------------------
// 1. With no idea, the copy of the slot drawing must equal the real page.
function baselineCheck() {
  for (const narrow of [false, true]) {
    setView(narrow ? NARROW_VIEW : DESKTOP_VIEW);
    const real = new SoftCanvas(narrow ? NARROW_VIEW.width : DESKTOP_VIEW.width, narrow ? NARROW_VIEW.height : DESKTOP_VIEW.height);
    drawOutfits(withTranslate(real.getContext()) as unknown as CanvasRenderingContext2D, viewOf(PAGE));
    const mine = page(PAGE, null, narrow);
    let diff = 0;
    for (let i = 0; i < real.data.length; i++) if (real.data[i] !== mine.data[i]) diff++;
    console.log(`baseline ${narrow ? "224x208" : "320x192"}: ${diff} differing bytes (must be 0)`);
    if (diff) throw new Error("slot copy differs from the real page");
  }
}

// 2. Worn must differ from filled by SHAPE: paint every non-background pixel of the socket cell one colour and compare.
function silhouettes() {
  for (const idea of IDEAS) for (const narrow of [false, true]) {
    const a = page(stateScene("filled"), idea, narrow);
    const b = page(stateScene("worn"), idea, narrow);
    const L = (setView(narrow ? NARROW_VIEW : DESKTOP_VIEW), outfitsLayout());
    const r = L.slots[2];
    // Compare only the socket region (the WORN word is also in the worn slot: the socket region excludes it).
    const region = idea.edge ? { x: r.x + 1, y: r.y + 1, w: 5, h: r.h - 2 } : narrow ? { x: r.x + 8, y: r.y + 1, w: idea.cell!.w, h: 12 } : { x: r.x + 72, y: r.y + 3, w: idea.cell!.w, h: 11 };
    const fa = crop(a, region), fb = crop(b, region);
    const boxBg = [0x3b, 0x3e, 0x5c];
    let differ = 0;
    for (let i = 0; i < fa.length; i += 4) {
      const ma = !(fa[i] === boxBg[0] && fa[i + 1] === boxBg[1] && fa[i + 2] === boxBg[2]);
      const mb = !(fb[i] === boxBg[0] && fb[i + 1] === boxBg[1] && fb[i + 2] === boxBg[2]);
      if (ma !== mb) differ++;
    }
    console.log(`silhouette ${idea.id} ${narrow ? "phone" : "desktop"}: worn differs from filled in ${differ} pixels of shape (not colour)`);
  }
}

// 3. Contrast of every main colour against the slot box (slate), the socket bezel (dusk) and the empty hole (ink).
const lum = (h: string) => {
  const n = parseInt(h.slice(1), 16);
  const f = (c: number) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f((n >> 16) & 255) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255);
};
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
function contrastTable() {
  console.log("main colour contrast (ratio) against slate (box), dusk (bezel), ink (empty hole):");
  for (const o of OUTFITS) {
    const m = HEX[MAIN[o.id].main];
    console.log(`  ${o.id.padEnd(22)} ${palette[MAIN[o.id].main].name.padEnd(7)} slate ${ratio(m, HEX["3"]).toFixed(2)}  dusk ${ratio(m, HEX["4"]).toFixed(2)}  ink ${ratio(m, HEX["1"]).toFixed(2)}`);
  }
  console.log(`  bezel dusk vs slate ${ratio(HEX["4"], HEX["3"]).toFixed(2)}, mist vs slate ${ratio(HEX["5"], HEX["3"]).toFixed(2)}, butter vs slate ${ratio(HEX.d, HEX["3"]).toFixed(2)}, ink vs slate ${ratio(HEX["1"], HEX["3"]).toFixed(2)}`);
}

// ---- colour-blindness simulation (Machado et al. 2009, severity 1.0) ---------------------------------------------------
const SIM: Record<string, number[]> = {
  deuteranopia: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  protanopia: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  tritanopia: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
};
const toLin = (c: number) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const fromLin = (c: number) => Math.round(255 * Math.min(1, Math.max(0, c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)));
function simulate(img: { width: number; height: number; rgba: Buffer }, kind: string) {
  const out = Buffer.from(img.rgba);
  for (let i = 0; i < out.length; i += 4) {
    const [r, g, b] = [toLin(out[i]), toLin(out[i + 1]), toLin(out[i + 2])];
    if (kind === "grey") { const y = fromLin(0.2126 * r + 0.7152 * g + 0.0722 * b); out[i] = out[i + 1] = out[i + 2] = y; continue; }
    const m = SIM[kind];
    out[i] = fromLin(m[0] * r + m[1] * g + m[2] * b);
    out[i + 1] = fromLin(m[3] * r + m[4] * g + m[5] * b);
    out[i + 2] = fromLin(m[6] * r + m[7] * g + m[8] * b);
  }
  return { ...img, rgba: out };
}

// ---- the sheets ------------------------------------------------------------------------------------------------------
const STATES: Array<[SlotState | "cursor", string]> = [["empty", "EMPTY"], ["filled", "FILLED"], ["worn", "FILLED AND WORN"], ["cursor", "CURSOR ON IT"]];

function statesSheet(idea: Idea | null): SoftCanvas {
  // Desktop: rows = slots, columns = states. Phone: a block per state, four slot rows each.
  setView(DESKTOP_VIEW);
  const LD = outfitsLayout();
  const sw = 130, sh = 32, gap = 6;
  setView(NARROW_VIEW);
  const LP = outfitsLayout();
  const pw = LP.slots[0].w, ph = 14;
  const dW = 4 * (sw + gap) + gap, dH = 12 + 4 * (sh + gap) + gap;
  const pW = 2 * (pw + gap) + gap;
  const pH = 2 * (12 + 4 * (ph + 2) + gap) + gap;
  const cv = new SoftCanvas(dW + 10 + pW, Math.max(dH, pH));
  bg(cv);
  label(cv, `${idea ? idea.title.toUpperCase() : "TODAY"}  320 X 192`, gap, 3);
  STATES.forEach(([st, name], c) => {
    label(cv, name, gap + c * (sw + gap), 3 + 8 + 0);
    for (let slot = 0; slot < 4; slot++) {
      const sc = stateScene(st, slot);
      const p = page(sc, idea, false);
      const r = LD.slots[slot];
      blit(cv, crop(p, r), r.w, r.h, gap + c * (sw + gap), 12 + 8 + slot * (sh + gap) - 0);
    }
  });
  label(cv, "224 X 208", dW + 10 + gap, 3);
  STATES.forEach(([st, name], b) => {
    const bx = dW + 10 + gap + (b % 2) * (pw + gap);
    const by = 12 + Math.floor(b / 2) * (12 + 4 * (ph + 2) + gap);
    label(cv, name, bx, by - 9 + 9);
    for (let slot = 0; slot < 4; slot++) {
      const sc = stateScene(st, slot);
      const p = page(sc, idea, true);
      const r = LP.slots[slot];
      blit(cv, crop(p, r), r.w, r.h, bx, by + 9 + slot * (ph + 2));
    }
  });
  return cv;
}

// ---- go --------------------------------------------------------------------------------------------------------------
baselineCheck();
const checks: SoftCanvas[] = [];
write("today-desktop.png", scaleUp(toRgba(page(PAGE, null, false)), 3));
write("today-phone.png", scaleUp(toRgba(page(PAGE, null, true)), 3));
write("today-states.png", scaleUp(toRgba(statesSheet(null)), 2));
for (const idea of IDEAS) {
  for (const narrow of [false, true]) {
    const cv = page(PAGE, idea, narrow);
    checks.push(cv);
    write(`${idea.id}-page-${narrow ? "phone" : "desktop"}.png`, scaleUp(toRgba(cv), 3));
  }
  const sheet = statesSheet(idea);
  checks.push(sheet);
  write(`${idea.id}-states.png`, scaleUp(toRgba(sheet), 2));
}
// The recommended idea with the list orbs (d1 option 2).
const orb = IDEAS[0];
for (const narrow of [false, true]) {
  const cv = page(PAGE_LIST, orb, narrow, { listOrbs: true });
  checks.push(cv);
  write(`a-orb-with-list-orbs-${narrow ? "phone" : "desktop"}.png`, scaleUp(toRgba(cv), 3));
}
// True size (1x) pages of every idea, side by side, for the readability check.
{
  const w = 320 + 224;
  const cv = new SoftCanvas(w + 8, (IDEAS.length + 1) * 212 + 4);
  bg(cv);
  [null, ...IDEAS].forEach((idea, k) => {
    blit(cv, page(PAGE, idea, false).data, 320, 192, 4, 4 + k * 212);
    blit(cv, page(PAGE, idea, true).data, 224, 208, 328, 4 + k * 212 - 0);
  });
  write("all-ideas-1x.png", toRgba(cv));
}
// Colour-blind simulations of the recommended idea's states sheet, and of the page.
{
  const sheet = toRgba(statesSheet(orb));
  const kinds = ["deuteranopia", "protanopia", "tritanopia", "grey"];
  const h = sheet.height;
  const out = { width: sheet.width, height: h * kinds.length, rgba: Buffer.alloc(sheet.width * h * 4 * kinds.length) };
  kinds.forEach((k, i) => simulate(sheet, k).rgba.copy(out.rgba, i * sheet.width * h * 4));
  write("a-orb-colour-blind.png", scaleUp(out, 1));
}
// The main colours chip chart: every outfit's main colour in an empty and a filled socket on the box colour.
{
  const cv = new SoftCanvas(14 * 22 + 8, 30);
  bg(cv);
  const ctx = cv.getContext();
  OUTFITS.forEach((o, i) => {
    box(ctx, { x: 4 + i * 22, y: 4, w: 20, h: 22 }, COLOR.ink, COLOR.slate);
    orb.draw(ctx, 4 + i * 22 + 4, 4 + 5, { picked: false, state: "filled", letters: MAIN[o.id].swatch, slot: 0 });
  });
  write("main-colours.png", scaleUp(toRgba(cv), 4));
}
checks.forEach(checkPalette);
console.log(paletteViolations.size ? `NOT IN PALETTE: ${[...paletteViolations].join(", ")}` : "palette check: every pixel of every mockup is a palette colour");
silhouettes();
contrastTable();
