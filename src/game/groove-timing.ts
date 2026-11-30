import { GUITAR_SKILL } from "./config";
import type { Direction } from "./direction";

// The groove's timing and melody, as pure functions of the data in `GUITAR_SKILL.groove` (issue 114b). They
// live here, outside the sound folder, because the fingerstyle game (issue 228) lays its cues on the loop's
// slots and the game must not import sound code; `sound/guitar-skill.ts` re-exports them.

export function grooveChord(bar: number): string {
  const { progression } = GUITAR_SKILL.groove;
  return progression[((Math.floor(bar) % progression.length) + progression.length) % progression.length];
}

// The bar as one character a pluck: the cycle shapes repeated `cyclesPerBar` times ("h" is the rest left for the melody).
export function groovePattern(): string {
  const g = GUITAR_SKILL.groove;
  let out = "";
  for (let c = 0; c < g.cyclesPerBar; c++) out += g.cycle[c % g.cycle.length];
  return out;
}

// Plucks in a bar, and the seconds of one pluck and of a bar.
export const grooveSlots = (): number => groovePattern().length;
export const slotLength = (pluckBpm = GUITAR_SKILL.groove.pluckBpm): number => 60 / pluckBpm;
export const barLength = (pluckBpm = GUITAR_SKILL.groove.pluckBpm): number => grooveSlots() * slotLength(pluckBpm);

// The seconds, from the groove's origin, at which pluck number `k` (counted from 0 across all bars) falls: the odd ones late by the swing.
export function grooveSlotTime(k: number, pluckBpm = GUITAR_SKILL.groove.pluckBpm, swing = GUITAR_SKILL.groove.swing): number {
  return k * slotLength(pluckBpm) + (k % 2 === 1 ? swing * slotLength(pluckBpm) : 0);
}

// The semitone (from A4) an arrow plays over a chord of the groove: a note of the chord on the B or high e string at a
// low fret (the data is `GUITAR_SKILL.groove.melody`, absolute, issue 252).
export function melodyNote(chord: string, dir: Direction): number {
  const g = GUITAR_SKILL.groove;
  const order: Direction[] = ["left", "right", "up", "down"];
  return (g.melody[chord] ?? g.melody.A)[order.indexOf(dir)];
}
