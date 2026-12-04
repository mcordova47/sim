import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { NO_INPUT, type Controls } from "../input/controls";
import { fakeHost } from "./activities/fake-host";
import { FridgeDoorActivity, doorCells } from "./activities/fridge-door";
import { HangDrawingActivity, hangLayout } from "./activities/hang-drawing";
import { TAP_GRACE } from "./activities/sketchbook";
import { createActivity } from "./activity";
import { APARTMENT } from "./apartment";
import { ART_SKILL } from "./art-skill";
import { SKILLS } from "./config";
import { makeMark, PAPER, SUBJECTS } from "./drawing";
import { FRIDGE_STEPS, PAPER_SPOTS, fridgePlaces, hangable, magnetKey, paintPapers, paperRows } from "./drawing/fridge";
import { FRIDGE_PLACES, markKey, parseHung, parseWorks, Sketchbook, type Mark } from "./drawing/works";
import { Game } from "./game";
import type { Interactable } from "./interactable";
import { canon, mergeSaves, normaliseDoc } from "./sync/merge";
import { emptyDoc, NOW, randomDoc, rng } from "./sync/gen";
import { TASKS } from "./tasks";
import { parseTileMap } from "./tilemap";
import palette from "../../art/palette.json";

// Issue 262: drawings on the fridge: hang them, see them on the door, and look at the door close up.

const dt = 1 / 60;
const HANG = TASKS.find((t) => t.id === "hang-drawing")!;
const DOOR = TASKS.find((t) => t.id === "look-fridge-door")!;
const key = (...keys: string[]): Controls => ({ ...NO_INPUT, keys });
const left: Controls = { ...NO_INPUT, dir: "left", dirPressed: "left" };
const right: Controls = { ...NO_INPUT, dir: "right", dirPressed: "right" };
const press: Controls = { ...NO_INPUT, interactPressed: true };
const esc: Controls = { ...NO_INPUT, keys: ["Escape"], cancelPressed: true };
const mk = (s: number, n: number, k = s % 8, l = 1 + (s % 6)): Mark => ({ s, k, l, n });
const SNAKE = SUBJECTS.indexOf("snake");
const HEXES = new Set(Object.values(palette.colors as Record<string, { hex: string }>).map((c) => c.hex.toLowerCase()));
const VIEWS = [{ width: 320, height: 192 }, { width: 224, height: 208 }];

// Text is drawn from a cached glyph canvas; a bare test has no document, so give it one that draws nothing.
beforeAll(() => {
  const nothing = new Proxy({}, { get: () => () => {}, set: () => true });
  vi.stubGlobal("document", { createElement: () => ({ width: 0, height: 0, getContext: () => nothing }) });
});
afterAll(() => vi.unstubAllGlobals());

function ctxRecorder() {
  const boxes: { x: number; y: number; w: number; h: number; c: string }[] = [];
  let style = "";
  const ctx = { set fillStyle(v: string) { style = v; }, fillRect: (x: number, y: number, w: number, h: number) => boxes.push({ x, y, w, h, c: style.toLowerCase() }), drawImage: () => {}, fillText: () => {}, save: () => {}, restore: () => {}, translate: () => {} };
  return { ctx: ctx as unknown as CanvasRenderingContext2D, boxes };
}

function open(level: number, marks: Mark[] = [mk(1, 1), mk(2, 2), mk(3, 3)], hung: Record<string, Mark> = {}) {
  const f = fakeHost(3);
  const book = new Sketchbook();
  book.load({ book: marks, hung });
  const saves: number[] = [];
  book.onChange = () => saves.push(1);
  (f.host as unknown as { art: unknown }).art = { level: () => level, sketchbook: book, reducedMotion: () => false };
  const a = createActivity({ ...HANG, zones: [] } as Interactable, f.host) as HangDrawingActivity;
  a.start();
  return { a, book, saves, host: f.host };
}

describe("the places", () => {
  it("are none below ART 2, one at 2, two at 4 and three at 6 and after (Marc d4 of issue 256)", () => {
    expect([1, 2, 3, 4, 5, 6, 7, 10].map(fridgePlaces)).toEqual([0, 1, 1, 2, 2, 3, 3, 3]);
    expect(FRIDGE_STEPS.map((s) => s[0])).toEqual([2, 4, 6]);
  });
  it("name only three places, and the papers fit the door strip without touching each other", () => {
    expect(FRIDGE_PLACES).toHaveLength(3);
    expect(PAPER_SPOTS).toHaveLength(3);
    PAPER_SPOTS.forEach((s, i) => {
      expect(s.x).toBeGreaterThanOrEqual(1);
      expect(s.x + PAPER.w).toBeLessThanOrEqual(31);
      expect(s.y + PAPER.h).toBeLessThanOrEqual(8);
      if (i > 0) expect(s.x).toBeGreaterThanOrEqual(PAPER_SPOTS[i - 1].x + PAPER.w + 1);
    });
  });
  it("say their unlocks in the level lines (2, 4 and 6) and in no other", () => {
    const words = SKILLS.find((s) => s.id === "art")!.levels.map((l) => l.line);
    expect(words.map((w, i) => (w.includes("FRIDGE") ? i + 1 : 0)).filter(Boolean)).toEqual(FRIDGE_STEPS.map((s) => s[0]));
    expect(ART_SKILL.looks).toHaveLength(10);
  });
});

describe("the hung record", () => {
  it("reads places tolerantly: junk dropped, only the numbers kept, nothing when empty", () => {
    expect(parseHung(undefined)).toBeUndefined();
    expect(parseHung({})).toBeUndefined();
    expect(parseHung({ "fridge-1": { s: 4, k: 2, l: 3, n: 9, x: 1 }, "fridge-2": { s: 1, k: 99, l: 1 }, "Bad Place": { s: 1, k: 1, l: 1 }, "fridge-3": "no" })).toEqual({ "fridge-1": { s: 4, k: 2, l: 3 } });
    expect(parseWorks({ book: [], hung: { "fridge-1": { s: 4, k: 2, l: 3 } } })).toEqual({ book: [], hung: { "fridge-1": { s: 4, k: 2, l: 3 } } });
    expect(parseWorks({ book: [] })).toBeUndefined();
  });
  it("keeps a place id it does not know (a later build's frame) and at most sixteen places", () => {
    const many = Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`frame-${String(i).padStart(2, "0")}`, { s: i, k: 0, l: 1 }]));
    expect(Object.keys(parseHung(many)!)).toHaveLength(16);
    expect(parseHung({ "frame-1": { s: 1, k: 0, l: 1 } })).toEqual({ "frame-1": { s: 1, k: 0, l: 1 } });
  });
  it("saves, loads, and is not lost when the page leaves the book", () => {
    const book = new Sketchbook();
    book.load({ book: [mk(1, 1)] });
    expect(book.hang("fridge-1", book.list()[0])).toBe(true);
    for (let s = 10; s < 30; s++) book.add({ s, k: 0, l: 1 });
    expect(book.list().some((m) => m.s === 1)).toBe(false);
    const back = new Sketchbook();
    back.load(JSON.parse(JSON.stringify(book.toJSON())));
    expect(back.hungAt("fridge-1")).toEqual({ s: 1, k: 1, l: 2 });
    expect(back.hungCount).toBe(1);
  });
  it("saves a hung drawing with an empty book, and a reset clears it", () => {
    const book = new Sketchbook();
    book.hang("fridge-1", { s: 5, k: 1, l: 1 });
    expect(book.toJSON()).toEqual({ book: [], hung: { "fridge-1": { s: 5, k: 1, l: 1 } } });
    book.reset();
    expect(book.toJSON()).toBeUndefined();
    expect(book.hungAt("fridge-1")).toBeNull();
  });
  it("refuses a place that cannot be saved and a work that cannot be kept", () => {
    const book = new Sketchbook();
    expect(book.hang("Not A Place", { s: 1, k: 0, l: 1 })).toBe(false);
    expect(book.hang("fridge-1", { s: 1, k: 99, l: 1 })).toBe(false);
    expect(book.hungCount).toBe(0);
  });
  it("puts a replaced drawing back in the book when it is no longer there, and never loses it", () => {
    const book = new Sketchbook();
    book.hang("fridge-1", { s: 7, k: 0, l: 1 });
    expect(book.size).toBe(0);
    book.hang("fridge-1", { s: 8, k: 1, l: 1 });
    expect(book.list().map((m) => m.s)).toEqual([7]);
    // one still in the book is not added twice
    book.add({ s: 9, k: 2, l: 1 });
    book.hang("fridge-1", { s: 9, k: 2, l: 1 });
    expect(book.list().map((m) => m.s)).toEqual([7, 9, 8]);
    // taking down does the same
    expect(book.takeDown("fridge-1")).toBe(true);
    expect(book.takeDown("fridge-1")).toBe(false);
    expect(book.list().map((m) => m.s)).toEqual([7, 9, 8]);
  });
  it("hangs a drawing once: hanging it somewhere else moves it", () => {
    const book = new Sketchbook();
    book.hang("fridge-1", { s: 3, k: 0, l: 1 });
    book.hang("fridge-2", { s: 3, k: 0, l: 1 });
    expect(book.hungAt("fridge-1")).toBeNull();
    expect(book.hungAt("fridge-2")?.s).toBe(3);
    expect(book.list()).toHaveLength(0);
  });
  it("saves at once on a change (onChange once per hang)", () => {
    const { a, saves } = open(2);
    a.update(dt, press);
    a.update(dt, press);
    expect(saves.length).toBe(1);
  });
});

describe("the sync", () => {
  const docWith = (hung: Record<string, Mark> | undefined, activeAt: number, device: string) => {
    const base = normaliseDoc(randomDoc(rng(11)), {});
    const doc = base.ok ? base.doc : emptyDoc();
    return { ...doc, device, activeAt, progress: { ...doc.progress, works: { book: [mk(1, 1)], ...(hung ? { hung } : {}) } } };
  };
  it("comes whole from the side played more recently, like placements, even when it is empty", () => {
    const a = docWith({ "fridge-1": { s: 1, k: 0, l: 1 } }, NOW - 1000, "aaa");
    const b = docWith({ "fridge-2": { s: 2, k: 1, l: 2 } }, NOW - 500, "bbb");
    const c = docWith(undefined, NOW - 100, "ccc");
    expect(mergeSaves(a, b, NOW).progress.works?.hung).toEqual({ "fridge-2": { s: 2, k: 1, l: 2 } });
    expect(mergeSaves(b, a, NOW).progress.works?.hung).toEqual({ "fridge-2": { s: 2, k: 1, l: 2 } });
    expect(mergeSaves(a, c, NOW).progress.works?.hung).toBeUndefined();
  });
  it("is commutative, associative and idempotent over random documents with hung places", () => {
    const r = rng(2620);
    const docs = Array.from({ length: 90 }, () => normaliseDoc(randomDoc(r), {})).map((x) => (x.ok ? x.doc : emptyDoc()));
    let withHung = 0;
    for (let i = 0; i + 2 < docs.length; i += 3) {
      const [a, b, c] = [docs[i], docs[i + 1], docs[i + 2]];
      if (a.progress.works?.hung) withHung++;
      const ab = mergeSaves(a, b, NOW);
      expect(canon(ab.progress.works)).toBe(canon(mergeSaves(b, a, NOW).progress.works));
      expect(canon(mergeSaves(ab, c, NOW).progress.works)).toBe(canon(mergeSaves(a, mergeSaves(b, c, NOW), NOW).progress.works));
      expect(canon(mergeSaves(a, a, NOW).progress.works)).toBe(canon(a.progress.works));
    }
    expect(withHung).toBeGreaterThan(5);
  });
});

describe("the papers on the door", () => {
  it("draws every subject at 8 x 6 except the snake, cream paper, and offers only those to hang", () => {
    for (const [k, name] of SUBJECTS.entries()) {
      const mark = { s: 12, k, l: 3 };
      if (k === SNAKE) {
        expect(hangable(mark)).toBe(false);
        expect(paperRows(mark)).toBeNull();
      } else {
        const rows = paperRows(mark)!;
        expect(rows, name).toHaveLength(6);
        expect(rows.every((r) => r.length === 8)).toBe(true);
        expect(rows.join("")).not.toContain("6");
        expect(rows).toEqual(makeMark(mark, PAPER)!.map((r) => r.replaceAll("6", "a")));
      }
    }
  });
  it("paints palette colours only, inside the door strip, a paper and a magnet per hung place and nothing for an empty one", () => {
    const hung: Record<string, Mark> = { "fridge-1": mk(1, 1, 0, 1), "fridge-3": mk(3, 3, 4, 6) };
    const { ctx, boxes } = ctxRecorder();
    paintPapers(ctx, 100, 50, (p) => hung[p] ?? null);
    expect(boxes.length).toBeGreaterThan(0);
    for (const b of boxes) {
      expect(HEXES.has(b.c), b.c).toBe(true);
      expect(b.x).toBeGreaterThanOrEqual(100);
      expect(b.x + b.w).toBeLessThanOrEqual(132);
      expect(b.y).toBeGreaterThanOrEqual(50);
      expect(b.y + b.h).toBeLessThanOrEqual(58);
    }
    // nothing in the middle place
    expect(boxes.some((b) => b.x >= 100 + 12 && b.x < 100 + 20)).toBe(false);
    expect(paintCount(0)).toBe(0);
  });
  it("gives the same drawing the same magnet every time", () => {
    expect(magnetKey(mk(4, 1, 2, 3))).toBe(magnetKey(mk(4, 9, 2, 3)));
  });
});
function paintCount(n: number): number {
  const { ctx, boxes } = ctxRecorder();
  paintPapers(ctx, 0, 0, () => null);
  void n;
  return boxes.length;
}

describe("the tasks", () => {
  it("are at the fridge, pay nothing, have no cooldown, and are not counted by ART", () => {
    const items = Object.values(APARTMENT.rooms).flatMap((r) => r.interactables);
    const zones = (id: string) => JSON.stringify(items.find((i) => i.id === id)?.zones);
    // the same tiles as the fridge's other task
    for (const id of ["hang-drawing", "look-fridge-door"]) expect(zones(id)).toBe(zones("fridge-stare"));
    expect(zones("fridge-stare")).not.toBeUndefined();
    for (const t of [HANG, DOOR]) {
      expect(t.points).toBe(0);
      expect(t.cooldown).toBe(0);
    }
    expect(HANG.skill).toEqual({ id: "art", level: 2 });
    expect(SKILLS.find((s) => s.id === "art")!.accrues).toEqual({ kind: "tasks", ids: ["draw"] });
  });
});

describe("Hang a drawing", () => {
  it("does nothing below ART 2 (no place) and nothing with only a snake in the book", () => {
    expect(open(1).a.done).toBe(true);
    expect(open(2, [mk(1, 1, SNAKE)]).a.done).toBe(true);
    expect(open(2, []).a.done).toBe(true);
  });
  it("leaves out the snake from the pages it shows", () => {
    const { a } = open(2, [mk(1, 1), mk(2, 2, SNAKE), mk(3, 3)]);
    expect(a.page?.s).toBe(3);
    a.update(dt, left);
    expect(a.page?.s).toBe(1);
  });
  it("opens on the newest page, browses, picks, hangs in the first empty place and ends quietly", () => {
    const { a, book } = open(4);
    expect(a.step).toBe("page");
    expect(a.page?.s).toBe(3);
    a.update(dt, left);
    a.update(dt, left);
    a.update(dt, left);
    expect(a.page?.s).toBe(1);
    a.update(dt, press);
    expect(a.step).toBe("place");
    expect(a.place).toBe(0);
    a.update(dt, press);
    expect(a.done).toBe(true);
    expect(a.result).toEqual({ completed: false, quiet: true });
    expect(book.hungAt("fridge-1")).toEqual({ s: 1, k: 1, l: 2 });
    // the page is still in the book, as a copy was hung
    expect(book.size).toBe(3);
  });
  it("offers only the places the level has, and stops at the ends", () => {
    for (const [level, places] of [[2, 1], [4, 2], [6, 3]] as const) {
      const { a } = open(level);
      a.update(dt, press);
      for (let i = 0; i < 5; i++) a.update(dt, right);
      expect(a.place).toBe(places - 1);
      for (let i = 0; i < 5; i++) a.update(dt, left);
      expect(a.place).toBe(0);
    }
  });
  it("starts on the place a drawing is already in, else the first empty one", () => {
    const { a } = open(6, [mk(1, 1), mk(2, 2)], { "fridge-1": mk(9, 1), "fridge-3": { s: 2, k: 2, l: 3 } });
    expect(a.page?.s).toBe(2);
    a.update(dt, press);
    expect(a.place).toBe(2);
    const b = open(6, [mk(1, 1), mk(2, 2)], { "fridge-1": mk(9, 1) });
    b.a.update(dt, press);
    expect(b.a.place).toBe(1);
  });
  it("swaps: the old one goes back to the book when it had rolled out, and a drawing hung once moves", () => {
    const { a, book } = open(2, [mk(1, 1)], { "fridge-1": { s: 50, k: 1, l: 1 } });
    a.update(dt, press);
    a.update(dt, press);
    expect(book.hungAt("fridge-1")?.s).toBe(1);
    expect(book.list().map((m) => m.s)).toEqual([1, 50]);
  });
  it("takes down only on a deliberate key, and Esc steps back before it leaves", () => {
    const { a, book } = open(4, [mk(1, 1)], { "fridge-1": { s: 1, k: 1, l: 2 } });
    a.update(dt, press);
    expect(a.place).toBe(0);
    a.update(dt, key("KeyE"));
    expect(book.hungCount).toBe(1);
    a.update(dt, key("KeyT"));
    expect(book.hungCount).toBe(0);
    expect(a.done).toBe(false);
    a.update(dt, esc);
    expect(a.step).toBe("page");
    a.update(dt, esc);
    expect(a.done).toBe(true);
    expect(a.result).toEqual({ completed: false, quiet: true });
  });
  it("a taken-down drawing that had left the book comes back and shows as a page", () => {
    const { a, book } = open(4, [mk(1, 1)], { "fridge-2": { s: 77, k: 1, l: 1 } });
    a.update(dt, press);
    a.update(dt, right);
    a.update(dt, key("KeyT"));
    expect(book.hungCount).toBe(0);
    expect(book.list().map((m) => m.s)).toContain(77);
  });
  it("has no tap in the first moments, then the buttons, and Esc and a tap elsewhere step back", () => {
    const { a } = open(4);
    expect(a.tapTargets(VIEWS[0])).toEqual([]);
    a.update(TAP_GRACE + 0.01, NO_INPUT);
    const page = a.tapTargets(VIEWS[0]);
    expect(page).toHaveLength(4);
    page[3].run();
    expect(a.step).toBe("place");
    const door = a.tapTargets(VIEWS[0]);
    expect(door.length).toBe(1 + 2 + 2);
    door[2].run();
    expect(a.place).toBe(1);
    door[3].run();
    expect(a.done).toBe(true);
  });
  it("lays the door and its buttons inside the card, apart, wide and narrow", () => {
    for (const view of VIEWS) {
      for (const places of [1, 2, 3]) {
        const lay = hangLayout(view, places);
        const card = { x: view.width >= 300 ? 12 : 4, w: view.width >= 300 ? view.width - 24 : view.width - 8 };
        for (const s of lay.spots) {
          expect(s.x).toBeGreaterThanOrEqual(lay.door.x + 4);
          expect(s.x + 32).toBeLessThanOrEqual(lay.door.x + lay.door.w - 4);
        }
        expect(lay.hang.x + lay.hang.w).toBeLessThan(lay.down.x);
        expect(lay.down.x + lay.down.w).toBeLessThanOrEqual(card.x + card.w);
        expect(lay.down.y + lay.down.h).toBeLessThanOrEqual(view.height);
        expect(lay.text.y + 22 + 18).toBeLessThan(lay.hang.y);
      }
    }
  });
  it("paints only palette colours and stays inside the view, both steps, wide and narrow", () => {
    for (const view of VIEWS) {
      for (const go of [false, true]) {
        const { a } = open(6, [mk(1, 1), mk(2, 2, 3, 5)], { "fridge-2": { s: 9, k: 4, l: 2 } });
        if (go) a.update(dt, press);
        const { ctx, boxes } = ctxRecorder();
        a.draw(ctx, view);
        for (const b of boxes) {
          expect(HEXES.has(b.c) || /^rgba\(/.test(b.c) || b.c === "").toBe(true);
          if (b.w < view.width) {
            expect(b.x).toBeGreaterThanOrEqual(0);
            expect(b.y).toBeGreaterThanOrEqual(0);
            expect(b.x + b.w).toBeLessThanOrEqual(view.width);
            expect(b.y + b.h).toBeLessThanOrEqual(view.height);
          }
        }
      }
    }
  });
});

describe("Look at fridge door", () => {
  function look(hung: Record<string, Mark>) {
    const f = fakeHost(3);
    const book = new Sketchbook();
    book.load({ book: [], hung });
    (f.host as unknown as { art: unknown }).art = { level: () => 6, sketchbook: book, reducedMotion: () => false };
    const a = createActivity({ ...DOOR, zones: [] } as Interactable, f.host) as FridgeDoorActivity;
    a.start();
    return { a, book };
  }
  it("ends quietly at once when nothing is hung, and skips a place it cannot draw", () => {
    expect(look({}).a.done).toBe(true);
    expect(look({ "frame-1": { s: 1, k: 0, l: 1 } }).a.done).toBe(true);
  });
  it("shows what is hung in place order, closes with E, Esc and any tap, and changes nothing", () => {
    const hung = { "fridge-3": { s: 3, k: 2, l: 1 }, "fridge-1": { s: 1, k: 0, l: 1 } };
    const { a, book } = look(hung);
    expect(a.shown.map((h) => h.place)).toEqual([0, 2]);
    a.update(dt, press);
    expect(a.done).toBe(true);
    expect(a.result).toEqual({ completed: false, quiet: true });
    expect(book.hungCount).toBe(2);
    const b = look(hung).a;
    b.update(dt, esc);
    expect(b.done).toBe(true);
    const c = look(hung).a;
    c.tapTargets(VIEWS[1])[0].run();
    expect(c.done).toBe(true);
  });
  it("puts every cell inside the steel, apart, wide and narrow, one to three drawings", () => {
    for (const view of VIEWS) {
      for (const filled of [[0], [1], [0, 2], [0, 1, 2]]) {
        const { door, cells } = doorCells(view, filled);
        expect(cells).toHaveLength(filled.length);
        cells.forEach((c, i) => {
          expect(c.x).toBeGreaterThanOrEqual(door.x + 1);
          expect(c.x + c.w).toBeLessThanOrEqual(door.x + door.w - 1);
          expect(c.y).toBeGreaterThanOrEqual(door.y + 1);
          expect(c.y + c.h).toBeLessThanOrEqual(door.y + door.h - 1);
          cells.slice(0, i).forEach((o) => {
            const apart = c.x >= o.x + o.w || o.x >= c.x + c.w || c.y >= o.y + o.h || o.y >= c.y + c.h;
            expect(apart).toBe(true);
          });
        });
      }
    }
  });
  it("paints palette colours only, inside the view", () => {
    for (const view of VIEWS) {
      const { a } = look({ "fridge-1": { s: 1, k: 0, l: 1 }, "fridge-2": { s: 2, k: 3, l: 4 }, "fridge-3": { s: 3, k: 4, l: 6 } });
      const { ctx, boxes } = ctxRecorder();
      a.draw(ctx, view);
      for (const b of boxes) {
        expect(HEXES.has(b.c) || /^rgba\(/.test(b.c)).toBe(true);
        if (b.w < view.width) {
          expect(b.x + b.w).toBeLessThanOrEqual(view.width);
          expect(b.y + b.h).toBeLessThanOrEqual(view.height);
        }
      }
    }
  });
});

describe("the fridge in the real game", () => {
  function setup(tasks: typeof TASKS) {
    const level = { ...parseTileMap(["#########", "#.......#", "#..@X...#", "#.......#", "#########"], { X: { tasks } }), facing: "right" as const };
    const game = new Game(level, { random: () => 0.5 });
    for (let i = 0; i < 12; i++) game.update(dt, NO_INPUT);
    return game;
  }
  const frames = (g: Game, n: number, c: Controls = NO_INPUT) => {
    for (let i = 0; i < n; i++) g.update(dt, c);
  };
  it("offers Hang a drawing only from ART 2 and only with a hangable drawing", () => {
    const g = setup([HANG]);
    let art = 1;
    g.decor.skillLevel = () => art;
    g.artLevel = () => art;
    g.sketchbook.add({ s: 1, k: SNAKE, l: 1 });
    frames(g, 5);
    expect(g.interaction.nearby).toBeNull();
    g.sketchbook.add({ s: 2, k: 0, l: 1 });
    frames(g, 5);
    expect(g.interaction.nearby).toBeNull();
    art = 2;
    frames(g, 5);
    expect(g.interaction.nearby?.id).toBe("hang-drawing");
  });
  it("offers Look at fridge door only once something is hung, and the hung drawing counts toward nothing", () => {
    const g = setup([DOOR]);
    g.sketchbook.add({ s: 1, k: 0, l: 1 });
    frames(g, 5);
    expect(g.interaction.nearby).toBeNull();
    g.sketchbook.hang("fridge-1", g.sketchbook.list()[0]);
    frames(g, 5);
    expect(g.interaction.nearby?.id).toBe("look-fridge-door");
    const score = g.interaction.scoreboard.score;
    g.update(dt, press);
    frames(g, 5);
    expect(g.interaction.active?.item.id).toBe("look-fridge-door");
    g.update(dt, esc);
    expect(g.interaction.active).toBeNull();
    expect(g.interaction.scoreboard.score).toBe(score);
  });
  it("hangs through the real task, then gives the controls back", () => {
    const g = setup([HANG]);
    g.artLevel = () => 2;
    g.sketchbook.add({ s: 1, k: 0, l: 1 });
    frames(g, 5);
    g.update(dt, press);
    frames(g, 3);
    expect(g.interaction.active?.item.id).toBe("hang-drawing");
    g.update(dt, press);
    g.update(dt, press);
    expect(g.interaction.active).toBeNull();
    expect(g.sketchbook.hungAt("fridge-1")?.s).toBe(1);
    // the key gate lets go as soon as no key is held (a menu, issue 257), so the next quiet frame hands the controls back
    frames(g, 2);
    const before = { x: g.player.x, y: g.player.y };
    frames(g, 30, { ...NO_INPUT, dir: "down", dirPressed: "down", keysDown: ["ArrowDown"] });
    expect(g.player.y !== before.y || g.player.x !== before.x).toBe(true);
  });
});

describe("markKey", () => {
  it("is the same for the hung copy and the page it came from", () => {
    expect(markKey({ s: 1, k: 1, l: 2 })).toBe(markKey(mk(1, 5)));
  });
});
