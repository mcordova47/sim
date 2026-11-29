import { SKILLS } from "../skills";
import type { SkillLevel } from "../config";

// Dev shortcut (issue 219): `?skills=guitar:12` sets a skill's finished-task count (so the skills page and the guitar's
// level can be looked at without playing to them); `?skills=guitar:12,other:3` for several. The count goes on the
// skill's first task id. Unknown skills and bad counts are ignored. Only used in the dev server (main.ts); a built game
// does not read it. Returns task id -> count.
export function skillsFromSearch(search: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const pair of (new URLSearchParams(search).get("skills") ?? "").split(",")) {
    const [id, value] = pair.split(":").map((x) => x.trim());
    const skill = SKILLS.find((s) => s.id === id);
    const n = Number(value);
    if (skill && value !== "" && Number.isFinite(n) && n >= 0) out[skill.accrues.ids[0]] = Math.floor(n);
  }
  return out;
}

// Dev shortcut (issue 224): `?skilladd=guitar` adds a seventh level (FINGERSTYLE, 8 more sessions) to that skill's
// table for the visit, to see a level added later start from now: first `?skills=guitar:100`, then load
// `?skilladd=guitar` (the page shows 6/7 with the level unchanged), then `?skilladd=guitar&skills=guitar:108` for 7/7.
// It plays like the level before it. Only used in the dev server (main.ts) before the save is read; a built game does
// not read it. Returns the ids it added a level to.
export function skillAddFromSearch(search: string): string[] {
  const added: string[] = [];
  for (const id of (new URLSearchParams(search).get("skilladd") ?? "").split(",")) {
    const skill = SKILLS.find((s) => s.id === id.trim());
    if (!skill) continue;
    const last = skill.levels[skill.levels.length - 1];
    (skill.levels as SkillLevel[]).push({ ...last, id: `${skill.id}-dev-added`, more: 8, name: "A LEVEL ADDED LATER", line: "THIS LEVEL WAS ADDED AFTER THE REST." });
    added.push(skill.id);
  }
  return added;
}
