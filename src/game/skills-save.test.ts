import { describe, expect, it } from "vitest";
import { SKILLS, type Skill } from "./config";
import { Stats } from "./achievements/stats";
import { canon, mergeSaves, normaliseDoc, type SyncDoc } from "./sync/merge";
import { emptyDoc, NOW } from "./sync/gen";
import { levelNumber, settleSkill, skillLevel } from "./skills";

// The skill record in the save and in the sync (issue 224): an old save with no record loads at the level it had,
// the record rides in `stats`, and the merge keeps the higher level.
const guitar = SKILLS.find((s) => s.id === "guitar")!;
const OLD_FROM = [0, 4, 10, 20, 35, 55];
const oldNumber = (n: number) => OLD_FROM.filter((f) => n >= f).length;
const level = (s: Stats) => levelNumber(s.toJSON().skills.guitar, guitar.levels);
const done = (s: Stats, n = 1) => {
  for (let i = 0; i < n; i++) s.completed({ id: "guitar" }, { points: 10, repeatFactor: 1, chain: 1 }, 10);
};

describe("an existing save with no skill record (issue 224)", () => {
  it("loads at the level the count already had, for counts 0 to 100 and 500", () => {
    for (const n of [...Array.from({ length: 101 }, (_, i) => i), 500]) {
      const s = new Stats({ taskCounts: { guitar: n, coffee: 3 }, totalPoints: 50 });
      if (n === 0) expect(s.toJSON().skills).toEqual({});
      else expect(level(s), `count ${n}`).toBe(oldNumber(n));
    }
  });
  it("loads from junk saved skills without throwing, at the same level", () => {
    for (const skills of [null, 5, "x", [], { guitar: "x" }, { guitar: { level: "9" } }, { guitar: { level: -2, base: -1 } }, { guitar: { level: NaN, base: NaN } }]) {
      expect(level(new Stats({ taskCounts: { guitar: 12 }, skills })), JSON.stringify(skills)).toBe(3);
    }
  });
  it("saves the record, and loading that gives the same record (never derived again)", () => {
    const s = new Stats({ taskCounts: { guitar: 12 } });
    expect(s.toJSON().skills.guitar).toEqual({ level: 3, base: 10 });
    const again = new Stats(JSON.parse(JSON.stringify(s.toJSON())));
    expect(again.toJSON().skills).toEqual(s.toJSON().skills);
  });
  it("a fresh save has no records, and the first guitar session makes one", () => {
    const s = new Stats();
    expect(s.toJSON().skills).toEqual({});
    done(s);
    expect(s.toJSON().skills.guitar).toEqual({ level: 1, base: 0 });
  });
  it("levels up as sessions are finished, at the old totals", () => {
    const s = new Stats();
    const seen: number[] = [];
    for (let n = 1; n <= 60; n++) {
      done(s);
      seen.push(level(s));
      expect(level(s), `after ${n}`).toBe(oldNumber(n));
    }
    expect(seen.at(-1)).toBe(6);
    expect(s.toJSON().skills.guitar).toEqual({ level: 6, base: null });
  });
});

describe("a level added later, through the save (issue 224)", () => {
  it("a player at 500 sessions stays at level 6 on the first load with a seventh level, and must do the new sessions", () => {
    const saved = new Stats({ taskCounts: { guitar: 500 } }).toJSON(); // saved when 6 was the top
    const original = guitar.levels;
    (guitar as { levels: Skill["levels"] }).levels = [...original, { id: "fingerstyle", more: 8, name: "F", line: "F." }];
    try {
      const s = new Stats(JSON.parse(JSON.stringify(saved)));
      expect(s.toJSON().skills.guitar).toEqual({ level: 6, base: 500 });
      done(s, 7);
      expect(level(s)).toBe(6);
      done(s);
      expect(level(s)).toBe(7);
      expect(s.toJSON().skills.guitar).toEqual({ level: 7, base: null });
      // quitting and loading again changes nothing
      expect(new Stats(JSON.parse(JSON.stringify(s.toJSON()))).toJSON().skills.guitar).toEqual({ level: 7, base: null });
    } finally {
      (guitar as { levels: Skill["levels"] }).levels = original;
    }
  });
  it("a record of a skill removed from the table is kept in the save and ignored", () => {
    const s = new Stats({ taskCounts: { guitar: 5 }, skills: { gone: { level: 4, base: 9 } } });
    expect(s.toJSON().skills.gone).toEqual({ level: 4, base: 9 });
    done(s);
    expect(s.toJSON().skills.gone).toEqual({ level: 4, base: 9 });
  });
});

const docWith = (stats: Record<string, unknown>, device = "aaa"): SyncDoc => {
  const read = normaliseDoc({ ...emptyDoc(), device, progress: { stats } });
  if (!read.ok) throw new Error("bad");
  return read.doc;
};

describe("the sync merge of skill records (issue 224)", () => {
  const merge = (a: SyncDoc, b: SyncDoc) => mergeSaves(a, b, NOW);
  it("an old document with no skills reads as no records, and an old save loads in the game as before", () => {
    const old = docWith({ taskCounts: { guitar: 30 } });
    expect(old.progress.stats.skills).toEqual({});
    expect(level(new Stats(old.progress.stats))).toBe(4);
  });
  it("keeps the higher level and loads at it, with the merged counts", () => {
    const high = docWith({ taskCounts: { guitar: 25 }, skills: { guitar: { level: 4, base: 20 } } }, "aaa");
    const low = docWith({ taskCounts: { guitar: 9 }, skills: { guitar: { level: 2, base: 4 } } }, "bbb");
    for (const m of [merge(high, low), merge(low, high)]) {
      expect(m.progress.stats.skills.guitar).toEqual({ level: 4, base: 20 });
      expect(level(new Stats(m.progress.stats))).toBe(4);
    }
    expect(canon(merge(high, low))).toBe(canon(merge(low, high)));
  });
  it("a device without records (an older build) does not lower or raise the other's level", () => {
    const a = docWith({ taskCounts: { guitar: 500 }, skills: { guitar: { level: 6, base: 500 } } });
    const b = docWith({ taskCounts: { guitar: 520 } }, "bbb");
    const m = merge(a, b);
    expect(m.progress.stats.skills.guitar).toEqual({ level: 6, base: 500 });
    expect(m.progress.stats.taskCounts.guitar).toBe(520);
  });
  it("drops junk records, huge ids and __proto__, keeps a removed skill's record, and re-reads unchanged", () => {
    const d = docWith(JSON.parse(`{"taskCounts":{"guitar":3},"skills":{"gone":{"level":2,"base":1},"junk":7,"__proto__":{"level":3,"base":0},"${"x".repeat(80)}":{"level":2,"base":0},"guitar":{"level":1e300,"base":-4}}}`));
    expect(Object.keys(d.progress.stats.skills).sort()).toEqual(["gone", "guitar"]);
    expect(d.progress.stats.skills.guitar.level).toBe(1e300 > 0 ? Math.floor(1e300) : 0);
    expect(level(new Stats(d.progress.stats))).toBe(6); // held to the table on load
    const m = merge(d, docWith({}));
    const again = normaliseDoc(JSON.parse(JSON.stringify(m)));
    expect(again.ok && canon(again.doc)).toBe(canon(m));
  });
  it("is not lowered by a settle against a longer table", () => {
    const rec = settleSkill(guitar, { level: 6, base: null }, 100);
    expect(skillLevel(rec, guitar.levels)).toBe("groove");
  });
});
