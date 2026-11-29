---
id: "219"
title: "A skills page on the pause screen"
short: "Skills page"
status: in-progress
owner: marc + claude
depends_on: ["218"]
summary: "A calm pause page on K listing each started skill with a plain line for what it is like now: no numbers, bars or ranks."
kind: build
changelog: "The pause screen gets a skills page, listing the skills you have started."
---

## Goal
Stage 2 of the skills plan (docs/skills-research.md sections 4 and 7, issue B; decisions d3 to d5 of issue 217).

## Acceptance criteria
- A pause page on K: SKILLS (its own page; the same way THINGS and OUTFITS are reached and left; keyboard, touch and the page buttons all reach it). Desktop 320x192: shorten the hint `T: TRANSFER SAVE` to `T: TRANSFER` to make room for `K: SKILLS` (check the widths and the hint-line paging rules); phone: the touch button grid is exactly full, so use five rows of smaller (about 14 px) buttons per the research note; say how the phone layout draws (the pause page is drawn at 320x192 even on a phone: check which layout applies) and verify the hit areas.
- Each started skill is listed with its name and one plain line for what it is like now (no numbers, no dots, no bars, no ranks, no next-level text); a skill is hidden until its first completion (no empty or ??? rows); a cursor and a footer line in the style of THINGS; reduced motion needs nothing (static).
- Tests: nothing overflows with one skill and with the most the table can hold; taps and pictures agree; the hint line still fits; the pause screen's other pages unchanged. Look at it at 1x on 320x192 and the narrow view and say what you saw. Close the 'pause-screen skill line' idea in docs/ideas.md. Read docs/skills-research.md first (the relevant sections are named below), the guitar skill code and issue 114. Rules for every skill: it changes texture only (text, a nicer result, a small variant), never points, never a gate; no decay, no grades, no rankings, no 'next level' nags, nothing required. Standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; anything not seen in a browser is listed as unverified.

## Progress log
- 2026-11-29 (planner): filed on main from the skills research (issue 217, docs/skills-research.md; all its decisions are answered in issues/217-skills-research.md: the plant skill is BOTANY, the page is its own page on K, a skill shows after its first completion, name plus one plain line, no numbers).
- 2026-11-29 (agent): started in worktree sim-worktrees/219-skills-page. Plan: `SkillLevel.line` (a plain description of the current level, guitar's six written), `UI.skillsKey` K, `skills-draw.ts` (layout, rows, hint, buttons, draw; desktop one-line rows, narrow two-line rows), a SKILLS branch in `feature.ts` (key, view, taps, draw), the pause hint `T: TRANSFER` plus `K: SKILLS`, the touch grid as five rows of 14 px buttons (page header and rows shift down by 8), a dev-only `?skills=guitar:12` shortcut (no existing way to set task counts), tests, docs/text-review.md and the ideas entry closed.
