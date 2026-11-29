---
id: "217"
title: "Research: a skills system and a skills page"
short: "Skills research"
status: in-progress
owner: marc + claude
depends_on: []
summary: "Look into skills beyond the guitar (a plant skill, others) and a skills page, enough to file the build issues."
kind: research
changelog: none
---

## Goal
Marc (2026-11-29): another idea is skills. There is already a guitar skill (issue 114); there could be others, like a plant skill (gardening, "or is there a better word?") and a skills page. Marc asked for an agent to look into this enough to file an issue.

## Acceptance criteria
- A note, docs/skills-research.md, self-contained (Marc sometimes works without Claude), covering: (1) how the guitar skill works today (issue 114, `issues/114-guitar-skill.md`, the code, how skill is gained and shown, the pause-screen skill line idea in docs/ideas.md 'Guitar: a pause-screen skill line', the notes game, saves and sync); (2) what other skills the game's activities could support, grounded in the tasks that exist (tasks.ts and the activities: typing/work, writing in the journal, notes game, track making, cooking and coffee, plants and the pots, dishes, exercise if any, reading, photography if any): for each, what the practice is, what improves with skill (never the points, never a gate: better outcomes that are gentle, like faster, fancier text, a nicer result, a new variant, a note), and what a level means; a better word than "gardening" for the plant skill if there is one (plant care, green thumb: the 'Green Thumb' achievement exists) and the naming for each skill (plain words); (3) the skills page: where it goes in the pause screen (the pause pages today: list, THINGS, OUTFITS, SYNC, TRANSFER; the hint line and paging rules; the 320x192 and phone layouts), what it shows (a calm list of skills with a level word or small meter, no pressure, no grades, no 'next level in...' nags, no ranking), reduced motion, how it reads at 1x; (4) the model: one data-driven skill table (id, name, how practice accrues: per task done, per time, per item), levels as thresholds in data, state in the save (compact), sync merge (monotonic max), saves from before; how existing guitar skill maps in without losing progress; tests; (5) the quiet-collecting rule and Marc's standing preferences: nothing required, no scarcity, no 'better items' hierarchy, no decay or loss of skill from not playing; (6) a staged build plan with sizes (for example stage 1 the skills table and the page with the guitar skill moved in, stage 2 the plant skill, stage 3 others) and the issues to file (a title, summary, size and dependency each, ready to paste), plus open decisions with a recommended default each (put them in the issue file with `npm run issues -- ask`, not in chat); a short list of what to ask Marc first.
- No game code changes. A fresh reviewer checks the claims about the code against the code and that every constraint is met. Standard checks pass (`npm run issues:check -- --validate`).

## Progress log
- 2026-11-29 (planner): filed on main from Marc's idea and started.
- 2026-11-29 (agent): started in worktree sim-worktrees/217-skills-research. Reading the guitar skill code, tasks, stats, sync merge and the pause pages, then writing docs/skills-research.md and putting the open decisions in this file.
