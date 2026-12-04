import type { Controls } from "../../input/controls";
import type { TapTarget } from "../../input/tap";
import palette from "../../../art/palette.json";
import { COLOR, withAlpha } from "../../render/colors";
import { drawText, textWidth } from "../../render/font";
import { touchHints } from "../../render/hints";
import { BaseActivity, needHost, registerActivity, type ActivityHost } from "../activity";
import { makeMark, PAGE } from "../drawing";
import type { Mark } from "../drawing/works";
import { SUBJECTS } from "../drawing/kinds";
import { wrapText } from "../dialog";
import { examineLayout, type Rect } from "./examine";

// Look at the sketchbook (issue 261, docs/drawing-design.md sections 4.6 and 6): a look at the table in Examine's style, at the standing desk
// next to Draw. A card over the dimmed room shows one drawing at 4x, each page drawn again from its saved mark at the look it was made at
// (so an old page stays as rough as it was). It opens on the newest page.
//   Keys: LEFT and RIGHT (or A and D) look at an older or newer page, one per press, stopping at the ends (no wrap, no number: you feel
//         where the book ends without being told how long it is). E or Escape (or X) closes. TOSS is a different, deliberate key: T, Delete
//         or Backspace, never a browse key and never E, so a held or mashed key cannot throw a page away.
//   Touch: a button for older and one for newer, a TOSS button set apart from them, and a tap anywhere else closes. A tap in the first
//          quarter second is ignored, so the tap that opened the task cannot land on TOSS.
// A toss is plain and final (no confirm): the page goes from the book (works.ts keeps a hidden placeholder so a sync cannot bring it back) and
// the card moves to the next page, or closes when the book is empty. It pays nothing, counts toward nothing (not the ART skill: its id is not in
// that row), has no cooldown and always ends quietly. Nothing moves, so reduced motion has nothing to turn off. No counts and no limit anywhere.

export const SKETCHBOOK_CARD_SCALE = 4;
export const TOSS_KEYS = ["KeyT", "Delete", "Backspace"] as const;
export const LOOK_NOTE = "LEFT AND RIGHT TO LOOK. T TO TOSS. E TO CLOSE.";
// The narrow card has one line under the picture, so the words are shorter.
export const LOOK_NOTE_NARROW = "ARROWS LOOK. T TOSS. E CLOSE.";
// Taps before this many seconds are ignored (the tap that opened the card).
export const TAP_GRACE = 0.25;
const DIM = withAlpha(COLOR.night, 0.72);
const BUTTON_H = 14;
const ARROW_W = 20;

const hexOf = (key: string): string => (palette.colors as Record<string, { hex: string }>)[key]?.hex ?? COLOR.paper;

// The chrome round the page: a spiral sketchbook seen from above (issue 261, decision d8). The cover is brown with an ink edge, the page a sheet
// of the palette's warm grey-white with a pencil-grey edge round the drawing, and wire rings run through punched holes down the left edge.
// Palette keys only, nothing readable.
const PAPER_KEY = "l";
const SPINE = 11;
const rect = (ctx: CanvasRenderingContext2D, key: string, x: number, y: number, w: number, h: number): void => {
  ctx.fillStyle = hexOf(key);
  ctx.fillRect(x, y, w, h);
};

// Paints the cover and the page over the whole card (text and buttons sit on the page).
export function paintBook(ctx: CanvasRenderingContext2D, card: Rect): void {
  rect(ctx, "1", card.x, card.y, card.w, card.h);
  rect(ctx, "8", card.x + 1, card.y + 1, card.w - 2, card.h - 2);
  const page = { x: card.x + SPINE, y: card.y + 5, w: card.w - SPINE - 5, h: card.h - 10 };
  // the sheet, with an ink edge and a shade on the cover below it
  rect(ctx, "7", page.x - 1, page.y + 1, page.w + 2, page.h + 1);
  rect(ctx, "1", page.x - 1, page.y - 1, page.w + 2, page.h + 2);
  rect(ctx, PAPER_KEY, page.x, page.y, page.w, page.h);
  // wire rings through punched holes
  for (let y = card.y + 8; y + 5 <= card.y + card.h - 5; y += 9) {
    rect(ctx, "1", page.x + 2, y + 1, 3, 3);
    rect(ctx, "3", card.x + 2, y, 10, 3);
    rect(ctx, "5", card.x + 3, y, 8, 1);
  }
}

export interface SketchbookLayout {
  older: Rect;
  newer: Rect;
  toss: Rect;
}

// Where the three buttons go, a pure function of the view like `examineLayout`. TOSS is always apart from the arrows: wide, the arrows sit under
// the words and TOSS in the far bottom corner; narrow, the arrows sit beside the picture and TOSS at the end of the name row below it.
export function sketchbookLayout(view: { width: number; height: number }): SketchbookLayout {
  const lay = examineLayout(view);
  const tossW = textWidth("TOSS") + 8;
  if (view.width >= 300) {
    const y = lay.note.y + 54;
    return {
      older: { x: lay.note.x, y, w: ARROW_W, h: BUTTON_H },
      newer: { x: lay.note.x + ARROW_W + 4, y, w: ARROW_W, h: BUTTON_H },
      toss: { x: lay.card.x + lay.card.w - 8 - tossW, y: lay.card.y + lay.card.h - 11 - BUTTON_H, w: tossW, h: BUTTON_H },
    };
  }
  const y = lay.field.y + Math.floor((lay.field.h - BUTTON_H) / 2);
  return {
    older: { x: lay.card.x + 19, y, w: ARROW_W + 4, h: BUTTON_H + 6 },
    newer: { x: lay.card.x + lay.card.w - 8 - (ARROW_W + 4), y, w: ARROW_W + 4, h: BUTTON_H + 6 },
    toss: { x: lay.card.x + lay.card.w - 8 - tossW, y: lay.name.y - 2, w: tossW, h: 11 },
  };
}

export class SketchbookActivity extends BaseActivity {
  cancellable = true;
  readonly readsKeys = true;
  readonly readsLetters = false;
  // No time pressure while you look, and no "ESC: STOP" over the card.
  readonly holdsClock = true;
  readonly hidesStopHint = true;

  private pages: Mark[] = [];
  private at = 0;
  private rows: string[] | null = null;
  private seconds = 0;

  constructor(private readonly host: ActivityHost) {
    super();
  }

  start(): void {
    this.refresh(Number.MAX_SAFE_INTEGER);
    // Nothing to look at (the task is not offered then): just a quiet end.
    if (this.pages.length === 0) this.finish({ completed: false, quiet: true });
  }

  // Reads the book again and puts the card on page `want` (newest when it is past the end). Pages this build cannot draw (made by a newer one)
  // are left out of the look, not thrown away.
  private refresh(want: number): void {
    const book = this.host.art?.sketchbook;
    this.pages = (book?.list() ?? []).filter((m) => makeMark(m) !== null);
    this.at = Math.max(0, Math.min(this.pages.length - 1, want));
    this.rows = this.pages.length > 0 ? makeMark(this.pages[this.at]) : null;
  }

  get page(): Mark | null {
    return this.pages[this.at] ?? null;
  }

  get hasOlder(): boolean {
    return this.at > 0;
  }

  get hasNewer(): boolean {
    return this.at < this.pages.length - 1;
  }

  look(step: -1 | 1): void {
    if (this.done) return;
    const to = this.at + step;
    if (to < 0 || to >= this.pages.length) return;
    this.at = to;
    this.rows = makeMark(this.pages[to]);
  }

  // Throws away the highlighted page for good. Then the next newer page is shown (or the one before when it was the newest), or the card
  // closes when nothing is left.
  toss(): void {
    if (this.done) return;
    const gone = this.page;
    const book = this.host.art?.sketchbook;
    if (!gone || !book) return;
    book.remove(gone);
    this.refresh(this.at);
    if (this.pages.length === 0) this.close();
  }

  update(dt: number, controls: Controls): void {
    if (this.done) return;
    this.seconds += Math.max(0, dt);
    if (controls.cancelPressed || controls.interactPressed) return this.close();
    if (TOSS_KEYS.some((k) => controls.keys.includes(k))) return this.toss();
    if (controls.dirPressed === "left") this.look(-1);
    else if (controls.dirPressed === "right") this.look(1);
  }

  cancel(): void {
    this.close();
  }

  private close(): void {
    if (!this.done) this.finish({ completed: false, quiet: true });
  }

  // The arrows only act when there is a page that way, TOSS only on a page, and any other tap closes. Nothing at all in the first moments.
  tapTargets(screen: { width: number; height: number }): TapTarget[] {
    if (this.done || this.seconds < TAP_GRACE) return [];
    const lay = sketchbookLayout(screen);
    return [
      { x: 0, y: 0, w: screen.width, h: screen.height, run: () => this.close() },
      { ...lay.older, run: () => this.look(-1) },
      { ...lay.newer, run: () => this.look(1) },
      // TOSS is a box for the touch layer only: on a desktop nothing highlights it and no key is shown on it, so the note names the key instead.
      ...(touchHints() ? [{ ...lay.toss, run: () => this.toss() }] : []),
    ];
  }

  private button(ctx: CanvasRenderingContext2D, r: Rect, draw: (ink: string) => void, live = true): void {
    ctx.fillStyle = COLOR.ink;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = COLOR.paper;
    ctx.fillRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
    draw(live ? COLOR.ink : COLOR.dusk);
  }

  // A pixel triangle pointing left or right, centred in the button.
  private arrow(ctx: CanvasRenderingContext2D, r: Rect, dir: -1 | 1, ink: string): void {
    ctx.fillStyle = ink;
    const cx = r.x + Math.floor(r.w / 2);
    const cy = r.y + Math.floor(r.h / 2);
    for (let i = 0; i < 4; i++) {
      const x = dir < 0 ? cx + 1 - i : cx - 2 + i;
      ctx.fillRect(x, cy - (3 - i), 1, (3 - i) * 2 + 1);
    }
  }

  draw(ctx: CanvasRenderingContext2D, screen: { width: number; height: number }): void {
    const rows = this.rows;
    if (this.done || !rows) return;
    const lay = examineLayout(screen);
    const btn = sketchbookLayout(screen);
    ctx.fillStyle = DIM;
    ctx.fillRect(0, 0, screen.width, screen.height);
    const { card, field } = lay;
    paintBook(ctx, card);
    // The page at 4x, centred in the field.
    const w = PAGE.w * SKETCHBOOK_CARD_SCALE;
    const h = PAGE.h * SKETCHBOOK_CARD_SCALE;
    const x0 = lay.picture.x + Math.floor((field.w - 4 - w) / 2);
    const y0 = lay.picture.y + Math.floor((field.h - 4 - h) / 2);
    // a thin pencil-grey edge round the drawing, like a print laid on the sheet
    rect(ctx, "m", x0 - 1, y0 - 1, w + 2, h + 2);
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        ctx.fillStyle = hexOf(row[x]);
        ctx.fillRect(x0 + x * SKETCHBOOK_CARD_SCALE, y0 + y * SKETCHBOOK_CARD_SCALE, SKETCHBOOK_CARD_SCALE, SKETCHBOOK_CARD_SCALE);
      }
    });
    const opts = { color: COLOR.ink, shadow: null } as const;
    const mark = this.page;
    // Narrow, the words run under the picture across the whole card, so they start right of the rings.
    const dx = screen.width >= 300 ? 0 : SPINE;
    if (mark) drawText(ctx, SUBJECTS[mark.k].toUpperCase(), lay.name.x + dx, lay.name.y, opts);
    wrapText(dx === 0 ? LOOK_NOTE : LOOK_NOTE_NARROW, lay.note.width - dx).forEach((line, i) => drawText(ctx, line, lay.note.x + dx, lay.note.y + (dx === 0 ? 0 : 2) + i * lay.note.pitch, opts));
    this.button(ctx, btn.older, (ink) => this.arrow(ctx, btn.older, -1, ink), this.hasOlder);
    this.button(ctx, btn.newer, (ink) => this.arrow(ctx, btn.newer, 1, ink), this.hasNewer);
    if (touchHints()) this.button(ctx, btn.toss, () => drawText(ctx, "TOSS", btn.toss.x + 4, btn.toss.y + Math.floor((btn.toss.h - 7) / 2), opts));
  }
}

registerActivity("sketchbook", (_spec, item, host) => new SketchbookActivity(needHost(host, `Task "${item.id}"`)));
