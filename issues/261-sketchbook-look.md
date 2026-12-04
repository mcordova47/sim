---
id: "261"
title: "Look through the sketchbook"
short: "Sketchbook look"
status: todo
owner: marc + claude
depends_on: ["260"]
summary: "A quiet look at the table through the last twelve drawings, with a way to throw one away."
kind: build
changelog: "You can look back through your last drawings and toss one."
decisions:
  - id: d7
    who: marc
    q: "How many drawings should the sketchbook keep?"
    options:
      - "48"
      - "every drawing ever made"
      - "12 as first designed"
    recommendation: "48"
    status: answered
    answer: "12 as first designed; browsing a long book gets annoying. Marc also asked whether the storage could be smaller (one master seed and deterministic seeds); the planner answer is no, not worth it: a drawing is about 40 bytes and 12 of them are under 500 bytes, far below the sync limit"
    by: marc
    on: 2026-12-03
  - id: d9
    who: marc
    q: "Closing the Draw card before the 6-second reveal ends keeps nothing. Keep that?"
    options:
      - "keep as now (backing out discards it)"
      - "always keep a started drawing"
    recommendation: "always keep a started drawing"
    status: answered
    answer: "keep as now (backing out discards it)"
    by: marc
    on: 2026-12-03
---

## Goal
Part of the ART skill and drawing plan (docs/drawing-design.md, issues 256 and 258). Marc's answers (issue 256): d2 a calm draw-in (pick a subject, the page draws itself, a card shows it); d3 you draw at THE DESK (the note's draft said the dining table: use the desk, the standing desk where the typing and journal tasks are, and say where the player stands); d4 the fridge from ART level 2 for any drawing, frames for a drawing made at level 4 or later; d5 frames are a FREE UNLOCK at ART level 4 (not a gift or an encounter item: reaching level 4 gives you frame items); d6 no selling or giving for now; d7 the skill is ART (issue 258: drawing is the first medium; painting and sculpting may come later; one skill and one set of levels, later mediums as tasks its levels unlock). The skill starts at level 1 from the moment it ships and never counts old history (issue 253). Quiet collecting: nothing required, no scarcity, no grades.

## Scope (from section 10 of the note, adjusted for the answers above)
a Look at the sketchbook task and a card with a left and right browse and TOSS; no pause page, no counts.

## Acceptance criteria
- Read docs/drawing-design.md first (the sections named in the scope) and the mock-ups in docs/drawing-mockups/. Tests as the note lists; the viewing requirement: look at everything you draw or change in the dev server at 1x and 4x, wide and narrow, and say plainly what you saw; a fresh reviewer too; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); no readable text; palette only; unverified items listed.

## Progress log
- 2026-11-30 (planner): filed on main from the drawing design (issues 256 and 258) after Marc's answers.
- 2026-12-03 (planner): ART skill and Draw task (260) are merged, with works.book and works.here in src/game/drawing/works.ts, the draw activity in src/game/activities/draw.ts and the 4x result card reusing Examine's layout. Marc: 261 is next. ART now has 10 levels with six looks paired; drawings are kept with the look they were made at; generator version 1 is frozen (260 d12). Build on those; the book holds the last 12 and a drawing hung later (262, 263) is kept by its place record, so toss only removes from the book. The Look task is offered once there is a drawing; it is not a way to level and counts nothing (do not add its id to the art row).
