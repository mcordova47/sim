---
id: "223"
title: "Writing skill: a journal entry (design first)"
short: "Writing skill design"
status: todo
owner: marc + claude
depends_on: ["218"]
summary: "Write in journal ends with a short entry, longer and more specific the more you have written; design first."
kind: design
changelog: none
---

## Goal
Stage 6 of the skills plan (docs/skills-research.md, issue F). The journal task has no activity today (`tasks.ts`: a 5 second timed task with a book in hand and +6 mood).

## Acceptance criteria
- A design note (docs/writing-skill-design.md, self-contained) for what the entry is (text only, ends the task as one dialog page), what it needs from Marc (the voice and the lines: ask him for the content; no real people or brands; nothing that reads as a diary of Marc's real life), whether entries are kept (a journal you can reread: where, and the save and sync cost) or shown once, how length and specificity grow with the skill, mockups, staged plan with sizes, and open decisions with a recommended default each (asked one at a time in the issue file via `npm run issues -- ask`). No code. A fresh reviewer checks it against the code. Read docs/skills-research.md first (the relevant sections are named below), the guitar skill code and issue 114. Rules for every skill: it changes texture only (text, a nicer result, a small variant), never points, never a gate; no decay, no grades, no rankings, no 'next level' nags, nothing required. Standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; anything not seen in a browser is listed as unverified.

## Progress log
- 2026-11-29 (planner): filed on main from the skills research (issue 217, docs/skills-research.md; all its decisions are answered in issues/217-skills-research.md: the plant skill is BOTANY, the page is its own page on K, a skill shows after its first completion, name plus one plain line, no numbers).
