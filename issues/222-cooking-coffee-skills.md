---
id: "222"
title: "Cooking and coffee skills"
short: "Cooking and coffee skills"
status: todo
owner: marc + claude
depends_on: ["218"]
summary: "Cooking and coffee get small nicer results as you do them: a garnish on the dinner, a line over the coffee."
kind: build
changelog: "Cooking and coffee now grow small skills with nicer little results."
---

## Goal
Stage 5 of the skills plan (docs/skills-research.md, issue E). Issue 216 (the plate and dishes flow) has merged.

## Acceptance criteria
- Table rows for cooking and for coffee (all coffee tasks); a small nicer result per level: a garnish variant on the dinner plate on the table (sprite variants; palette only; no text), a line when you drink the coffee; no gate and no extra points; Cook, Reheat and Eat dinner rules stay exactly as issue 216 left them.
- Tests; look at each variant in the dev server at 1x and 4x. Add lines to docs/text-review.md. Read docs/skills-research.md first (the relevant sections are named below), the guitar skill code and issue 114. Rules for every skill: it changes texture only (text, a nicer result, a small variant), never points, never a gate; no decay, no grades, no rankings, no 'next level' nags, nothing required. Standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; anything not seen in a browser is listed as unverified.

## Progress log
- 2026-11-29 (planner): filed on main from the skills research (issue 217, docs/skills-research.md; all its decisions are answered in issues/217-skills-research.md: the plant skill is BOTANY, the page is its own page on K, a skill shows after its first completion, name plus one plain line, no numbers).
