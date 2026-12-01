// The sketchbook store (issue 259, docs/drawing-design.md sections 4.1, 4.6, 7.3 and 8.1): the saved `works` field.
// A work is never stored as a picture, only the few numbers that draw it again: `{ s, k, l, n?, m?, v? }`, a seed, a subject number, the skill
// level at the time, the order made, a medium (left out for drawing, which is 0) and a generator version (left out for version 1).
// Pure data and parsers, no generator code, so the sync can read and merge it. Nothing in the game calls this yet (stage B is the first).
import { BOOK_MAX, DRAWING_VERSION, LEVELS, MEDIA, MEDIUM_DRAWING, SUBJECTS } from "./kinds";

export interface Mark {
  // the seed: a whole number from 0 to 4294967295
  s: number;
  // the subject number: the index into SUBJECTS
  k: number;
  // the skill level the work was made at, 1 to 6
  l: number;
  // the order made (a counter), when known
  n?: number;
  // the medium, left out for drawing
  m?: number;
  // the generator version it was made with, left out for version 1
  v?: number;
}

export interface WorksSave {
  book: Mark[];
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const whole = (v: unknown, lo: number, hi: number): v is number => typeof v === "number" && Number.isInteger(v) && v >= lo && v <= hi;
const MAX_N = 2147483647;

// One mark read tolerantly: junk is null, a field out of range makes the whole mark junk, and the defaults are left out (m 0, v 1).
export function parseMark(raw: unknown): Mark | null {
  if (!isRecord(raw)) return null;
  const { s, k, l, n, m, v } = raw;
  if (!whole(s, 0, 4294967295) || !whole(k, 0, SUBJECTS.length - 1) || !whole(l, 1, LEVELS)) return null;
  const mark: Mark = { s, k, l };
  if (n !== undefined) {
    if (!whole(n, 0, MAX_N)) return null;
    mark.n = n;
  }
  if (m !== undefined && m !== MEDIUM_DRAWING) {
    if (typeof m !== "number" || !MEDIA.includes(m)) return null; // a medium this build does not know: dropped, like an unknown item
    mark.m = m;
  }
  if (v !== undefined && v !== DRAWING_VERSION) {
    if (!whole(v, 1, 1000000)) return null;
    mark.v = v; // a version newer than this build is kept (so a sync does not lose it) and drawn as nothing (index.ts `makeMark`)
  }
  return mark;
}

// What makes two marks "the same drawing": its inputs, not its order. The merge keeps the larger `n` of a pair.
export const markKey = (x: Mark): string => `${x.s}.${x.k}.${x.l}.${x.m ?? MEDIUM_DRAWING}.${x.v ?? DRAWING_VERSION}`;
const keyParts = (x: Mark): number[] => [x.s, x.k, x.l, x.m ?? MEDIUM_DRAWING, x.v ?? DRAWING_VERSION];

// The one fixed order the book is trimmed by: newest first (larger `n`; no `n` is the oldest), then by the inputs, so the same set of marks gives
// the same twelve whatever order it was joined in (this is what keeps the merge associative).
function newestFirst(a: Mark, b: Mark): number {
  const dn = (b.n ?? -1) - (a.n ?? -1);
  if (dn !== 0) return dn;
  const pa = keyParts(a);
  const pb = keyParts(b);
  for (let i = 0; i < pa.length; i++) if (pa[i] !== pb[i]) return pa[i] - pb[i];
  return 0;
}

// The union of any number of lists of marks, one per drawing (the larger `n` wins), the newest `BOOK_MAX` of them, oldest first.
export function mergeBooks(...books: readonly (readonly Mark[])[]): Mark[] {
  const byKey = new Map<string, Mark>();
  for (const book of books) {
    for (const x of book) {
      const had = byKey.get(markKey(x));
      if (!had || (x.n ?? -1) > (had.n ?? -1)) byKey.set(markKey(x), x);
    }
  }
  return [...byKey.values()].sort(newestFirst).slice(0, BOOK_MAX).reverse();
}

// The saved field read tolerantly: not a list is empty, junk marks are dropped, repeats and the overflow are trimmed. Undefined when empty, so a
// save with nothing drawn is the same text as before the field existed.
export function parseWorks(raw: unknown): WorksSave | undefined {
  if (!isRecord(raw) || !Array.isArray(raw.book)) return undefined;
  const marks: Mark[] = [];
  for (const item of raw.book.slice(0, BOOK_MAX * 4)) {
    const x = parseMark(item);
    if (x) marks.push(x);
  }
  const book = mergeBooks(marks);
  return book.length > 0 ? { book } : undefined;
}

// The same, for a sync document: the field as an object to spread in, left out when empty.
export const worksField = (works: WorksSave | undefined): { works?: WorksSave } => (works && works.book.length > 0 ? { works } : {});

// The sketchbook: the last twelve works, oldest first. The 13th makes the oldest fall out without a word (section 4.6).
export class Sketchbook {
  private book: Mark[] = [];
  // Called after any change (a later stage saves from it).
  onChange: () => void = () => {};

  // Reads a saved `works` field. Anything unreadable is an empty book, never an error.
  load(raw: unknown): void {
    this.book = parseWorks(raw)?.book ?? [];
  }

  // The saved form, or undefined when there is nothing to save.
  toJSON(): WorksSave | undefined {
    return this.book.length > 0 ? { book: this.book.map((x) => ({ ...x })) } : undefined;
  }

  list(): readonly Mark[] {
    return this.book;
  }

  get size(): number {
    return this.book.length;
  }

  // Keeps a new work made now, numbering it after the newest. `m` and `v` are left out for drawing at the current version. Returns the stored mark.
  add(work: { s: number; k: number; l: number; m?: number; v?: number }): Mark {
    const made = parseMark(work);
    if (!made) throw new RangeError("not a work that can be kept");
    const top = this.book.reduce((hi, x) => Math.max(hi, x.n ?? 0), 0);
    made.n = Math.min(top + 1, MAX_N);
    this.book = mergeBooks(this.book, [made]);
    this.onChange();
    return made;
  }

  // Throws one away (the only way besides the book rolling over). False when it is not in the book.
  remove(work: Mark): boolean {
    const key = markKey(work);
    const next = this.book.filter((x) => markKey(x) !== key);
    if (next.length === this.book.length) return false;
    this.book = next;
    this.onChange();
    return true;
  }

  reset(): void {
    if (this.book.length === 0) return;
    this.book = [];
    this.onChange();
  }
}
