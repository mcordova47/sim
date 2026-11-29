import { SKILLS, type Skill, type SkillLevel } from "./config";

// The skills table's pure functions (issue 218) and the progress model (issue 224, docs/skills-research.md,
// "Progress model"): no audio, no clock, no DOM. A skill saves `{ level, base }` and the level is read from that,
// never worked out again from the lifetime count, so a level added to the table later starts from the moment it
// appears. The count itself is still `stats.taskCounts` (no new counter).
export { SKILLS };

// What a skill saves. `level` is the number of levels reached, 1-based and never lower; `base` is the count when
// that level was reached (or when the next level first appeared), null at a ceiling.
export interface SkillRecord {
  level: number;
  base: number | null;
}

type Levelled = Pick<Skill, "levels" | "legacyFrom">;

// An id a record can be kept under: not empty, not long, and never the one that would reach the object's prototype.
const goodId = (id: string): boolean => id.length > 0 && id.length <= 64 && id !== "__proto__";
const whole = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);

export const skillById = (id: string): Skill | undefined => SKILLS.find((s) => s.id === id);

// A skill's count: the finished-task counts of the ids it lists, from `stats.taskCounts`.
export function skillCount(skill: Pick<Skill, "accrues">, taskCounts: Record<string, number>): number {
  return skill.accrues.ids.reduce((sum, id) => sum + (taskCounts[id] ?? 0), 0);
}

// A saved record as read: a whole level of 1 or more and a whole base, else not a record (null). Junk, negative
// and fractional values never throw. Not clamped to any table (a skill may have left it).
export function parseRecord(raw: unknown): SkillRecord | null {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.level !== "number" || !Number.isFinite(r.level) || r.level < 1) return null;
  const base = typeof r.base === "number" && Number.isFinite(r.base) && r.base >= 0 ? Math.floor(r.base) : null;
  return { level: Math.floor(r.level), base };
}

// Brings one skill's record up to date with its table and its count; the one place the level moves.
// - No record: a skill with `legacyFrom` gets the level its lifetime count had under the old rule, with the base at
//   that level's old threshold (so progress carries over); any other skill starts at level 1 with base 0.
// - The level is held to the table (a table that shrank cannot leave it past the top) and never goes down.
// - A level below the top with no base (the top was the ceiling until a level was added) gets the base `count`:
//   the new level starts from now, not from the history.
// - Each next level whose `more` has been done since the base is reached, and the base moves on by `more` (so
//   sessions done past one level count toward the next). At the top the base is null.
export function settleSkill(skill: Levelled, raw: unknown, count: number): SkillRecord {
  const n = whole(count);
  const levels = skill.levels;
  const top = levels.length;
  let rec = parseRecord(raw);
  if (!rec) {
    const legacy = skill.legacyFrom;
    if (legacy && legacy.length > 0) {
      const reached = Math.max(1, legacy.filter((from) => n >= from).length);
      rec = { level: reached, base: reached >= legacy.length ? null : legacy[reached - 1] };
    } else {
      rec = { level: 1, base: 0 };
    }
  }
  let level = Math.min(rec.level, top);
  let base = rec.base;
  while (level < top) {
    if (base === null || base > n) base = n;
    const need = Math.max(1, whole(levels[level].more));
    if (n - base < need) break;
    base += need;
    level++;
  }
  return { level, base: level >= top ? null : base };
}

// All records after the save is loaded or the counts change: every skill in the table that has a count or a
// record, and every record of a skill no longer in the table kept as it was (nothing is lost; at most `max`).
export function settleSkills(saved: unknown, taskCounts: Record<string, number>, max = 64): Record<string, SkillRecord> {
  const raw = typeof saved === "object" && saved !== null && !Array.isArray(saved) ? (saved as Record<string, unknown>) : {};
  const out: Record<string, SkillRecord> = {};
  for (const skill of SKILLS) {
    const count = skillCount(skill, taskCounts);
    if (count >= 1 || parseRecord(raw[skill.id])) out[skill.id] = settleSkill(skill, raw[skill.id], count);
  }
  for (const id of Object.keys(raw).sort()) {
    if (id in out || !goodId(id) || Object.keys(out).length >= max) continue;
    const kept = parseRecord(raw[id]);
    if (kept) out[id] = kept;
  }
  return out;
}

// The level a skill with no saved record would have at this count: what a first look gives (the old rule for a
// skill with `legacyFrom`). The guitar sound's plain-count wrapper uses it.
export const levelIdForCount = (count: number, skill: Levelled): string => skill.levels[settleSkill(skill, undefined, count).level - 1].id;

// The id of the level a record is at, and its 1-based number (held to the table; junk is level 1).
export function skillLevel<L extends Pick<SkillLevel, "id">>(record: SkillRecord | undefined, levels: readonly L[]): L["id"] {
  return levels[levelNumber(record, levels) - 1].id;
}
export function levelNumber(record: SkillRecord | undefined, levels: readonly unknown[]): number {
  return Math.min(Math.max(1, whole(record?.level)), levels.length);
}
export const levelCount = (levels: readonly unknown[]): number => levels.length;

// Progress toward the next level: sessions done since the base, and how many the next level asks for;
// null at the top.
export function skillProgress(record: SkillRecord, levels: readonly Pick<SkillLevel, "more">[], count: number): { done: number; needed: number } | null {
  const level = levelNumber(record, levels);
  if (level >= levels.length || record.base === null) return null;
  return { done: Math.max(0, whole(count) - record.base), needed: Math.max(1, whole(levels[level].more)) };
}

// Two devices' records, joined (the sync merge, issue 224): per skill the higher level; at the same level the one
// with more progress, which is a base (the count when the level began) over none, and of two bases the smaller (more
// done since). Never lowers a level, and it is commutative, associative and idempotent. Records of skills not in the
// table travel too. Junk is dropped, ids are in text order and the first `max` are kept.
export function mergeRecords(a: unknown, b: unknown, max = 64): Record<string, SkillRecord> {
  const read = (v: unknown): Record<string, SkillRecord> => {
    const out: Record<string, SkillRecord> = {};
    if (typeof v !== "object" || v === null || Array.isArray(v)) return out;
    for (const [id, raw] of Object.entries(v)) {
      const r = parseRecord(raw);
      if (r && goodId(id)) out[id] = r;
    }
    return out;
  };
  const left = read(a);
  const right = read(b);
  const ids = [...new Set([...Object.keys(left), ...Object.keys(right)])].sort().slice(0, max);
  const out: Record<string, SkillRecord> = {};
  for (const id of ids) {
    const x = left[id];
    const y = right[id];
    if (!x || !y) out[id] = { ...(x ?? y) };
    else if (x.level !== y.level) out[id] = { ...(x.level > y.level ? x : y) };
    else out[id] = { level: x.level, base: x.base === null ? y.base : y.base === null ? x.base : Math.min(x.base, y.base) };
  }
  return out;
}
