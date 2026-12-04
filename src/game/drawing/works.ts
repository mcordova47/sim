// The sketchbook store (issue 259, docs/drawing-design.md sections 4.1, 4.6, 7.3 and 8.1): the saved `works` field.
// A work is never stored as a picture, only the few numbers that draw it again: `{ s, k, l, n?, m?, v? }`, a seed, a subject number, the skill
// level at the time, the order made, a medium (left out for drawing, which is 0) and a generator version (left out for version 1).
// Pure data and parsers, no generator code, so the sync can read and merge it. Nothing in the game calls this yet (stage B is the first).
import { ART_LEVELS, BOOK_MAX, DRAWING_VERSION, LEVELS, MEDIA, MEDIUM_DRAWING, SUBJECTS } from "./kinds";

export interface Mark {
  // the seed: a whole number from 0 to 4294967295
  s: number;
  // the subject number: the index into SUBJECTS
  k: number;
  // the generator look the work was made with, 1 to 6 (the ART level's look: art-skill.ts pairs ten levels onto six looks)
  l: number;
  // the order made (a counter), when known
  n?: number;
  // the medium, left out for drawing
  m?: number;
  // the generator version it was made with, left out for version 1
  v?: number;
  // 1 when it was tossed (issue 261): the mark stays in the saved list as a hidden placeholder, so the union of two devices cannot bring a tossed
  // page back (a page one device threw away would otherwise return from the other), and it keeps its place in the newest `BOOK_MAX`, so the merge
  // stays commutative, associative and idempotent. It is never drawn or counted. Left out for a page that is kept.
  x?: 1;
}

// Which subjects have been drawn in the pool you are drawing from (issues 260 and 272): the Draw list offers the others. `l` is the pool's key
// (art-skill.ts `poolKey`: the later level of a pair, so both levels of a pair share it; 1 to 10) and `k` the subject numbers, sorted and without
// repeats. It only means something while `l` is your pool's key:
// a higher key makes it old and the list reads it as empty, so it is never "reset" anywhere, and it is tiny (at most 9 numbers).
export interface Here {
  l: number;
  k: number[];
}

// A hung drawing (issue 262, docs/drawing-design.md sections 6 and 7.3): a place on the fridge or a frame holds its own copy of the numbers that draw
// it (`s`, `k`, `l`, and `m` and `v` when not the defaults), not a reference to the sketchbook, so a hung drawing cannot dangle when its page rolls
// out of the book or is tossed. The order made (`n`) and a toss mark (`x`) belong to the book and are left off.
export type Hung = Record<string, Mark>;

// The places that exist: the fridge's one (issue 262; Marc: one for now, a later fridge may have more, like furniture). A saved place this build does not know is kept if it looks like a place id (a later build's
// frames), so a sync through an older build loses nothing, and drawn as nothing.
export const FRIDGE_PLACES = ["fridge-1"] as const;
const PLACE_ID = /^[a-z][a-z0-9-]{0,15}$/;
const HUNG_MAX = 16;

export interface WorksSave {
  book: Mark[];
  here?: Here;
  hung?: Hung;
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const whole = (v: unknown, lo: number, hi: number): v is number => typeof v === "number" && Number.isInteger(v) && v >= lo && v <= hi;
const MAX_N = 2147483647;

// One mark read tolerantly: junk is null, a field out of range makes the whole mark junk, and the defaults are left out (m 0, v 1).
export function parseMark(raw: unknown): Mark | null {
  if (!isRecord(raw)) return null;
  const { s, k, l, n, m, v, x } = raw;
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
  if (x === 1) mark.x = 1;
  return mark;
}

// What makes two marks "the same drawing": its inputs, not its order. The merge keeps the larger `n` of a pair.
export const markKey = (x: Mark): string => `${x.s}.${x.k}.${x.l}.${x.m ?? MEDIUM_DRAWING}.${x.v ?? DRAWING_VERSION}`;
const keyParts = (x: Mark): number[] => [x.s, x.k, x.l, x.m ?? MEDIUM_DRAWING, x.v ?? DRAWING_VERSION];

// The one fixed order the book is trimmed by: newest first (larger `n`; no `n` is the oldest), then by the inputs, so the same set of marks gives
// the same newest pages whatever order it was joined in (this is what keeps the merge associative).
function newestFirst(a: Mark, b: Mark): number {
  const dn = (b.n ?? -1) - (a.n ?? -1);
  if (dn !== 0) return dn;
  const pa = keyParts(a);
  const pb = keyParts(b);
  for (let i = 0; i < pa.length; i++) if (pa[i] !== pb[i]) return pa[i] - pb[i];
  return 0;
}

// The union of any number of lists of marks, one per drawing (the larger `n` wins; a toss is sticky: tossed on either side is tossed), the newest
// `BOOK_MAX` of them (tossed placeholders count in them), oldest first.
export function mergeBooks(...books: readonly (readonly Mark[])[]): Mark[] {
  const byKey = new Map<string, Mark>();
  for (const book of books) {
    for (const x of book) {
      const had = byKey.get(markKey(x));
      const tossed = x.x === 1 || had?.x === 1;
      const winner = !had || (x.n ?? -1) > (had.n ?? -1) ? x : had;
      byKey.set(markKey(x), tossed && winner.x !== 1 ? { ...winner, x: 1 } : winner);
    }
  }
  return [...byKey.values()].sort(newestFirst).slice(0, BOOK_MAX).reverse();
}

// The record read tolerantly: not a record is none, a level or subject out of range is junk (a subject number out of range alone is dropped).
export function parseHere(raw: unknown): Here | undefined {
  if (!isRecord(raw) || !whole(raw.l, 1, ART_LEVELS) || !Array.isArray(raw.k)) return undefined;
  const k = [...new Set(raw.k.filter((x): x is number => whole(x, 0, SUBJECTS.length - 1)))].sort((a, b) => a - b);
  return { l: raw.l, k };
}

// Two devices' records, joined: the higher level wins (it is further along, and the other is old), and at the same level the union of
// what each has drawn (the safer side: a subject drawn on either device stays hidden, so nothing is offered again that was already drawn
// at this level; the skill's own merge decides when the level moves). Commutative, associative and idempotent.
export function mergeHere(a: Here | undefined, b: Here | undefined): Here | undefined {
  if (!a || !b) return a ?? b;
  if (a.l !== b.l) return a.l > b.l ? a : b;
  return { l: a.l, k: [...new Set([...a.k, ...b.k])].sort((x, y) => x - y) };
}

// The places read tolerantly: junk ids and junk marks are dropped, a mark is kept as `{ s, k, l, m?, v? }` only, at most `HUNG_MAX` places (the first
// by id, so the same text gives the same places). Undefined when nothing is hung.
export function parseHung(raw: unknown): Hung | undefined {
  if (!isRecord(raw)) return undefined;
  const out: Hung = {};
  for (const id of Object.keys(raw).sort()) {
    if (!PLACE_ID.test(id) || Object.keys(out).length >= HUNG_MAX) continue;
    const mark = parseMark(raw[id]);
    if (!mark) continue;
    const { s, k, l, m, v } = mark;
    out[id] = { s, k, l, ...(m !== undefined ? { m } : {}), ...(v !== undefined ? { v } : {}) };
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

// The saved field read tolerantly: not a list is empty, junk marks are dropped, repeats and the overflow are trimmed. Undefined when empty, so a
// save with nothing drawn is the same text as before the field existed.
export function parseWorks(raw: unknown): WorksSave | undefined {
  if (!isRecord(raw)) return undefined;
  const marks: Mark[] = [];
  if (Array.isArray(raw.book)) {
    for (const item of raw.book.slice(0, BOOK_MAX * 4)) {
      const x = parseMark(item);
      if (x) marks.push(x);
    }
  }
  const book = mergeBooks(marks);
  const here = parseHere(raw.here);
  const hung = parseHung(raw.hung);
  if (book.length === 0 && !here && !hung) return undefined;
  return { book, ...(here ? { here } : {}), ...(hung ? { hung } : {}) };
}

// The same, for a sync document: the field as an object to spread in, left out when empty.
export const worksField = (works: { book: Mark[]; here?: Here | undefined; hung?: Hung | undefined } | undefined): { works?: WorksSave } => {
  if (!works || (works.book.length === 0 && !works.here && !works.hung)) return {};
  return { works: { book: works.book, ...(works.here ? { here: works.here } : {}), ...(works.hung ? { hung: works.hung } : {}) } };
};

// The sketchbook: the last twelve works (`BOOK_MAX`), oldest first. The 13th makes the oldest fall out without a word (section 4.6).
export class Sketchbook {
  private book: Mark[] = [];
  private here: Here | undefined;
  private hung: Hung = {};
  // Called after any change (a later stage saves from it).
  onChange: () => void = () => {};

  // Reads a saved `works` field. Anything unreadable is an empty book, never an error.
  load(raw: unknown): void {
    const works = parseWorks(raw);
    this.book = works?.book ?? [];
    this.here = works?.here;
    this.hung = works?.hung ?? {};
  }

  // The saved form, or undefined when there is nothing to save.
  toJSON(): WorksSave | undefined {
    if (this.book.length === 0 && !this.here && Object.keys(this.hung).length === 0) return undefined;
    const out: WorksSave = { book: this.book.map((x) => ({ ...x })) };
    if (this.here) out.here = { l: this.here.l, k: [...this.here.k] };
    if (Object.keys(this.hung).length > 0) out.hung = Object.fromEntries(Object.entries(this.hung).map(([id, x]) => [id, { ...x }]));
    return out;
  }

  // The subject numbers drawn at ART level `level` (none when the record is for another level).
  drawnAt(level: number): readonly number[] {
    return this.here && this.here.l === level ? this.here.k : [];
  }

  // Notes that subject `k` was drawn at ART level `level`. A record of an older level is replaced; one of a higher level is left alone.
  noteDrawn(level: number, k: number): void {
    const made = parseHere({ l: level, k: [k] });
    if (!made || (this.here && this.here.l > level)) return;
    const had = this.here && this.here.l === level ? this.here.k : [];
    if (had.includes(k)) return;
    this.here = { l: level, k: [...had, k].sort((x, y) => x - y) };
    this.onChange();
  }

  // The pages that can be looked at: the book without the tossed placeholders and without what is hung on the fridge, oldest first. A hung drawing
  // is not taken out of the saved book (so the sync's union of books stays what it was and nothing can come back or double): it is only left out of
  // the list while it is hung, and is in the list again the moment it is taken down or replaced (issue 262).
  list(): readonly Mark[] {
    const up = new Set(Object.values(this.hung).map(markKey));
    return this.book.filter((x) => x.x !== 1 && !up.has(markKey(x)));
  }

  get size(): number {
    return this.list().length;
  }

  // Keeps a new work made now, numbering it after the newest. `m` and `v` are left out for drawing at the current version. Returns the stored mark.
  add(work: { s: number; k: number; l: number; m?: number; v?: number }): Mark {
    const made = parseMark(work);
    if (!made) throw new RangeError("not a work that can be kept");
    const top = this.book.reduce((hi, x) => Math.max(hi, x.n ?? 0), 0);
    made.n = Math.min(top + 1, MAX_N);
    // The very same drawing made again after it was tossed is a new page, not the old one's placeholder.
    this.book = mergeBooks(this.book.filter((x) => markKey(x) !== markKey(made)), [made]);
    this.onChange();
    return made;
  }

  // Tosses one (the only way besides the book rolling over). It stays as a hidden placeholder so a sync cannot bring it back. False when it is
  // not a page in the book.
  remove(work: Mark): boolean {
    const key = markKey(work);
    const at = this.book.findIndex((x) => markKey(x) === key && x.x !== 1);
    if (at < 0) return false;
    this.book = this.book.map((x, i) => (i === at ? { ...x, x: 1 as const } : x));
    this.onChange();
    return true;
  }

  // The drawing hung in a place (a copy of its numbers), or null when the place is empty.
  hungAt(place: string): Mark | null {
    const x = this.hung[place];
    return x ? { ...x } : null;
  }

  // How many of the fridge's places have a drawing hung (a place id this build does not know is kept in the save but is not counted).
  get hungCount(): number {
    return FRIDGE_PLACES.filter((id) => this.hung[id]).length;
  }

  // Hangs a copy of `work` in `place`. What was there is not lost: if it is no longer a page in the book (it rolled out or was tossed) it goes back
  // into the book as the newest page, so replacing a drawing never throws one away. Returns false for a place id that cannot be saved or a work
  // that cannot be kept.
  hang(place: string, work: { s: number; k: number; l: number; m?: number; v?: number }): boolean {
    const made = parseHung({ [place]: work })?.[place];
    if (!made) return false;
    const was = this.hung[place];
    // A drawing is on the door once: hanging it again somewhere else moves it.
    const moved = Object.fromEntries(Object.entries(this.hung).filter(([id, x]) => id === place || markKey(x) !== markKey(made)));
    this.hung = { ...moved, [place]: made };
    if (was && markKey(was) !== markKey(made) && !this.book.some((x) => x.x !== 1 && markKey(x) === markKey(was))) this.add(was);
    else this.onChange();
    return true;
  }

  // Takes down what is in `place` and puts it back in the book if it is no longer there (as `hang` does). False when the place is empty.
  takeDown(place: string): boolean {
    const was = this.hung[place];
    if (!was) return false;
    const { [place]: _gone, ...rest } = this.hung;
    this.hung = rest;
    if (!this.book.some((x) => x.x !== 1 && markKey(x) === markKey(was))) this.add(was);
    else this.onChange();
    return true;
  }

  reset(): void {
    if (this.book.length === 0 && !this.here && Object.keys(this.hung).length === 0) return;
    this.book = [];
    this.here = undefined;
    this.hung = {};
    this.onChange();
  }
}
