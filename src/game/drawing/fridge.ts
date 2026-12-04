import palette from "../../../art/palette.json";
import { COLOR } from "../../render/colors";
import { makeMark, PAGE, PAPER } from "./index";
import { markKey, FRIDGE_PLACES, type Mark } from "./works";

// The fridge door (issue 262, docs/drawing-design.md section 6): where the papers go on the fridge sprite, what they look like, and the rules of
// who can hang what. Pure data and a painter that takes a canvas context; the game and the two cards (activities/hang-drawing.ts and
// fridge-door.ts) share it.

// A paper's top left on the 32 x 32 fridge sprite: one, on the right-hand door face of the strip (the 7 pixels under the top edge), 8 x 6, clear of the handles (columns 13 to 17) and the badge so it does not look like it blocks the doors (Marc, issue 262). The magnet is
// 2 pixels wide on the sprite's top edge, above the paper's middle (docs/drawing-mockups picture 06).
export const PAPER_SPOTS: readonly { x: number; y: number }[] = [{ x: 21, y: 1 }];

// The palette keys the page is drawn with (generator.ts `K`): the page's own white is `6`, a paper on the door is the cream `a`, the door's steel
// is the mist `5`, and the magnets are one of these.
const PAGE_KEY = "6";
const CREAM_KEY = "a";
export const STEEL_KEY = "5";
const MAGNET_KEYS = ["b", "h", "d", "g", "c", "j"] as const;

export const hexOf = (key: string): string => (palette.colors as Record<string, { hex: string }>)[key]?.hex ?? COLOR.ink;

// How many places the fridge has at an ART level (Marc, issue 262: one place from level 2 for now), and below the first
// level the fridge takes nothing.
export const FRIDGE_STEPS: readonly (readonly [level: number, places: number])[] = [[2, 1]];

export function fridgePlaces(level: number): number {
  let places = 0;
  for (const [from, n] of FRIDGE_STEPS) if (level >= from) places = n;
  return places;
}

// The magnet of a drawing: a colour chosen by its numbers, so it is always the same one.
export const magnetKey = (mark: Mark): string => MAGNET_KEYS[(mark.s + mark.k * 3 + mark.l) % MAGNET_KEYS.length];

const cachePaper = new Map<string, string[] | null>();
const cachePage = new Map<string, string[] | null>();

// The paper's rows (8 x 6) with the page's white turned cream, or null when it cannot be drawn.
export function paperRows(mark: Mark): string[] | null {
  const key = markKey(mark);
  if (!cachePaper.has(key)) {
    if (cachePaper.size > 64) cachePaper.clear();
    cachePaper.set(key, makeMark(mark, PAPER)?.map((r) => r.replaceAll(PAGE_KEY, CREAM_KEY)) ?? null);
  }
  return cachePaper.get(key) ?? null;
}

// What can go on the door: a drawing this build can draw at the paper's size. The snake with the elephant is for the page only (section 4.5), so it
// is not offered: it would be a blank paper.
export const hangable = (mark: Mark): boolean => paperRows(mark) !== null;

// The page's rows (32 x 24), as the close-up shows it.
export function pageRows(mark: Mark): string[] | null {
  const key = markKey(mark);
  if (!cachePage.has(key)) {
    if (cachePage.size > 32) cachePage.clear();
    cachePage.set(key, makeMark(mark, PAGE));
  }
  return cachePage.get(key) ?? null;
}

const px = (ctx: CanvasRenderingContext2D, key: string, x: number, y: number, w: number, h: number) => {
  ctx.fillStyle = hexOf(key);
  ctx.fillRect(x, y, w, h);
};

// Paints what is hung on the fridge door over the sprite, whose top left is at (ox, oy) at `scale` pixels to a sprite pixel: a paper at each place
// that has a drawing, and its magnet. Nothing is painted for an empty place. `hung` is the saved places.
export function paintPapers(ctx: CanvasRenderingContext2D, ox: number, oy: number, hung: (place: string) => Mark | null, scale = 1): void {
  FRIDGE_PLACES.forEach((place, i) => {
    const mark = hung(place);
    const rows = mark ? paperRows(mark) : null;
    if (!mark || !rows) return;
    const spot = PAPER_SPOTS[i];
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) px(ctx, row[x], ox + (spot.x + x) * scale, oy + (spot.y + y) * scale, scale, scale);
    });
    px(ctx, magnetKey(mark), ox + (spot.x + 3) * scale, oy + (spot.y - 1) * scale, 2 * scale, scale);
  });
}
