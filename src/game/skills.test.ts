import { describe, expect, it } from "vitest";
import { GUITAR_SKILL, SKILLS, type Skill } from "./config";
import { guitarSessions } from "./sound/guitar-skill";
import { levelCount, levelIdForCount, levelNumber, mergeRecords, parseRecord, settleSkill, settleSkills, skillCount, skillLevel, skillProgress, type SkillRecord } from "./skills";
import { TASKS } from "./tasks";

// The guitar skill as it was before issue 218 (lifetime thresholds), frozen here so the migration check cannot
// drift with the code under test.
const OLD_FROM = [0, 4, 10, 20, 35, 55];
const OLD_IDS = ["notes", "chords", "sevenths", "open", "jazz", "groove"];
function oldLevel(sessions: number): string {
  const n = Number.isFinite(sessions) ? Math.floor(sessions) : 0;
  let found = OLD_IDS[0];
  OLD_FROM.forEach((from, i) => {
    if (n >= from) found = OLD_IDS[i];
  });
  return found;
}

const guitar = SKILLS.find((s) => s.id === "guitar")!;
const idOf = (r: SkillRecord) => skillLevel(r, guitar.levels);
// The guitar's table with a fake seventh level added (a later release): 8 more sessions.
const seventh = { id: "fingerstyle", more: 8, name: "FINGERSTYLE", line: "FINGERS." };
const longer: Skill = { ...guitar, levels: [...guitar.levels, seventh] };

describe("migration: a save with no skill record keeps the level it has (issue 224)", () => {
  it("is the old level for every count from 0 to 100 and for 500, with the base at that level's old threshold", () => {
    for (const n of [...Array.from({ length: 101 }, (_, i) => i), 500]) {
      const rec = settleSkill(guitar, undefined, n);
      expect(idOf(rec), `count ${n}`).toBe(oldLevel(n));
      const i = OLD_IDS.indexOf(oldLevel(n));
      expect(rec.level).toBe(i + 1);
      expect(rec.base, `count ${n}`).toBe(i === 5 ? null : OLD_FROM[i]);
    }
  });
  it("loads a save with no skills field, or junk in it, as those same levels", () => {
    for (const saved of [undefined, null, 5, "x", [], {}, { guitar: 5 }, { guitar: { level: "a" } }, { guitar: { level: -3, base: 2 } }, { guitar: { level: NaN } }]) {
      for (const n of [1, 4, 12, 55, 500]) expect(idOf(settleSkills(saved, { guitar: n }).guitar), `${JSON.stringify(saved)} at ${n}`).toBe(oldLevel(n));
    }
    expect(settleSkills({}, {})).toEqual({});
    expect(settleSkills(undefined, { coffee: 9 })).toEqual({});
  });
  it("matches the same rule through the generic path for junk counts", () => {
    for (const bad of [NaN, -5, -Infinity, Infinity, 3.9, 4.2, 54.99, 1e9, 2 ** 53]) expect(levelIdForCount(bad, guitar), String(bad)).toBe(oldLevel(bad));
  });
  it("is not worked out again: a saved record wins over the count", () => {
    expect(idOf(settleSkill(guitar, { level: 1, base: 0 }, 3))).toBe("notes");
    expect(idOf(settleSkill(guitar, { level: 5, base: 35 }, 3))).toBe("jazz");
  });
  it("keeps the migrated levels when the table has grown before the save was first loaded", () => {
    for (const n of [0, 3, 4, 20, 54, 55, 500]) {
      const rec = settleSkill(longer, undefined, n);
      expect(longer.levels[rec.level - 1].id, `count ${n}`).toBe(n >= 55 ? "groove" : oldLevel(n));
    }
    expect(settleSkill(longer, undefined, 500)).toEqual({ level: 6, base: 500 });
  });
});

describe("a new level added later starts from now (issue 224)", () => {
  it("leaves a player far past the old ceiling at the old top, with progress from the moment it appears", () => {
    const before = settleSkill(guitar, undefined, 500); // saved when 6 was the ceiling
    expect(before).toEqual({ level: 6, base: null });
    const first = settleSkill(longer, before, 500); // the first load with the seventh level
    expect(first).toEqual({ level: 6, base: 500 });
    expect(longer.levels[first.level - 1].id).toBe("groove");
    expect(skillProgress(first, longer.levels, 500)).toEqual({ done: 0, needed: 8 });
    expect(settleSkill(longer, first, 507)).toEqual({ level: 6, base: 500 });
    expect(skillProgress(settleSkill(longer, first, 507), longer.levels, 507)).toEqual({ done: 7, needed: 8 });
    expect(settleSkill(longer, first, 508)).toEqual({ level: 7, base: null });
  });
  it("starts from now however many levels are added, and for any count", () => {
    for (const n of [55, 56, 99, 1000, 123456]) {
      const first = settleSkill(longer, { level: 6, base: null }, n);
      expect(first.level, `count ${n}`).toBe(6);
      expect(first.base).toBe(n);
    }
    const two: Skill = { ...longer, levels: [...longer.levels, { id: "more", more: 5, name: "M", line: "M." }] };
    const first = settleSkill(two, { level: 6, base: null }, 300);
    expect(first).toEqual({ level: 6, base: 300 });
    expect(settleSkill(two, first, 308)).toEqual({ level: 7, base: 308 });
    expect(settleSkill(two, first, 313)).toEqual({ level: 8, base: null });
  });
  it("is the same on every later load until the sessions are done, and sessions past a level count toward the next", () => {
    const first = settleSkill(longer, { level: 6, base: null }, 500);
    expect(settleSkill(longer, settleSkill(longer, first, 503), 503)).toEqual(settleSkill(longer, first, 503));
    const a: Skill = { ...guitar, levels: [{ ...guitar.levels[0] }, { ...guitar.levels[1], more: 4 }, { ...guitar.levels[2], more: 6 }], legacyFrom: undefined };
    expect(settleSkill(a, { level: 1, base: 0 }, 5)).toEqual({ level: 2, base: 4 });
    expect(settleSkill(a, { level: 1, base: 0 }, 10)).toEqual({ level: 3, base: null });
  });
  it("a player part-way up the old table keeps their place and the new level waits behind the others", () => {
    const rec = settleSkill(longer, undefined, 40); // jazz (level 5), 5 past its threshold of 35
    expect(rec).toEqual({ level: 5, base: 35 });
    expect(settleSkill(longer, rec, 55)).toEqual({ level: 6, base: 55 });
    expect(settleSkill(longer, rec, 62)).toEqual({ level: 6, base: 55 });
    expect(settleSkill(longer, rec, 63)).toEqual({ level: 7, base: null });
  });
  it("never lands at the top the moment it appears, for any count and any starting level", () => {
    for (let level = 1; level <= 6; level++) {
      for (const n of [0, 5, 60, 500, 99999]) {
        const old = settleSkill(guitar, { level, base: level === 6 ? null : 0 }, n);
        const now = settleSkill(longer, old, n);
        expect(now.level).toBeLessThan(7);
        expect(now.level).toBeGreaterThanOrEqual(old.level);
      }
    }
  });
  it("a level never goes down, even if the table loses one or the count falls", () => {
    expect(settleSkill(guitar, { level: 4, base: 20 }, 0)).toEqual({ level: 4, base: 0 });
    expect(settleSkill(guitar, { level: 9, base: 3 }, 0)).toEqual({ level: 6, base: null });
  });
});

describe("the level functions", () => {
  it("name the saved level and the ceiling, and hold junk to the table", () => {
    expect(levelNumber({ level: 3, base: 10 }, guitar.levels)).toBe(3);
    expect(levelCount(guitar.levels)).toBe(6);
    expect(levelCount(longer.levels)).toBe(7);
    expect(levelNumber(undefined, guitar.levels)).toBe(1);
    expect(levelNumber({ level: 99, base: null }, guitar.levels)).toBe(6);
    expect(levelNumber({ level: NaN, base: null }, guitar.levels)).toBe(1);
    expect(skillLevel({ level: 2, base: 0 }, guitar.levels)).toBe("chords");
  });
  it("progress is the sessions since the base, null at the top", () => {
    expect(skillProgress({ level: 2, base: 4 }, guitar.levels, 7)).toEqual({ done: 3, needed: 6 });
    expect(skillProgress({ level: 6, base: null }, guitar.levels, 70)).toBeNull();
    expect(skillProgress({ level: 2, base: 9 }, guitar.levels, 3)).toEqual({ done: 0, needed: 6 });
  });
});

describe("parseRecord and settleSkills", () => {
  it("reads whole numbers only and never throws", () => {
    expect(parseRecord({ level: 3, base: 10 })).toEqual({ level: 3, base: 10 });
    expect(parseRecord({ level: 3.9, base: 10.5 })).toEqual({ level: 3, base: 10 });
    expect(parseRecord({ level: 2, base: -1 })).toEqual({ level: 2, base: null });
    expect(parseRecord({ level: 2, base: "x" })).toEqual({ level: 2, base: null });
    for (const bad of [undefined, null, 4, "a", [], { level: 0 }, { level: -1 }, { level: Infinity }, { level: "2" }, {}]) expect(parseRecord(bad), JSON.stringify(bad)).toBeNull();
  });
  it("huge values are held to the table", () => {
    expect(settleSkill(guitar, { level: 1e300, base: 1e300 }, 3)).toEqual({ level: 6, base: null });
    expect(settleSkill(guitar, { level: 2, base: 1e300 }, 5)).toEqual({ level: 2, base: 5 });
    expect(settleSkill(guitar, undefined, 2 ** 60).level).toBe(6);
  });
  it("keeps the record of a skill that left the table, drops junk, and ignores __proto__", () => {
    const saved = JSON.parse('{"gone":{"level":3,"base":2},"bad":5,"__proto__":{"level":2,"base":0},"guitar":{"level":2,"base":4}}');
    const out = settleSkills(saved, { guitar: 5 });
    expect(out.gone).toEqual({ level: 3, base: 2 });
    expect(out.bad).toBeUndefined();
    expect(Object.keys(out).sort()).toEqual(["gone", "guitar"]);
    expect(Object.getPrototypeOf(out)).toBe(Object.prototype);
    expect(out.guitar).toEqual({ level: 2, base: 4 });
  });
  it("makes no record for a skill with no count and none saved", () => {
    expect(settleSkills({}, { guitar: 0 })).toEqual({});
  });
  it("a skill with no legacy thresholds starts at level 1 from now (issue 253: its history does not count)", () => {
    const fresh: Skill = { id: "z", name: "Z", accrues: { kind: "tasks", ids: ["a"] }, levels: [{ id: "a", more: 0, name: "A", line: "A." }, { id: "b", more: 3, name: "B", line: "B." }] };
    expect(settleSkill(fresh, undefined, 2)).toEqual({ level: 1, base: 2 });
    expect(settleSkill(fresh, undefined, 500)).toEqual({ level: 1, base: 500 });
    expect(settleSkill(fresh, { level: 1, base: 2 }, 5)).toEqual({ level: 2, base: null });
  });
});

describe("mergeRecords: two devices", () => {
  const rec = (level: number, base: number | null): SkillRecord => ({ level, base });
  it("keeps the higher level, whichever side", () => {
    expect(mergeRecords({ guitar: rec(3, 10) }, { guitar: rec(5, 35) }).guitar).toEqual(rec(5, 35));
    expect(mergeRecords({ guitar: rec(5, 35) }, { guitar: rec(3, 10) }).guitar).toEqual(rec(5, 35));
  });
  it("at the same level keeps the more progress: a base over none, then the smaller base", () => {
    expect(mergeRecords({ guitar: rec(6, null) }, { guitar: rec(6, 500) }).guitar).toEqual(rec(6, 500));
    expect(mergeRecords({ guitar: rec(6, 500) }, { guitar: rec(6, null) }).guitar).toEqual(rec(6, 500));
    expect(mergeRecords({ guitar: rec(2, 8) }, { guitar: rec(2, 4) }).guitar).toEqual(rec(2, 4));
  });
  it("keeps a skill on one side only, and never lowers a level", () => {
    expect(mergeRecords({ guitar: rec(4, 20) }, {})).toEqual({ guitar: rec(4, 20) });
    expect(mergeRecords({}, { gone: rec(2, null) })).toEqual({ gone: rec(2, null) });
  });
  it("tolerates junk on either side and is commutative, associative and idempotent", () => {
    const pool = [undefined, null, 5, [], {}, { guitar: 3 }, { guitar: rec(2, 4) }, { guitar: rec(2, null) }, { guitar: rec(6, 9), x: rec(1, 0) }, { guitar: rec(2, 1), y: rec(3, 3) }, { guitar: { level: -1 } }];
    const canon = (v: unknown) => JSON.stringify(v);
    for (const a of pool) for (const b of pool) {
      expect(canon(mergeRecords(a, b))).toBe(canon(mergeRecords(b, a)));
      expect(canon(mergeRecords(mergeRecords(a, b), b))).toBe(canon(mergeRecords(a, b)));
      for (const c of pool) expect(canon(mergeRecords(mergeRecords(a, b), c))).toBe(canon(mergeRecords(a, mergeRecords(b, c))));
    }
    expect(mergeRecords(JSON.parse('{"__proto__":{"level":3,"base":1}}'), {})).toEqual({});
  });
  it("two devices at different levels: the merged save loads at the higher one with the merged count", () => {
    const high = settleSkills({ guitar: rec(4, 20) }, { guitar: 25 });
    const low = settleSkills({ guitar: rec(2, 4) }, { guitar: 9 });
    const merged = mergeRecords(high, low);
    expect(settleSkills(merged, { guitar: 25 }).guitar.level).toBe(4);
  });
});

describe("guitar wrappers and table (issue 218, kept)", () => {
  it("keeps the guitar wrappers in step with the generic functions", () => {
    for (let n = 0; n <= 100; n++) expect(guitarSessions({ guitar: n })).toBe(skillCount(guitar, { guitar: n }));
  });
  it("is a row of the table sharing GUITAR_SKILL", () => {
    expect(guitar.levels).toBe(GUITAR_SKILL.levels);
    expect(guitar.accrues.ids).toBe(GUITAR_SKILL.taskIds);
    expect(guitar.levels.map((l) => l.id)).toEqual(OLD_IDS);
    expect(guitar.accrues).toEqual({ kind: "tasks", ids: ["guitar"] });
  });
});

describe("skill table validation", () => {
  const taskIds = new Set(TASKS.map((t) => t.id));
  it("has unique skill ids and plain names", () => {
    expect(new Set(SKILLS.map((s) => s.id)).size).toBe(SKILLS.length);
    for (const s of SKILLS) expect(s.name.trim()).not.toBe("");
  });
  it("counts only real task ids, each in one skill only", () => {
    const seen = new Map<string, string>();
    for (const s of SKILLS) {
      expect(s.accrues.ids.length).toBeGreaterThan(0);
      for (const id of s.accrues.ids) {
        expect(taskIds.has(id), `${s.id}: ${id}`).toBe(true);
        expect(seen.has(id), `${id} in ${seen.get(id)} and ${s.id}`).toBe(false);
        seen.set(id, s.id);
      }
    }
  });
  it("has a first level of 0 more, whole increments of 1 or more after it, and unique level ids", () => {
    for (const s of SKILLS) {
      expect(s.levels[0].more).toBe(0);
      for (let i = 1; i < s.levels.length; i++) {
        expect(Number.isInteger(s.levels[i].more), s.id).toBe(true);
        expect(s.levels[i].more, s.id).toBeGreaterThanOrEqual(1);
      }
      expect(new Set(s.levels.map((l) => l.id)).size).toBe(s.levels.length);
    }
  });
  it("has legacy thresholds that are the old totals, increasing, and the guitar's equal the increments added up", () => {
    expect(guitar.legacyFrom).toEqual(OLD_FROM);
    let total = 0;
    expect(guitar.levels.map((l) => (total += l.more))).toEqual(OLD_FROM);
    for (const s of SKILLS) if (s.legacyFrom) {
      expect(s.legacyFrom[0]).toBe(0);
      for (let i = 1; i < s.legacyFrom.length; i++) expect(s.legacyFrom[i]).toBeGreaterThan(s.legacyFrom[i - 1]);
      expect(s.legacyFrom.length).toBeLessThanOrEqual(s.levels.length);
    }
  });
  it("sums counts over the listed ids and ignores the rest", () => {
    const skill = { accrues: { kind: "tasks" as const, ids: ["a", "b"] } };
    expect(skillCount(skill, { a: 2, b: 5, c: 9 })).toBe(7);
    expect(skillCount(skill, { c: 9 })).toBe(0);
  });
});
