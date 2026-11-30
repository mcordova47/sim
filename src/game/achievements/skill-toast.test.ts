import { describe, expect, it } from "vitest";
import { APARTMENT } from "../apartment";
import { ACHIEVEMENTS_UI as UI, SKILLS } from "../config";
import { Game } from "../game";
import { ApartmentState } from "../state";
import { STATE_VARS } from "../state-vars";
import { normaliseDoc } from "../sync/merge";
import { emptyDoc } from "../sync/gen";
import { textWidth } from "../../render/font";
import { AchievementsFeature } from "./feature";
import { FakeStorage } from "./fake-storage";
import { Stats } from "./stats";
import { levelUpToast, ToastQueue, toastHeight } from "./toasts";

const KEY = "life.progress.v1";
const WATER = "water-plant";

const isLevel = (v: { title: string }) => /\d\/\d$/.test(v.title);

function setup(saved?: Record<string, unknown>, reduced = false) {
  const storage = new FakeStorage();
  if (saved) storage.setItem(KEY, JSON.stringify({ version: 1, unlocked: [], world: null, ...saved }));
  const game = new Game(APARTMENT.rooms[APARTMENT.start], { rooms: APARTMENT.rooms, state: new ApartmentState(STATE_VARS), reducedMotion: () => reduced });
  game.deliveries.occasions = [];
  const feature = new AchievementsFeature(game, { storage, keys: { addEventListener() {} }, visibility: { addEventListener() {} } });
  const done = (id: string) =>
    game.events.emit("taskComplete", { item: { id } as never, award: { points: 10, basePoints: 10, repeatFactor: 1, multiplier: 1, chain: 1, qualityFactor: 1, timeFactor: 1 } });
  const levels = () => {
    feature.toasts.update(0);
    return feature.toasts.views().filter(isLevel).map((v) => [v.title, ...v.lines].join(" | "));
  };
  return { game, feature, storage, done, levels };
}

// botany at level 2 with 3 of the 6 waterings done toward level 3 (epoch 1, base 4).
const botanyAt = (level: number, base: number, count: number) => ({ stats: { taskCounts: { [WATER]: count }, skills: { botany: { level, base, epoch: 1 } } } });

describe("the skill level-up toast (issue 254)", () => {
  it("fires on the task that crosses a level, with the skill, n/6 and the level's line", () => {
    const t = setup(botanyAt(2, 4, 9)); // 5 done since the base, 6 needed
    t.done(WATER);
    expect(t.levels()).toEqual(["BOTANY 3/6 | THE POTHOS CAN BE | PLACED."]);
  });

  it("does not fire for a task that does not cross", () => {
    const t = setup(botanyAt(2, 4, 6));
    t.done(WATER);
    expect(t.levels()).toEqual([]);
  });

  it("a toast names the level reached, once, even from a jump of several; a task itself can only ever move one", () => {
    expect(levelUpToast({ skill: "botany", from: 2, to: 4 })!.title).toBe("BOTANY 4/6");
    // The settle before the count moves absorbs any catch-up, so a single task raises a level by one at most, and
    // over a long run every level is reported exactly once, in order.
    const s = new Stats({});
    const seen: number[] = [];
    for (let i = 0; i < 120; i++) for (const up of s.completed({ id: WATER }, { points: 1, repeatFactor: 1, chain: 1 }, 1)) seen.push(up.to - up.from, up.to);
    expect(seen).toEqual([1, 2, 1, 3, 1, 4, 1, 5, 1, 6]);
  });

  it("never fires twice for the same level", () => {
    const t = setup(botanyAt(2, 4, 9));
    t.done(WATER);
    t.feature.toasts.clear();
    t.done(WATER);
    expect(t.levels()).toEqual([]);
    for (let i = 0; i < 5; i++) t.done(WATER);
    expect(t.levels()).toEqual([]);
  });

  it("never fires on load, the first session, or the epoch reset", () => {
    const loaded = setup({ stats: { taskCounts: { [WATER]: 70 }, skills: { botany: { level: 6, base: null } } } }); // old shape, reset to 1 on load
    expect(loaded.levels()).toEqual([]);
    loaded.done(WATER); // first session after the reset: level 1, no toast
    expect(loaded.levels()).toEqual([]);
    const fresh = setup();
    fresh.done(WATER);
    fresh.done("guitar"); // a legacy-less first look at a skill
    expect(fresh.levels()).toEqual([]);
  });

  it("a legacy skill catching up on its first look (the guitar, old save, no record) does not toast; its next real crossing does", () => {
    const t = setup({ stats: { taskCounts: { guitar: 20 } } }); // the old rule puts 20 at level 4; the first look catches up silently
    t.done("guitar");
    expect(t.levels()).toEqual([]);
    const crossing = setup({ stats: { taskCounts: { guitar: 3 }, skills: { guitar: { level: 1, base: 0 } } } });
    crossing.done("guitar");
    expect(crossing.levels()).toEqual(["GUITAR 2/6 | THE ARROWS PLAY CHORDS."]);
  });

  it("never fires from the dev ?skills= counts, nor from a sync merge", () => {
    const t = setup(botanyAt(2, 4, 6));
    t.feature.devSetTaskCounts({ [WATER]: 40 });
    expect(t.levels()).toEqual([]);
    const m = setup(botanyAt(2, 4, 6));
    const doc = normaliseDoc({ ...emptyDoc(), device: "bbb", progress: { stats: { skills: { botany: { level: 5, base: 30, epoch: 1 } }, taskCounts: { [WATER]: 35 } } } });
    if (!doc.ok) throw new Error("bad");
    m.feature.holdMerge(doc.doc);
    expect(m.levels()).toEqual([]);
    // and the next task on the merged record only toasts for what it earns itself
    m.done(WATER);
    expect(m.levels()).toEqual([]);
  });

  it("two devices at the same level: each toasts its own crossing once, and a merge in between never replays one", () => {
    const a = setup(botanyAt(2, 4, 9));
    a.done(WATER);
    expect(a.levels()).toHaveLength(1);
    const after = a.feature["stats"].toJSON();
    const b = setup(botanyAt(2, 4, 9));
    const doc = normaliseDoc({ ...emptyDoc(), device: "aaa", progress: { stats: after } });
    if (!doc.ok) throw new Error("bad");
    b.feature.holdMerge(doc.doc);
    expect(b.levels()).toEqual([]);
  });

  it("two skills at once queue like toasts", () => {
    const ups = [
      { skill: "botany", from: 2, to: 3 },
      { skill: "guitar", from: 1, to: 2 },
    ];
    const q = new ToastQueue();
    for (const u of ups) q.push(levelUpToast(u)!.title, levelUpToast(u)!.line);
    q.update(0);
    expect(q.views().map((v) => v.title)).toEqual(["BOTANY 3/6", "GUITAR 2/6"]);
  });

  it("level 1 or a missing skill never toasts", () => {
    expect(levelUpToast({ skill: "botany", from: 1, to: 1 })).toBeNull();
    expect(levelUpToast({ skill: "nope", from: 1, to: 2 })).toBeNull();
  });

  it("fits the toast at every level of every skill: one title line, at most two lines of text, inside the slot", () => {
    const inner = UI.toastWidth - 2 * UI.toastPadding;
    for (const skill of SKILLS) {
      skill.levels.forEach((_, i) => {
        if (i === 0) return;
        const text = levelUpToast({ skill: skill.id, from: i, to: i + 1 })!;
        expect(textWidth(text.title)).toBeLessThanOrEqual(inner);
        const q = new ToastQueue();
        q.push(text.title, text.line);
        q.update(0);
        const v = q.views()[0];
        expect(v.lines.length, `${skill.id} ${i + 1}`).toBeLessThanOrEqual(2);
        expect(v.lines.every((l) => textWidth(l) <= inner)).toBe(true);
        expect(v.box.h).toBeLessThanOrEqual(toastHeight(2));
        expect(text.line).not.toMatch(/!/);
      });
    }
  });

  it("in reduced motion the toast is static: it fades but never slides; otherwise it slides as toasts do", () => {
    const x = (still: boolean) => {
      const q = new ToastQueue();
      q.push("BOTANY 3/6", "A LINE.", still);
      q.update(0);
      const start = q.views()[0].box.x;
      q.update(UI.toastSeconds / 2);
      return { start, rest: q.views()[0].box.x };
    };
    expect(x(true).start).toBe(x(true).rest);
    expect(x(false).start).toBeLessThan(x(false).rest);
    const t = setup(botanyAt(2, 4, 9), true);
    t.done(WATER);
    t.feature.toasts.update(0);
    const v = t.feature.toasts.views().find(isLevel)!;
    t.feature.toasts.update(UI.toastSeconds / 2);
    expect(t.feature.toasts.views().find(isLevel)!.box.x).toBe(v.box.x);
  });
});
