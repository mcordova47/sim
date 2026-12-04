import type { Controls } from "../../input/controls";
import type { TapTarget } from "../../input/tap";
import { COLOR, withAlpha } from "../../render/colors";
import { drawText, textWidth } from "../../render/font";
import { BaseActivity, needHost, registerActivity, type ActivityHost } from "../activity";
import { PAGE } from "../drawing";
import { SUBJECTS } from "../drawing/kinds";
import { FRIDGE_PLACES, markKey, type Mark } from "../drawing/works";
import { fridgePlaces, hangable, hexOf, magnetKey, paperRows, pageRows, STEEL_KEY } from "../drawing/fridge";
import { wrapText } from "../dialog";
import { examineLayout, type Rect } from "./examine";
import { paintBook, sketchbookLayout, TAP_GRACE, SKETCHBOOK_CARD_SCALE, TOSS_KEYS } from "./sketchbook";

// Hang a drawing (issue 262, docs/drawing-design.md sections 6.3 and 6.4): a task at the fridge, offered from ART level 2 once the sketchbook has a
// drawing that can go on the door. Two quiet steps over the dimmed room, the player standing in front of the fridge facing it with the sketchbook in hand.
//   1. The sketchbook, opened on the newest page (the same book as Look at sketchbook): LEFT and RIGHT look at another, E picks this one, Esc leaves.
//      A page that cannot be drawn at the paper's size (the snake that has swallowed an elephant) is not shown, so it is never refused with a word.
//   2. The door: the places the level has (one at ART 2, two at 4, three at 6) as papers at 4x, the chosen drawing shown in the highlighted place as
//      it will look. LEFT and RIGHT choose a place, E hangs it, Esc goes back to the book. T, Delete or Backspace takes down what is in the place
//      (a deliberate key, never a browse key and never E). What was there is not lost: it goes back in the book if it is no longer there.
// The door keeps its own copy of the numbers that draw the page, so a hung drawing stays when its page rolls out of the book. It pays nothing,
// counts toward nothing (its id is not in the ART row), has no cooldown and always ends quietly, with nothing moving.

export const PAGE_NOTE = "LEFT AND RIGHT TO LOOK. E TO PICK. ESC TO LEAVE.";
export const PAGE_NOTE_NARROW = "ARROWS LOOK. E PICK. ESC LEAVE.";
export const PLACE_NOTE = "LEFT AND RIGHT TO CHOOSE. E TO HANG. T TO TAKE DOWN. ESC BACK.";
export const PLACE_NOTE_NARROW = "ARROWS CHOOSE. E HANG. T DOWN. ESC BACK.";
const DIM = withAlpha(COLOR.night, 0.72);
const BUTTON_H = 14;
const DOOR_SCALE = 4;

const rect = (ctx: CanvasRenderingContext2D, key: string, x: number, y: number, w: number, h: number): void => {
  ctx.fillStyle = hexOf(key);
  ctx.fillRect(x, y, w, h);
};

export interface HangLayout {
  // the door's steel strip, and the top left of each place's paper on it (4x)
  door: Rect;
  spots: { x: number; y: number }[];
  hang: Rect;
  down: Rect;
  text: { x: number; y: number; width: number };
}

// Where the door, the places and the buttons go for a view: a pure function of the size, like `examineLayout`. `places` is how many papers there are.
export function hangLayout(view: { width: number; height: number }, places: number): HangLayout {
  const { card } = examineLayout(view);
  const pw = 8 * DOOR_SCALE;
  const gap = 12;
  const total = places * pw + (places - 1) * gap;
  const door = { x: card.x + 8, y: card.y + 8, w: card.w - 16, h: 4 * 2 + 6 * DOOR_SCALE + 14 };
  const x0 = door.x + Math.floor((door.w - total) / 2);
  const spots = Array.from({ length: places }, (_, i) => ({ x: x0 + i * (pw + gap), y: door.y + 12 }));
  const tossW = textWidth("TAKE DOWN") + 8;
  const hangW = textWidth("HANG") + 8;
  const by = card.y + card.h - 8 - BUTTON_H;
  return {
    door,
    spots,
    hang: { x: card.x + 8, y: by, w: hangW, h: BUTTON_H },
    down: { x: card.x + card.w - 8 - tossW, y: by, w: tossW, h: BUTTON_H },
    text: { x: card.x + 10, y: door.y + door.h + 8, width: card.w - 20 },
  };
}

type Phase = "page" | "place";

export class HangDrawingActivity extends BaseActivity {
  cancellable = true;
  readonly readsKeys = true;
  readonly readsLetters = false;
  readonly holdsClock = true;
  readonly hidesStopHint = true;

  private pages: Mark[] = [];
  private at = 0;
  private phase: Phase = "page";
  private spot = 0;
  private seconds = 0;

  constructor(private readonly host: ActivityHost) {
    super();
  }

  start(): void {
    this.refresh(Number.MAX_SAFE_INTEGER);
    // Nothing to hang, or nowhere to hang it (the task is not offered then): just a quiet end.
    if (this.pages.length === 0 || this.places === 0) this.finish({ completed: false, quiet: true });
  }

  get places(): number {
    return Math.min(FRIDGE_PLACES.length, fridgePlaces(this.host.art?.level() ?? 1));
  }

  get page(): Mark | null {
    return this.pages[this.at] ?? null;
  }

  get step(): Phase {
    return this.phase;
  }

  get place(): number {
    return this.spot;
  }

  get hasOlder(): boolean {
    return this.at > 0;
  }

  get hasNewer(): boolean {
    return this.at < this.pages.length - 1;
  }

  // What is in a place now, or null.
  hungIn(i: number): Mark | null {
    return this.host.art?.sketchbook.hungAt(FRIDGE_PLACES[i]) ?? null;
  }

  private refresh(want: number): void {
    this.pages = (this.host.art?.sketchbook.list() ?? []).filter(hangable);
    this.at = Math.max(0, Math.min(this.pages.length - 1, want));
  }

  look(step: -1 | 1): void {
    if (this.done || this.phase !== "page") return;
    const to = this.at + step;
    if (to >= 0 && to < this.pages.length) this.at = to;
  }

  // E on a page: go to the door, with the highlight on the place it is already in, else the first empty place, else the first.
  pick(): void {
    const mark = this.page;
    if (this.done || this.phase !== "page" || !mark || this.places === 0) return;
    const key = markKey(mark);
    const here = Array.from({ length: this.places }, (_, i) => i).find((i) => {
      const x = this.hungIn(i);
      return x !== null && markKey(x) === key;
    });
    const empty = Array.from({ length: this.places }, (_, i) => i).find((i) => this.hungIn(i) === null);
    this.spot = here ?? empty ?? 0;
    this.phase = "place";
  }

  choose(step: -1 | 1): void {
    if (this.done || this.phase !== "place") return;
    this.spot = Math.max(0, Math.min(this.places - 1, this.spot + step));
  }

  setSpot(i: number): void {
    if (!this.done && this.phase === "place" && i >= 0 && i < this.places) this.spot = i;
  }

  hang(): void {
    const mark = this.page;
    const book = this.host.art?.sketchbook;
    if (this.done || this.phase !== "place" || !mark || !book || this.spot >= this.places) return;
    book.hang(FRIDGE_PLACES[this.spot], mark);
    this.finish({ completed: false, quiet: true });
  }

  takeDown(): void {
    const book = this.host.art?.sketchbook;
    if (this.done || this.phase !== "place" || !book || this.spot >= this.places) return;
    book.takeDown(FRIDGE_PLACES[this.spot]);
    // Taking one down may have put a page back in the book.
    const keep = this.page ? markKey(this.page) : null;
    this.refresh(0);
    const back = keep === null ? -1 : this.pages.findIndex((m) => markKey(m) === keep);
    this.at = back >= 0 ? back : this.pages.length - 1;
  }

  back(): void {
    if (this.done) return;
    if (this.phase === "place") this.phase = "page";
    else this.close();
  }

  update(dt: number, controls: Controls): void {
    if (this.done) return;
    this.seconds += Math.max(0, dt);
    if (this.places === 0) return this.close();
    if (controls.cancelPressed) return this.back();
    if (controls.interactPressed) return this.phase === "page" ? this.pick() : this.hang();
    if (this.phase === "place" && TOSS_KEYS.some((k) => controls.keys.includes(k))) return this.takeDown();
    const step = controls.dirPressed === "left" ? -1 : controls.dirPressed === "right" ? 1 : 0;
    if (step === 0) return;
    if (this.phase === "page") this.look(step);
    else this.choose(step);
  }

  cancel(): void {
    this.close();
  }

  private close(): void {
    if (!this.done) this.finish({ completed: false, quiet: true });
  }

  tapTargets(screen: { width: number; height: number }): TapTarget[] {
    if (this.done || this.seconds < TAP_GRACE) return [];
    const back: TapTarget = { x: 0, y: 0, w: screen.width, h: screen.height, run: () => this.back() };
    if (this.phase === "page") {
      const lay = sketchbookLayout(screen);
      return [back, { ...lay.older, run: () => this.look(-1) }, { ...lay.newer, run: () => this.look(1) }, { ...lay.toss, run: () => this.pick() }];
    }
    const lay = hangLayout(screen, this.places);
    return [
      back,
      ...lay.spots.map((s, i) => ({ x: s.x - 3, y: lay.door.y, w: 8 * DOOR_SCALE + 6, h: lay.door.h, run: () => this.setSpot(i) })),
      { ...lay.hang, run: () => this.hang() },
      { ...lay.down, run: () => this.takeDown() },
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

  draw(ctx: CanvasRenderingContext2D, screen: { width: number; height: number }): void {
    const mark = this.page;
    if (this.done || !mark) return;
    ctx.fillStyle = DIM;
    ctx.fillRect(0, 0, screen.width, screen.height);
    if (this.phase === "page") this.drawPage(ctx, screen, mark);
    else this.drawDoor(ctx, screen, mark);
  }

  private drawPage(ctx: CanvasRenderingContext2D, screen: { width: number; height: number }, mark: Mark): void {
    const lay = examineLayout(screen);
    const btn = sketchbookLayout(screen);
    paintBook(ctx, lay.card);
    const rows = pageRows(mark);
    const w = PAGE.w * SKETCHBOOK_CARD_SCALE;
    const h = PAGE.h * SKETCHBOOK_CARD_SCALE;
    const x0 = lay.picture.x + Math.floor((lay.field.w - 4 - w) / 2);
    const y0 = lay.picture.y + Math.floor((lay.field.h - 4 - h) / 2);
    rect(ctx, "m", x0 - 1, y0 - 1, w + 2, h + 2);
    rows?.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) rect(ctx, row[x], x0 + x * SKETCHBOOK_CARD_SCALE, y0 + y * SKETCHBOOK_CARD_SCALE, SKETCHBOOK_CARD_SCALE, SKETCHBOOK_CARD_SCALE);
    });
    const opts = { color: COLOR.ink, shadow: null } as const;
    const narrow = screen.width < 300;
    const dx = narrow ? 11 : 0;
    drawText(ctx, SUBJECTS[mark.k].toUpperCase(), lay.name.x + dx, lay.name.y, opts);
    wrapText(narrow ? PAGE_NOTE_NARROW : PAGE_NOTE, lay.note.width - dx).forEach((line, i) => drawText(ctx, line, lay.note.x + dx, lay.note.y + (narrow ? 2 : 0) + i * lay.note.pitch, opts));
    this.button(ctx, btn.older, (ink) => this.arrow(ctx, btn.older, -1, ink), this.hasOlder);
    this.button(ctx, btn.newer, (ink) => this.arrow(ctx, btn.newer, 1, ink), this.hasNewer);
    this.button(ctx, btn.toss, () => drawText(ctx, "PICK", btn.toss.x + 4, btn.toss.y + Math.floor((btn.toss.h - 7) / 2), opts));
  }

  private drawDoor(ctx: CanvasRenderingContext2D, screen: { width: number; height: number }, mark: Mark): void {
    const card = examineLayout(screen).card;
    const lay = hangLayout(screen, this.places);
    rect(ctx, "1", card.x, card.y, card.w, card.h);
    rect(ctx, "6", card.x + 1, card.y + 1, card.w - 2, card.h - 2);
    // the door's steel, in an ink border
    rect(ctx, "1", lay.door.x, lay.door.y, lay.door.w, lay.door.h);
    rect(ctx, STEEL_KEY, lay.door.x + 1, lay.door.y + 1, lay.door.w - 2, lay.door.h - 2);
    for (let i = 0; i < this.places; i++) {
      const s = lay.spots[i];
      const shown = i === this.spot ? mark : this.hungIn(i);
      const rows = shown ? paperRows(shown) : null;
      const size = 8 * DOOR_SCALE;
      if (i === this.spot) rect(ctx, "d", s.x - 3, s.y - 9, size + 6, 6 * DOOR_SCALE + 12);
      if (!rows) rect(ctx, "4", s.x, s.y, size, 6 * DOOR_SCALE);
      rows?.forEach((row, y) => {
        for (let x = 0; x < row.length; x++) rect(ctx, row[x], s.x + x * DOOR_SCALE, s.y + y * DOOR_SCALE, DOOR_SCALE, DOOR_SCALE);
      });
      if (shown) rect(ctx, magnetKey(shown), s.x + 3 * DOOR_SCALE, s.y - DOOR_SCALE, 2 * DOOR_SCALE, DOOR_SCALE);
    }
    const opts = { color: COLOR.ink, shadow: null } as const;
    const narrow = screen.width < 300;
    const there = this.hungIn(this.spot);
    const same = there !== null && markKey(there) === markKey(mark);
    const head = `PLACE ${this.spot + 1}`;
    const what = same ? "THIS ONE IS HERE" : there ? "SWAPS WITH WHAT IS HERE" : "EMPTY";
    drawText(ctx, head, lay.text.x, lay.text.y, opts);
    drawText(ctx, what, lay.text.x, lay.text.y + 9, opts);
    wrapText(narrow ? PLACE_NOTE_NARROW : PLACE_NOTE, lay.text.width).forEach((line, i) => drawText(ctx, line, lay.text.x, lay.text.y + 22 + i * 9, opts));
    this.button(ctx, lay.hang, () => drawText(ctx, "HANG", lay.hang.x + 4, lay.hang.y + Math.floor((lay.hang.h - 7) / 2), opts));
    this.button(ctx, lay.down, (ink) => drawText(ctx, "TAKE DOWN", lay.down.x + 4, lay.down.y + Math.floor((lay.down.h - 7) / 2), { color: ink, shadow: null }), there !== null);
  }
}

registerActivity("hang-drawing", (_spec, item, host) => new HangDrawingActivity(needHost(host, `Task "${item.id}"`)));
