import type { Direction } from "./direction";
import { FINGERSTYLE, GUITAR_SKILL } from "./config";
import { barLength, grooveChord, groovePattern, grooveSlotTime, grooveSlots, melodyNote, slotLength } from "./groove-timing";

// The pure part of the fingerstyle timing game (issue 228, docs/fingerstyle-research.md sections 2 and 6):
// the cue schedule, the judge and where the lane draws a cue. Nothing here touches audio, a clock or the
// canvas, so all of it is tested with plain numbers.
//
// Times are seconds from the loop's origin (the instant its first pluck, in the lead-in bar, starts). The
// loop's bars are counted from there, so the lead-in is bar 0 and the first cue's bar is bar
// `leadInBars`; a cue's chord is the loop's chord for its bar (`grooveChord`), so the cue and the loop
// cannot disagree.

const LETTER: Record<string, Direction> = { L: "left", R: "right", U: "up", D: "down" };

export interface Pattern {
  id: string;
  // One string of four characters (L R U D, or "." for none) per bar of the progression.
  bars: readonly string[];
  // A steady pattern (issue 252): a cue on every nth empty slot across the whole session, the first at slot
  // `offset`, the arrows cycling through `FINGERSTYLE.steadyOrder`. `bars` then only shows the first pass; the
  // cues come from `every` and `offset`.
  every?: number;
  offset?: number;
}

export interface Cue {
  // Position in the schedule, 0 up.
  index: number;
  // The loop's bar (counted from the origin, the lead-in is 0) and the empty slot in it, 0 to 3.
  bar: number;
  slot: number;
  // The pluck number counted across all bars, and the seconds from the origin (`grooveSlotTime`).
  pluck: number;
  time: number;
  dir: Direction;
  chord: string;
  // The note the arrow sounds over that chord: semitones from A4 (`melodyNote`).
  note: number;
}

// The plucks of a bar that are empty, where the melody goes: the positions of "h" in the loop's pattern.
export function emptySlots(): number[] {
  return [...groovePattern()].flatMap((ch, i) => (ch === "h" ? [i] : []));
}

export const progressionBars = (): number => GUITAR_SKILL.groove.progression.length;

// The arrow of the steady pattern that falls on empty slot number `hole` of the session (0 up from the first
// cue's bar, four a bar), or undefined if it has no cue there.
function steadyLetter(every: number, offset: number, hole: number): string | undefined {
  if (hole < offset || (hole - offset) % every !== 0) return undefined;
  const order = FINGERSTYLE.steadyOrder;
  return order[((hole - offset) / every) % order.length];
}

// The steady patterns of `FINGERSTYLE.steady` as patterns. They are not in `FINGERSTYLE.patterns`, which is the
// random pool; `allPatterns` is both.
export function steadyPatterns(): Pattern[] {
  const per = emptySlots().length;
  return FINGERSTYLE.steady.map(({ id, every, offset }) => ({
    id,
    every,
    offset,
    bars: Array.from({ length: progressionBars() }, (_, b) => Array.from({ length: per }, (_, k) => steadyLetter(every, offset, b * per + k) ?? ".").join("")),
  }));
}
export const allPatterns = (): Pattern[] => [...FINGERSTYLE.patterns, ...steadyPatterns()];

// Seconds from the origin to the end of the session: the lead-in and every pass.
export function sessionLength(): number {
  return (FINGERSTYLE.leadInBars + FINGERSTYLE.passes * progressionBars()) * barLength();
}

// The cues of `pattern` over every pass, in time order. `origin` is added to every time.
export function fingerstyleCues(pattern: Pattern, origin = 0): Cue[] {
  const empty = emptySlots();
  const perBar = grooveSlots();
  const cues: Cue[] = [];
  const bars = progressionBars();
  for (let pass = 0; pass < FINGERSTYLE.passes; pass++) {
    for (let b = 0; b < bars; b++) {
      const bar = FINGERSTYLE.leadInBars + pass * bars + b;
      const row = pattern.bars[b] ?? "";
      for (let slot = 0; slot < empty.length; slot++) {
        const letter = pattern.every ? steadyLetter(pattern.every, pattern.offset ?? 0, (pass * bars + b) * empty.length + slot) : row[slot];
        const dir = LETTER[letter ?? "."];
        if (!dir) continue;
        const pluck = bar * perBar + empty[slot];
        const chord = grooveChord(bar);
        cues.push({ index: cues.length, bar, slot, pluck, time: origin + grooveSlotTime(pluck), dir, chord, note: melodyNote(chord, dir) });
      }
    }
  }
  return cues;
}

// The rules for a steady pattern. It relaxes two of the others, on purpose: the minimum of cues in a bar (every
// third or fourth slot leaves some bars with one or none, and that is the point), and the one-pass counting (the
// cues do not come round on each pass, they run on across the whole session). The share and the repeat rules stay.
function steadyProblems(pattern: Pattern): string[] {
  const name = `pattern "${pattern.id}"`;
  const every = pattern.every!;
  const offset = pattern.offset ?? 0;
  if (!Number.isInteger(offset) || offset < 0 || offset >= every) return [`${name} needs a whole "offset" from 0 to every - 1 (it is ${offset})`];
  if (!Number.isInteger(every) || every < 1 || every > emptySlots().length * progressionBars()) return [`${name} needs a whole "every" from 1 to a pass's ${emptySlots().length * progressionBars()} slots (it is ${every})`];
  const cues = fingerstyleCues(pattern);
  const problems: string[] = [];
  if (cues.length < 2) problems.push(`${name} has ${cues.length} cue(s); at least 2 are needed`);
  const counts: Record<string, number> = {};
  for (const c of cues) counts[c.dir] = (counts[c.dir] ?? 0) + 1;
  for (const [dir, n] of Object.entries(counts)) {
    if (n / cues.length > FINGERSTYLE.maxArrowShare + 1e-9) problems.push(`${name} has ${dir} in ${n} of ${cues.length} cues (more than ${FINGERSTYLE.maxArrowShare * 100} percent)`);
  }
  for (let i = 1; i < cues.length; i++) {
    if (cues[i].time - cues[i - 1].time < FINGERSTYLE.repeatGap && cues[i].dir === cues[i - 1].dir) {
      problems.push(`${name} repeats ${cues[i].dir} across a gap shorter than ${FINGERSTYLE.repeatGap} s (bar ${cues[i].bar})`);
      break;
    }
  }
  return problems;
}

// What is wrong with a pattern, as plain sentences (none: it is fine). Used by the data test and by the
// validator, which names the task.
export function patternProblems(pattern: Pattern): string[] {
  const problems: string[] = [];
  const name = `pattern "${pattern.id}"`;
  const slots = emptySlots().length;
  if (pattern.every !== undefined) return steadyProblems(pattern);
  if (pattern.bars.length !== progressionBars()) {
    return [`${name} needs ${progressionBars()} bars, one per chord of the progression (it has ${pattern.bars.length})`];
  }
  pattern.bars.forEach((row, b) => {
    if (typeof row !== "string" || row.length !== slots || !/^[LRUD.]+$/.test(row)) {
      problems.push(`${name} bar ${b + 1} must be ${slots} characters from L R U D and "." (it is "${String(row)}")`);
    }
  });
  if (problems.length) return problems;
  const cues = fingerstyleCues(pattern);
  const perBar = new Array<number>(progressionBars()).fill(0);
  for (const c of cues) perBar[(c.bar - FINGERSTYLE.leadInBars) % progressionBars()]++;
  // The same cues come round on every pass, so one pass decides these.
  const pass = cues.slice(0, cues.length / FINGERSTYLE.passes);
  perBar.forEach((n, b) => {
    const once = n / FINGERSTYLE.passes;
    if (once < FINGERSTYLE.minCuesPerBar) problems.push(`${name} bar ${b + 1} has ${once} cue(s); at least ${FINGERSTYLE.minCuesPerBar} are needed`);
  });
  const counts: Record<string, number> = {};
  for (const c of pass) counts[c.dir] = (counts[c.dir] ?? 0) + 1;
  for (const [dir, n] of Object.entries(counts)) {
    if (n / pass.length > FINGERSTYLE.maxArrowShare + 1e-9) problems.push(`${name} has ${dir} in ${n} of ${pass.length} cues (more than ${FINGERSTYLE.maxArrowShare * 100} percent)`);
  }
  for (let i = 1; i < cues.length; i++) {
    if (cues[i].time - cues[i - 1].time < FINGERSTYLE.repeatGap && cues[i].dir === cues[i - 1].dir) {
      problems.push(`${name} repeats ${cues[i].dir} across a gap shorter than ${FINGERSTYLE.repeatGap} s (bar ${cues[i].bar})`);
      break;
    }
  }
  return problems;
}

// ---------------------------------------------------------------- the judge

export type CueOutcome = "hit" | "wrong" | "miss";
// What a press was: the right arrow in a window, another arrow in one, or free play (nothing is asked of it).
export type PressResult = "hit" | "wrong" | "free";

const EPS = 1e-9;

// The cue whose slot is nearest to `time`, if it is within `window` seconds (either side); null if none.
export function cueNear(cues: readonly Cue[], time: number, window = FINGERSTYLE.window): number | null {
  let best: number | null = null;
  let bestGap = Infinity;
  for (const c of cues) {
    const gap = Math.abs(c.time - time);
    if (gap <= window + EPS && gap < bestGap) {
      best = c.index;
      bestGap = gap;
    }
  }
  return best;
}

// Judges one press, writing into `outcomes` (one slot per cue, null while undecided). The nearest cue in
// reach is the press's cue; the first press for a cue decides it, right or wrong, and a later press for
// the same cue, or one near no cue, is free play. A cue is never used twice.
export function judgePress(
  cues: readonly Cue[],
  outcomes: (CueOutcome | null)[],
  time: number,
  dir: Direction,
  window = FINGERSTYLE.window,
): PressResult {
  const i = cueNear(cues, time, window);
  if (i === null || outcomes[i] !== null) return "free";
  outcomes[i] = cues[i].dir === dir ? "hit" : "wrong";
  return outcomes[i] === "hit" ? "hit" : "wrong";
}

// Marks every undecided cue whose window has closed by `time` as missed. Returns how many it closed.
export function closeWindows(cues: readonly Cue[], outcomes: (CueOutcome | null)[], time: number, window = FINGERSTYLE.window): number {
  let closed = 0;
  for (const c of cues) {
    if (outcomes[c.index] === null && time > c.time + window + EPS) {
      outcomes[c.index] = "miss";
      closed++;
    }
  }
  return closed;
}

export interface Press {
  time: number;
  dir: Direction;
}

export interface Judgement {
  outcomes: CueOutcome[];
  // One result per press, in the order they were given.
  results: PressResult[];
  hits: number;
  // hits / cues (1 when there are no cues, as the notes game does).
  quality: number;
}

// The whole session at once: `presses` (any order; they are judged in time order) against `cues`.
export function judge(cues: readonly Cue[], presses: readonly Press[], window = FINGERSTYLE.window): Judgement {
  const outcomes: (CueOutcome | null)[] = cues.map(() => null);
  const results: PressResult[] = new Array(presses.length);
  presses
    .map((p, i) => ({ p, i }))
    .sort((a, b) => a.p.time - b.p.time || a.i - b.i)
    .forEach(({ p, i }) => {
      results[i] = judgePress(cues, outcomes, p.time, p.dir, window);
    });
  const done = outcomes.map((o): CueOutcome => o ?? "miss");
  const hits = done.filter((o) => o === "hit").length;
  return { outcomes: done, results, hits, quality: cues.length === 0 ? 1 : hits / cues.length };
}

// ------------------------------------------------------------------ the lane

export interface LaneGeometry {
  // The panel, in screen pixels.
  x: number;
  y: number;
  w: number;
  h: number;
  // Where the marker stands (screen x), and the scroll scale.
  markerX: number;
  pxPerSecond: number;
  // How far past the marker the lane reaches, in seconds.
  aheadSeconds: number;
  narrow: boolean;
}

export function laneGeometry(screen: { width: number; height: number }): LaneGeometry {
  const L = FINGERSTYLE.lane;
  const narrow = screen.width < L.narrowBelow;
  const part = narrow ? L.narrow : L.wide;
  const w = screen.width - 2 * L.margin;
  const x = L.margin;
  return {
    x,
    y: screen.height - L.height - L.bottom,
    w,
    h: L.height,
    markerX: x + part.marker,
    pxPerSecond: L.pxPerPluck / slotLength(),
    aheadSeconds: part.ahead * slotLength(),
    narrow,
  };
}

export type CueLook = "next" | "waiting" | "hit" | "missed";

export interface LaneCue {
  index: number;
  // The centre of the arrow, in screen pixels.
  x: number;
  look: CueLook;
}

// The first cue whose window has not closed and which has not been answered: the one to play now or next.
export function nextCue(cues: readonly Cue[], outcomes: readonly (CueOutcome | null)[], time: number, window = FINGERSTYLE.window): number | null {
  for (const c of cues) if (outcomes[c.index] === null && time <= c.time + window + EPS) return c.index;
  return null;
}

// True while a cue still waiting for its answer has `time` inside its window.
export function windowOpen(cues: readonly Cue[], outcomes: readonly (CueOutcome | null)[], time: number, window = FINGERSTYLE.window): boolean {
  return cues.some((c) => outcomes[c.index] === null && Math.abs(c.time - time) <= window + EPS);
}

// Where each visible cue stands at `time`. Scrolling: a pure function of time (x moves smoothly). Reduced
// motion: the next few cues in a fixed row that advances one place when a cue is answered or its window
// closes, so no position depends on the time between slots.
export function laneLayout(
  cues: readonly Cue[],
  outcomes: readonly (CueOutcome | null)[],
  time: number,
  reduced: boolean,
  geometry: LaneGeometry,
  window = FINGERSTYLE.window,
): LaneCue[] {
  const next = nextCue(cues, outcomes, time, window);
  const look = (c: Cue): CueLook => {
    const o = outcomes[c.index];
    if (o === "hit") return "hit";
    if (o === "wrong" || o === "miss") return "missed";
    return c.index === next ? "next" : "waiting";
  };
  if (reduced) {
    // The row starts at the first cue still in play, or at the last answered one when all are done.
    const first = next ?? cues.length;
    const out: LaneCue[] = [];
    for (let k = 0; k < FINGERSTYLE.lane.steppedCount && first + k < cues.length; k++) {
      const c = cues[first + k];
      out.push({ index: c.index, x: geometry.markerX + k * FINGERSTYLE.lane.steppedStride, look: look(c) });
    }
    return out;
  }
  const out: LaneCue[] = [];
  const left = geometry.x + 6;
  const right = geometry.x + geometry.w - 6;
  for (const c of cues) {
    const x = geometry.markerX + (c.time - time) * geometry.pxPerSecond;
    if (x < left || x > right || c.time - time > geometry.aheadSeconds + EPS) continue;
    out.push({ index: c.index, x: Math.round(x), look: look(c) });
  }
  return out;
}
