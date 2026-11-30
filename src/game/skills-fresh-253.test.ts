import { describe, expect, it } from "vitest";
import { Stats } from "./achievements/stats";
import { FakeStorage } from "./achievements/fake-storage";
import { ProgressStore } from "./achievements/progress";
import { skillRecordFromSearch } from "./achievements/skills-dev";
import { ACHIEVEMENTS_UI, SKILLS, type Skill } from "./config";
import { levelNumber, mergeRecords, parseRecord, settleSkill, settleSkills, skillProgress, type SkillRecord } from "./skills";
import { canon, mergeSaves, normaliseDoc, type SyncDoc } from "./sync/merge";
import { emptyDoc, NOW, randomDoc, rng } from "./sync/gen";

// Issue 253: a skill with no legacyFrom starts at level 1 from the moment it first shows up, and botany's records made
// under the old rule (issue 224 d1: history counts) are reset once, by an epoch that also survives the sync merge.
const botany = SKILLS.find((s) => s.id === "botany")!;
const guitar = SKILLS.find((s) => s.id === "guitar")!;
const WATER = "water-plant";
const lv = (r: SkillRecord | undefined) => levelNumber(r, botany.levels);
const bot = (s: Stats) => s.toJSON().skills.botany;
const water = (s: Stats, n = 1) => {
  for (let i = 0; i < n; i++) s.completed({ id: WATER }, { points: 10, repeatFactor: 1, chain: 1 }, 10);
};

describe("the reproduction (issue 253)", () => {
  it("a save with 60 waterings and no botany record loads at level 1, not 6", () => {
    const s = new Stats({ taskCounts: { [WATER]: 60 } });
    expect(lv(bot(s))).toBe(1);
    expect(bot(s)).toEqual({ level: 1, base: 60, epoch: 1 });
  });
  it("botany has epoch 1 and the guitar none", () => {
    expect(botany.epoch).toBe(1);
    expect(guitar.epoch).toBeUndefined();
  });
});

describe("the new rule for a skill with no legacyFrom", () => {
  const z: Skill = { id: "z", name: "Z", accrues: { kind: "tasks", ids: ["a"] }, levels: [{ id: "a", more: 0, name: "A", line: "A." }, { id: "b", more: 3, name: "B", line: "B." }, { id: "c", more: 5, name: "C", line: "C." }] };
  it("starts at level 1 with the base at the count now, for any count", () => {
    for (const n of [0, 1, 7, 500, 1e9]) expect(settleSkill(z, undefined, n)).toEqual({ level: 1, base: n });
    for (const junk of [null, 5, "x", [], {}, { level: 0 }, { level: NaN }]) expect(settleSkill(z, junk, 40)).toEqual({ level: 1, base: 40 });
  });
  it("only what is done after counts", () => {
    const first = settleSkill(z, undefined, 40);
    expect(settleSkill(z, first, 42).level).toBe(1);
    expect(settleSkill(z, first, 43)).toEqual({ level: 2, base: 43 });
    expect(settleSkill(z, first, 48)).toEqual({ level: 3, base: null });
  });
  it("the first session of a skill with no count counts (a record is made before the count moves)", () => {
    const s = new Stats();
    expect(s.toJSON().skills).toEqual({});
    water(s);
    expect(bot(s)).toEqual({ level: 1, base: 0, epoch: 1 });
    expect(skillProgress(bot(s), botany.levels, 1)).toEqual({ done: 1, needed: 4 });
    water(s, 3);
    expect(lv(bot(s))).toBe(2);
  });
  it("the guitar's legacy migration is unchanged: 60 old sessions are still level 6, and no epoch is saved", () => {
    const s = new Stats({ taskCounts: { guitar: 60 } });
    expect(s.toJSON().skills.guitar).toEqual({ level: 6, base: null });
  });
});

describe("Marc's case: botany settled at level 6 under the old rule, many waterings", () => {
  const old = () => ({ taskCounts: { [WATER]: 70, "water-plant-droop": 12, coffee: 9, guitar: 12 }, skills: { botany: { level: 6, base: null }, guitar: { level: 3, base: 10 } } });
  it("loads at level 1 with the base at the count then, keeping the count and the guitar", () => {
    const s = new Stats(old());
    expect(bot(s)).toEqual({ level: 1, base: 82, epoch: 1 });
    expect(s.taskCount(WATER)).toBe(70);
    expect(s.toJSON().skills.guitar).toEqual({ level: 3, base: 10 });
  });
  it("is reset once: saving and loading again keeps it, and waterings after the reset count", () => {
    const s = new Stats(old());
    const again = new Stats(JSON.parse(JSON.stringify(s.toJSON())));
    expect(bot(again)).toEqual({ level: 1, base: 82, epoch: 1 });
    water(again, 3);
    expect(lv(bot(again))).toBe(1);
    water(again, 1); // the 4th since the reset: the row's first increment is 4
    expect(bot(again)).toEqual({ level: 2, base: 86, epoch: 1 });
    water(again, 6);
    expect(lv(bot(again))).toBe(3);
    expect(lv(new Stats(JSON.parse(JSON.stringify(again.toJSON()))).toJSON().skills.botany)).toBe(3);
  });
  it("a record of level 6 with a base, a record with a lower-case junk epoch, or with epoch 0, all reset", () => {
    for (const rec of [{ level: 6, base: 0 }, { level: 6, base: 0, epoch: 0 }, { level: 6, base: null, epoch: -1 }, { level: 6, base: null, epoch: "1" }, { level: 6, base: null, epoch: NaN }, { level: 6, base: null, epoch: 1.5 - 1 }]) {
      expect(bot(new Stats({ taskCounts: { [WATER]: 70 }, skills: { botany: rec } })), JSON.stringify(rec)).toEqual({ level: 1, base: 70, epoch: 1 });
    }
  });
  it("the dev shortcut ?skillrecord=botany:6:0 writes the old shape into the save, and the next load resets it", () => {
    const storage = new FakeStorage();
    const store = new ProgressStore(storage, ACHIEVEMENTS_UI.storageKey);
    store.save([], new Stats({ taskCounts: { [WATER]: 70 } }).toJSON(), null);
    // Put the old-shaped record in, as the dev server would.
    expect(skillRecordFromSearch("?skillrecord=botany:6:0", storage)).toEqual(["botany:6"]);
    const raw = JSON.parse(storage.getItem(ACHIEVEMENTS_UI.storageKey)!);
    expect(raw.stats.skills.botany).toEqual({ level: 6, base: 0 });
    expect(raw.stats.taskCounts[WATER]).toBe(70);
    expect(bot(new Stats(store.load().stats))).toEqual({ level: 1, base: 70, epoch: 1 });
  });
  it("the dev shortcut ignores junk and needs a storage; it makes a save when there is none", () => {
    expect(skillRecordFromSearch("?skillrecord=botany:6:0", null)).toEqual([]);
    for (const q of ["", "?skillrecord=", "?skillrecord=nope:6:0", "?skillrecord=botany:0", "?skillrecord=botany:x", "?skillrecord=botany:6:-2"]) {
      const st = new FakeStorage();
      expect(skillRecordFromSearch(q, st), q).toEqual([]);
      expect(st.getItem(ACHIEVEMENTS_UI.storageKey)).toBeNull();
    }
    const st = new FakeStorage();
    expect(skillRecordFromSearch("?skillrecord=botany:6", st)).toEqual(["botany:6"]);
    expect(new Stats(new ProgressStore(st, ACHIEVEMENTS_UI.storageKey).load().stats).taskCount(WATER)).toBe(0);
  });
  it("the dev count shortcut still moves the level of a skill with no record (?skills=botany:12)", () => {
    const s = new Stats();
    s.setTaskCount(WATER, 12);
    expect(lv(bot(s))).toBe(3); // 4 then 6 more is 10; 12 is past it
    expect(bot(s).epoch).toBe(1);
  });
});

describe("the sync merge with epochs", () => {
  const old: SkillRecord = { level: 6, base: null };
  const reset: SkillRecord = { level: 1, base: 82, epoch: 1 };
  it("a reset record beats a stale level 6 in both directions", () => {
    expect(mergeRecords({ botany: old }, { botany: reset }).botany).toEqual(reset);
    expect(mergeRecords({ botany: reset }, { botany: old }).botany).toEqual(reset);
  });
  it("through whole documents, both directions, then loading the merged save at level 1", () => {
    const doc = (skills: unknown, taskCounts: Record<string, number>, device: string): SyncDoc => {
      const r = normaliseDoc({ ...emptyDoc(), device, progress: { stats: { skills, taskCounts } } });
      if (!r.ok) throw new Error("bad");
      return r.doc;
    };
    const stale = doc({ botany: old, guitar: { level: 4, base: 20 } }, { [WATER]: 70 }, "aaa");
    const fresh = doc({ botany: reset }, { [WATER]: 82 }, "bbb");
    for (const m of [mergeSaves(stale, fresh, NOW), mergeSaves(fresh, stale, NOW)]) {
      expect(m.progress.stats.skills.botany).toEqual(reset);
      expect(m.progress.stats.skills.guitar).toEqual({ level: 4, base: 20 });
      expect(bot(new Stats(m.progress.stats))).toEqual(reset);
    }
    expect(canon(mergeSaves(stale, fresh, NOW))).toBe(canon(mergeSaves(fresh, stale, NOW)));
  });
  it("a stale device that still has the record and never updates cannot bring the level back, even merged again and again", () => {
    let m = mergeRecords({ botany: reset }, { botany: old });
    for (let i = 0; i < 3; i++) m = mergeRecords(mergeRecords(m, { botany: old }), { botany: { level: 6, base: 0 } });
    expect(m.botany).toEqual(reset);
    // And an old build's own merge, which drops the epoch and keeps the higher level, is undone on the next load:
    expect(bot(new Stats({ taskCounts: { [WATER]: 82 }, skills: { botany: { level: 6, base: null } } }))).toEqual(reset);
  });
  it("a higher epoch wins whatever the level; a lower one loses; a future epoch is kept by this build", () => {
    const e2: SkillRecord = { level: 1, base: 5, epoch: 2 };
    expect(mergeRecords({ botany: { level: 6, base: null, epoch: 1 } }, { botany: e2 }).botany).toEqual(e2);
    expect(mergeRecords({ botany: e2 }, { botany: reset }).botany).toEqual(e2);
    const loaded = bot(new Stats({ taskCounts: { [WATER]: 82 }, skills: { botany: { level: 3, base: 80, epoch: 2 } } }));
    expect(loaded).toEqual({ level: 3, base: 80, epoch: 2 });
  });
  it("same epoch: the old rules (higher level, then the smaller base)", () => {
    expect(mergeRecords({ botany: { level: 2, base: 8, epoch: 1 } }, { botany: { level: 3, base: 9, epoch: 1 } }).botany).toEqual({ level: 3, base: 9, epoch: 1 });
    expect(mergeRecords({ botany: { level: 2, base: 8, epoch: 1 } }, { botany: { level: 2, base: 5, epoch: 1 } }).botany).toEqual({ level: 2, base: 5, epoch: 1 });
  });
  it("the guitar (epoch 0) merges exactly as before and is never reset", () => {
    expect(mergeRecords({ guitar: { level: 3, base: 10 } }, { guitar: { level: 5, base: 35 } }).guitar).toEqual({ level: 5, base: 35 });
    expect(bot(new Stats({ taskCounts: { guitar: 500 } }))).toBeUndefined();
    expect(new Stats({ taskCounts: { guitar: 500 }, skills: { guitar: { level: 6, base: null } } }).toJSON().skills.guitar).toEqual({ level: 6, base: null });
  });
  it("two fresh devices merge sanely", () => {
    const a = new Stats();
    const b = new Stats();
    water(a, 2);
    water(b, 3);
    const m = mergeRecords(a.toJSON().skills, b.toJSON().skills);
    expect(m.botany).toEqual({ level: 1, base: 0, epoch: 1 });
    expect(mergeRecords(b.toJSON().skills, a.toJSON().skills)).toEqual(m);
    expect(mergeRecords({}, a.toJSON().skills).botany).toEqual(a.toJSON().skills.botany);
  });
  it("junk, negative, huge and future epochs never throw and count as none (or are kept when real)", () => {
    for (const epoch of [NaN, Infinity, -5, 0, 0.5, "2", null, [], {}, 1e300, 2 ** 53, 1_000_001]) {
      const r = parseRecord({ level: 3, base: 2, epoch });
      expect(r, String(epoch)).toEqual({ level: 3, base: 2 });
      expect(mergeRecords({ botany: { level: 6, base: null, epoch } }, { botany: reset }).botany).toEqual(reset);
    }
    expect(parseRecord({ level: 3, base: 2, epoch: 7 })).toEqual({ level: 3, base: 2, epoch: 7 });
    expect(parseRecord({ level: 3, base: 2, epoch: 1_000_000 })?.epoch).toBe(1_000_000);
  });
  it("is commutative, associative and idempotent over a pool with epochs", () => {
    const e = (level: number, base: number | null, epoch?: unknown) => ({ level, base, epoch });
    const pool: unknown[] = [undefined, {}, { botany: e(6, null) }, { botany: e(1, 5, 1) }, { botany: e(1, 3, 1) }, { botany: e(4, 9, 1) }, { botany: e(1, 0, 2) }, { botany: e(9, null, "x") }, { botany: e(2, 2, -3), guitar: e(2, 1) }, { botany: e(1, null, 1e30), guitar: e(5, 5, 1) }, { guitar: e(3, 3, 0) }, { x: e(1, 1, 3), botany: e(3, null, 3) }];
    for (const a of pool) {
      expect(canon(mergeRecords(a, a))).toBe(canon(mergeRecords(a, {})));
      for (const b of pool) {
        expect(canon(mergeRecords(a, b))).toBe(canon(mergeRecords(b, a)));
        for (const c of pool) expect(canon(mergeRecords(mergeRecords(a, b), c))).toBe(canon(mergeRecords(a, mergeRecords(b, c))));
      }
    }
  });
  it("the random save documents (with epochs) merge commutatively, idempotently and stay stable", () => {
    for (let seed = 1; seed <= 150; seed++) {
      const r = rng(seed);
      const a = randomDoc(r);
      const b = randomDoc(r);
      const c = randomDoc(r);
      const ab = mergeSaves(a, b, NOW);
      expect(canon(ab), `seed ${seed}`).toBe(canon(mergeSaves(b, a, NOW)));
      expect(canon(mergeSaves(ab, ab, NOW)), `seed ${seed}`).toBe(canon(ab));
      expect(canon(mergeSaves(mergeSaves(a, b, NOW), c, NOW)), `seed ${seed}`).toBe(canon(mergeSaves(a, mergeSaves(b, c, NOW), NOW)));
      const again = normaliseDoc(JSON.parse(JSON.stringify(ab)));
      expect(again.ok && canon(again.doc)).toBe(canon(ab));
    }
  });
});

describe("settling around epochs", () => {
  it("never lowers a record of this epoch, and settleSkills makes one for the touched skill only", () => {
    expect(settleSkill(botany, { level: 4, base: 3, epoch: 1 }, 3)).toEqual({ level: 4, base: 3, epoch: 1 });
    expect(settleSkills({}, {}, 64, WATER)).toEqual({ botany: { level: 1, base: 0, epoch: 1 } });
    expect(settleSkills({}, {}, 64, "coffee")).toEqual({});
    expect(settleSkills({}, { [WATER]: 4 }, 64).botany).toEqual({ level: 1, base: 4, epoch: 1 });
  });
  it("a skill with legacyFrom that later gets an epoch starts fresh, not from its old totals", () => {
    const g: Skill = { ...guitar, epoch: 1 };
    expect(settleSkill(g, undefined, 60)).toEqual({ level: 1, base: 60, epoch: 1 });
    expect(settleSkill(g, { level: 6, base: null }, 60)).toEqual({ level: 1, base: 60, epoch: 1 });
  });
  it("saves with unknown records keep them (nothing is lost) and a reset keeps every task count", () => {
    const s = new Stats({ taskCounts: { [WATER]: 70, "check-plant": 9 }, skills: { botany: { level: 6, base: null }, gone: { level: 2, base: 1 } } });
    expect(s.toJSON().skills.gone).toEqual({ level: 2, base: 1 });
    expect(s.taskCount("check-plant")).toBe(9);
  });
});
