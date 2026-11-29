import { GUITAR_SKILL, SOUND } from "../config";
import { levelIdForCount, skillCount, skillById } from "../skills";

const GUITAR_LEGACY = skillById("guitar")?.legacyFrom;

// The guitar skill's pure parts (issue 114a): no audio, no clock, no DOM. A level is a
// function from an arrow to a list of timed notes, so it can be tested without a speaker.

export type Dir = "up" | "down" | "left" | "right";
export type Level = (typeof GUITAR_SKILL.levels)[number]["id"];
export type Kind = "first" | "string" | "chop";
// `semis` from A4 (0 = 440 Hz); `at` seconds after the press; `gain` a multiple of the voice's own.
export interface Note {
  semis: number;
  at: number;
  gain: number;
  kind: Kind;
}

// The guitar's level and session count, through the skills table (issue 218; the generic
// functions are in `../skills`). `sessions` junk counts as none.
// This is the level a count gives a record-less guitar (issue 224); what the game plays follows the saved record.
export function skillLevel(sessions: number, levels = GUITAR_SKILL.levels): Level {
  return levelIdForCount(sessions, { levels, legacyFrom: levels === GUITAR_SKILL.levels ? GUITAR_LEGACY : undefined }) as Level;
}

// Finished guitar sessions, from the per-task counts.
export function guitarSessions(taskCounts: Record<string, number>, ids: readonly string[] = GUITAR_SKILL.taskIds): number {
  return skillCount({ accrues: { kind: "tasks", ids } }, taskCounts);
}

// The definition of a level.
export function levelDef(level: Level) {
  return GUITAR_SKILL.levels.find((l) => l.id === level) ?? GUITAR_SKILL.levels[0];
}

// The chord an arrow plays at a level (the plain chord set by default).
export function chordFor(dir: Dir, level: Level = "chords"): string {
  return levelDef(level).chords?.[dir].name ?? "";
}

// Small seeded random numbers (mulberry32), so a strum is the same for the same seed.
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const strings = (chord: string): number[] => {
  const c = GUITAR_SKILL.chords[chord];
  return c.voicing.map((i) => c.root + i);
};

export type Stroke = "down" | "up";
export interface Voicing {
  root: number;
  voicing: number[];
}

// One stroke over a chord: a down stroke goes low to high, an up stroke high to low with
// shorter spacing and a bit quieter. Each string is its own pick (`first`, with the tick), and
// the last string to sound is a little quieter than the first (a ramp). Nothing plays after it.
export function strokeNotes(chord: Voicing, stroke: Stroke = "down"): Note[] {
  const { down, up, ramp } = GUITAR_SKILL;
  const n = chord.voicing.length;
  const order = chord.voicing.map((_, i) => i);
  if (stroke === "up") order.reverse();
  const spacing = stroke === "down" ? down.spacing : up.spacing;
  const base = stroke === "down" ? 1 : up.gain;
  return order.map((i, k) => ({
    semis: chord.root + chord.voicing[i],
    at: k * spacing,
    gain: base * (1 - (n > 1 ? (ramp * k) / (n - 1) : 0)),
    kind: "first" as Kind,
  }));
}

// A plain chord by name, down stroke.
export function chordNotes(chord: string): Note[] {
  return strokeNotes(GUITAR_SKILL.chords[chord], "down");
}

export const eighth = (tempo = GUITAR_SKILL.tempo) => 60 / tempo / 2;

// A one-bar strum on a chord. Slot 0 is the press itself (no wobble); later slots get a lazy
// swing on the odd ones and a small seeded wobble in time and loudness. Notes are in time order.
export function strumNotes(chord: string, pattern: string, seed = 0, tempo = GUITAR_SKILL.tempo, swing = GUITAR_SKILL.swing): Note[] {
  const rand = seeded(seed);
  const all = strings(chord);
  const { humanise, up, down } = GUITAR_SKILL;
  const out: Note[] = [];
  [...pattern].forEach((ch, slot) => {
    const wobbleT = slot === 0 ? 0 : (rand() * 2 - 1) * humanise.time;
    const wobbleG = 1 + (rand() * 2 - 1) * humanise.gain;
    const start = Math.max(0, slot * eighth(tempo) + (slot % 2 === 1 ? swing * eighth(tempo) : 0) + wobbleT);
    if (ch === "D") {
      all.forEach((semis, i) => out.push({ semis, at: start + i * down.spacing, gain: (i === 0 ? GUITAR_SKILL.rootGain : GUITAR_SKILL.otherGain) * wobbleG, kind: i === 0 ? "first" : "string" }));
    } else if (ch === "U") {
      all
        .slice(-up.strings)
        .reverse()
        .forEach((semis, i) => out.push({ semis, at: start + i * up.spacing, gain: up.gain * wobbleG, kind: i === 0 ? "first" : "string" }));
    } else if (ch === "x") {
      out.push({ semis: 0, at: start, gain: GUITAR_SKILL.chopGain * wobbleG, kind: "chop" });
    }
  });
  return out.sort((a, b) => a.at - b.at);
}

// One thing to play: an effect, its pitch multiplier, gain and stretch, `at` seconds after the press.
export interface StrokeEvent {
  effect: string;
  at: number;
  pitch: number;
  gain: number;
  stretch: number;
}

// What a stroke is made of, for a voice ("plain", "steel", "nylon"): a tone for each string
// (normalised for the string count, ringing `decay` times as long) and the pick's tick (strong on the
// first string, much softer on the others, or none). The feature plays exactly these, and the loudness tests add them up.
export function strokeEvents(notes: Note[], voice: string, pick: { enabled: boolean; gain: number; othersGain: number } = GUITAR_SKILL.pick): StrokeEvent[] {
  const set = SOUND.guitarStrings[voice] ?? SOUND.guitarStrings.steel;
  const { reference, power } = GUITAR_SKILL.normalise;
  const scale = notes.length > 0 ? (reference / notes.length) ** power : 1;
  const out: StrokeEvent[] = [];
  notes.forEach((note, i) => {
    out.push({ effect: set.string, at: note.at, pitch: 2 ** (note.semis / 12), gain: note.gain * scale, stretch: GUITAR_SKILL.decay });
    const tick = i === 0 ? pick.gain : pick.othersGain;
    if (set.pick && pick.enabled && tick > 0) out.push({ effect: set.pick, at: note.at, pitch: 1, gain: tick, stretch: 1 });
  });
  return out;
}

// What an arrow plays at a level, relative to the press. Level 1 is the notes game's own single
// note. Every higher level is one stroke over the arrow's chord at that level (`stroke` is
// given by the caller, who alternates down and up). Nothing plays after the stroke. The groove
// level plays like the one before it until the groove is built (issue 114b).
export function playKey(level: Level, dir: Dir, noteSemis: number, stroke: Stroke = "down"): Note[] {
  const chords = levelDef(level).chords;
  if (!chords) return [{ semis: noteSemis, at: 0, gain: 1, kind: "first" }];
  return strokeNotes(chords[dir], stroke);
}

// The groove (issue 114b). One bar of it, for the bar at `bar` (counted from the first one, so
// the chord is `progression[bar % 4]`): notes with `slot` (the pluck in the bar, 0 up) and their pitch, gain and a
// small seeded wobble in time (the scheduler adds the swing). Pure, so it can be tested without audio.
export interface GrooveNote {
  slot: number;
  semis: number;
  gain: number;
  role: "bass" | "harmony";
  string: number; // 6 (low E) to 1 (high E)
  wobble: number; // seconds
}

export function grooveChord(bar: number): string {
  const { progression } = GUITAR_SKILL.groove;
  return progression[((Math.floor(bar) % progression.length) + progression.length) % progression.length];
}

// The string a role plays on a chord: its own, or the nearest the chord has.
function stringFor(chord: string, want: number): { string: number; semis: number } {
  const v = GUITAR_SKILL.groove.voicings[chord];
  const have = Object.keys(v.strings).map(Number);
  const string = have.includes(want) ? want : have.reduce((best, n) => (Math.abs(n - want) < Math.abs(best - want) ? n : best));
  return { string, semis: v.strings[string] };
}

// The gain multiplier for a note at `semis` (from A4): 1 up to the reference note, then `dbPerOctave`
// dB less for every octave above it. The groove's mid notes and the melody use it (the chord levels'
// per-string normalising in `strokeEvents` is separate and does not apply to single notes).
export function tiltGain(semis: number, dbPerOctave = GUITAR_SKILL.groove.pitchTilt.dbPerOctave, reference = GUITAR_SKILL.groove.pitchTilt.reference): number {
  const octaves = Math.max(0, (semis - reference) / 12);
  return 10 ** (-(dbPerOctave * octaves) / 20);
}

export function grooveBar(bar: number, seed = 0, tilt = GUITAR_SKILL.groove.pitchTilt.dbPerOctave): GrooveNote[] {
  const g = GUITAR_SKILL.groove;
  const name = grooveChord(bar);
  const v = g.voicings[name];
  const rand = seeded(seed * 7919 + Math.floor(bar) * 104729 + 1);
  const out: GrooveNote[] = [];
  [...groovePattern()].forEach((ch, slot) => {
    const wobble = (rand() * 2 - 1) * GUITAR_SKILL.humanise.time;
    const wobbleG = 1 + (rand() * 2 - 1) * GUITAR_SKILL.humanise.gain;
    const accent = slot === 0 ? g.accent : 1;
    const want = ch === "r" ? v.root : ch === "a" ? v.alt : ch === "m" ? v.mid : ch === "i" ? v.high : 0;
    if (want === 0) return; // "h" (the rest left for the melody) or "."
    const { string, semis } = stringFor(name, want);
    const bass = ch === "r" || ch === "a";
    out.push({ slot, semis, string, gain: (bass ? g.bassGain * (ch === "a" ? 0.9 : 1) * accent : g.harmonyGain * tiltGain(semis, tilt)) * wobbleG, role: bass ? "bass" : "harmony", wobble });
  });
  return out;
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

// The semitone (from A4) an arrow plays over a chord of the groove: a chord tone, or the chord's sixth or seventh.
export function melodyNote(chord: string, dir: Dir): number {
  const g = GUITAR_SKILL.groove;
  const order: Dir[] = ["left", "right", "up", "down"];
  const interval = (g.melody[chord] ?? g.melody.A)[order.indexOf(dir)];
  return GUITAR_SKILL.chords[chord].root + g.melodyOctave + interval;
}
