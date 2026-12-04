import type { Controls } from "../../input/controls";
import type { TapTarget } from "../../input/tap";
import { COLOR, withAlpha } from "../../render/colors";
import { drawText, textWidth } from "../../render/font";
import { BaseActivity, needHost, registerActivity, type ActivityHost } from "../activity";
import { PAGE } from "../drawing";
import { SUBJECTS } from "../drawing/kinds";
import { FRIDGE_PLACES, type Mark } from "../drawing/works";
import { hexOf, magnetKey, pageRows } from "../drawing/fridge";
import { examineLayout, type Rect } from "./examine";
import { HANDLE, paintFridge } from "./fridge-chrome";

// Look at fridge door (issue 262, docs/drawing-design.md section 6.2): a quiet look at the door in Examine's style, offered once something is hung.
// A card over the dimmed room shows the enamel door (activities/fridge-chrome.ts) with each hung drawing as a full page at 2x under its magnet, with its plain name below, so
// this is where you read what you drew (on the door in the room each is a doodle of 8 by 6 pixels). E, Escape or a tap anywhere closes it. It pays
// nothing, stores nothing, has no cooldown and always ends quietly; nothing moves. The player stands in front of the fridge, facing it.

export const DOOR_CARD_SCALE = 2;
const DIM = withAlpha(COLOR.night, 0.72);
// a page at 2x with a 1 pixel paper border, then room for the magnet above and the name below
const CELL_W = PAGE.w * DOOR_CARD_SCALE + 2;
const CELL_H = 4 + PAGE.h * DOOR_CARD_SCALE + 2 + 11;
const GAP = 6;

export interface DoorCell extends Rect {
  place: number;
}

// Where each hung drawing's cell goes: in a row of three on the wide view, in rows of two on the phone's narrow one, each row centred, all centred
// in the steel. A pure function of the view and which places hold a drawing.
export function doorCells(view: { width: number; height: number }, filled: readonly number[]): { door: Rect; cells: DoorCell[] } {
  const { card } = examineLayout(view);
  // clear of the handle on the left and the hinges on the right
  const door = { x: card.x + HANDLE + 4, y: card.y + 8, w: card.w - HANDLE - 4 - 10, h: card.h - 26 };
  const perRow = view.width >= 300 ? 3 : 2;
  const rows = Math.ceil(filled.length / perRow);
  const top = door.y + Math.floor((door.h - (rows * CELL_H + (rows - 1) * GAP)) / 2);
  const cells = filled.map((place, i) => {
    const row = Math.floor(i / perRow);
    const inRow = Math.min(perRow, filled.length - row * perRow);
    const left = door.x + Math.floor((door.w - (inRow * CELL_W + (inRow - 1) * GAP)) / 2);
    return { place, x: left + (i % perRow) * (CELL_W + GAP), y: top + row * (CELL_H + GAP), w: CELL_W, h: CELL_H };
  });
  return { door, cells };
}

export class FridgeDoorActivity extends BaseActivity {
  cancellable = true;
  readonly readsKeys = true;
  readonly readsLetters = false;
  readonly holdsClock = true;
  readonly hidesStopHint = true;

  private hung: { place: number; mark: Mark }[] = [];

  constructor(private readonly host: ActivityHost) {
    super();
  }

  start(): void {
    const book = this.host.art?.sketchbook;
    this.hung = FRIDGE_PLACES.flatMap((id, place) => {
      const mark = book?.hungAt(id) ?? null;
      return mark && pageRows(mark) ? [{ place, mark }] : [];
    });
    // Nothing hung (the task is not offered then): just a quiet end.
    if (this.hung.length === 0) this.finish({ completed: false, quiet: true });
  }

  get shown(): readonly { place: number; mark: Mark }[] {
    return this.hung;
  }

  update(_dt: number, controls: Controls): void {
    if (this.done) return;
    if (controls.cancelPressed || controls.interactPressed) this.close();
  }

  cancel(): void {
    this.close();
  }

  private close(): void {
    if (!this.done) this.finish({ completed: false, quiet: true });
  }

  tapTargets(screen: { width: number; height: number }): TapTarget[] {
    if (this.done) return [];
    return [{ x: 0, y: 0, w: screen.width, h: screen.height, run: () => this.close() }];
  }

  draw(ctx: CanvasRenderingContext2D, screen: { width: number; height: number }): void {
    if (this.done || this.hung.length === 0) return;
    const rect = (key: string, x: number, y: number, w: number, h: number) => {
      ctx.fillStyle = hexOf(key);
      ctx.fillRect(x, y, w, h);
    };
    ctx.fillStyle = DIM;
    ctx.fillRect(0, 0, screen.width, screen.height);
    const { card } = examineLayout(screen);
    const { cells } = doorCells(screen, this.hung.map((h) => h.place));
    paintFridge(ctx, card);
    const opts = { color: COLOR.ink, shadow: null } as const;
    cells.forEach((cell, i) => {
      const { mark } = this.hung[i];
      const rows = pageRows(mark);
      if (!rows) return;
      const px = cell.x;
      const py = cell.y + 4;
      // the page hangs straight on the enamel, with a thin pencil-grey edge so its white reads against the door
      rect("m", px - 1, py - 1, PAGE.w * DOOR_CARD_SCALE + 4, PAGE.h * DOOR_CARD_SCALE + 4);
      rect("6", px, py, PAGE.w * DOOR_CARD_SCALE + 2, PAGE.h * DOOR_CARD_SCALE + 2);
      rows.forEach((row, y) => {
        for (let x = 0; x < row.length; x++) rect(row[x], px + 1 + x * DOOR_CARD_SCALE, py + 1 + y * DOOR_CARD_SCALE, DOOR_CARD_SCALE, DOOR_CARD_SCALE);
      });
      // the magnet holding it, over the top edge
      const mx = px + Math.floor(CELL_W / 2) - 2;
      rect("1", mx - 1, cell.y, 6, 5);
      rect(magnetKey(mark), mx, cell.y + 1, 4, 3);
      const name = SUBJECTS[mark.k].toUpperCase();
      drawText(ctx, name, px + Math.floor((CELL_W - textWidth(name)) / 2), py + PAGE.h * DOOR_CARD_SCALE + 4, opts);
    });
    drawText(ctx, screen.width < 300 ? "TAP TO CLOSE" : "E TO CLOSE", card.x + HANDLE + 4, card.y + card.h - 17, opts);
  }
}

registerActivity("fridge-door", (_spec, item, host) => new FridgeDoorActivity(needHost(host, `Task "${item.id}"`)));
