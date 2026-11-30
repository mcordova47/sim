import { SCORING } from "../config";
import { SKILLS, settleSkills, type SkillRecord } from "../skills";

// A skill that went up a level because of one finished task (issue 254).
export interface SkillLevelUp {
  skill: string;
  from: number;
  to: number;
}

// The numbers achievements are judged on. They are lifetime stats: they carry
// over between visits (see progress.ts). Plain data in, plain data out, so it
// is easy to test and to save.
export interface StatsData {
  // How many times each task has been completed, by task id.
  taskCounts: Record<string, number>;
  totalPoints: number;
  // The longest variety chain, and the most points from one task.
  bestChain: number;
  bestAward: number;
  // The highest running score reached in one visit.
  bestScore: number;
  steps: number;
  bumps: number;
  // Tasks backed out of.
  cancelled: number;
  // Completions that paid only the minimum because of repeats.
  minAwards: number;
  // Ids of the rooms the player has walked into.
  rooms: string[];
  // Seconds the game has been running, in total.
  playSeconds: number;
  // Each skill's saved progress, by skill id (issue 224): the level reached and the count when it was reached.
  // Optional on disk: a save from before has none, and loads as the levels it already had.
  skills: Record<string, SkillRecord>;
}

// The stats that are single numbers, which a condition can name.
export type NumberStat = Exclude<keyof StatsData, "taskCounts" | "rooms" | "skills"> | "completions" | "roomsVisited";

export const emptyStats = (): StatsData => ({
  taskCounts: {},
  totalPoints: 0,
  bestChain: 0,
  bestAward: 0,
  bestScore: 0,
  steps: 0,
  bumps: 0,
  cancelled: 0,
  minAwards: 0,
  rooms: [],
  playSeconds: 0,
  skills: {},
});

const count = (value: unknown): number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;

export class Stats {
  private data: StatsData = emptyStats();

  constructor(saved?: unknown) {
    if (saved !== undefined) this.load(saved);
  }

  // Takes saved data, keeping what is usable and defaulting the rest, so a
  // save from an older version or a damaged one never throws.
  load(saved: unknown): void {
    const next = emptyStats();
    if (typeof saved === "object" && saved !== null) {
      const s = saved as Record<string, unknown>;
      for (const key of ["totalPoints", "bestChain", "bestAward", "bestScore", "steps", "bumps", "cancelled", "minAwards"] as const) {
        next[key] = count(s[key]);
      }
      next.playSeconds = typeof s.playSeconds === "number" && Number.isFinite(s.playSeconds) && s.playSeconds >= 0 ? s.playSeconds : 0;
      if (typeof s.taskCounts === "object" && s.taskCounts !== null && !Array.isArray(s.taskCounts)) {
        for (const [id, n] of Object.entries(s.taskCounts)) {
          const c = count(n);
          if (c > 0) next.taskCounts[id] = c;
        }
      }
      if (Array.isArray(s.rooms)) next.rooms = [...new Set(s.rooms.filter((r): r is string => typeof r === "string"))];
    }
    next.skills = settleSkills(typeof saved === "object" && saved !== null ? (saved as Record<string, unknown>).skills : undefined, next.taskCounts);
    this.data = next;
  }

  // Brings the skills' levels up to the counts (they only go up).
  private settle(touch?: string): void {
    this.data.skills = settleSkills(this.data.skills, this.data.taskCounts, undefined, touch);
  }

  reset(): void {
    this.data = emptyStats();
  }

  // A copy of the data, for saving.
  toJSON(): StatsData {
    return { ...this.data, taskCounts: { ...this.data.taskCounts }, rooms: [...this.data.rooms], skills: Object.fromEntries(Object.entries(this.data.skills).map(([id, r]) => [id, { ...r }])) };
  }

  // Returns the skills whose level this one task raised (issue 254), each once, with the level it came from and the
  // level it reached (so a task that crosses several says the last only). The "from" is read after the first settle,
  // which is where a catch-up (a legacy skill's first look, an epoch reset, a table change) happens, so only what this
  // task earned is reported; a skill's first session (level 1) is not a level-up.
  completed(task: { id: string }, award: { points: number; repeatFactor: number; chain: number }, score: number): SkillLevelUp[] {
    const d = this.data;
    this.settle(task.id); // before the count moves, so a skill's first session is counted
    const before = Object.fromEntries(Object.entries(d.skills).map(([id, r]) => [id, r.level]));
    d.taskCounts[task.id] = (d.taskCounts[task.id] ?? 0) + 1;
    this.settle();
    const ups: SkillLevelUp[] = [];
    for (const skill of SKILLS) {
      const from = before[skill.id];
      const to = d.skills[skill.id]?.level;
      if (from !== undefined && to !== undefined && to > from) ups.push({ skill: skill.id, from, to: Math.min(to, skill.levels.length) });
    }
    d.totalPoints += award.points;
    d.bestChain = Math.max(d.bestChain, award.chain);
    d.bestAward = Math.max(d.bestAward, award.points);
    d.bestScore = Math.max(d.bestScore, score);
    if (award.repeatFactor < 1 && award.points <= SCORING.minPoints) d.minAwards++;
    return ups;
  }

  cancel(): void {
    this.data.cancelled++;
  }

  stepped(): void {
    this.data.steps++;
  }

  bumped(): void {
    this.data.bumps++;
  }

  visited(room: string): void {
    if (!this.data.rooms.includes(room)) this.data.rooms.push(room);
  }

  played(seconds: number): void {
    if (seconds > 0 && Number.isFinite(seconds)) this.data.playSeconds += seconds;
  }

  // Dev only (issue 219, `?skills=`): sets one task's count; nothing else changes.
  setTaskCount(id: string, n: number): void {
    this.settle(id); // a skill with no record starts from the count it had, so the dev count moves its level
    if (n > 0) this.data.taskCounts[id] = count(n);
    else delete this.data.taskCounts[id];
    this.settle();
  }

  // One skill's saved record (issue 220: the game asks BOTANY's level each frame, so this does not copy the whole save).
  skillRecord(id: string): SkillRecord | undefined {
    return this.data.skills[id];
  }

  taskCount(id: string): number {
    return this.data.taskCounts[id] ?? 0;
  }

  get completions(): number {
    return Object.values(this.data.taskCounts).reduce((a, b) => a + b, 0);
  }

  number(stat: NumberStat): number {
    if (stat === "completions") return this.completions;
    if (stat === "roomsVisited") return this.data.rooms.length;
    return this.data[stat];
  }
}
