import type { SkillLevel } from "./config";
import { ART_LEVELS, LEVELS, SUBJECTS, type Subject } from "./drawing/kinds";

// The ART skill's table and its pure rules (issue 260, docs/drawing-design.md section 8, decisions d1 and d3 to d6 of issue 260 and d13 of
// issue 264). No clock, no DOM, no save. The skill row in `SKILLS` (config.ts) reads its task ids and levels from here.
//
// Ten levels. The generator has six looks that pair up: levels 1 and 2 share look 1, 3 and 4 look 2, 5 and 6 look 3, 7 and 8 look 4, level 9
// look 5 and level 10 look 6. The look is what a drawing is made with (`Mark.l`); the level is the skill.
//
// How a level is earned: the two levels of a pair share one pool (issue 272). The Draw list offers only the subjects of the pool not yet drawn
// in the pair; the first level asks for the smaller half of it and the second for the rest. So a finished drawing is always a new subject for the level, which makes "draw each offered subject once" the same thing as
// "N more finished sessions", and the skills table's plain increments (`SkillLevel.more`, `settleSkill`) carry it with no change to the
// level-up code. `more` is not a number picked by hand: it is worked out here from how many subjects are unlocked at the level it is earned
// at (`pool`), so unlocking a subject changes the table in one place and the arithmetic follows. The only thing saved beside the skill
// record is which subjects were drawn at the current level (the `here` record in drawing/works.ts, keyed by `poolKey`), because the list needs it.

export const ART_SKILL = {
  taskIds: ["draw"],
  // The subjects each level unlocks (cumulative). Levels 3, 5, 7, 9 and 10 unlock none (3, 5, 7 and 9 only make the drawings look better;
  // 10 is the top). The snake is there from the start (issue 260 d1), always the elephant one (d4).
  subjectsAt: {
    1: ["sun", "mug", "plant", "snake"],
    2: ["house", "cat"],
    4: ["fish", "lamp"],
    6: ["face"],
  } as Readonly<Record<number, readonly Subject[]>>,
  // The look (1 to 6) each level draws with (d5).
  looks: [1, 1, 2, 2, 3, 3, 4, 4, 5, 6] as readonly number[],
  // Levels that share a look and so share a pool: the earlier asks for the smaller half (floor), the later for the rest (d6). Levels
  // outside a pair (9 and 10) ask for the whole pool.
  pairs: [
    [1, 2],
    [3, 4],
    [5, 6],
    [7, 8],
  ] as readonly (readonly [number, number])[],
} as const;

// The subjects you can draw at a level: everything unlocked at it or before, in the order of their number `k`.
export function unlockedAt(level: number): Subject[] {
  const at = clampLevel(level);
  const names = new Set<Subject>();
  for (const [from, list] of Object.entries(ART_SKILL.subjectsAt)) if (Number(from) <= at) for (const s of list) names.add(s);
  return SUBJECTS.filter((s) => names.has(s));
}

export const clampLevel = (level: number): number => Math.min(ART_LEVELS, Math.max(1, Number.isFinite(level) ? Math.floor(level) : 1));

// The pool size at a level: how many subjects are on offer when it starts.
export const pool = (level: number): number => unlockedAt(level).length;

// The look a drawing made at an ART level uses (1 to 6).
export const lookFor = (level: number): number => ART_SKILL.looks[clampLevel(level) - 1];

// The key of the shared pool a level draws from (the `here` record's `l`): the later level of its pair, so both levels of a pair read and
// write the one record, and a level outside a pair (9, 10) is its own key. Entering the later level of a pair therefore keeps what the earlier
// one drew; the first level of the next pair has a higher key, which makes the old record stale (it reads as empty), so no reset is needed.
export function poolKey(level: number): number {
  const at = clampLevel(level);
  const pair = ART_SKILL.pairs.find((x) => x.includes(at));
  return pair ? pair[1] : at;
}

// How many drawings a level asks for before the next one (issue 272: a pair shares ONE pool). The earlier level of a pair asks for the smaller
// half of its pool (rounded down). The later level asks for everything left of the pair's pool: its own pool (which may have grown, a subject
// unlocked at the later level joins) minus what the earlier level used, so by the end of the pair every subject has been drawn once. A level
// that has its look to itself (9 and 10) asks for the whole pool. Never less than 1. The top level asks for nothing (no next level), so this
// answers its whole pool for completeness.
export function drawingsNeeded(level: number): number {
  const at = clampLevel(level);
  const pair = ART_SKILL.pairs.find((x) => x.includes(at));
  if (!pair) return Math.max(1, pool(at));
  const first = Math.floor(pool(pair[0]) / 2);
  return Math.max(1, at === pair[0] ? first : pool(at) - first);
}

// The plain words of each level (the skills page's row and footer, and the level-up toast's line). Short, in the game's deadpan capitals.
// Words of the unlocks that are not built yet (the fridge, frames, paint by numbers, painting, sculpting) are left out until their issues
// land, which reword the line of the level that unlocks them (a wording change, not a rule change, so no epoch).
const WORDS: readonly (readonly [id: string, name: string, line: string])[] = [
  ["pen", "ONE PEN, ONE PAGE", "THE DRAWINGS ARE ONE COLOUR."],
  ["more", "A LITTLE MORE TO DRAW", "A HOUSE AND A CAT TO DRAW."],
  ["colour", "NEARLY INSIDE THE LINES", "THE DRAWINGS HAVE COLOUR."],
  ["fish", "MORE TO DRAW", "A FISH AND A LAMP TO DRAW."],
  ["neat", "NEAT, ON PURPOSE", "THE DRAWINGS HAVE NEAT LINES."],
  ["face", "A FACE FOR THE PAGE", "A FACE TO DRAW."],
  ["ground", "A FLOOR TO STAND ON", "THE DRAWINGS HAVE A GROUND."],
  ["steady", "A STEADY HAND", "THE LINES ARE STEADIER."],
  ["light", "KNOWS WHERE THE LIGHT IS", "THE DRAWINGS HAVE SHADOWS AND SKY."],
  ["squiggle", "SIGNS IT WITH A SQUIGGLE", "THE DRAWINGS HAVE A BORDER."],
];

// The levels as the skills table wants them: `more` for level i + 1 is what level i asks for (the first level has 0).
export const ART_LEVELS_TABLE: readonly SkillLevel[] = WORDS.map(([id, name, line], i) => ({ id, name, line, more: i === 0 ? 0 : drawingsNeeded(i) }));

// What the Draw list offers: the subjects unlocked at this level that are not in `drawn` (the subject numbers drawn in this level's pool: both
// levels of a pair). At the top
// level (nothing is asked, so nothing is used up) the whole list is back. If everything unlocked has somehow been drawn at a level that has
// not moved up (two devices' records joined), the whole list is offered too, so the menu is never empty.
export function offered(level: number, drawn: readonly number[], top: boolean = clampLevel(level) >= ART_LEVELS): Subject[] {
  const all = unlockedAt(level);
  if (top) return all;
  const left = all.filter((s) => !drawn.includes(SUBJECTS.indexOf(s)));
  return left.length > 0 ? left : all;
}

// Sanity: the table lines up with the generator's looks.
if (ART_SKILL.looks.length !== ART_LEVELS || Math.max(...ART_SKILL.looks) !== LEVELS || WORDS.length !== ART_LEVELS) throw new Error("the ART table does not match its levels");
