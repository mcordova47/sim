import type { Controls } from "../../input/controls";
import type { TapTarget } from "../../input/tap";
import palette from "../../../art/palette.json";
import { COLOR, withAlpha } from "../../render/colors";
import { drawText } from "../../render/font";
import { BaseActivity, needHost, registerActivity, type ActivityHost } from "../activity";
import { ART_LEVELS } from "../drawing/kinds";
import { makeSteps, MAX_SEED, MEDIUM_DRAWING, PAGE, SUBJECTS, type Subject } from "../drawing";
import { choice, menu, wrapText, type DialogResult } from "../dialog";
import { lookFor, offered, poolKey } from "../art-skill";
import { examineLayout } from "./examine";

// Draw (issue 260, docs/drawing-design.md section 3): a calm task at the standing desk (the player stands at the desk, facing it, with the
// sketchbook in hand: the `book` look the journal uses). Three quiet parts:
//   1. a list of what to draw: only the subjects not yet drawn at this ART level (so nothing is offered twice; at the top level the whole
//      list is back). The list is the game's own menu, so E, the arrows, Escape and a tap all work. Escape backs out and nothing is lost.
//   2. the page draws itself, shape by shape, over six seconds, on a card over the dimmed room. Reduced motion shows the finished page at once.
//   3. the finished drawing on the card at 4x (128 x 96) with its name. E, Escape or a tap closes it.
// There is no score and no grade: the task pays its base points and the level, not a result, decides how good the drawing is. The drawing is
// recorded in the sketchbook (works.book) with the look the level had at the time, and the subject is noted as drawn at this level, when the
// card is closed, together with the finished session that the skill counts: so a drawing is counted once and a level never counts a repeat.
// Nothing is typed and nothing is timed: the only keys are the list's and the one that closes the card.

export const REVEAL_SECONDS = 6;
export const CARD_SCALE = 4;
const DIM = withAlpha(COLOR.night, 0.72);
export const CARD_NOTE = "KEPT IN THE SKETCHBOOK.";
export const MENU_PROMPT = "What to draw?";

const hexOf = (key: string): string => (palette.colors as Record<string, { hex: string }>)[key]?.hex ?? COLOR.paper;

// What is shown at `t` seconds into the reveal: the index of the step (a page, from the blank one to the finished one).
export function stepAt(steps: number, seconds: number, total = REVEAL_SECONDS): number {
  if (steps <= 1) return 0;
  const f = Math.min(1, Math.max(0, seconds / total));
  return Math.min(steps - 1, Math.floor(f * steps));
}

type Phase = "choose" | "reveal" | "card";

export class DrawActivity extends BaseActivity {
  cancellable = true;
  readonly readsKeys = true;
  readonly readsLetters = false;
  readonly hidesStopHint = true;

  private phase: Phase = "choose";
  private time = 0;
  private level = 1;
  private subject: Subject = "sun";
  private seed = 0;
  private steps: string[][] = [];
  private kept = false;

  constructor(private readonly host: ActivityHost) {
    super();
  }

  // The clock stands still while you choose or look at the finished page, and runs while the page is drawn.
  get holdsClock(): boolean {
    return this.phase !== "reveal";
  }

  // The list as it is now: the subjects unlocked at this level and not yet drawn at it.
  list(): Subject[] {
    const art = this.host.art;
    const level = Math.min(ART_LEVELS, Math.max(1, Math.floor(art?.level() ?? 1)));
    return offered(level, art?.sketchbook.drawnAt(poolKey(level)) ?? []);
  }

  start(): void {
    const art = this.host.art;
    this.level = Math.min(ART_LEVELS, Math.max(1, Math.floor(art?.level() ?? 1)));
    const subjects = this.list();
    const node = menu(MENU_PROMPT, subjects.map((s) => choice(s.toUpperCase())));
    const opened = this.host.openDialog(node, (result) => this.chosen(result, subjects));
    // Another dialog is already open, so there is nothing to wait for.
    if (!opened) this.finish({ completed: false, quiet: true });
  }

  private chosen(result: DialogResult, subjects: Subject[]): void {
    if (this.done) return;
    const label = result.cancelled ? undefined : result.path[result.path.length - 1];
    const picked = subjects.find((s) => s.toUpperCase() === label);
    if (!picked) return this.finish({ completed: false, quiet: true });
    this.subject = picked;
    this.seed = Math.min(MAX_SEED, Math.floor(this.host.random() * (MAX_SEED + 1)));
    // The look is the one the level has now, kept with the drawing (a later level never changes an old page).
    this.steps = makeSteps(MEDIUM_DRAWING, picked, this.seed, lookFor(this.level), PAGE);
    this.time = 0;
    // Reduced motion (or a page with no steps): the finished page at once.
    this.phase = this.host.art?.reducedMotion() || this.steps.length <= 1 ? "card" : "reveal";
    if (this.phase === "card") this.progress = 1;
  }

  update(dt: number, controls: Controls): void {
    if (this.done) return;
    if (this.phase === "choose") return; // the menu runs itself
    if (this.phase === "reveal") {
      if (controls.cancelPressed) return this.cancel();
      this.time += Math.max(0, dt);
      this.progress = Math.min(1, this.time / REVEAL_SECONDS);
      if (this.time >= REVEAL_SECONDS) this.phase = "card";
      return;
    }
    if (controls.cancelPressed || controls.interactPressed) this.close();
  }

  // Backing out while choosing or while the page is being drawn: nothing is kept, counted or paid. Once the card is up the drawing is made, so
  // Escape there closes it like E does.
  cancel(): void {
    if (this.done) return;
    if (this.phase === "card") return this.close();
    this.finish({ completed: false, quiet: true });
  }

  // Closing the card keeps the drawing: the book, the subject drawn at this level, and the finished session the skill counts.
  private close(): void {
    if (this.done) return;
    if (!this.kept) {
      this.kept = true;
      const art = this.host.art;
      if (art) {
        const k = SUBJECTS.indexOf(this.subject);
        art.sketchbook.add({ s: this.seed, k, l: lookFor(this.level) });
        art.sketchbook.noteDrawn(poolKey(this.level), k);
      }
    }
    this.finish({ completed: true });
  }

  // A tap anywhere closes the card; while the page is drawn a tap does nothing (the back button stops it).
  tapTargets(screen: { width: number; height: number }): TapTarget[] {
    if (this.done || this.phase !== "card") return [];
    return [{ x: 0, y: 0, w: screen.width, h: screen.height, run: () => this.close() }];
  }

  // The page now showing: the finished one on the card, or the step the reveal has reached.
  page(): string[] | null {
    if (this.steps.length === 0) return null;
    if (this.phase === "card") return this.steps[this.steps.length - 1];
    if (this.phase === "reveal") return this.steps[stepAt(this.steps.length, this.time)];
    return null;
  }

  get shown(): Phase {
    return this.phase;
  }

  draw(ctx: CanvasRenderingContext2D, screen: { width: number; height: number }): void {
    const rows = this.page();
    if (this.done || !rows) return;
    const lay = examineLayout(screen);
    ctx.fillStyle = DIM;
    ctx.fillRect(0, 0, screen.width, screen.height);
    const { card, field } = lay;
    ctx.fillStyle = COLOR.ink;
    ctx.fillRect(card.x, card.y, card.w, card.h);
    ctx.fillStyle = COLOR.paper;
    ctx.fillRect(card.x + 1, card.y + 1, card.w - 2, card.h - 2);
    ctx.fillStyle = COLOR.ink;
    ctx.fillRect(field.x, field.y, field.w, field.h);
    ctx.fillStyle = COLOR.night;
    ctx.fillRect(field.x + 2, field.y + 2, field.w - 4, field.h - 4);
    // The page at 4x, centred in the field.
    const w = PAGE.w * CARD_SCALE;
    const h = PAGE.h * CARD_SCALE;
    const x0 = lay.picture.x + Math.floor((field.w - 4 - w) / 2);
    const y0 = lay.picture.y + Math.floor((field.h - 4 - h) / 2);
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        ctx.fillStyle = hexOf(row[x]);
        ctx.fillRect(x0 + x * CARD_SCALE, y0 + y * CARD_SCALE, CARD_SCALE, CARD_SCALE);
      }
    });
    // The words wait for the finished page.
    if (this.phase !== "card") return;
    const opts = { color: COLOR.ink, shadow: null } as const;
    drawText(ctx, this.subject.toUpperCase(), lay.name.x, lay.name.y, opts);
    wrapText(CARD_NOTE, lay.note.width).forEach((line, i) => drawText(ctx, line, lay.note.x, lay.note.y + i * lay.note.pitch, opts));
  }
}

registerActivity("draw", (_spec, item, host) => new DrawActivity(needHost(host, `Task "${item.id}"`)));
