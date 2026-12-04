import { describe, expect, it } from "vitest";
import { NO_INPUT, type Controls } from "../input/controls";
import { fakeHost } from "./activities/fake-host";
import { SketchbookActivity, TAP_GRACE, TOSS_KEYS, paintBook, sketchbookLayout } from "./activities/sketchbook";
import { setTouchHints } from "../render/hints";
import { createActivity } from "./activity";
import { SKILLS } from "./config";
import { makeMark } from "./drawing";
import { BOOK_MAX } from "./drawing/kinds";
import { markKey, mergeBooks, parseMark, parseWorks, Sketchbook, type Mark } from "./drawing/works";
import { Game } from "./game";
import type { Interactable } from "./interactable";
import { canon, mergeSaves, normaliseDoc } from "./sync/merge";
import { emptyDoc, NOW, randomDoc, rng } from "./sync/gen";
import { APARTMENT } from "./apartment";
import palette from "../../art/palette.json";
import { TASKS } from "./tasks";
import { parseTileMap } from "./tilemap";

// Issue 261: look through the sketchbook, and toss a page.

const dt = 1 / 60;
const LOOK = TASKS.find((t) => t.id === "look-sketchbook")!;
const key = (...keys: string[]): Controls => ({ ...NO_INPUT, keys });
const left: Controls = { ...NO_INPUT, dir: "left", dirPressed: "left" };
const right: Controls = { ...NO_INPUT, dir: "right", dirPressed: "right" };
const press: Controls = { ...NO_INPUT, interactPressed: true };
const esc: Controls = { ...NO_INPUT, keys: ["Escape"], cancelPressed: true };

const mk = (s: number, n: number, k = s % 9, l = 1 + (s % 6)): Mark => ({ s, k, l, n });

function open(marks: Mark[] = [mk(1, 1), mk(2, 2), mk(3, 3)]) {
  const f = fakeHost(3);
  const book = new Sketchbook();
  book.load({ book: marks });
  const saves: number[] = [];
  book.onChange = () => saves.push(1);
  (f.host as unknown as { art: unknown }).art = { level: () => 1, sketchbook: book, reducedMotion: () => false };
  const a = createActivity({ ...LOOK, zones: [] } as Interactable, f.host) as SketchbookActivity;
  a.start();
  return { a, book, saves };
}

describe("the task", () => {
  it("is at the standing desk right after Draw, pays nothing, has no cooldown, and is not counted by ART", () => {
    const ids = APARTMENT.rooms.main.interactables.map((i) => i.id);
    expect(ids).toContain("look-sketchbook");
    // the same tiles as Draw (the standing desk)
    const zones = (id: string) => JSON.stringify(APARTMENT.rooms.main.interactables.find((i) => i.id === id)!.zones);
    expect(zones("look-sketchbook")).toBe(zones("draw"));
    expect(LOOK.points).toBe(0);
    expect(LOOK.cooldown).toBe(0);
    expect(SKILLS.find((s) => s.id === "art")!.accrues).toEqual({ kind: "tasks", ids: ["draw"] });
  });
  it("opens the sketchbook card", () => {
    expect(open().a).toBeInstanceOf(SketchbookActivity);
  });
});

describe("the toss mark and the merge", () => {
  it("reads x only as 1, and leaves it out otherwise", () => {
    expect(parseMark({ s: 1, k: 0, l: 1, n: 2, x: 1 })).toEqual({ s: 1, k: 0, l: 1, n: 2, x: 1 });
    expect(parseMark({ s: 1, k: 0, l: 1, x: 0 })).toEqual({ s: 1, k: 0, l: 1 });
    expect(parseMark({ s: 1, k: 0, l: 1, x: "yes" })).toEqual({ s: 1, k: 0, l: 1 });
  });
  it("makes a toss sticky: tossed on either side is tossed, whichever has the larger n", () => {
    const kept = mk(1, 5);
    const tossed = { ...mk(1, 2), x: 1 as const };
    expect(mergeBooks([kept], [tossed])).toEqual([{ ...kept, x: 1 }]);
    expect(mergeBooks([tossed], [kept])).toEqual([{ ...kept, x: 1 }]);
  });
  it("is commutative, associative and idempotent with tossed marks in the books (fuzz)", () => {
    const R = rng(261);
    // The order made belongs to the drawing and travels with it, so every copy of a drawing agrees on `n`.
    const one = (): Mark => {
      const s = R.int(40), k = R.int(3), l = 1 + R.int(2);
      const base = { s, k, l, n: (s * 7 + k * 3 + l) % 90 };
      return R.next() < 0.3 ? { ...base, x: 1 } : base;
    };
    let tossedSeen = 0;
    let trimmed = 0;
    for (let i = 0; i < 400; i++) {
      const [a, b, c] = [0, 1, 2].map(() => mergeBooks(Array.from({ length: R.int(BOOK_MAX + 20) }, one)));
      tossedSeen += a.filter((x) => x.x).length;
      if (mergeBooks(a, b, c).length === BOOK_MAX) trimmed++;
      expect(canon(mergeBooks(a, b))).toBe(canon(mergeBooks(b, a)));
      expect(canon(mergeBooks(mergeBooks(a, b), c))).toBe(canon(mergeBooks(a, mergeBooks(b, c))));
      expect(canon(mergeBooks(a, a))).toBe(canon(a));
      expect(mergeBooks(a, b).length).toBeLessThanOrEqual(BOOK_MAX);
    }
    expect(tossedSeen).toBeGreaterThan(100);
    expect(trimmed).toBeGreaterThan(50);
  });
  it("keeps the sync merge commutative, associative and idempotent over random documents with tossed pages", () => {
    const r = rng(2610);
    const docs = Array.from({ length: 60 }, () => normaliseDoc(randomDoc(r), {})).map((x) => (x.ok ? x.doc : emptyDoc()));
    let withToss = 0;
    for (let i = 0; i + 2 < docs.length; i += 3) {
      const [a, b, c] = [docs[i], docs[i + 1], docs[i + 2]];
      if (a.progress.works?.book.some((x) => x.x)) withToss++;
      const ab = mergeSaves(a, b, NOW);
      expect(canon(ab.progress.works)).toBe(canon(mergeSaves(b, a, NOW).progress.works));
      expect(canon(mergeSaves(ab, c, NOW).progress.works)).toBe(canon(mergeSaves(a, mergeSaves(b, c, NOW), NOW).progress.works));
      expect(canon(mergeSaves(a, a, NOW).progress.works)).toBe(canon(a.progress.works));
    }
    expect(withToss).toBeGreaterThan(0);
  });
  it("does not bring a tossed page back from another device on a sync merge", () => {
    const base = normaliseDoc(randomDoc(rng(7)), {});
    const doc = base.ok ? base.doc : emptyDoc();
    const pages = [mk(10, 1), mk(11, 2), mk(12, 3)];
    const one = new Sketchbook();
    one.load({ book: pages });
    const two = new Sketchbook();
    two.load({ book: pages });
    const gone = one.list()[1];
    one.remove(gone);
    const a = { ...doc, progress: { ...doc.progress, works: one.toJSON() } };
    const b = { ...doc, progress: { ...doc.progress, works: two.toJSON() } };
    for (const merged of [mergeSaves(a, b, NOW), mergeSaves(b, a, NOW), mergeSaves(mergeSaves(a, b, NOW), b, NOW)]) {
      const book = new Sketchbook();
      book.load(merged.progress.works);
      expect(book.list().map(markKey)).toEqual([pages[0], pages[2]].map(markKey));
    }
  });
});

describe("the sketchbook store", () => {
  it("tosses one page, keeps a hidden placeholder, and says false the second time", () => {
    const book = new Sketchbook();
    book.load({ book: [mk(1, 1), mk(2, 2)] });
    const saves: number[] = [];
    book.onChange = () => saves.push(1);
    expect(book.remove(book.list()[0])).toBe(true);
    expect(book.size).toBe(1);
    expect(book.list().map((x) => x.s)).toEqual([2]);
    expect(book.toJSON()!.book.length).toBe(2);
    expect(book.remove(mk(1, 1))).toBe(false);
    expect(saves.length).toBe(1);
    const again = new Sketchbook();
    again.load(JSON.parse(JSON.stringify(book.toJSON())));
    expect(again.size).toBe(1);
  });
  it("keeps numbering after a toss (the placeholder holds the newest n) and rolls the oldest out", () => {
    const book = new Sketchbook();
    book.load({ book: [mk(1, 1), mk(2, 2)] });
    book.remove(book.list()[1]);
    const next = book.add({ s: 99, k: 0, l: 1 });
    expect(next.n).toBe(3);
    for (let i = 0; i < BOOK_MAX + 8; i++) book.add({ s: 200 + i, k: 0, l: 1 });
    expect(book.toJSON()!.book.length).toBe(BOOK_MAX);
  });
  it("a tossed book that is empty saves as a book of placeholders, and a tossed-out book looks empty", () => {
    const book = new Sketchbook();
    book.load({ book: [mk(1, 1)] });
    book.remove(book.list()[0]);
    expect(book.size).toBe(0);
    expect(parseWorks(book.toJSON())!.book[0].x).toBe(1);
  });
  it("draws the same drawing made again after a toss as a new page", () => {
    const book = new Sketchbook();
    book.load({ book: [mk(1, 1, 2, 3)] });
    book.remove(book.list()[0]);
    book.add({ s: 1, k: 2, l: 3 });
    expect(book.size).toBe(1);
  });
});

describe("the book keeps the last twelve", () => {
  it("keeps twelve, the card reaches the oldest of them with the arrows, and older pages have quietly gone", () => {
    expect(BOOK_MAX).toBe(12);
    const book = new Sketchbook();
    for (let i = 0; i < 20; i++) book.add({ s: 500 + i, k: i % 9, l: 1 });
    expect(book.size).toBe(12);
    const f = fakeHost(3);
    (f.host as unknown as { art: unknown }).art = { level: () => 1, sketchbook: book, reducedMotion: () => false };
    const a = createActivity({ ...LOOK, zones: [] } as Interactable, f.host) as SketchbookActivity;
    a.start();
    for (let i = 0; i < 40; i++) a.update(dt, left);
    expect(a.page!.s).toBe(508);
  });
});

describe("the sketchbook's cover and page", () => {
  it("paints only palette colours, inside the card, wide and narrow", () => {
    const hexes = new Set(Object.values(palette.colors as Record<string, { hex: string }>).map((c) => c.hex.toLowerCase()));
    for (const view of [{ width: 320, height: 192 }, { width: 224, height: 208 }]) {
      const used = new Set<string>();
      const boxes: { x: number; y: number; w: number; h: number }[] = [];
      let style = "";
      const ctx = { set fillStyle(v: string) { style = v; }, fillRect: (x: number, y: number, w: number, h: number) => { used.add(style.toLowerCase()); boxes.push({ x, y, w, h }); } };
      const card = { x: 12, y: 22, w: view.width - 24, h: view.height - 28 };
      paintBook(ctx as unknown as CanvasRenderingContext2D, card);
      for (const c of used) expect(hexes.has(c), c).toBe(true);
      for (const b of boxes) {
        expect(b.x).toBeGreaterThanOrEqual(card.x);
        expect(b.y).toBeGreaterThanOrEqual(card.y);
        expect(b.x + b.w).toBeLessThanOrEqual(card.x + card.w);
        expect(b.y + b.h).toBeLessThanOrEqual(card.y + card.h);
      }
    }
  });
});

describe("the card", () => {
  it("opens on the newest page, drawn from its mark at the look it was made at", () => {
    const { a } = open([mk(5, 1, 0, 1), mk(6, 2, 1, 4), mk(7, 3, 2, 6)]);
    expect(a.page).toMatchObject({ s: 7, l: 6 });
    expect(a.done).toBe(false);
  });
  it("browses with the arrows and A and D one page a press, and stops at the ends", () => {
    const { a } = open();
    expect(a.hasNewer).toBe(false);
    a.update(dt, right);
    expect(a.page!.s).toBe(3);
    a.update(dt, left);
    a.update(dt, left);
    expect(a.page!.s).toBe(1);
    a.update(dt, left);
    expect(a.page!.s).toBe(1);
    expect(a.hasOlder).toBe(false);
    a.update(dt, right);
    expect(a.page!.s).toBe(2);
    // held, not pressed: nothing moves
    a.update(dt, { ...NO_INPUT, dir: "right" });
    expect(a.page!.s).toBe(2);
  });
  it("closes with E and with Escape, quietly, with no points, and changes nothing", () => {
    for (const c of [press, esc]) {
      const { a, book, saves } = open();
      a.update(dt, c);
      expect(a.done).toBe(true);
      expect(a.result).toEqual({ completed: false, quiet: true });
      expect(book.size).toBe(3);
      expect(saves.length).toBe(0);
    }
  });
  it("cancel (the back button) closes it the same way", () => {
    const { a } = open();
    a.cancel();
    expect(a.done).toBe(true);
    expect(a.result.completed).toBe(false);
  });
  it("tosses only on a deliberate key that is not a browse key, not E and not Escape", () => {
    expect(TOSS_KEYS).toEqual(["KeyT", "Delete", "Backspace"]);
    for (const k of ["KeyA", "KeyD", "ArrowLeft", "ArrowRight", "KeyE", "Space", "Enter", "KeyX"]) {
      const { a, book } = open();
      a.update(dt, key(k));
      expect(book.size, k).toBe(3);
    }
    for (const k of TOSS_KEYS) {
      const { a, book } = open();
      a.update(dt, key(k));
      expect(book.size, k).toBe(2);
    }
  });
  it("a held toss key (down, not pressed this frame) tosses nothing", () => {
    const { a, book } = open();
    a.update(dt, { ...NO_INPUT, keysDown: ["KeyT"] });
    expect(book.size).toBe(3);
  });
  it("after a toss shows the next newer page, or the one before when the newest was tossed", () => {
    const { a, book } = open([mk(1, 1), mk(2, 2), mk(3, 3), mk(4, 4)]);
    a.update(dt, key("KeyT")); // newest (4) tossed: the one before
    expect(a.page!.s).toBe(3);
    a.update(dt, left);
    a.update(dt, left); // 1
    a.update(dt, key("Delete")); // 1 tossed: the next newer
    expect(a.page!.s).toBe(2);
    expect(book.list().map((x) => x.s)).toEqual([2, 3]);
    expect(a.hasOlder).toBe(false);
  });
  it("closes quietly when the last page is tossed", () => {
    const { a, book } = open([mk(1, 1)]);
    a.update(dt, key("Backspace"));
    expect(book.size).toBe(0);
    expect(a.done).toBe(true);
    expect(a.result).toEqual({ completed: false, quiet: true });
  });
  it("ends quietly at once on an empty book", () => {
    const { a } = open([]);
    expect(a.done).toBe(true);
  });
  it("a toss saves (onChange) and never touches the other pages", () => {
    const { a, book, saves } = open();
    a.update(dt, key("KeyT"));
    expect(saves.length).toBe(1);
    expect(book.list().map((x) => x.s)).toEqual([1, 2]);
  });
  it("leaves out a page this build cannot draw instead of throwing", () => {
    const { a } = open([mk(1, 1), { ...mk(2, 2), v: 5 }]);
    expect(a.page!.s).toBe(1);
    expect(makeMark({ ...mk(2, 2), v: 5 })).toBeNull();
  });
  it("has no tap on the buttons in the first moments, then arrows, toss and a close", () => {
    const { a, book } = open();
    const screen = { width: 320, height: 192 };
    expect(a.tapTargets(screen)).toEqual([]);
    for (let t = 0; t < TAP_GRACE + 0.05; t += dt) a.update(dt, NO_INPUT);
    const lay = sketchbookLayout(screen);
    const at = (r: { x: number; y: number; w: number; h: number }) => a.tapTargets(screen).filter((t) => r.x >= t.x && r.x < t.x + t.w && r.y >= t.y && r.y < t.y + t.h).at(-1)!;
    at(lay.older).run();
    expect(a.page!.s).toBe(2);
    at(lay.newer).run();
    expect(a.page!.s).toBe(3);
    expect(book.size).toBe(3);
    // TOSS is a box for the touch layer only: on a desktop a tap there just closes
    expect(a.tapTargets(screen)).toHaveLength(3);
    setTouchHints(true);
    try {
      expect(a.tapTargets(screen)).toHaveLength(4);
      at(lay.toss).run();
    } finally {
      setTouchHints(false);
    }
    expect(book.size).toBe(2);
    // anywhere else closes
    a.tapTargets(screen)[0].run();
    expect(a.done).toBe(true);
  });
  it("keeps TOSS well away from the arrows, wide and narrow, and inside the view", () => {
    for (const view of [{ width: 320, height: 192 }, { width: 224, height: 208 }]) {
      const l = sketchbookLayout(view);
      const gap = (a: typeof l.toss, b: typeof l.toss) => Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w), b.y - (a.y + a.h), a.y - (b.y + b.h));
      expect(gap(l.toss, l.older)).toBeGreaterThanOrEqual(8);
      expect(gap(l.toss, l.newer)).toBeGreaterThanOrEqual(8);
      for (const r of [l.older, l.newer, l.toss]) {
        expect(r.x).toBeGreaterThanOrEqual(0);
        expect(r.y).toBeGreaterThanOrEqual(0);
        expect(r.x + r.w).toBeLessThanOrEqual(view.width);
        expect(r.y + r.h).toBeLessThanOrEqual(view.height);
      }
    }
  });
});

describe("Look at the sketchbook in the real game", () => {
  function setup() {
    const level = { ...parseTileMap(["#########", "#.......#", "#..@X...#", "#.......#", "#########"], { X: { tasks: [LOOK] } }), facing: "right" as const };
    const game = new Game(level, { random: () => 0.5 });
    for (let i = 0; i < 12; i++) game.update(dt, NO_INPUT);
    return game;
  }
  const frames = (g: Game, n: number, c: Controls = NO_INPUT) => {
    for (let i = 0; i < n; i++) g.update(dt, c);
  };

  it("is not offered with an empty book, and is offered once there is a drawing", () => {
    const g = setup();
    expect(g.interaction.nearby).toBeNull();
    g.sketchbook.add({ s: 1, k: 0, l: 1 });
    frames(g, 5);
    expect(g.interaction.nearby?.id).toBe("look-sketchbook");
  });
  it("is not offered again when every page has been tossed", () => {
    const g = setup();
    g.sketchbook.add({ s: 1, k: 0, l: 1 });
    frames(g, 5);
    g.sketchbook.remove(g.sketchbook.list()[0]);
    frames(g, 5);
    expect(g.interaction.nearby).toBeNull();
  });
  it("opens, browses, tosses, and gives the controls back at once on Escape (no frozen keys)", () => {
    const g = setup();
    for (const s of [1, 2, 3]) g.sketchbook.add({ s, k: s, l: 1 });
    frames(g, 5);
    g.update(dt, press);
    frames(g, 3);
    expect(g.interaction.active?.item.id).toBe("look-sketchbook");
    const act = g.interaction.active!.activity as SketchbookActivity;
    g.update(dt, left);
    expect(act.page!.s).toBe(2);
    g.update(dt, key("KeyT"));
    expect(g.sketchbook.size).toBe(2);
    g.update(dt, esc);
    expect(g.interaction.active).toBeNull();
    expect(g.sketchbook.size).toBe(2);
    // the key gate must not hold the next press: the player can move on the very next frames
    const before = { x: g.player.x, y: g.player.y };
    frames(g, 30, { ...NO_INPUT, dir: "down", dirPressed: "down", keysDown: ["ArrowDown"] });
    expect(g.player.y !== before.y || g.player.x !== before.x).toBe(true);
  });
  it("pays nothing and counts nothing: the score and the task counts do not move", () => {
    const g = setup();
    g.sketchbook.add({ s: 1, k: 0, l: 1 });
    frames(g, 5);
    const score = g.interaction.scoreboard.score;
    g.update(dt, press);
    frames(g, 5);
    g.update(dt, press);
    frames(g, 5);
    expect(g.interaction.active).toBeNull();
    expect(g.interaction.scoreboard.score).toBe(score);
  });
});
