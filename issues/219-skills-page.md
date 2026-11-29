---
id: "219"
title: "A skills page on the pause screen"
short: "Skills page"
status: todo
owner: marc + claude
depends_on: ["218"]
summary: "A calm pause page on K listing each started skill with a plain line for what it is like now: no numbers, bars or ranks."
kind: build
changelog: "The pause screen gets a skills page, listing the skills you have started."
decisions:
  - id: d1
    who: marc
    q: "What does a skills row show: the skill's own level name (the guitar's wry one) with a plain line in the footer, or the plain line only?"
    options:
      - "the level name in the row and the plain line in the footer"
      - "the plain line only"
    recommendation: "the level name in the row and the plain line in the footer"
    status: answered
    answer: "the level name in the row and the plain line in the footer"
    by: planner
    on: 2026-11-29
  - id: d2
    who: marc
    q: "What does an empty skills page say?"
    options:
      - "NOTHING YET."
      - "nothing"
    recommendation: "NOTHING YET."
    status: answered
    answer: "NOTHING YET."
    by: planner
    on: 2026-11-29
  - id: d3
    who: marc
    q: "On the phone grid, leave the empty cell right of SKILLS or make SKILLS full width?"
    options:
      - "leave the empty cell"
      - "make SKILLS full width"
    recommendation: "leave the empty cell"
    status: answered
    answer: "leave the empty cell"
    by: planner
    on: 2026-11-29
  - id: d4
    who: marc
    q: "Marc: show a numeric level too (current/ceiling, like 3/6) on the skills page; this overrides the earlier no-numbers choice (issue 217, d5). Where does it go?"
    options:
      - "in the row next to the skill name and in the footer (for example GUITAR 3/6)"
      - "only in the footer"
    recommendation: "in the row next to the skill name and in the footer (for example GUITAR 3/6)"
    status: answered
    answer: "numeric level as current/ceiling (like 3/6): Marc wants it shown; the agent picks the exact place in the row and footer that fits and reads at 320x192 and on the phone"
    by: marc
    on: 2026-11-29
needs: [{who: marc, kind: try, why: "See the skills page: cd ~/Dev/repos/mcordova47/sim-worktrees/219-skills-page && npm run dev, open /?skills=guitar:12, press L then K (touch: add ?touch=1, tap PAUSE then SKILLS, BACK to return); try guitar:4, 10, 20, 35, 55 for other levels; are the 14 px phone buttons comfortable?", since: 2026-11-29}]
---

## Goal
Stage 2 of the skills plan (docs/skills-research.md sections 4 and 7, issue B; decisions d3 to d5 of issue 217).

## Acceptance criteria
- A pause page on K: SKILLS (its own page; the same way THINGS and OUTFITS are reached and left; keyboard, touch and the page buttons all reach it). Desktop 320x192: shorten the hint `T: TRANSFER SAVE` to `T: TRANSFER` to make room for `K: SKILLS` (check the widths and the hint-line paging rules); phone: the touch button grid is exactly full, so use five rows of smaller (about 14 px) buttons per the research note; say how the phone layout draws (the pause page is drawn at 320x192 even on a phone: check which layout applies) and verify the hit areas.
- Each started skill is listed with its name and one plain line for what it is like now (no numbers, no dots, no bars, no ranks, no next-level text); a skill is hidden until its first completion (no empty or ??? rows); a cursor and a footer line in the style of THINGS; reduced motion needs nothing (static).
- Tests: nothing overflows with one skill and with the most the table can hold; taps and pictures agree; the hint line still fits; the pause screen's other pages unchanged. Look at it at 1x on 320x192 and the narrow view and say what you saw. Close the 'pause-screen skill line' idea in docs/ideas.md. Read docs/skills-research.md first (the relevant sections are named below), the guitar skill code and issue 114. Rules for every skill: it changes texture only (text, a nicer result, a small variant), never points, never a gate; no decay, no grades, no rankings, no 'next level' nags, nothing required. Standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; anything not seen in a browser is listed as unverified.

## Progress log
- 2026-11-29 (planner): filed on main from the skills research (issue 217, docs/skills-research.md; all its decisions are answered in issues/217-skills-research.md: the plant skill is BOTANY, the page is its own page on K, a skill shows after its first completion, name plus one plain line, no numbers).
