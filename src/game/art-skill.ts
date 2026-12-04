import type { SkillLevel } from "./config";
import { ART_LEVELS, LEVELS, SUBJECTS, type Subject } from "./drawing/kinds";

// The ART skill's table and its pure rules (issue 260, docs/drawing-design.md section 8, decisions d1 and d3 to d6 of issue 260 and d13 of
// issue 264). No clock, no DOM, no save. The skill row in `SKILLS` (config.ts) reads its task ids and levels from here.
//
// Ten levels. The generator has six looks that pair up: levels 1 and 2 share look 1, 3 and 4 look 2, 5 and 6 look 3, 7 and 8 look 4, level 9
// look 5 and level 10 look 6. The look is what a drawing is made with (`Mark.l`); the level is the skill.
//
// How a level is earned: the two levels of a pair share one pool (issue 272). The Draw list offers only the subjects of the pool not yet drawn
// in the pair, so every subject is seen; the pair asks for `rounds` times its pool (the first level the smaller half, the second the rest). Each finished drawing is one more session, so the skills table's plain increments (`SkillLevel.more`, `settleSkill`) carry it with no change to the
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
  // The pace, the one number to tune (issue 272 d3): how many times over a pair's pool is drawn before the pair is finished (and a level
  // outside a pair draws its pool). 1 is each subject once (41 drawings to level 10), 2 twice (82), 3 three times (123). Within a round no
  // subject is offered twice, so every unlocked subject is seen; after it the whole list is offered again.
  rounds: 2,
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

// How many drawings a level asks for before the next one (issue 272: a pair shares ONE pool). The pair asks for `rounds` times its pool in all
// (the later level's pool, which includes what unlocked in the pair). The earlier level asks for the smaller half of that (rounded down, with
// its own smaller pool), the later for the rest, so earlier levels are the easier ones. A level that has its look to itself (9 and 10) asks for
// its whole pool `rounds` times over. Never less than 1. The top level asks for nothing (it has no next level), so this answers the same
// for completeness.
export function drawingsNeeded(level: number): number {
  const at = clampLevel(level);
  const pair = ART_SKILL.pairs.find((x) => x.includes(at));
  if (!pair) return Math.max(1, pool(at) * ART_SKILL.rounds);
  const first = Math.floor((pool(pair[0]) * ART_SKILL.rounds) / 2);
  return Math.max(1, at === pair[0] ? first : pool(pair[1]) * ART_SKILL.rounds - first);
}

// The words of each level (the skills page's row and footer, and the level-up toast's line). A level's line says only what it UNLOCKS to draw
// (issue 272 d4): the look of the drawings improves silently, so nothing here says the drawings got better. A level that unlocks nothing has
// no line (the toast is just "ART n/10", the footer is blank), and its name is a neutral deadpan phrase that does not describe the pictures.
// Words of the unlocks that are not built yet (the fridge, frames, paint by numbers, painting, sculpting) are left out until their issues
// land, which reword the line of the level that unlocks them (a wording change, not a rule change, so no epoch).
const WORDS: readonly (readonly [id: string, name: string, line: string])[] = [
  ["pen", "A PEN AND A PAGE", ""],
  ["more", "A LITTLE MORE TO DRAW", "A HOUSE AND A CAT TO DRAW."],
  ["again", "KEEPS AT IT", ""],
  ["fish", "MORE TO DRAW", "A FISH AND A LAMP TO DRAW."],
  ["still", "STILL AT IT", ""],
  ["face", "A FACE FOR THE PAGE", "A FACE TO DRAW."],
  ["desk", "BACK AT THE DESK", ""],
  ["habit", "A BIT OF A HABIT", ""],
  ["pens", "PENS EVERYWHERE", ""],
  ["always", "ALWAYS A PEN IN HAND", ""],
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
