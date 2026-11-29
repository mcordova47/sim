import { SKILLS } from "../skills";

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
