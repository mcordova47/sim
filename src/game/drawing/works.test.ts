import { describe, expect, it } from "vitest";
import { BOOK_MAX } from "./kinds";
import { markKey, mergeBooks, parseMark, parseWorks, Sketchbook, type Mark } from "./works";
import { emptyDoc, NOW, randomDoc, rng } from "../sync/gen";
import { canon, mergeSaves, normaliseDoc, normaliseProgress } from "../sync/merge";

// Issue 259: the sketchbook store, its tolerant load and its sync merge (docs/drawing-design.md sections 4.6, 7.3, 8.1).

const m = (s: number, n?: number, k = 0, l = 3): Mark => (n === undefined ? { s, k, l } : { s, k, l, n });

describe("one mark", () => {
  it("keeps seed, subject, level and order, and leaves out the medium for drawing and the version when it is 1", () => {
    expect(parseMark({ s: 3735928559, k: 3, l: 4, n: 27 })).toEqual({ s: 3735928559, k: 3, l: 4, n: 27 });
    expect(parseMark({ s: 1, k: 0, l: 1, m: 0, v: 1 })).toEqual({ s: 1, k: 0, l: 1 });
    expect(JSON.stringify(parseMark({ s: 1, k: 0, l: 1, m: 0, v: 1 }))).toBe('{"s":1,"k":0,"l":1}');
    expect(parseMark({ s: 1, k: 0, l: 1, v: 2 })).toEqual({ s: 1, k: 0, l: 1, v: 2 });
  });
  it("drops junk: fractions, NaN, strings, out-of-range numbers, unknown media, extra keys are not copied", () => {
    for (const bad of [null, 5, "x", [], {}, { s: 1.5, k: 0, l: 1 }, { s: -1, k: 0, l: 1 }, { s: 4294967296, k: 0, l: 1 }, { s: "1", k: 0, l: 1 }, { s: Number.NaN, k: 0, l: 1 }, { s: 1, k: 9, l: 1 }, { s: 1, k: -1, l: 1 }, { s: 1, k: 0, l: 0 }, { s: 1, k: 0, l: 7 }, { s: 1, k: 0, l: 2.5 }, { s: 1, k: 0, l: 1, n: -1 }, { s: 1, k: 0, l: 1, n: 1.5 }, { s: 1, k: 0, l: 1, m: 1 }, { s: 1, k: 0, l: 1, v: 0 }, { s: 1, k: 0, l: 1, v: "2" }])
      expect(parseMark(bad), JSON.stringify(bad)).toBeNull();
    expect(parseMark({ s: 1, k: 0, l: 1, extra: "x" })).toEqual({ s: 1, k: 0, l: 1 });
  });
});

describe("the saved field", () => {
  it("is left out (undefined) when there is nothing, whatever it was given", () => {
    for (const raw of [undefined, null, 5, "x", [], {}, { book: [] }, { book: "x" }, { book: [null, 3, {}] }]) expect(parseWorks(raw)).toBeUndefined();
  });
  it("keeps the good marks, drops the bad ones, trims repeats and the overflow, oldest first", () => {
    const book = Array.from({ length: BOOK_MAX + 8 }, (_, i) => m(1000 + i, i + 1));
    const got = parseWorks({ book: [...book, null, { s: "x" }, m(1000, 1)] });
    expect(got?.book).toHaveLength(BOOK_MAX);
    expect(got?.book.map((x) => x.n)).toEqual(Array.from({ length: BOOK_MAX }, (_, i) => i + 9));
    expect(parseWorks(JSON.parse(JSON.stringify(got)))).toEqual(got);
  });
  it("survives a huge or hostile list without trouble", () => {
    const huge = { book: Array.from({ length: 100000 }, (_, i) => m(i, i)) };
    expect(parseWorks(huge)?.book).toHaveLength(BOOK_MAX);
    expect(parseWorks({ book: { length: 5 } })).toBeUndefined();
  });
});

describe("the sketchbook", () => {
  it("numbers each new drawing after the newest, keeps the newest BOOK_MAX, and lets the oldest fall out quietly", () => {
    const b = new Sketchbook();
    let changes = 0;
    b.onChange = () => changes++;
    const total = BOOK_MAX + 2;
    for (let i = 1; i <= total; i++) expect(b.add({ s: 100 + i, k: i % 9, l: 1 + (i % 6) }).n).toBe(i);
    expect(b.size).toBe(BOOK_MAX);
    expect(b.list().map((x) => x.n)).toEqual(Array.from({ length: BOOK_MAX }, (_, i) => i + 3));
    expect(changes).toBe(total);
  });
  it("can remove one, and says so when it is not there", () => {
    const b = new Sketchbook();
    const a = b.add({ s: 1, k: 0, l: 1 });
    const c = b.add({ s: 2, k: 1, l: 2 });
    expect(b.remove(a)).toBe(true);
    expect(b.remove(a)).toBe(false);
    expect(b.list()).toEqual([c]);
    expect(b.toJSON()).toEqual({ book: [{ ...a, x: 1 }, c] });
    b.remove(c);
    // A toss stays as a hidden placeholder (issue 261), so a sync cannot bring the page back: an all-tossed book still saves.
    expect(b.size).toBe(0);
    expect(b.list()).toEqual([]);
    expect(b.toJSON()!.book.every((x) => x.x === 1)).toBe(true);
  });
  it("refuses a work that cannot be drawn, and saves and loads back the same", () => {
    const b = new Sketchbook();
    expect(() => b.add({ s: 1.5, k: 0, l: 1 })).toThrow(RangeError);
    expect(() => b.add({ s: 1, k: 0, l: 9 })).toThrow(RangeError);
    b.add({ s: 7, k: 8, l: 6 });
    b.add({ s: 8, k: 2, l: 2 });
    const next = new Sketchbook();
    next.load(JSON.parse(JSON.stringify(b.toJSON())));
    expect(next.list()).toEqual(b.list());
    next.load("junk");
    expect(next.size).toBe(0);
  });
});

describe("merging books", () => {
  const R = rng(5);
  const randomBook = (): Mark[] => Array.from({ length: R.int(16) }, () => (R.next() < 0.2 ? m(R.int(6), undefined, R.int(3)) : m(R.int(6), R.int(25), R.int(3))));
  it("is a union of the drawings, the larger n for a drawing both have, the newest BOOK_MAX", () => {
    expect(mergeBooks([m(1, 1), m(2, 2)], [m(2, 5), m(3, 3)])).toEqual([m(1, 1), m(3, 3), m(2, 5)]);
    const half = BOOK_MAX - 2;
    const wide = mergeBooks(Array.from({ length: half }, (_, i) => m(i, i)), Array.from({ length: half }, (_, i) => m(100 + i, half + i)));
    expect(wide.map((x) => x.n)).toEqual(Array.from({ length: BOOK_MAX }, (_, i) => half * 2 - BOOK_MAX + i));
  });
  it("is commutative, associative and idempotent (so it can be merged in any order and again)", () => {
    for (let i = 0; i < 300; i++) {
      const [a, b, c] = [randomBook(), randomBook(), randomBook()].map((x) => mergeBooks(x));
      expect(mergeBooks(a, b)).toEqual(mergeBooks(b, a));
      expect(mergeBooks(mergeBooks(a, b), c)).toEqual(mergeBooks(a, mergeBooks(b, c)));
      expect(mergeBooks(a, a)).toEqual(a);
      expect(mergeBooks(a).map(markKey)).toEqual(a.map(markKey));
    }
  });
  it("breaks a tie on n by the drawing's own numbers, not by the order they arrived", () => {
    const x = [m(5, 4), m(6, 4), m(7, 4)];
    expect(mergeBooks(x, [m(9, 4)])).toEqual(mergeBooks([m(9, 4)], [...x].reverse()));
  });
});

describe("in the synced document", () => {
  const withWorks = (book: unknown, extra: object = {}) => normaliseDoc({ app: "life", format: 1, device: "aaa", activeAt: NOW, progress: { works: { book }, ...extra } });
  const doc = (book: unknown) => {
    const r = withWorks(book);
    if (!r.ok) throw new Error("bad doc");
    return r.doc;
  };
  it("is read tolerantly and left out when empty, so an old save is the same text as before", () => {
    expect(doc([m(1, 1), { s: "x" }]).progress.works).toEqual({ book: [m(1, 1)] });
    for (const raw of [undefined, null, [], "x"]) expect("works" in doc(raw as never).progress).toBe(false);
    const old = { unlocked: [], stats: {}, decor: {}, deliveries: {}, encounters: {} };
    expect(canon(normaliseProgress(old))).toBe(canon(normaliseProgress({ ...old, works: { book: [] } })));
    expect(canon(normaliseProgress(old))).not.toContain("works");
    expect("works" in emptyDoc().progress).toBe(false);
  });
  it("merges as a union capped at the book's size, either way round, and the drawings of both devices survive", () => {
    const a = doc([m(1, 1), m(2, 2), m(3, 3)]);
    const b = doc([m(3, 3), m(4, 4)]);
    const ab = mergeSaves(a, b, NOW);
    expect(ab.progress.works?.book.map((x) => x.s)).toEqual([1, 2, 3, 4]);
    expect(canon(ab.progress)).toBe(canon(mergeSaves(b, a, NOW).progress));
    const none = mergeSaves(emptyDoc(), emptyDoc(), NOW);
    expect("works" in none.progress).toBe(false);
    expect(mergeSaves(a, emptyDoc(), NOW).progress.works).toEqual(a.progress.works);
  });
  it("is associative, commutative and idempotent over random documents with books", () => {
    const r = rng(11);
    for (let i = 0; i < 150; i++) {
      const [a, b, c] = [randomDoc(r), randomDoc(r), randomDoc(r)];
      expect(canon(mergeSaves(mergeSaves(a, b, NOW), c, NOW).progress.works)).toBe(canon(mergeSaves(a, mergeSaves(b, c, NOW), NOW).progress.works));
      expect(canon(mergeSaves(a, b, NOW))).toBe(canon(mergeSaves(b, a, NOW)));
      const once = mergeSaves(a, b, NOW);
      expect(canon(mergeSaves(once, once, NOW))).toBe(canon(once));
      expect((once.progress.works?.book.length ?? 0) <= BOOK_MAX).toBe(true);
    }
  });
});
