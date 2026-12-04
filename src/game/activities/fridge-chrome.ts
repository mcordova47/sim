import { hexOf } from "../drawing/fridge";
import type { Rect } from "./examine";

// The chrome of the two fridge cards (issue 262, Marc: fridge chrome the way the sketchbook card has its spiral book): the card is the fridge's door seen
// from the front. An ink outline, a soft grey steel edge, a cream-white enamel panel, a slim dark handle strip down the left (the cards keep clear of
// it: the sketchbook's rings use the same room) and two hinge nubs on the right edge. Palette keys only, nothing readable, nothing moves.
export const HANDLE = 11;

const rect = (ctx: CanvasRenderingContext2D, key: string, x: number, y: number, w: number, h: number): void => {
  ctx.fillStyle = hexOf(key);
  ctx.fillRect(x, y, w, h);
};

export function paintFridge(ctx: CanvasRenderingContext2D, card: Rect): void {
  rect(ctx, "1", card.x, card.y, card.w, card.h);
  // the steel edge, with a lighter top and left like light from the window
  rect(ctx, "5", card.x + 1, card.y + 1, card.w - 2, card.h - 2);
  rect(ctx, "6", card.x + 1, card.y + 1, card.w - 2, 1);
  rect(ctx, "6", card.x + 1, card.y + 1, 1, card.h - 2);
  // the enamel panel
  rect(ctx, "4", card.x + 3, card.y + 3, card.w - 6, card.h - 6);
  rect(ctx, "6", card.x + 4, card.y + 4, card.w - 8, card.h - 8);
  // the handle: a dark bar with a pale ridge and a shadow, with a gap of enamel round it
  const hy = card.y + 14;
  const hh = card.h - 28;
  rect(ctx, "1", card.x + 4, hy - 1, 6, hh + 2);
  rect(ctx, "3", card.x + 5, hy, 4, hh);
  rect(ctx, "5", card.x + 6, hy + 1, 1, hh - 2);
  // hinge nubs on the right edge
  for (const y of [card.y + 10, card.y + card.h - 18]) {
    rect(ctx, "1", card.x + card.w - 5, y, 5, 8);
    rect(ctx, "3", card.x + card.w - 4, y + 1, 3, 6);
  }
}
