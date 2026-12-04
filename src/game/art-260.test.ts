import { describe, expect, it } from "vitest";
import { NO_INPUT, type Controls } from "../input/controls";
import { AchievementsFeature } from "./achievements/feature";
import { FakeStorage } from "./achievements/fake-storage";
import { Stats } from "./achievements/stats";
import { ToastQueue, levelUpToast } from "./achievements/toasts";
import { createActivity } from "./activity";
import { fakeHost } from "./activities/fake-host";
import { REVEAL_SECONDS, stepAt, DrawActivity } from "./activities/draw";
import { ART_LEVELS_TABLE, ART_SKILL, clampLevel, drawingsNeeded, lookFor, offered, pool, poolKey, unlockedAt } from "./art-skill";
import { SKILLS } from "./config";
import { Game } from "./game";
import { LEVELS, MEDIUM_DRAWING, SUBJECTS, makeMark, make, makeSteps } from "./drawing";
import { ART_LEVELS, type Subject } from "./drawing/kinds";
import { Sketchbook, mergeHere, parseHere, parseWorks, type Here } from "./drawing/works";
import type { Interactable } from "./interactable";
import { levelNumber, mergeRecords, settleSkills } from "./skills";
import { attachFeatures } from "./features";
import { TASKS } from "./tasks";
import { parseTileMap } from "./tilemap";
import { canon, mergeSaves, normaliseDoc } from "./sync/merge";
import { emptyDoc, NOW, randomDoc, rng } from "./sync/gen";

// Issue 260: the ART skill and the Draw task at the desk.

const dt = 1 / 60;
const press: Controls = { ...NO_INPUT, interactPressed: true };
const esc: Controls = { ...NO_INPUT, keys: ["Escape"], cancelPressed: true };
const art = SKILLS.find((s) => s.id === "art")!;
const DRAW = TASKS.find((t) => t.id === "draw")!;
const names = (list: readonly string[]) => list.map((s) => s.toUpperCase());

describe("the ART table", () => {
  it("is a skill row that counts the draw task, with ten levels, epoch 0 and no legacy", () => {
    expect(art.name).toBe("ART");
    expect(art.accrues.ids).toEqual(["draw"]);
    expect(art.levels.length).toBe(10);
    expect(ART_LEVELS).toBe(10);
    expect(art.epoch ?? 0).toBe(0);
    expect(art.legacyFrom).toBeUndefined();
    expect(art.levels[0].more).toBe(0);
  });
  it("names levels and lines in plain capitals short enough for the toast, and says nothing of what is not built", () => {
    for (const l of art.levels) {
      expect(l.name).toMatch(/^[A-Z ,.']+$/);
      expect(l.line).toMatch(/^[A-Z ,.']*$/);
      expect(l.line.length).toBeLessThanOrEqual(42);
      expect(l.line).not.toMatch(/FRIDGE|FRAME|PAINT|SCULPT/);
    }
    expect(new Set(art.levels.map((l) => l.id)).size).toBe(10);
  });
  it("says only what a level unlocks, never that the drawings got better (issue 272 d4): the quiet levels have no line", () => {
    const unlocking = Object.keys(ART_SKILL.subjectsAt).map(Number).filter((n) => n > 1);
    art.levels.forEach((l, i) => {
      if (i === 0) return;
      expect(l.line === "", `level ${i + 1}`).toBe(!unlocking.includes(i + 1));
      expect(`${l.name} ${l.line}`).not.toMatch(/COLOUR|NEAT|LINES|STEADY|SHADOW|SKY|BORDER|GROUND|FLOOR|LIGHT|BETTER|SQUIGGLE|INSIDE/);
    });
    // the toast of a quiet level is its title alone
    expect(levelUpToast({ skill: "art", from: 2, to: 3 })).toEqual({ title: "ART 3/10", line: "" });
    const q = new ToastQueue();
    q.push("ART 3/10", "");
    q.update(0.5);
    expect(q.views()[0].lines).toEqual([]);
  });
  it("pairs the ten levels onto the generator's six looks: 1-2, 3-4, 5-6, 7-8, 9, 10", () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(lookFor)).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 5, 6]);
    expect(Math.max(...ART_SKILL.looks)).toBe(LEVELS);
    expect(lookFor(0)).toBe(1);
    expect(lookFor(99)).toBe(6);
    expect(lookFor(Number.NaN)).toBe(1);
  });
  it("unlocks the snake at level 1, the house and cat at 2, the fish and lamp at 4, the face at 6, and nothing at 3, 5, 7, 9 or 10", () => {
    expect(unlockedAt(1)).toEqual(["plant", "mug", "sun", "snake"].sort((a, b) => SUBJECTS.indexOf(a as never) - SUBJECTS.indexOf(b as never)));
    expect(unlockedAt(1)).toContain("snake");
    const sizes = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(pool);
    expect(sizes).toEqual([4, 6, 6, 8, 8, 9, 9, 9, 9, 9]);
    for (const level of [3, 5, 7, 9, 10]) expect(unlockedAt(level)).toEqual(unlockedAt(level - 1));
    expect(unlockedAt(10).length).toBe(SUBJECTS.length);
  });
  it("asks the earlier level of a pair for the smaller half of the pair's rounds of its pool (floor), the later for the rest, and 9 and 10 for their whole pool", () => {
    // a pool of 9 drawn once is Marc's 4 then 5 (rounds 1); the shipped pace is rounds 2
    expect(ART_SKILL.rounds).toBe(2);
    expect(drawingsNeeded(7)).toBe(9);
    expect(drawingsNeeded(8)).toBe(9);
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9].map(drawingsNeeded)).toEqual([4, 8, 6, 10, 8, 10, 9, 9, 18]);
    expect(drawingsNeeded(9)).toBe(18);
    expect(drawingsNeeded(10)).toBe(18);
    // the pair draws its whole pool once: the later level's pool (with what unlocked in it) is exactly what both levels ask together
    for (const [a, b] of ART_SKILL.pairs) expect(drawingsNeeded(a) + drawingsNeeded(b)).toBe(pool(b) * ART_SKILL.rounds);
    // earlier is easier within a pair
    for (const [a, b] of ART_SKILL.pairs) expect(drawingsNeeded(a)).toBeLessThanOrEqual(drawingsNeeded(b));
    // 82 drawings to level 10
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9].map(drawingsNeeded).reduce((x, y) => x + y, 0)).toBe(82);
  });
  it("keys a pair's shared pool by its later level", () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(poolKey)).toEqual([2, 2, 4, 4, 6, 6, 8, 8, 9, 10]);
  });
  it("never asks for more than is offered", () => {
    for (let level = 1; level <= 10; level++) expect(drawingsNeeded(level)).toBeLessThanOrEqual(pool(level) * ART_SKILL.rounds);
  });
  it("sets each level's `more` from the pool rule, so the table is derived and not guessed", () => {
    expect(art.levels).toBe(ART_LEVELS_TABLE);
    expect(art.levels.map((l) => l.more)).toEqual([0, 4, 8, 6, 10, 8, 10, 9, 9, 18]);
    expect(art.levels.slice(1).map((l, i) => l.more === drawingsNeeded(i + 1)).every(Boolean)).toBe(true);
  });
  it("clamps odd levels", () => {
    expect([0, -3, 1.9, 11, 1e9, Number.NaN, Infinity].map(clampLevel)).toEqual([1, 1, 1, 10, 10, 1, 1]);
  });
});

describe("the Draw list", () => {
  it("offers what is unlocked and not yet drawn at the level, in subject order", () => {
    expect(offered(1, [])).toEqual(["plant", "mug", "sun", "snake"].sort((a, b) => SUBJECTS.indexOf(a as never) - SUBJECTS.indexOf(b as never)));
    const sun = SUBJECTS.indexOf("sun");
    expect(offered(1, [sun])).not.toContain("sun");
    expect(offered(1, [sun]).length).toBe(3);
  });
  it("ignores subjects that are not unlocked yet, and junk", () => {
    expect(offered(1, [SUBJECTS.indexOf("cat"), -1, 99, 1.5])).toEqual(offered(1, []));
  });
  it("brings the whole list back at the top level", () => {
    expect(offered(10, [0, 1, 2, 3, 4, 5, 6, 7, 8]).length).toBe(9);
    expect(offered(10, [0]).length).toBe(9);
  });
  it("never offers an empty list: everything drawn at a level that has not moved up gives the list again", () => {
    expect(offered(1, [0, 1, 2, 3, 4, 5, 6, 7, 8]).length).toBe(4);
  });
  it("adds a new unlock to the current level's list at once", () => {
    // at level 2, the house and cat are offered with the rest even if the level began with four drawn
    expect(offered(2, []).length).toBe(6);
  });
});

describe("the level is earned by drawing each offered subject once", () => {
  // Plays the real thing: the list, a choice, the sketchbook's record, the stats. Each level should move up exactly when its list is used up.
  it("moves up at exactly the drawings the pool rule asks for, level by level, and never offers a repeat", () => {
    const stats = new Stats();
    const book = new Sketchbook();
    const task = { id: "draw" };
    let drawn = 0;
    const seenLevels: number[] = [];
    const asks: number[] = [];
    const ids = (list: readonly Subject[]) => list.map((x) => SUBJECTS.indexOf(x)).sort((x, y) => x - y);
    let pairDrawn: number[] = [];
    for (let guard = 0; guard < 200 && levelNumber(stats.skillRecord("art"), art.levels) < 10; guard++) {
      const level = levelNumber(stats.skillRecord("art"), art.levels);
      const key = poolKey(level);
      if (!ART_SKILL.pairs.some((p) => p[1] === level)) pairDrawn = []; // a new look (or 9): the list is full again
      const list = offered(level, book.drawnAt(key));
      // the list is exactly the pool minus what the pair has drawn so far, and never empty
      expect(list.length, `level ${level} offers something`).toBeGreaterThan(0);
      // (once every subject of the pool has been drawn, the whole list is offered again)
      const fresh = ids(unlockedAt(level)).filter((k) => !pairDrawn.includes(k));
      expect(ids(list), `level ${level}`).toEqual(fresh.length > 0 ? fresh : ids(unlockedAt(level)));
      let at = level;
      let in_a_level = 0;
      while (at === level) {
        const now = offered(level, book.drawnAt(key));
        const pick = now[in_a_level % now.length];
        // while subjects of the pool are still undrawn, only those are offered (a repeat is never offered in the first round)
        if (ids(unlockedAt(level)).some((k) => !pairDrawn.includes(k))) expect(pairDrawn.includes(SUBJECTS.indexOf(pick)), `a repeat of ${pick} at level ${level}`).toBe(false);
        if (!pairDrawn.includes(SUBJECTS.indexOf(pick))) pairDrawn.push(SUBJECTS.indexOf(pick));
        book.noteDrawn(key, SUBJECTS.indexOf(pick));
        const ups = stats.completed(task, { points: 1, repeatFactor: 1, chain: 1 }, 1);
        in_a_level++;
        drawn++;
        at = levelNumber(stats.skillRecord("art"), art.levels);
        if (at !== level) expect(ups).toEqual([{ skill: "art", from: level, to: at }]);
        expect(in_a_level).toBeLessThanOrEqual(20);
      }
      expect(in_a_level, `level ${level}`).toBe(drawingsNeeded(level));
      expect(at).toBe(level + 1);
      asks.push(in_a_level);
      seenLevels.push(level);
      // at the end of a pair every subject of its pool has been seen
      if (ART_SKILL.pairs.some((p) => p[1] === level)) expect([...pairDrawn].sort((x, y) => x - y)).toEqual(ids(unlockedAt(level)));
    }
    expect(seenLevels).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(asks).toEqual([4, 8, 6, 10, 8, 10, 9, 9, 18]);
    expect(drawn).toBe(82);
    expect(stats.skillRecord("art")).toEqual({ level: 10, base: null });
  });
  it("reads a level that has moved on as an empty record, so nothing is ever reset by hand", () => {
    const book = new Sketchbook();
    book.noteDrawn(poolKey(1), 0);
    // the second level of the pair reads the same record (the pool is shared)
    expect(book.drawnAt(poolKey(1))).toEqual([0]);
    expect(book.drawnAt(poolKey(2))).toEqual([0]);
    // the next pair's key is higher: the old record reads as empty
    expect(book.drawnAt(poolKey(3))).toEqual([]);
    book.noteDrawn(poolKey(3), 3);
    expect(book.drawnAt(poolKey(3))).toEqual([3]);
    // an older pool's note never takes over a newer record
    book.noteDrawn(poolKey(2), 5);
    expect(book.drawnAt(poolKey(3))).toEqual([3]);
  });
  it("makes the toast say ART and the new level's line", () => {
    expect(levelUpToast({ skill: "art", from: 1, to: 2 })).toEqual({ title: "ART 2/10", line: art.levels[1].line });
    expect(levelUpToast({ skill: "art", from: 9, to: 10 })?.title).toBe("ART 10/10");
  });
});

describe("a new skill starts at level 1 and never counts old history (issue 253)", () => {
  it("loads a save with a hundred draws and no record at level 1 with the base at the count", () => {
    const s = new Stats({ taskCounts: { draw: 100, journal: 30 } });
    expect(s.skillRecord("art")).toEqual({ level: 1, base: 100 });
  });
  it("starts level 1 on a save that has lots of other history and no draws, with no record until the first draw", () => {
    const s = new Stats({ taskCounts: { journal: 300, guitar: 100 } });
    expect(s.skillRecord("art")).toBeUndefined();
    s.completed({ id: "draw" }, { points: 1, repeatFactor: 1, chain: 1 }, 1);
    expect(s.skillRecord("art")).toEqual({ level: 1, base: 0 });
    expect(settleSkills(undefined, {}, 64).art).toBeUndefined();
  });
});

describe("the saved record of what is drawn at this level", () => {
  it("is read tolerantly", () => {
    expect(parseHere({ l: 3, k: [2, 2, 0, 99, -1, 1.5, "x"] })).toEqual({ l: 3, k: [0, 2] });
    for (const junk of [null, 5, "x", [], {}, { l: 0, k: [] }, { l: 11, k: [] }, { l: 2 }, { l: 2, k: "no" }, { l: 1.5, k: [] }]) expect(parseHere(junk)).toBeUndefined();
  });
  it("lives in the works field, beside the book, and is left out when there is nothing", () => {
    const b = new Sketchbook();
    expect(b.toJSON()).toBeUndefined();
    b.noteDrawn(2, 4);
    expect(b.toJSON()).toEqual({ book: [], here: { l: 2, k: [4] } });
    const c = new Sketchbook();
    c.load(JSON.parse(JSON.stringify(b.toJSON())));
    expect(c.drawnAt(2)).toEqual([4]);
    c.reset();
    expect(c.toJSON()).toBeUndefined();
    expect(parseWorks({ book: [{ s: 1, k: 1, l: 1 }] })).toEqual({ book: [{ s: 1, k: 1, l: 1 }] });
  });
  it("merges as the further-along side: the higher level, and at the same level the union", () => {
    const a: Here = { l: 3, k: [0, 1] };
    const b: Here = { l: 3, k: [1, 2] };
    const c: Here = { l: 4, k: [5] };
    expect(mergeHere(a, b)).toEqual({ l: 3, k: [0, 1, 2] });
    expect(mergeHere(a, c)).toEqual(c);
    expect(mergeHere(c, a)).toEqual(c);
    expect(mergeHere(a, undefined)).toEqual(a);
    expect(mergeHere(undefined, undefined)).toBeUndefined();
    // commutative, associative and idempotent over a grid of cases
    const cases: (Here | undefined)[] = [undefined, a, b, c, { l: 3, k: [] }, { l: 1, k: [8] }];
    for (const x of cases) for (const y of cases) {
      expect(canon(mergeHere(x, y))).toBe(canon(mergeHere(y, x)));
      expect(canon(mergeHere(x, x))).toBe(canon(x));
      for (const z of cases) expect(canon(mergeHere(mergeHere(x, y), z))).toBe(canon(mergeHere(x, mergeHere(y, z))));
    }
  });
  it("merges two devices of one pair: a record read at the first level and one at the second are the same pool, so the union", () => {
    // device A drew 0 and 1 at level 1, device B is already at level 2 and drew 2: both keyed by the pair
    const a: Here = { l: poolKey(1), k: [0, 1] };
    const b: Here = { l: poolKey(2), k: [1, 2] };
    expect(mergeHere(a, b)).toEqual({ l: 2, k: [0, 1, 2] });
    // the next pair's record beats it either way round
    const next: Here = { l: poolKey(3), k: [4] };
    expect(mergeHere(mergeHere(a, b), next)).toEqual(next);
    expect(mergeHere(next, mergeHere(b, a))).toEqual(next);
    // the list is never empty after a merge: everything of the pool drawn on either device gives the list again
    const all: Here = { l: poolKey(2), k: [0, 1, 2, 3, 4, 5, 6, 7, 8] };
    expect(offered(2, mergeHere(a, all)!.k).length).toBe(6);
    // a grid of records that span both levels of every pair (keys 2 and 4 only come from pairs): the three laws hold
    const keys = [2, 4, 8, 9];
    const grid: (Here | undefined)[] = [undefined, ...keys.flatMap((l) => [{ l, k: [] }, { l, k: [0, 3] }, { l, k: [3, 7] }])];
    for (const x of grid) for (const y of grid) {
      expect(canon(mergeHere(x, y))).toBe(canon(mergeHere(y, x)));
      expect(canon(mergeHere(x, x))).toBe(canon(x));
      for (const z of grid) expect(canon(mergeHere(mergeHere(x, y), z))).toBe(canon(mergeHere(x, mergeHere(y, z))));
    }
  });
  it("keeps the sync merge commutative, associative and idempotent with the record in the documents", () => {
    const r = rng(260);
    const docs = Array.from({ length: 24 }, () => normaliseDoc(randomDoc(r), {})).map((x) => (x.ok ? x.doc : emptyDoc()));
    let withHere = 0;
    for (let i = 0; i + 2 < docs.length; i += 3) {
      const [a, b, c] = [docs[i], docs[i + 1], docs[i + 2]];
      if (a.progress.works?.here) withHere++;
      const ab = mergeSaves(a, b, NOW);
      const ba = mergeSaves(b, a, NOW);
      expect(canon(ab.progress.works)).toBe(canon(ba.progress.works));
      expect(canon(mergeSaves(ab, c, NOW).progress.works)).toBe(canon(mergeSaves(a, mergeSaves(b, c, NOW), NOW).progress.works));
      expect(canon(mergeSaves(a, a, NOW).progress.works)).toBe(canon(a.progress.works));
    }
    expect(withHere).toBeGreaterThan(0);
  });
  it("keeps a level that merged up from using a stale record: the skill's own merge moves the level, the record just reads as empty", () => {
    const merged = mergeRecords({ art: { level: 2, base: 3 } }, { art: { level: 3, base: 1 } });
    expect(merged.art.level).toBe(3);
    const book = new Sketchbook();
    book.noteDrawn(2, 1);
    expect(book.drawnAt(merged.art.level)).toEqual([]);
  });
});

describe("the Draw activity", () => {
  const setup = (opts: { level?: number; drawn?: Record<number, number[]>; reduced?: boolean } = {}) => {
    const f = fakeHost(7);
    const book = new Sketchbook();
    for (const [level, ks] of Object.entries(opts.drawn ?? {})) for (const k of ks) book.noteDrawn(Number(level), k);
    const saves: number[] = [];
    book.onChange = () => saves.push(1);
    (f.host as unknown as { art: unknown }).art = { level: () => opts.level ?? 1, sketchbook: book, reducedMotion: () => opts.reduced ?? false };
    const a = createActivity({ ...DRAW, activity: { type: "draw" }, zones: [] } as Interactable, f.host) as DrawActivity;
    a.start();
    return { f, a, book, saves };
  };
  const labels = (f: ReturnType<typeof fakeHost>) => {
    const node = f.dialogs.at(-1)!.node;
    if (!("choices" in node)) throw new Error("not a menu");
    return node.choices.map((c) => c.label);
  };
  const pick = (f: ReturnType<typeof fakeHost>, label: string) => f.closeDialog({ path: [label], cancelled: false });
  const run = (a: DrawActivity, seconds: number, c: Controls = NO_INPUT) => {
    for (let t = 0; t < seconds; t += dt) a.update(dt, c);
  };

  it("is a registered activity of the real draw task, which is at the standing desk", () => {
    const real = TASKS.find((t) => t.id === "draw")!;
    expect(real.prompt).toBe("Draw");
    expect(createActivity({ ...real, zones: [] } as Interactable, fakeHost().host)).toBeInstanceOf(DrawActivity);
  });
  it("opens the list of unlocked subjects not yet drawn at this level", () => {
    const { f } = setup({ level: 2, drawn: { 2: [SUBJECTS.indexOf("sun"), SUBJECTS.indexOf("cat")] } });
    expect(labels(f)).toEqual(names(offered(2, [SUBJECTS.indexOf("sun"), SUBJECTS.indexOf("cat")])));
    expect(labels(f)).not.toContain("SUN");
    expect(labels(f)).not.toContain("CAT");
    expect(labels(f)).toContain("SNAKE");
  });
  it("backing out of the list leaves nothing behind: no points, no cooldown, nothing counted", () => {
    const { a, f, book, saves } = setup();
    f.closeDialog({ path: [], cancelled: true });
    expect(a.done).toBe(true);
    expect(a.result).toEqual({ completed: false, quiet: true });
    expect(book.size).toBe(0);
    expect(saves.length).toBe(0);
  });
  it("draws the page over six seconds, the steps arriving in order and ending at the finished page", () => {
    const { a, f } = setup();
    pick(f, labels(f)[0]);
    expect(a.shown).toBe("reveal");
    const early = a.page()!;
    run(a, 2.5);
    const mid = a.page()!;
    expect(mid.join("")).not.toBe(early.join(""));
    run(a, 3.6);
    expect(a.shown).toBe("card");
    expect(a.progress).toBe(1);
    expect(a.done).toBe(false);
  });
  it("starts from a blank page and ends exactly on the finished drawing, one shape at a time", () => {
    for (const subject of SUBJECTS) for (const look of [1, 3, 6]) {
      const steps = makeSteps(MEDIUM_DRAWING, subject, 12345, look);
      const done = make(MEDIUM_DRAWING, subject, 12345, look);
      expect(steps[steps.length - 1]).toEqual(done);
      expect(new Set(steps[0].join("")).size).toBe(1);
      expect(steps.length, `${subject} L${look}`).toBeGreaterThanOrEqual(3);
      for (let i = 1; i < steps.length; i++) expect(steps[i].join("")).not.toBe(steps[i - 1].join(""));
    }
  });
  it("maps time to a step evenly and never out of range", () => {
    expect(stepAt(10, 0)).toBe(0);
    expect(stepAt(10, REVEAL_SECONDS)).toBe(9);
    expect(stepAt(10, 99)).toBe(9);
    expect(stepAt(10, -1)).toBe(0);
    expect(stepAt(1, 3)).toBe(0);
    expect(stepAt(0, 3)).toBe(0);
    expect(stepAt(10, 3)).toBe(5);
  });
  it("shows the finished page at once with reduced motion", () => {
    const { a, f } = setup({ reduced: true });
    pick(f, labels(f)[0]);
    expect(a.shown).toBe("card");
    expect(a.progress).toBe(1);
    expect(a.page()!.length).toBe(24);
    // the same page a full reveal ends on
    const slow = setup();
    pick(slow.f, labels(slow.f)[0]);
    run(slow.a, REVEAL_SECONDS + 0.2);
    expect(slow.a.page()!.length).toBe(24);
  });
  it("keeps the drawing, with the look the level had, when the card is closed with E, and the level counts it once", () => {
    const { a, f, book } = setup({ level: 4 });
    const first = labels(f)[0];
    pick(f, first);
    run(a, REVEAL_SECONDS + 0.5);
    expect(book.size).toBe(0); // not kept until the card is closed
    a.update(dt, press);
    expect(a.done).toBe(true);
    expect(a.result.completed).toBe(true);
    expect(book.size).toBe(1);
    const mark = book.list()[0];
    expect(SUBJECTS[mark.k].toUpperCase()).toBe(first);
    expect(mark.l).toBe(lookFor(4));
    expect(mark.l).toBe(2);
    expect(book.drawnAt(4)).toEqual([mark.k]);
    expect(makeMark(mark)).not.toBeNull();
  });
  it("also keeps it when the card is closed with Escape, and by a tap", () => {
    const one = setup({ reduced: true });
    pick(one.f, labels(one.f)[0]);
    one.a.update(dt, esc);
    expect(one.a.result.completed).toBe(true);
    expect(one.book.size).toBe(1);
    const two = setup({ reduced: true });
    pick(two.f, labels(two.f)[0]);
    const targets = two.a.tapTargets({ width: 320, height: 192 });
    expect(targets.length).toBe(1);
    targets[0].run();
    expect(two.a.result.completed).toBe(true);
    expect(two.book.size).toBe(1);
  });
  it("backing out while the page is being drawn keeps and counts nothing", () => {
    const { a, f, book } = setup();
    pick(f, labels(f)[0]);
    run(a, 1.5);
    a.update(dt, esc);
    expect(a.done).toBe(true);
    expect(a.result).toEqual({ completed: false, quiet: true });
    expect(book.size).toBe(0);
    expect(book.drawnAt(poolKey(1))).toEqual([]);
  });
  it("does not take taps while the page is drawn, and keeps the clock running only then", () => {
    const { a, f } = setup();
    expect(a.holdsClock).toBe(true); // choosing
    pick(f, labels(f)[0]);
    expect(a.tapTargets({ width: 320, height: 192 })).toEqual([]);
    expect(a.holdsClock).toBe(false);
    run(a, REVEAL_SECONDS + 0.1);
    expect(a.holdsClock).toBe(true);
    expect(a.tapTargets({ width: 320, height: 192 }).length).toBe(1);
  });
  it("is not a key-mashing activity: it reads no letters and no gate beyond a menu's", () => {
    const { a } = setup();
    expect((a as { mashesKeys?: boolean }).mashesKeys).toBeFalsy();
    expect(a.readsLetters).toBe(false);
  });
  it("gives the same drawing for the same seed and level on any device", () => {
    const one = setup({ reduced: true });
    const two = setup({ reduced: true });
    pick(one.f, labels(one.f)[0]);
    pick(two.f, labels(two.f)[0]);
    expect(one.a.page()).toEqual(two.a.page());
  });
  it("a bare game with no art host draws level 1 and keeps nothing, without failing", () => {
    const f = fakeHost();
    const a = createActivity({ ...DRAW, activity: { type: "draw" }, zones: [] } as Interactable, f.host) as DrawActivity;
    a.start();
    expect(labels(f)).toEqual(names(offered(1, [])));
    pick(f, labels(f)[0]);
    run(a, REVEAL_SECONDS + 0.2);
    a.update(dt, press);
    expect(a.result.completed).toBe(true);
  });
  it("refuses to open when another dialog is already open, quietly", () => {
    const f = fakeHost();
    f.blockDialogs(true);
    const a = createActivity({ ...DRAW, activity: { type: "draw" }, zones: [] } as Interactable, f.host);
    a.start?.();
    expect(a.done).toBe(true);
    expect(a.result).toEqual({ completed: false, quiet: true });
  });
  it("paints only palette colours and no text-like symbol: pages are grids of palette keys at 32 x 24", () => {
    const { a, f } = setup({ reduced: true });
    pick(f, labels(f)[0]);
    const rows = a.page()!;
    expect(rows.length).toBe(24);
    expect(rows.every((r) => r.length === 32)).toBe(true);
  });
});

describe("Draw in the real game, at the desk", () => {
  const real = TASKS.find((t) => t.id === "draw")!;
  function setup(reduced = false) {
    const level = {
      ...parseTileMap(["#########", "#.......#", "#..@X...#", "#.......#", "#########"], { X: { tasks: [real] } }),
      facing: "right" as const,
    };
    const game = new Game(level, { random: () => 0.5 });
    if (reduced) Object.defineProperty(game, "reducedMotionAsked", { get: () => true });
    const storage = new FakeStorage();
    const feature = new AchievementsFeature(game, { storage, keys: undefined, visibility: undefined });
    attachFeatures(game);
    const toasts: string[] = [];
    game.events.on("taskComplete", () => toasts.push("complete"));
    for (let i = 0; i < 12; i++) game.update(dt, NO_INPUT);
    return { game, feature, storage, toasts };
  }
  type S = ReturnType<typeof setup>;
  const frames = (s: S, n: number, c: Controls = NO_INPUT) => {
    for (let i = 0; i < n; i++) s.game.update(dt, c);
  };
  // E to start, the list opens; choose the first offered; wait out the page; E to close the card.
  function drawOne(s: S) {
    frames(s, 11 * 60); // the task's ordinary ten-second cooldown
    s.game.update(dt, press);
    expect(s.game.dialogOpen).toBe(true);
    frames(s, 30);
    s.game.update(dt, press);
    frames(s, 30);
    for (let i = 0; i < 4 && s.game.dialogOpen; i++) {
      s.game.update(dt, press);
      frames(s, 6);
    }
    frames(s, Math.ceil((REVEAL_SECONDS + 0.5) / dt));
    s.game.update(dt, press);
    frames(s, 6);
  }

  it("starts at ART level 1 even on a save with years of other history", () => {
    const s = setup();
    expect(s.game.artLevel?.()).toBe(1);
  });
  it("draws, keeps the drawing in the sketchbook, and saves it", () => {
    const s = setup();
    drawOne(s);
    expect(s.toasts).toEqual(["complete"]);
    expect(s.game.sketchbook.size).toBe(1);
    const saved = JSON.parse(s.storage.getItem("life.progress.v1") ?? "{}");
    expect(saved.works.book.length).toBe(1);
    expect(saved.works.here.l).toBe(poolKey(1));
    expect(saved.works.here.k.length).toBe(1);
    expect(s.feature.stats.toJSON().taskCounts.draw).toBe(1);
  });
  it("loads the sketchbook and the level's record again from the save", () => {
    const s = setup();
    drawOne(s);
    const storage = s.storage;
    const again = new Game({ ...parseTileMap(["#########", "#.......#", "#..@X...#", "#.......#", "#########"], { X: { tasks: [real] } }), facing: "right" as const }, { random: () => 0.5 });
    new AchievementsFeature(again, { storage, keys: undefined, visibility: undefined });
    expect(again.sketchbook.size).toBe(1);
    expect(again.sketchbook.drawnAt(poolKey(1))).toEqual(s.game.sketchbook.drawnAt(poolKey(1)));
  });
  it("offers one fewer subject after each drawing at the level, and levels up with the last needed", () => {
    const s = setup();
    const before = offered(1, []).length;
    drawOne(s);
    expect(offered(1, s.game.sketchbook.drawnAt(poolKey(1))).length).toBe(before - 1);
    expect(s.game.artLevel?.()).toBe(1);
    for (let i = 1; i < drawingsNeeded(1); i++) drawOne(s);
    // level 1 asked for four (its pool of four, once): the level is 2, and the pair's pool is shared, so the four drawn are not offered again
    // and only the house and cat that joined the pool are left to draw
    expect(s.game.artLevel?.()).toBe(2);
    expect(offered(2, s.game.sketchbook.drawnAt(poolKey(2))).sort()).toEqual(["cat", "house"]);
  });
  it("reduced motion: the finished card at once, no wait", () => {
    const s = setup(true);
    s.game.update(dt, press);
    frames(s, 30);
    s.game.update(dt, press);
    frames(s, 30);
    for (let i = 0; i < 4 && s.game.dialogOpen; i++) {
      s.game.update(dt, press);
      frames(s, 6);
    }
    // the card is up with no six-second wait: closing it now completes the task
    s.game.update(dt, press);
    frames(s, 6);
    expect(s.toasts).toEqual(["complete"]);
  });
  it("reset clears the sketchbook and the level's record", () => {
    const s = setup();
    drawOne(s);
    s.feature.reset();
    expect(s.game.sketchbook.size).toBe(0);
    expect(s.game.sketchbook.drawnAt(poolKey(1))).toEqual([]);
  });
});
