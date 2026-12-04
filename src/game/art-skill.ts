import type { SkillLevel } from "./config";
import { ART_LEVELS, LEVELS, SUBJECTS, type Subject } from "./drawing/kinds";

// The ART skill's table and its pure rules (issue 260, docs/drawing-design.md section 8, decisions d1 and d3 to d6 of issue 260 and d13 of
// issue 264). No clock, no DOM, no save. The skill row in `SKILLS` (config.ts) reads its task ids and levels from here.
//
// Ten levels. The generator has six looks that pair up: levels 1 and 2 share look 1, 3 and 4 look 2, 5 and 6 look 3, 7 and 8 look 4, level 9
// look 5 and level 10 look 6. The look is what a drawing is made with (`Mark.l`); the level is the skill.
//
// How a level is earned: the two levels of a pair share one pool (issue 272), which is every subject, available from level 1 (no subject is
// locked behind a level; what unlocks are the fridge, frames, paint by numbers, painting and sculpting, and the drawings improve on their own).
// The Draw list offers only the subjects not yet drawn in the pair, so every subject is seen once; the first level of a pair asks for the
// smaller half of the pool and the second for the rest, and a level with its look to itself (9 and 10) for the whole pool. Each finished
// drawing is one more session, so the skills table's plain increments (`SkillLevel.more`, `settleSkill`) carry it with no change to the
// level-up code; `more` is worked out here (`drawingsNeeded`), not picked by hand. The only thing saved beside the skill record is which
// subjects were drawn in the current pool (the `here` record in drawing/works.ts, keyed by `poolKey`), because the list needs it.

export const ART_SKILL = {
  taskIds: ["draw"],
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

export const clampLevel = (level: number): number => Math.min(ART_LEVELS, Math.max(1, Number.isFinite(level) ? Math.floor(level) : 1));

// The pool: every subject, the same at every level (the snake is always the elephant one, issue 260 d4).
export const POOL: readonly Subject[] = SUBJECTS;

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

// How many drawings a level asks for before the next one (issue 272: a pair shares ONE pool, drawn once). The earlier level of a pair asks for the
// smaller half of the pool (rounded down), the later for the rest, so earlier levels are the easier ones and every subject is drawn once per
// pair; a level that has its look to itself (9 and 10) asks for the whole pool. With nine subjects that is 4, 5, 4, 5, 4, 5, 4, 5, 9: 45
// drawings to level 10 (the top level asks for nothing, so its 9 is for completeness). The numbers follow from the pool and `pairs`.
export function drawingsNeeded(level: number): number {
  const at = clampLevel(level);
  const pair = ART_SKILL.pairs.find((x) => x.includes(at));
  if (!pair) return POOL.length;
  const first = Math.floor(POOL.length / 2);
  return at === pair[0] ? first : POOL.length - first;
}

// The words of each level (the skills page's row and footer, and the level-up toast's line). A line may only name something a level UNLOCKS that
// is built (issue 272 d4 and d5), and the drawings improve silently, so nothing here says they got better. The fridge is built (issue 262): level 2
// names its first place, 4 its second and 6 its third (the places are `FRIDGE_STEPS` in drawing/fridge.ts). The rest are empty until their issues
// add a line (frames 263, which also unlock at level 4 and should join the fridge's line there, paint by numbers 268, painting and sculpting
// later); a wording change, not a rule change, so no epoch. Names are neutral deadpan phrases that say nothing about the pictures.
const WORDS: readonly (readonly [id: string, name: string, line: string])[] = [
  ["pen", "A PEN AND A PAGE", ""],
  ["more", "ANOTHER PAGE", "A PLACE ON THE FRIDGE."],
  ["again", "KEEPS AT IT", ""],
  ["fish", "A FEW MORE PAGES", "A SECOND PLACE ON THE FRIDGE."],
  ["still", "STILL AT IT", ""],
  ["face", "A SPOT AT THE DESK", "A THIRD PLACE ON THE FRIDGE."],
  ["desk", "BACK AT THE DESK", ""],
  ["habit", "A BIT OF A HABIT", ""],
  ["pens", "PENS EVERYWHERE", ""],
  ["always", "ALWAYS A PEN IN HAND", ""],
];

// The levels as the skills table wants them: `more` for level i + 1 is what level i asks for (the first level has 0).
export const ART_LEVELS_TABLE: readonly SkillLevel[] = WORDS.map(([id, name, line], i) => ({ id, name, line, more: i === 0 ? 0 : drawingsNeeded(i) }));

// What the Draw list offers: the subjects that are not in `drawn` (the subject numbers drawn in this level's pool: both
// levels of a pair). At the top
// level (nothing is asked, so nothing is used up) the whole list is back. If everything has somehow been drawn at a level that has
// not moved up (two devices' records joined), the whole list is offered too, so the menu is never empty.
export function offered(level: number, drawn: readonly number[], top: boolean = clampLevel(level) >= ART_LEVELS): Subject[] {
  const all = [...POOL];
  if (top) return all;
  const left = all.filter((s) => !drawn.includes(SUBJECTS.indexOf(s)));
  return left.length > 0 ? left : all;
}

// Sanity: the table lines up with the generator's looks.
if (ART_SKILL.looks.length !== ART_LEVELS || Math.max(...ART_SKILL.looks) !== LEVELS || WORDS.length !== ART_LEVELS) throw new Error("the ART table does not match its levels");
