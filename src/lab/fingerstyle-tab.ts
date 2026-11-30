import { FINGERSTYLE, GUITAR_SKILL } from "../game/config";
import type { Direction } from "../game/direction";
import { emptySlots, fingerstyleCues, type Cue, type Pattern } from "../game/fingerstyle";
import { barLength, grooveChord, grooveSlots, melodyNote } from "../game/groove-timing";
import { grooveBar } from "../game/sound/guitar-skill";

// A guitar tab of a fingerstyle pattern (issue 251), for reading the lane as a guitarist does. A dev tool,
// not the game: nothing in the game imports it (it reads the sound folder's `grooveBar`). Everything is
// derived from the data the game plays: the loop from `grooveBar` (the strings are the voicings'), the
// arrows from `fingerstyleCues` and `melodyNote`. The only numbers of its own are the guitar's tuning.

// Semitones from A4 of the open strings, string 6 (low E) to string 1 (high E): standard tuning, no capo.
// The game's voicings are written in it: `tabProblems` checks every voicing note lands on a fret 0 to 5.
export const TUNING: Record<number, number> = { 6: -29, 5: -24, 4: -19, 3: -14, 2: -10, 1: -5 };
export const STRING_NAMES: Record<number, string> = { 1: "e", 2: "B", 3: "G", 4: "D", 5: "A", 6: "E" };
export const TOP_TO_BOTTOM = [1, 2, 3, 4, 5, 6];
export const MAX_FRET = 24;

const NAMES = ["A", "A#", "B", "C", "C#", "D", "D#", "E", "F", "F#", "G", "G#"];
// A note's name and octave (A4 is 0 semitones; the octave number turns over at C).
export function noteName(semis: number): string {
  const n = ((semis % 12) + 12) % 12;
  return `${NAMES[n]}${4 + Math.floor((semis + 9) / 12)}`;
}

export interface Fingering {
  string: number;
  fret: number;
}

// Where a pitch is fretted. A pitch has several places on a guitar; the choice is the LOWEST fret (0 is an
// open string) on any string, and the higher-pitched string when two tie. For the loop this is not used:
// its strings are the voicings' own (the open-position chords). It is the choice for the melody notes.
export function fingerFor(semis: number): Fingering {
  let best: Fingering | null = null;
  for (const s of TOP_TO_BOTTOM) {
    const fret = semis - TUNING[s];
    if (fret < 0 || fret > MAX_FRET) continue;
    if (!best || fret < best.fret) best = { string: s, fret };
  }
  if (!best) throw new Error(`no fret 0 to ${MAX_FRET} on any string plays ${semis} (${noteName(semis)})`);
  return best;
}

const ARROW: Record<Direction, string> = { left: "←", right: "→", up: "↑", down: "↓" };
export const ARROWS: Direction[] = ["left", "right", "up", "down"];
const ORDER_LABEL: Record<Direction, string> = { left: "LEFT", right: "RIGHT", up: "UP", down: "DOWN" };

const COL = 2; // characters a pluck takes
const LABEL = 6; // the left margin ("e    |")

// One bar's grid: for each string a row of per-pluck cells, and the header rows.
interface Cell {
  fret?: number;
  arrow?: string;
  slot?: number;
  note?: string;
}

function barCells(bar: number, cues: readonly Cue[]): { cells: Cell[]; strings: Map<number, (number | undefined)[]> } {
  const perBar = grooveSlots();
  const cells: Cell[] = Array.from({ length: perBar }, () => ({}));
  const strings = new Map<number, (number | undefined)[]>(TOP_TO_BOTTOM.map((s) => [s, Array<number | undefined>(perBar).fill(undefined)]));
  for (const n of grooveBar(bar)) {
    const fret = n.semis - TUNING[n.string];
    strings.get(n.string)![n.slot] = fret;
  }
  for (const c of cues.filter((q) => q.bar === bar)) {
    const col = c.pluck - bar * perBar;
    const f = fingerFor(c.note);
    const row = strings.get(f.string)!;
    if (row[col] !== undefined) throw new Error(`the melody and the loop both play string ${f.string} at pluck ${col + 1} of bar ${bar}`);
    row[col] = f.fret;
    cells[col] = { arrow: ARROW[c.dir], slot: c.slot + 1, note: noteName(c.note) };
  }
  return { cells, strings };
}

const pad = (s: string, n: number): string => (s + " ".repeat(n)).slice(0, n);

// A row of fret numbers as dashes and digits, two characters a pluck. Two adjacent frets in a row where one
// has two digits would read as one number, so that throws.
function fretRow(row: (number | undefined)[]): string {
  let out = "";
  row.forEach((f, i) => {
    if (f === undefined) out += "-".repeat(COL);
    else {
      if (String(f).length >= COL && row[i + 1] !== undefined) throw new Error("two frets in a row would read as one number");
      out += pad(String(f), COL).replace(/ /g, "-");
    }
  });
  return out;
}

// The tab of one "system": one or two consecutive bars of the session, laid out one under the other with the
// same columns. `bars` are the session's bar numbers (the lead-in is 0).
export function tabSystem(cues: readonly Cue[], bars: readonly number[]): string {
  const built = bars.map((b) => ({ bar: b, ...barCells(b, cues) }));
  const perBar = grooveSlots();
  const width = perBar * COL;
  const lines: string[] = [];
  const header = (label: string, text: (b: (typeof built)[number]) => string) =>
    {
      const row = built.map((b) => pad(text(b), width)).join(" ");
      if (row.trim() !== "") lines.push((pad(label, LABEL) + row).trimEnd());
    }

  header("chord", (b) => grooveChord(b.bar) + (b.bar === 0 ? " (loop alone)" : ""));
  header("pluck", () => Array.from({ length: perBar }, (_, i) => pad(String((i % 4) + 1), COL)).join(""));
  header("slot", (b) => b.cells.map((c) => pad(c.slot ? `S${c.slot}` : "", COL)).join(""));
  header("arrow", (b) => b.cells.map((c) => pad(c.arrow ?? "", COL)).join(""));
  header("note", (b) => {
    // Note names are up to three characters, wider than a pluck: write them at their column and let them run on.
    let s = "";
    b.cells.forEach((c, i) => {
      if (s.length < i * COL) s = pad(s, i * COL);
      if (c.note) s += c.note + " ";
    });
    return s;
  });
  for (const s of TOP_TO_BOTTOM) {
    lines.push(pad(STRING_NAMES[s], LABEL - 1) + "|" + built.map((b) => fretRow(b.strings.get(s)!)).join("|") + "|");
  }
  return lines.join("\n");
}

// Session bars grouped into systems: the lead-in alone, then two bars at a time through each pass.
export function systems(): { title: string; bars: number[] }[] {
  const per = GUITAR_SKILL.groove.progression.length;
  const out: { title: string; bars: number[] }[] = [{ title: "Lead-in (the loop alone)", bars: [0] }];
  for (let pass = 0; pass < FINGERSTYLE.passes; pass++) {
    for (let k = 0; k < per; k += 2) {
      const first = FINGERSTYLE.leadInBars + pass * per + k;
      const bars = [first, first + 1].filter((_, i) => k + i < per);
      out.push({ title: `Pass ${pass + 1}, bars ${k + 1} to ${Math.min(k + 2, per)} of ${per}`, bars });
    }
  }
  return out;
}

// One pattern as text: its id, then the systems.
export function patternTab(pattern: Pattern): string {
  const cues = fingerstyleCues(pattern);
  const out: string[] = [`Pattern ${pattern.id}  (arrows by bar: ${pattern.bars.join(" ")})`];
  for (const sys of systems()) {
    out.push("", `${sys.title}, session bar${sys.bars.length > 1 ? "s" : ""} ${sys.bars.join(" and ")}:`, tabSystem(cues, sys.bars));
  }
  return out.join("\n");
}

// What each arrow plays in each chord of the progression.
export function legendRows(): { chord: string; arrow: Direction; semis: number; name: string; string: number; fret: number }[] {
  const chords = [...new Set(GUITAR_SKILL.groove.progression)];
  return chords.flatMap((chord) =>
    ARROWS.map((arrow) => {
      const semis = melodyNote(chord, arrow);
      return { chord, arrow, semis, name: noteName(semis), ...fingerFor(semis) };
    }),
  );
}

export function legendText(): string {
  const lines = ["Legend: what each arrow plays (string and fret on the tab; the chord names are the loop's)."];
  for (const chord of [...new Set(GUITAR_SKILL.groove.progression)]) {
    const parts = legendRows()
      .filter((r) => r.chord === chord)
      .map((r) => `${ARROW[r.arrow]} ${ORDER_LABEL[r.arrow]} = ${r.name} (${STRING_NAMES[r.string]} string, fret ${r.fret})`);
    lines.push(`  ${pad(chord, 4)} ${parts.join(", ")}`);
  }
  return lines.join("\n");
}

// The loop's own plucks per chord, as a chord shape (string 6 to 1, x for a string not played).
export function shapeOf(chord: string): string {
  const v = GUITAR_SKILL.groove.voicings[chord];
  return [6, 5, 4, 3, 2, 1].map((s) => (v.strings[s] === undefined ? "x" : String(v.strings[s] - TUNING[s]))).join(" ");
}

// Problems with the mapping: every note must land on a fret 0 to MAX_FRET, the loop's frets within the open
// position (0 to 5), and the pitch must be the one asked for. Empty is fine.
export function tabProblems(): string[] {
  const out: string[] = [];
  for (const [chord, v] of Object.entries(GUITAR_SKILL.groove.voicings)) {
    for (const [s, semis] of Object.entries(v.strings)) {
      const fret = semis - TUNING[Number(s)];
      if (!Number.isInteger(fret) || fret < 0 || fret > 5) out.push(`${chord}: string ${s} would be fret ${fret}`);
    }
  }
  for (const r of legendRows()) if (TUNING[r.string] + r.fret !== r.semis) out.push(`${r.chord} ${r.arrow}: fret does not give the pitch`);
  return out;
}

export const sessionSeconds = (): number => (FINGERSTYLE.leadInBars + FINGERSTYLE.passes * GUITAR_SKILL.groove.progression.length) * barLength();

// The whole of docs/fingerstyle-patterns.md. Prose is here, the tabs come from the data, so a change to a
// pattern, a voicing or the melody changes the doc (a test checks the file against this text).
export function patternsDoc(): string {
  const prog = GUITAR_SKILL.groove.progression;
  const chordLines = [...new Set(prog)].map((c) => `  - ${c}: ${shapeOf(c)}`).join("\n");
  const legend = legendRows();
  const legendTable = [
    "| Chord | ← LEFT | → RIGHT | ↑ UP | ↓ DOWN |",
    "|---|---|---|---|---|",
    ...[...new Set(prog)].map((c) => {
      const cells = ARROWS.map((a) => {
        const r = legend.find((x) => x.chord === c && x.arrow === a)!;
        return `${r.name} (${STRING_NAMES[r.string]} string, fret ${r.fret})`;
      });
      return `| ${c} | ${cells.join(" | ")} |`;
    }),
  ].join("\n");
  const patterns = FINGERSTYLE.patterns.map((p) => `## ${p.id}\n\n\`\`\`\n${patternTab(p)}\n\`\`\``).join("\n\n");
  return `# Fingerstyle patterns as guitar tab

Generated by \`npm run tools -- fingerstyle-tab --write\` from the game's own data (\`FINGERSTYLE.patterns\`, the groove in \`GUITAR_SKILL.groove\`, \`melodyNote\`). Do not edit by hand: a test fails when this file differs from what the script prints. Issue 251.

## How to read it

The timing game plays a fingerpicking loop (the groove) and asks you to play melody notes over it with the arrow keys. The lane shows arrows only; this is the same thing as tab.

- **Tuning:** standard (E A D G B E, low to high), no capo, no open tuning. The loop's voicings are the open-position chords (${[...new Set(prog)].join(", ")}). The lines are the strings, top to bottom e B G D A E, as on any tab; the numbers are frets (0 is open).
- **Bars:** a bar is 16 plucks (4 groups of 4), one chord a bar. The session is 9 bars: bar 0 is the lead-in (the loop alone, chord ${prog[0]}), then two passes of the progression. The loop runs ${prog.join(", ")} round and round, so the lead-in is ${prog[0]} and the first pass of cues runs ${[...prog.slice(1), prog[0]].join(", ")}. The tab shows two bars a line, the "pluck" row counts 1 2 3 4 four times a bar.
- **The loop:** the notes on the A, D and G strings and the low E (frets 0 to 4) are the fingerpicking, the same in every pattern: a thumb on the bass string, a finger on the G string, the thumb on the alternate bass, over and over, with a hole in each group of 4 where the melody goes. The holes are plucks ${emptySlots().map((i) => i + 1).join(", ")} of the 16 in a bar (counting from 1).
- **The melody:** the four holes are the four slots of a pattern bar (the "S1" to "S4" row; the four characters of a pattern's bar are those slots in order). A pattern character is an arrow, or nothing. Where there is an arrow, the "arrow" and "note" rows say which key and which note, and the note is also on the e string row as a fret.
- **Timing:** one pluck is ${(60 / GUITAR_SKILL.groove.pluckBpm).toFixed(3)} seconds (${GUITAR_SKILL.groove.pluckBpm} plucks a minute, odd plucks a little late for the swing) and a bar is ${barLength().toFixed(3)} seconds. The whole session is ${sessionSeconds().toFixed(1)} seconds. A hit is the right arrow within ${FINGERSTYLE.window} seconds of its slot.
- **Rests:** the tab has no note lengths. The loop's notes and the melody just ring.

## Where the choices are

- The loop's strings and frets are not a choice: they come straight from the game's voicings (strings 6 to 1, in semitones from A4), minus the open string's pitch. The shapes, string 6 to 1:
${chordLines}
- The melody's string and fret is a choice, because a pitch can be played in several places on a guitar. This tab uses the **lowest fret** that plays the pitch on any string (the higher string if two tie). The melody notes are all A4 or higher, so every one lands on the high e string, and because the game puts them 24 semitones above each chord's root (\`melodyOctave\`) they sit high on the neck: frets 5 to 24. That is where the notes are, in the pitch the game sounds. A player would normally play such a melody an octave lower; that is a change to the sound (the game's melody octave), not to this tab. It is an open question in issue 251 (d1).
- A different fingering that is also right: the same note on the next string down, a few frets higher (for example, the B string, five frets higher, instead of the e string). Lowest fret was picked so the tab has one answer.

## What each arrow plays

${legendTable}

The arrows go left, right, up, down: the chord's root, third, fifth and sixth (for F#m the minor third and the minor seventh). So every chord has the same four-note feel and every arrow is a note of the chord sounding now.

${patterns}
`;
}
