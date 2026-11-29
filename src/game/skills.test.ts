import { describe, expect, it } from "vitest";
import { GUITAR_SKILL, SKILLS } from "./config";
import { guitarSessions } from "./sound/guitar-skill";
import { skillCount, skillLevel } from "./skills";
import { TASKS } from "./tasks";

// The guitar skill as it was before issue 218, frozen here so the identity check cannot drift
// with the code under test (issue 114a: guitarSessions and skillLevel in sound/guitar-skill.ts).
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
const oldSessions = (taskCounts: Record<string, number>) => taskCounts["guitar"] ?? 0;

const guitar = SKILLS.find((s) => s.id === "guitar")!;

describe("guitar skill identity (issue 218)", () => {
  it("is a row of the table", () => {
    expect(guitar).toBeDefined();
    expect(guitar.levels.map((l) => l.from)).toEqual(OLD_FROM);
    expect(guitar.levels.map((l) => l.id)).toEqual(OLD_IDS);
    expect(guitar.accrues).toEqual({ kind: "tasks", ids: ["guitar"] });
  });
  it("gives the old level for every count from 0 to 100", () => {
    for (let n = 0; n <= 100; n++) {
      const counts = { guitar: n, other: 7 };
      expect(skillLevel(skillCount(guitar, counts), guitar.levels), `count ${n}`).toBe(oldLevel(oldSessions(counts)));
      expect(skillCount(guitar, counts)).toBe(n);
    }
  });
  it("behaves as before on junk", () => {
    for (const bad of [NaN, -5, -Infinity, Infinity, 3.9, 4.2, 54.99, 1e9, 2 ** 53]) {
      expect(skillLevel(bad, guitar.levels), String(bad)).toBe(oldLevel(bad));
    }
    expect(skillCount(guitar, {})).toBe(0);
    expect(skillLevel(skillCount(guitar, {}), guitar.levels)).toBe("notes");
  });
  it("keeps the guitar wrappers in step with the generic functions", () => {
    for (let n = 0; n <= 100; n++) expect(guitarSessions({ guitar: n })).toBe(skillCount(guitar, { guitar: n }));
  });
  it("shares the thresholds with GUITAR_SKILL", () => {
    expect(guitar.levels).toBe(GUITAR_SKILL.levels);
    expect(guitar.accrues.ids).toBe(GUITAR_SKILL.taskIds);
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
  it("has levels from 0 with strictly increasing thresholds and unique ids", () => {
    for (const s of SKILLS) {
      expect(s.levels[0].from).toBe(0);
      for (let i = 1; i < s.levels.length; i++) expect(s.levels[i].from, s.id).toBeGreaterThan(s.levels[i - 1].from);
      expect(new Set(s.levels.map((l) => l.id)).size).toBe(s.levels.length);
      for (const l of s.levels) expect(Number.isInteger(l.from)).toBe(true);
    }
  });
});

describe("skillCount and skillLevel", () => {
  const skill = { id: "t", name: "T", accrues: { kind: "tasks" as const, ids: ["a", "b"] }, levels: [{ id: "x", from: 0, name: "X" }, { id: "y", from: 3, name: "Y" }] };
  it("sums the listed ids and ignores the rest and missing ones", () => {
    expect(skillCount(skill, { a: 2, b: 5, c: 9 })).toBe(7);
    expect(skillCount(skill, { c: 9 })).toBe(0);
  });
  it("is monotonic in the count", () => {
    let last = -1;
    for (let n = 0; n < 200; n++) {
      const i = guitar.levels.findIndex((l) => l.id === skillLevel(n, guitar.levels));
      expect(i).toBeGreaterThanOrEqual(last);
      last = i;
    }
  });
  it("never throws on junk", () => {
    for (const bad of [NaN, -1, Infinity, -Infinity]) expect(() => skillLevel(bad, skill.levels)).not.toThrow();
    expect(skillLevel(3, skill.levels)).toBe("y");
  });
});
