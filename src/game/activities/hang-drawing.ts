import type { Controls } from "../../input/controls";
import type { TapTarget } from "../../input/tap";
import { COLOR, withAlpha } from "../../render/colors";
import { drawText, textWidth } from "../../render/font";
import { touchHints } from "../../render/hints";
import { BaseActivity, needHost, registerActivity, type ActivityHost } from "../activity";
import { PAGE } from "../drawing";
import { SUBJECTS } from "../drawing/kinds";
import { FRIDGE_PLACES, type Mark } from "../drawing/works";
import { fridgePlaces, hangable, hexOf, magnetKey, pageRows } from "../drawing/fridge";
import { wrapText } from "../dialog";
import { examineLayout, type Rect } from "./examine";
import { paintFridge } from "./fridge-chrome";
import { sketchbookLayout, TAP_GRACE, SKETCHBOOK_CARD_SCALE, TOSS_KEYS } from "./sketchbook";

// Hang a drawing (issue 262, docs/drawing-design.md sections 6.3 and 6.4): a task at the fridge, offered from ART level 2 while there is a drawing to
// hang or one hung. One quiet card over the dimmed room (the sketchbook look), the player standing in front of the fridge facing it with the
// sketchbook in hand. The fridge has ONE place for now (Marc, issue 262); the card says plainly what the place holds.
//   LEFT and RIGHT look at another page (a page that is hung is not in the book while it is hung), E hangs the shown page, T, Delete or Backspace
//   takes down what is hung (a deliberate key, never a browse key and never E), Esc leaves. Hanging over a drawing, or taking one down, puts that
//   drawing back in the book. With no page left to look at the card shows what is hung, so it can still be taken down.
//   A page that cannot be drawn at the paper's size (the snake that has swallowed an elephant) is not shown, so it is never refused with a word.
// Touch: arrow buttons, HANG and TAKE DOWN boxes (drawn on the touch layer only; on a desktop the note names the keys). It pays nothing, counts
// toward nothing (its id is not in the ART row), has no cooldown and always ends quietly, with nothing moving.

export const HANG_NOTE = "LEFT AND RIGHT TO LOOK. E TO HANG THIS ONE. T TO TAKE DOWN. ESC TO LEAVE.";
const DIM = withAlpha(COLOR.night, 0.72);
const BUTTON_H = 14;

const rect = (ctx: CanvasRenderingContext2D, key: string, x: number, y: number, w: number, h: number): void => {
  ctx.fillStyle = hexOf(key);
  ctx.fillRect(x, y, w, h);
};

export interface HangLayout {
  older: Rect;
  newer: Rect;
  hang: Rect;
  down: Rect;
}

// Where the buttons go for a view: a pure function of the size, like `examineLayout`. Wide: the arrows under the words, HANG in the far bottom corner
// and TAKE DOWN at the other end of that row. Narrow: the arrows beside the picture, HANG at the end of the name row and TAKE DOWN at the end of the
// line under it.
export function hangLayout(view: { width: number; height: number }): HangLayout {
  const lay = examineLayout(view);
  const sk = sketchbookLayout(view);
  const downW = textWidth("TAKE DOWN") + 8;
  if (view.width >= 300) {
    return { older: sk.older, newer: sk.newer, hang: sk.toss, down: { x: sk.toss.x - 8 - downW, y: sk.toss.y, w: downW, h: BUTTON_H } };
  }
  return { older: sk.older, newer: sk.newer, hang: sk.toss, down: { x: lay.card.x + lay.card.w - 8 - downW, y: lay.note.y + 2, w: downW, h: 11 } };
}

export class HangDrawingActivity extends BaseActivity {
  cancellable = true;
  readonly readsKeys = true;
  readonly readsLetters = false;
  readonly holdsClock = true;
  readonly hidesStopHint = true;

  private pages: Mark[] = [];
  private at = 0;
  private seconds = 0;

  constructor(private readonly host: ActivityHost) {
    super();
  }

  start(): void {
    this.refresh(Number.MAX_SAFE_INTEGER);
    // Nowhere to hang it, or nothing to hang and nothing hung (the task is not offered then): just a quiet end.
    if (this.places === 0 || (this.pages.length === 0 && !this.held)) this.finish({ completed: false, quiet: true });
  }

  get places(): number {
    return Math.min(FRIDGE_PLACES.length, fridgePlaces(this.host.art?.level() ?? 1));
  }

  // What the fridge's place holds now, or null.
  get held(): Mark | null {
    return this.host.art?.sketchbook.hungAt(FRIDGE_PLACES[0]) ?? null;
  }

  // The page on the card: the one being looked at, else what is hung (when the book has nothing to look at).
  get page(): Mark | null {
    return this.pages[this.at] ?? this.held;
  }

  get hasOlder(): boolean {
    return this.at > 0;
  }

  get hasNewer(): boolean {
    return this.at < this.pages.length - 1;
  }

  private refresh(want: number): void {
    this.pages = (this.host.art?.sketchbook.list() ?? []).filter(hangable);
    this.at = Math.max(0, Math.min(this.pages.length - 1, want));
  }

  look(step: -1 | 1): void {
    if (this.done) return;
    const to = this.at + step;
    if (to >= 0 && to < this.pages.length) this.at = to;
  }

  // E: hang the page on the card. What was hung goes back in the book.
  hang(): void {
    const mark = this.pages[this.at];
    const book = this.host.art?.sketchbook;
    if (this.done || !mark || !book || this.places === 0) return;
    book.hang(FRIDGE_PLACES[0], mark);
    this.finish({ completed: false, quiet: true });
  }

  // T: take down what is hung. It is a page in the book again, and the card shows it.
  takeDown(): void {
    const book = this.host.art?.sketchbook;
    const was = this.held;
    if (this.done || !book || !was) return;
    book.takeDown(FRIDGE_PLACES[0]);
    this.refresh(Number.MAX_SAFE_INTEGER);
    const back = this.pages.findIndex((m) => m.s === was.s && m.k === was.k && m.l === was.l && (m.m ?? 0) === (was.m ?? 0) && (m.v ?? 1) === (was.v ?? 1));
    if (back >= 0) this.at = back;
  }

  update(dt: number, controls: Controls): void {
    if (this.done) return;
    this.seconds += Math.max(0, dt);
    if (this.places === 0 || controls.cancelPressed) return this.close();
    if (controls.interactPressed) return this.hang();
    if (TOSS_KEYS.some((k) => controls.keys.includes(k))) return this.takeDown();
    if (controls.dirPressed === "left") this.look(-1);
    else if (controls.dirPressed === "right") this.look(1);
  }

  cancel(): void {
    this.close();
  }

  private close(): void {
    if (!this.done) this.finish({ completed: false, quiet: true });
  }

  // The arrows work on any pointer; HANG and TAKE DOWN are boxes on the touch layer only; any other tap closes. Nothing in the first moments.
  tapTargets(screen: { width: number; height: number }): TapTarget[] {
    if (this.done || this.seconds < TAP_GRACE) return [];
    const lay = hangLayout(screen);
    return [
      { x: 0, y: 0, w: screen.width, h: screen.height, run: () => this.close() },
      { ...lay.older, run: () => this.look(-1) },
      { ...lay.newer, run: () => this.look(1) },
      ...(touchHints() ? [{ ...lay.hang, run: () => this.hang() }, { ...lay.down, run: () => this.takeDown() }] : []),
    ];
  }

  private button(ctx: CanvasRenderingContext2D, r: Rect, draw: (ink: string) => void, live = true): void {
    ctx.fillStyle = COLOR.ink;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = COLOR.paper;
    ctx.fillRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
    draw(live ? COLOR.ink : COLOR.dusk);
  }

  private arrow(ctx: CanvasRenderingContext2D, r: Rect, dir: -1 | 1, ink: string): void {
    ctx.fillStyle = ink;
    const cx = r.x + Math.floor(r.w / 2);
    const cy = r.y + Math.floor(r.h / 2);
    for (let i = 0; i < 4; i++) ctx.fillRect(dir < 0 ? cx + 1 - i : cx - 2 + i, cy - (3 - i), 1, (3 - i) * 2 + 1);
  }

  // The plain line about the place: what it holds now.
  status(): string {
    const held = this.held;
    return held ? `FRIDGE: ${SUBJECTS[held.k].toUpperCase()}` : "FRIDGE: NOTHING";
  }

  draw(ctx: CanvasRenderingContext2D, screen: { width: number; height: number }): void {
    const mark = this.page;
    if (this.done || !mark) return;
    ctx.fillStyle = DIM;
    ctx.fillRect(0, 0, screen.width, screen.height);
    const lay = examineLayout(screen);
    const btn = hangLayout(screen);
    paintFridge(ctx, lay.card);
    const rows = pageRows(mark);
    const w = PAGE.w * SKETCHBOOK_CARD_SCALE;
    const h = PAGE.h * SKETCHBOOK_CARD_SCALE;
    const x0 = lay.picture.x + Math.floor((lay.field.w - 4 - w) / 2);
    const y0 = lay.picture.y + Math.floor((lay.field.h - 4 - h) / 2);
    rect(ctx, "m", x0 - 1, y0 - 1, w + 2, h + 2);
    rows?.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) rect(ctx, row[x], x0 + x * SKETCHBOOK_CARD_SCALE, y0 + y * SKETCHBOOK_CARD_SCALE, SKETCHBOOK_CARD_SCALE, SKETCHBOOK_CARD_SCALE);
    });
    // the magnet holding the page, over its top edge
    const mx = x0 + Math.floor(w / 2) - 3;
    rect(ctx, "1", mx - 1, y0 - 4, 8, 5);
    rect(ctx, magnetKey(mark), mx, y0 - 3, 6, 3);
    const opts = { color: COLOR.ink, shadow: null } as const;
    const narrow = screen.width < 300;
    const dx = narrow ? 11 : 0;
    drawText(ctx, SUBJECTS[mark.k].toUpperCase(), lay.name.x + dx, lay.name.y, opts);
    if (narrow) {
      // one line under the picture: the place, and on a desktop the keys (the boxes are for the touch layer)
      const line = touchHints() ? this.status() : `${this.status()}. E HANG. T DOWN.`;
      drawText(ctx, line, lay.note.x + dx, lay.note.y + 2, opts);
    } else {
      drawText(ctx, this.status(), lay.from.x, lay.from.y, opts);
      wrapText(HANG_NOTE, lay.note.width).forEach((line, i) => drawText(ctx, line, lay.note.x, lay.note.y + i * lay.note.pitch, opts));
    }
    this.button(ctx, btn.older, (ink) => this.arrow(ctx, btn.older, -1, ink), this.hasOlder);
    this.button(ctx, btn.newer, (ink) => this.arrow(ctx, btn.newer, 1, ink), this.hasNewer);
    if (touchHints()) {
      this.button(ctx, btn.hang, () => drawText(ctx, "HANG", btn.hang.x + 4, btn.hang.y + Math.floor((btn.hang.h - 7) / 2), opts), this.pages.length > 0);
      this.button(ctx, btn.down, (ink) => drawText(ctx, "TAKE DOWN", btn.down.x + 4, btn.down.y + Math.floor((btn.down.h - 7) / 2), { color: ink, shadow: null }), this.held !== null);
    }
  }
}

registerActivity("hang-drawing", (_spec, item, host) => new HangDrawingActivity(needHost(host, `Task "${item.id}"`)));
