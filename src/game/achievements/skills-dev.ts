import { SKILLS } from "../skills";
import { ACHIEVEMENTS_UI as UI, type SkillLevel } from "../config";
import type { KeyValueStorage } from "./progress";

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

// Dev shortcut (issue 253): `?skillrecord=botany:6:0` writes an OLD-shaped record (level 6, base 0, no epoch) into the
// saved game before the game reads it, as a save made before the reset would have: the first load then resets
// botany to level 1 (base at its count then). `botany:6` leaves the base null. Several: `botany:6:0,guitar:3:0`.
// Returns the pairs it wrote as `id:level`. Only used in the dev server (main.ts); a built game does not read it.
export function skillRecordFromSearch(search: string, storage: KeyValueStorage | null): string[] {
  const wrote: string[] = [];
  if (!storage) return wrote;
  const pairs: { id: string; level: number; base: number | null }[] = [];
  for (const part of (new URLSearchParams(search).get("skillrecord") ?? "").split(",")) {
    const [id, level, base] = part.split(":").map((x) => x.trim());
    const skill = SKILLS.find((s) => s.id === id);
    const l = Number(level);
    const b = base === undefined || base === "" ? null : Number(base);
    if (!skill || level === "" || !Number.isFinite(l) || l < 1 || (b !== null && !(Number.isFinite(b) && b >= 0))) continue;
    pairs.push({ id: skill.id, level: Math.floor(l), base: b === null ? null : Math.floor(b) });
  }
  if (pairs.length === 0) return wrote;
  try {
    const text = storage.getItem(UI.storageKey);
    const raw: unknown = text ? JSON.parse(text) : null;
    const save: Record<string, unknown> = typeof raw === "object" && raw !== null && !Array.isArray(raw) && (raw as Record<string, unknown>).version === 1 ? (raw as Record<string, unknown>) : { version: 1, unlocked: [], world: null };
    const stats: Record<string, unknown> = typeof save.stats === "object" && save.stats !== null && !Array.isArray(save.stats) ? (save.stats as Record<string, unknown>) : {};
    const skills: Record<string, unknown> = typeof stats.skills === "object" && stats.skills !== null && !Array.isArray(stats.skills) ? (stats.skills as Record<string, unknown>) : {};
    for (const p of pairs) {
      skills[p.id] = { level: p.level, base: p.base };
      wrote.push(`${p.id}:${p.level}`);
    }
    storage.setItem(UI.storageKey, JSON.stringify({ ...save, stats: { ...stats, skills } }));
  } catch {
    return [];
  }
  return wrote;
}
