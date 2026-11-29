---
id: "219"
title: "A skills page on the pause screen"
short: "Skills page"
status: review
owner: marc + claude
depends_on: ["218"]
summary: "A calm pause page on K listing each started skill with a plain line for what it is like now: no numbers, bars or ranks."
kind: build
unverified:
  - "Nothing was seen in a real browser or on a phone; the pages were drawn with the repo's software canvas at 1x and at 3x, and the touch tests check the rectangles."
  - "Whether 14 px buttons are comfortable under a finger on a real phone."
needs:
  - {who: marc, kind: try, why: "Try 14 px pause buttons on a phone, and look at the SKILLS page with ?skills=guitar:12", since: 2026-11-29}
decisions:
  - id: d1
    who: marc
    q: "A row shows the skill's name and the level's own name (the guitar's wry names), and the footer shows a plain line about what the level does. Is that right?"
    options:
      - "yes: the row has the wry level name, the footer the plain line"
      - "the row shows the plain line instead, and the wry names go"
    recommendation: "yes: the row has the wry level name, the footer the plain line"
    status: open
  - id: d2
    who: marc
    q: "What should the SKILLS page say before any skill is started?"
    options:
      - "a quiet line: NOTHING YET."
      - "nothing at all, just the title"
    recommendation: "a quiet line: NOTHING YET."
    status: open
  - id: d3
    who: marc
    q: "On the phone grid the cell right of SKILLS is empty (nine buttons in ten cells). Leave it empty?"
    options:
      - "leave it empty (room for a later page)"
      - "make SKILLS full width"
    recommendation: "leave it empty (room for a later page)"
    status: open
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
- 2026-11-29 (agent): built, status review. Files: src/game/achievements/skills-draw.ts (new: layout, rows, hint, buttons, draw), skills-dev.ts (new: `?skills=`), skills-page.test.ts (new), feature.ts (a `"skills"` page: key, view, taps, draw, `devSetTaskCounts`), draw.ts (hint `T: TRANSFER`, `K: SKILLS`, `SKILLS` touch button, `listButtonH` 14, `pageTop` 97, `rowsTop` 110), stats.ts (`setTaskCount`, dev only), config.ts (`ACHIEVEMENTS_UI.skillsKey`, `SkillLevel.line`, the guitar's six lines), features.ts and main.ts (the dev call), scripts/check-dist.mjs (`skills` and `skillsFromSearch` must be absent from a build), docs (skills-research.md 'What issue 219 built', text-review.md section, ideas.md entry closed), and the existing pause tests plus golden/pause-26.json (only the hint line moved). Level lines: written, font-safe, no digits, in docs/text-review.md. The pause screen is drawn at 320 x 192 on a phone too, so that layout is what a player sees; the 224 x 208 two-line layout exists and is tested. Seen at 1x (software canvas, enlarged 3x to look): the desktop list with the five hints, the phone list with five rows of 14 px buttons, the page with one skill, an empty page, 20 skills scrolling, the narrow two-line page. Checks: `npx tsc --noEmit`, `npm test` (199 files, 4637 passed), `npm run build`, `npm run sprites` (git clean), `check:dist`, `npm run issues:check -- --validate`. Open decisions d1 to d3 recorded above with recommended defaults. Not seen in a browser; 14 px buttons untried on a phone.
