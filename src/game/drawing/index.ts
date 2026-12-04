// The drawing entry point (issue 259, docs/drawing-design.md sections 4 and 8.1): `make(medium, subject, seed, level, size)`.
// Drawing is the only medium. Everything is checked first: the mock-up clamped a level but threw on a fractional one, NaN or an unknown subject
// from deep inside a shape, so here a bad input is refused up front with a plain error, and a stored mark is drawn through `makeMark`, which
// answers null for anything this build cannot draw instead of throwing.
import { drawRows } from "./generator";
import { DRAWING_VERSION, LEVELS, MEDIA, MEDIUM_DRAWING, PAGE, PAGE_ONLY, SIZES, SUBJECTS, type DrawSize, type Subject } from "./kinds";

export { DRAWING_VERSION, FRAME, LEVELS, MEDIA, MEDIUM_DRAWING, PAGE, PAPER, SIZES, SUBJECTS, type DrawSize, type Subject } from "./kinds";

export const MAX_SEED = 4294967295;
const PAPER_KEY = "6"; // the palette key of an untouched page (generator.ts `K.paper`)

// A subject by name or by its number `k`.
export function subjectOf(subject: string | number): Subject {
  if (typeof subject === "number") {
    const name = Number.isInteger(subject) ? SUBJECTS[subject] : undefined;
    if (name === undefined) throw new RangeError(`unknown subject number: ${subject}`);
    return name;
  }
  if (!(SUBJECTS as readonly string[]).includes(subject)) throw new RangeError(`unknown subject: ${String(subject)}`);
  return subject as Subject;
}

const sizeOf = (size: DrawSize): DrawSize => {
  const found = SIZES.find((s) => s.w === size?.w && s.h === size?.h);
  if (!found) throw new RangeError(`unsupported size: ${size?.w}x${size?.h}`);
  return found;
};

// Draws one picture: rows of palette keys, `size.h` rows of `size.w` characters. The same inputs always give the same rows.
export function make(medium: number, subject: string | number, seed: number, level: number, size: DrawSize = PAGE): string[] {
  if (!MEDIA.includes(medium)) throw new RangeError(`unknown medium: ${medium}`);
  const name = subjectOf(subject);
  if (typeof seed !== "number" || !Number.isInteger(seed) || seed < 0 || seed > MAX_SEED) throw new RangeError(`seed must be a whole number from 0 to ${MAX_SEED}: ${seed}`);
  if (typeof level !== "number" || !Number.isInteger(level) || level < 1 || level > LEVELS) throw new RangeError(`level must be a whole number from 1 to ${LEVELS}: ${level}`);
  const out = sizeOf(size);
  if (PAGE_ONLY.includes(name) && out !== PAGE) throw new RangeError(`${name} is drawn at ${PAGE.w}x${PAGE.h} only`);
  return drawRows(name, seed, level, out);
}

// The pages a drawing passes through on the way to the finished one (issue 260's reveal), after each shape, line and shading in the order they
// were drawn, ending at the page `make` gives (a blank page first). Checked like `make`.
export function makeSteps(medium: number, subject: string | number, seed: number, level: number, size: DrawSize = PAGE): string[][] {
  const done = make(medium, subject, seed, level, size);
  const trace: string[][] = [];
  drawRows(subjectOf(subject), seed, level, sizeOf(size), trace);
  const pages = [done.map((r) => r.replace(/./g, PAPER_KEY)), ...trace.map((t) => [...t]), done];
  // a step that changed nothing (a shape wholly under a later one, a line off the page) is not a step
  return pages.filter((p, i) => i === 0 || p.join("") !== pages[i - 1].join(""));
}

// The drawing medium, as the design note names it: draw(subject, seed, level, size).
export const draw = (subject: string | number, seed: number, level: number, size: DrawSize = PAGE): string[] => make(MEDIUM_DRAWING, subject, seed, level, size);

// What a saved mark needs to be drawn again (the compact record of works.ts).
export interface MarkLike {
  s: number;
  k: number;
  l: number;
  m?: number;
  v?: number;
}

// A stored mark drawn again, or null when this build cannot (a version or medium it does not know, a size the subject has no look for).
export function makeMark(mark: MarkLike, size: DrawSize = PAGE): string[] | null {
  if ((mark.v ?? 1) > DRAWING_VERSION) return null;
  try {
    return make(mark.m ?? MEDIUM_DRAWING, mark.k, mark.s, mark.l, size);
  } catch {
    return null;
  }
}

// Whether `subject` can be drawn at `size` (the snake only on the page): for a menu that must not offer what cannot be drawn.
export const drawableAt = (subject: Subject, size: DrawSize): boolean => !PAGE_ONLY.includes(subject) || (size.w === PAGE.w && size.h === PAGE.h);
