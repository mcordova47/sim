---
id: "218"
title: "Skills table, with the guitar skill moved in"
short: "Skills table"
status: todo
owner: marc + claude
depends_on: []
summary: "One data table of skills that the guitar skill is read through, with no change to the save or to what anyone hears."
kind: build
changelog: none
needs: [{who: marc, kind: try, why: "Confirm the guitar skill is unchanged: cd ~/Dev/repos/mcordova47/sim-worktrees/218-skills-table && npx vitest run src/game/skills.test.ts src/game/sound/guitar-skill.test.ts (optionally npm run dev and ?guitarskill=2 by ear)", since: 2026-11-29}]
---

## Goal
Stage 1 of the skills plan (docs/skills-research.md sections 2, 6 and 7, issue A).

## Acceptance criteria
- A skills data table (id, plain name, which task ids count toward it, level thresholds); generic `skillCount` and `skillLevel`; the sound feature and the guitar skill (`GUITAR_SKILL`, thresholds 0/4/10/20/35/55) read through it with no change to the save, the sync merge or what anyone hears.
- Tests: table validation (every counted task id exists and is counted once; thresholds increase), and guitar identity: the new level equals the old level for counts 0 to 100 (and junk input behaves as before).
- No UI, no new save fields, no sync change. Docs: a 'What issue 218 built' in docs/decor.md or the skills note (say where). Read docs/skills-research.md first (the relevant sections are named below), the guitar skill code and issue 114. Rules for every skill: it changes texture only (text, a nicer result, a small variant), never points, never a gate; no decay, no grades, no rankings, no 'next level' nags, nothing required. Standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; anything not seen in a browser is listed as unverified.

## Progress log
- 2026-11-29 (planner): filed on main from the skills research (issue 217, docs/skills-research.md; all its decisions are answered in issues/217-skills-research.md: the plant skill is BOTANY, the page is its own page on K, a skill shows after its first completion, name plus one plain line, no numbers).
