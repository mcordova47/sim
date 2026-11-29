---
id: "218"
title: "Skills table, with the guitar skill moved in"
short: "Skills table"
status: review
owner: marc + claude
depends_on: []
summary: "One data table of skills that the guitar skill is read through, with no change to the save or to what anyone hears."
kind: build
changelog: none
unverified:
  - "Nothing was heard or seen in a browser; the sound is unchanged by construction (same levels, same thresholds), checked only by tests."
---

## Goal
Stage 1 of the skills plan (docs/skills-research.md sections 2, 6 and 7, issue A).

## Acceptance criteria
- A skills data table (id, plain name, which task ids count toward it, level thresholds); generic `skillCount` and `skillLevel`; the sound feature and the guitar skill (`GUITAR_SKILL`, thresholds 0/4/10/20/35/55) read through it with no change to the save, the sync merge or what anyone hears.
- Tests: table validation (every counted task id exists and is counted once; thresholds increase), and guitar identity: the new level equals the old level for counts 0 to 100 (and junk input behaves as before).
- No UI, no new save fields, no sync change. Docs: a 'What issue 218 built' in docs/decor.md or the skills note (say where). Read docs/skills-research.md first (the relevant sections are named below), the guitar skill code and issue 114. Rules for every skill: it changes texture only (text, a nicer result, a small variant), never points, never a gate; no decay, no grades, no rankings, no 'next level' nags, nothing required. Standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; anything not seen in a browser is listed as unverified.

## Progress log
- 2026-11-29 (planner): filed on main from the skills research (issue 217, docs/skills-research.md; all its decisions are answered in issues/217-skills-research.md: the plant skill is BOTANY, the page is its own page on K, a skill shows after its first completion, name plus one plain line, no numbers).
- 2026-11-29 (agent): started in worktree sim-worktrees/218-skills-table. Plan: identity test first (frozen copy of the old guitarSessions and skillLevel, counts 0 to 100 and junk), then `SKILLS` in config.ts (guitar row reusing GUITAR_SKILL.taskIds and levels, so one source), generic `skillCount` and `skillLevel` in src/game/skills.ts, features.ts and the sound feature read through them. No UI, save or sync change.
- 2026-11-29 (agent): built, status review. Identity test written first (src/game/skills.test.ts, a frozen copy of the old guitarSessions and skillLevel): new level equals old for counts 0 to 100 and for junk (NaN, negatives, infinity, fractions, huge). Files: src/game/config.ts (`SKILLS`, `Skill`, `SkillLevel`; guitar row reuses GUITAR_SKILL.taskIds and levels), src/game/skills.ts (`skillCount`, `skillLevel`, `skillById`), src/game/features.ts (feeds the sound feature through `skillCount`), src/game/sound/guitar-skill.ts (`skillLevel` and `guitarSessions` now wrap the generic ones; behaviour identical), docs/skills-research.md ('What issue 218 built'). Checks: `npx tsc --noEmit`, `npm test` (198 files, 4609 pass), `npm run build`, `npm run sprites` (git clean), `check:dist`. No UI, save, stats or sync file touched.
