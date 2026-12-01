---
id: "259"
title: "Drawing generator and the sketchbook store"
short: "Drawing generator"
status: todo
owner: marc + claude
depends_on: []
summary: "A seeded, palette-only drawing generator and a tiny saved sketchbook of drawings, as pure code with tests and no chang"
kind: build
changelog: none
decisions:
  - id: d1
    who: marc
    q: "The new plain snake (no mock-up; an orange, green or teal snake with two bends and a tongue; the reviewer found it a little thin with a small head). Fine?"
    options:
      - "yes"
      - "redraw it (say how)"
    recommendation: "yes"
    status: answered
    answer: "yes"
    by: planner
    on: 2026-12-01
  - id: d2
    who: marc
    q: "Leave the version out of a saved mark when it is 1 (keeps the save smaller)?"
    options:
      - "yes"
      - "always write it"
    recommendation: "yes"
    status: answered
    answer: "yes"
    by: planner
    on: 2026-12-01
  - id: d3
    who: marc
    q: "Refuse levels outside 1 to 6 instead of clamping them?"
    options:
      - "refuse"
      - "clamp"
    recommendation: "refuse"
    status: answered
    answer: "refuse"
    by: planner
    on: 2026-12-01
needs: [{who: marc, kind: try, why: "Look at the drawing samples: cd ~/Dev/repos/mcordova47/sim-worktrees/259-drawing-generator && npm run tools -- drawing-lab (a lab page with seed, scale and subject controls) and npm run tools -- drawings ~/drawing-samples 6 (PNG sheets; open 02-snake-plain-levels-1-to-6.png for the new plain snake); compare with the mock-ups in docs/drawing-mockups/", since: 2026-12-01}]
---

## Goal
Part of the ART skill and drawing plan (docs/drawing-design.md, issues 256 and 258). Marc's answers (issue 256): d2 a calm draw-in (pick a subject, the page draws itself, a card shows it); d3 you draw at THE DESK (the note's draft said the dining table: use the desk, the standing desk where the typing and journal tasks are, and say where the player stands); d4 the fridge from ART level 2 for any drawing, frames for a drawing made at level 4 or later; d5 frames are a FREE UNLOCK at ART level 4 (not a gift or an encounter item: reaching level 4 gives you frame items); d6 no selling or giving for now; d7 the skill is ART (issue 258: drawing is the first medium; painting and sculpting may come later; one skill and one set of levels, later mediums as tasks its levels unlock). The skill starts at level 1 from the moment it ships and never counts old history (issue 253). Quiet collecting: nothing required, no scarcity, no grades.

## Scope (from section 10 of the note, adjusted for the answers above)
port docs/drawing-mockups/drawing-gen.mjs to src/game/drawing/ as TypeScript: draw(subject, seed, level, size), no Math.sin (integer noise or a table), a version number, nine subjects (the snake with its one-in-six lump chosen by the seed), a medium in the entry point (`make(medium, ...)`, drawing the only one), three sizes; a golden test of a few seeds; tests for repeatability, palette-only and "every level adds something"; the optional `works` save field (`works: { book }`, marks {s,k,l,n,m?} capped at 12, tolerant load, sync merge as a union, left out when empty); a dev-only sample page. No task, no skill, no UI.

## Acceptance criteria
- Read docs/drawing-design.md first (the sections named in the scope) and the mock-ups in docs/drawing-mockups/. Tests as the note lists; the viewing requirement: look at everything you draw or change in the dev server at 1x and 4x, wide and narrow, and say plainly what you saw; a fresh reviewer too; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); no readable text; palette only; unverified items listed.

## Progress log
- 2026-11-30 (planner): filed on main from the drawing design (issues 256 and 258) after Marc's answers.
