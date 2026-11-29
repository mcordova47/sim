import { SKILLS, type Skill, type SkillLevel } from "./config";

// The skills table's pure functions (issue 218): no audio, no clock, no DOM, no save.
export { SKILLS };

export const skillById = (id: string): Skill | undefined => SKILLS.find((s) => s.id === id);

// A skill's count: the finished-task counts of the ids it lists, from `stats.taskCounts`.
export function skillCount(skill: Pick<Skill, "accrues">, taskCounts: Record<string, number>): number {
  return skill.accrues.ids.reduce((sum, id) => sum + (taskCounts[id] ?? 0), 0);
}

// The id of the highest level whose `from` is at most `count` (junk counts as none).
export function skillLevel<L extends Pick<SkillLevel, "id" | "from">>(count: number, levels: readonly L[]): L["id"] {
  const n = Number.isFinite(count) ? Math.floor(count) : 0;
  let found = levels[0].id;
  for (const level of levels) if (n >= level.from) found = level.id;
  return found;
}
