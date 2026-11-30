import type { Controls } from "../../input/controls";
import { COLOR } from "../../render/colors";
import { fitLabel } from "../../render/dialog-box";
import { GLYPH_H, drawText } from "../../render/font";
import { hintLine } from "../../render/hints";
import { BaseActivity, needHost, registerActivity, type ActivityHost } from "../activity";

// The repotting list (issue 247, Marc's answer to d6 of issue 220): E on "Repot plant" opens a short list of the pots the plant pot can be
// in, the same shape as the clothes and plants lists (activities/outfit-slots.ts, pot-slots.ts): up and down pick, the room behind shows
// the pick at once, E repots into it, Escape changes nothing. Repotting is the task that counts: the choice is saved and the soil starts
// fresh (the task's effects) when you confirm, a different pot or the same one. The pick is shown through `Decor.potLookPreview`, which is never saved, so nothing is saved before E. No help text: the pots' names
// and the keys line.

// The pots, in `potLook` order: the value is the state variable's value (0 is the pot it always had, drawn by the plant itself).
export const POT_LOOKS = ["ORIGINAL", "TERRACOTTA", "TEAL", "BLUSH"] as const;

const ROW = GLYPH_H + 2;
const MARGIN = 17;
const PAD = 5;
const HEAD = ROW + 3;
const FOOT = ROW + 2;
const TITLE = "REPOT";

// The line of keys at the foot; on the touch layer it names the pad and the buttons.
export const footer = (): string =>
  hintLine([
    { key: "ARROWS", text: "PICK" },
    { key: "E", text: "REPOT" },
    { key: "ESC", text: "BACK" },
  ]);

export class PotLookActivity extends BaseActivity {
  cancellable = true;
  // Arrows and E are the list's keys.
  readonly readsKeys = true;
  readonly readsLetters = false;
  // No time pressure while you choose.
  readonly holdsClock = true;

  // Index into POT_LOOKS: the highlighted pot, also the `potLook` the room shows while the list is open.
  cursor: number;
  // The pot the plant is in now (the list opens on it).
  private readonly was: number;

  constructor(private readonly host: ActivityHost) {
    super();
    const now = Math.round(host.getState?.("potLook") ?? 0);
    this.was = Math.min(Math.max(now, 0), POT_LOOKS.length - 1);
    this.cursor = this.was;
    this.show();
  }

  // The room shows the highlighted pot at once, without saving anything.
  private show(): void {
    if (this.host.decor) this.host.decor.potLookPreview = this.cursor;
  }

  update(_dt: number, controls: Controls): void {
    if (this.done) return;
    if (controls.cancelPressed) return this.cancel();
    if (controls.interactPressed) return this.choose();
    const d = controls.dirPressed;
    if (d !== "up" && d !== "down") return;
    this.cursor = (this.cursor + (d === "up" ? -1 : 1) + POT_LOOKS.length) % POT_LOOKS.length;
    this.show();
  }

  // E: repot into the pick. The task's effects (fresh soil) follow because this ends as completed.
  private choose(): void {
    if (this.host.decor) this.host.decor.potLookPreview = null;
    this.host.setState("potLook", this.cursor);
    this.finish({ completed: true });
  }

  // Escape (and anything that drops the task): the pot as it was, quietly.
  cancel(): void {
    if (this.done) return;
    if (this.host.decor) this.host.decor.potLookPreview = null;
    this.finish({ completed: false, quiet: true });
  }

  draw(ctx: CanvasRenderingContext2D, screen: { width: number; height: number }, avoid?: { x: number; y: number; w: number; h: number }): void {
    if (this.done) return;
    const w = screen.width - 2 * MARGIN;
    const h = PAD * 2 + HEAD + POT_LOOKS.length * ROW + FOOT;
    // Along the bottom, so the shelf stays in view while you pick; along the top only when the player would be under the box.
    const x = MARGIN;
    const bottom = screen.height - 4 - h;
    const y = avoid !== undefined && avoid.y + avoid.h > bottom ? 4 : bottom;
    ctx.fillStyle = COLOR.ink;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = COLOR.paper;
    ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
    const opts = { color: COLOR.ink, shadow: null } as const;
    const left = x + PAD;
    drawText(ctx, TITLE, left, y + PAD, opts);
    POT_LOOKS.forEach((name, i) => {
      const top = y + PAD + HEAD + i * ROW;
      if (i === this.cursor) {
        ctx.fillStyle = COLOR.ink;
        ctx.fillRect(left, top, 1, 5);
        ctx.fillRect(left + 1, top + 1, 1, 3);
        ctx.fillRect(left + 2, top + 2, 1, 1);
      }
      drawText(ctx, name, left + 8, top, opts);
    });
    drawText(ctx, fitLabel(footer(), x + w - PAD - left), left, y + h - PAD - GLYPH_H, opts);
  }
}

registerActivity("pot-look", (_spec, item, host) => new PotLookActivity(needHost(host, `Task "${item.id}"`)));
