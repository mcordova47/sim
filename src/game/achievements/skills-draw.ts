import type { Rect } from "../../input/tap";
import { drawButton } from "../../render/button";
import { COLOR } from "../../render/colors";
import { fitLabel } from "../../render/dialog-box";
import { drawText, textWidth } from "../../render/font";
import { hintLine } from "../../render/hints";
import { VIEW } from "../config";
import { LIST_LAYOUT } from "./draw";

// The SKILLS pause page (issue 219, docs/skills-research.md sections 4 and 5): one row for each skill you have started
// (the table lists a skill only after its first completion), its name and the name of the level it is at, and a footer
// that says in one plain line what it is like now. There is no number, bar, dot, rank, total or next level anywhere on
// it (docs/decor.md, collecting). It is static, so reduced motion needs nothing. It reads the picture's size live: one
// line a row on the 320 x 192 view (where the pause screen is drawn, on a phone too), two lines a row on the phone's
// 224 x 208 one. The same rectangles are drawn and tapped.

const PANEL = COLOR.night;
const MARGIN = 6;
const TOP = 18;
export const SKILLS_TITLE = "SKILLS";
export const SKILLS_EMPTY = "NOTHING YET.";
// Where the level's name starts on the desktop's one-line rows; the name column before it is 84 wide.
export const LEVEL_X = 96;
// Room kept at the right of a row for `3/6` (up to `99/99`, 29 px) and its gap.
export const NUM_W = 36;
export const NAME_W = LEVEL_X - MARGIN - 6;

export interface SkillsRow {
  name: string;
  level: string;
  line: string;
  // The level as a place in the skill's table, 1-based, and how many levels there are: drawn as `3/6` (issue 219, d4).
  number: number;
  of: number;
}

export const levelText = (row: Pick<SkillsRow, "number" | "of">): string => `${row.number}/${row.of}`;

export interface SkillsView {
  skills: readonly SkillsRow[];
  cursor: number;
  touch: boolean;
}

export interface SkillsLayout {
  narrow: boolean;
  rowH: number;
  perPage: number;
  footerTop: number;
  back: Rect;
}

export function skillsLayout(): SkillsLayout {
  const narrow = VIEW.width < 300;
  const rowH = narrow ? 20 : 10;
  const footerTop = LIST_LAYOUT.footerTop;
  const back = { x: VIEW.width - MARGIN - (textWidth("BACK") + 12), y: 1, w: textWidth("BACK") + 12, h: 14 };
  return { narrow, rowH, perPage: Math.max(1, Math.floor((footerTop - 2 - TOP) / rowH)), footerTop, back };
}

export const clampCursor = (cursor: number, count: number): number => Math.min(Math.max(cursor, 0), Math.max(0, count - 1));

// The first row shown: the cursor's row stays in view (centred when it can be).
export function skillsStart(cursor: number, count: number): number {
  const { perPage } = skillsLayout();
  return Math.min(Math.max(0, cursor - Math.floor(perPage / 2)), Math.max(0, count - perPage));
}

// The rows that show, with their rectangles (the picture draws these and the taps use them).
export function skillsRows(view: Pick<SkillsView, "skills" | "cursor">): Array<{ index: number; rect: Rect }> {
  const L = skillsLayout();
  const start = skillsStart(clampCursor(view.cursor, view.skills.length), view.skills.length);
  const out: Array<{ index: number; rect: Rect }> = [];
  for (let i = start; i < Math.min(view.skills.length, start + L.perPage); i++) out.push({ index: i, rect: { x: MARGIN - 3, y: TOP + (i - start) * L.rowH - 1, w: VIEW.width - 2 * (MARGIN - 3), h: L.rowH - 1 } });
  return out;
}

export function skillsButtons(touch: boolean): Array<{ id: "back"; label: string; rect: Rect }> {
  return touch ? [{ id: "back", label: "BACK", rect: skillsLayout().back }] : [];
}

export function skillsHint(): string {
  return hintLine([
    { key: "ARROWS", text: "LOOK" },
    { key: "ESC", text: "BACK" },
    { key: "L", text: "CLOSE" },
  ]);
}

// Every string the page can draw for a row, so a test can measure them all.
export function rowTexts(row: SkillsRow): { name: string; level: string; line: string } {
  const L = skillsLayout();
  return {
    name: fitLabel(row.name, L.narrow ? VIEW.width - 2 * MARGIN - NUM_W : NAME_W),
    level: fitLabel(row.level, VIEW.width - MARGIN - (L.narrow ? MARGIN : LEVEL_X) - NUM_W),
    line: fitLabel(row.line, VIEW.width - 2 * MARGIN),
  };
}

export function drawSkills(ctx: CanvasRenderingContext2D, view: SkillsView): void {
  const L = skillsLayout();
  ctx.fillStyle = PANEL;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawText(ctx, SKILLS_TITLE, MARGIN, 5, { color: COLOR.butter });
  for (const b of skillsButtons(view.touch)) drawButton(ctx, b.rect, b.label);

  const cursor = clampCursor(view.cursor, view.skills.length);
  if (view.skills.length === 0) drawText(ctx, SKILLS_EMPTY, MARGIN, TOP, { color: COLOR.mist, shadow: null });
  for (const { index, rect } of skillsRows(view)) {
    const here = index === cursor;
    if (here) {
      ctx.fillStyle = COLOR.slate;
      ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    }
    const t = rowTexts(view.skills[index]);
    drawText(ctx, t.name, MARGIN, rect.y + 1, { color: here ? COLOR.butter : COLOR.paper, shadow: null });
    drawText(ctx, levelText(view.skills[index]), VIEW.width - MARGIN, rect.y + 1, { color: COLOR.mist, shadow: null, align: "right" });
    if (L.narrow) drawText(ctx, t.level, MARGIN, rect.y + 10, { color: COLOR.mist, shadow: null });
    else drawText(ctx, t.level, LEVEL_X, rect.y + 1, { color: COLOR.mist, shadow: null });
  }

  // A small arrow at the foot (or the head) when there are more rows; no count.
  const start = skillsStart(cursor, view.skills.length);
  ctx.fillStyle = COLOR.mist;
  const ax = VIEW.width - MARGIN - 5;
  if (start + L.perPage < view.skills.length) {
    ctx.fillRect(ax, L.footerTop - 6, 5, 1);
    ctx.fillRect(ax + 1, L.footerTop - 5, 3, 1);
    ctx.fillRect(ax + 2, L.footerTop - 4, 1, 1);
  }
  if (start > 0) {
    ctx.fillRect(ax + 2, TOP, 1, 1);
    ctx.fillRect(ax + 1, TOP + 1, 3, 1);
    ctx.fillRect(ax, TOP + 2, 5, 1);
  }

  // The footer, as the achievement list's: the picked skill in butter, then what it is like now.
  const picked = view.skills[cursor];
  if (picked) {
    const t = rowTexts(picked);
    drawText(ctx, picked.name, MARGIN, L.footerTop, { color: COLOR.butter });
    drawText(ctx, levelText(picked), VIEW.width - MARGIN, L.footerTop, { color: COLOR.mist, shadow: null, align: "right" });
    drawText(ctx, t.line, MARGIN, L.footerTop + 10, { color: COLOR.paper });
  }
  drawText(ctx, skillsHint(), VIEW.width / 2, VIEW.height - 9, { color: COLOR.mist, align: "center" });
}
