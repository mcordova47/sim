---
id: "260"
title: "ART skill and the Draw task at the desk"
short: "Art skill and Draw task"
status: todo
owner: marc + claude
depends_on: ["259"]
summary: "A calm Draw task at the table: choose what to draw, watch it appear, see the finished drawing; a six-level ART skill w"
kind: build
changelog: "A new ART skill: draw at the desk, watch the page appear, and see your drawings get better."
decisions:
  - id: d1
    who: marc
    q: "The snake's hat look (a smooth dome) only exists at drawing levels 1 and 2, but the snake unlocks at level 3, so nobody would ever see it. What should we do?"
    options:
      - "Unlock the snake at level 1 (as the very first elephant joke: a hat, then a cut-away at 3, then a coil at 5), other subjects stay as planned"
      - "Keep the snake at level 3 and drop the hat; the cut-away becomes its first look"
      - "other"
    recommendation: "Unlock the snake at level 1 (as the very first elephant joke: a hat, then a cut-away at 3, then a coil at 5), other subjects stay as planned"
    status: answered
    answer: "Unlock the snake at level 1 (as the very first elephant joke: a hat, then a cut-away at 3, then a coil at 5), other subjects stay as planned"
    by: marc
    on: 2026-12-01
  - id: d2
    who: marc
    q: "How does ART level progress count? Today it is any finished drawing (the skills way). Marc suggests: at each level you draw each subject once, no repeats, to move up."
    options:
      - "Any finished drawing counts, as now; the list shows a small tick by subjects you have not drawn yet at this level, so variety is invited, never required"
      - "Each level needs one drawing of each subject you have unlocked; a repeat at the same level is allowed but does not count (needs a new saved record beside the skills one, and a level's length grows as subjects unlock)"
      - "other"
    recommendation: "Any finished drawing counts, as now; the list shows a small tick by subjects you have not drawn yet at this level, so variety is invited, never required"
    status: dropped
    note: "Replaced by d3: I misread the idea; Marc means repeats are not offered, not that they do not count."
    by: marc
    on: 2026-12-01
  - id: d3
    who: marc
    q: "How does ART level progress work? Marc's idea: at each level the list offers only subjects you have not drawn yet at that level (no repeats offered); once you have drawn each one, you level up."
    options:
      - "Yes: the list hides subjects already drawn at this level; drawing the last one levels you up; at the top level the whole list is back; a new unlock joins the current level's list"
      - "Same, but fewer needed per level (draw any 4 of the offered subjects, then level up)"
      - "Any finished drawing counts, as now; no hiding"
      - "other"
    recommendation: "Yes: the list hides subjects already drawn at this level; drawing the last one levels you up; at the top level the whole list is back; a new unlock joins the current level's list"
    status: answered
    answer: "Yes: the list hides subjects already drawn at this level; drawing the last one levels you up; at the top level the whole list is back; a new unlock joins the current level's list"
    by: marc
    on: 2026-12-01
  - id: d4
    who: marc
    q: "Is the snake always the elephant one (no plain snakes, no one-in-six choice)?"
    options:
      - "yes, always the elephant"
      - "no, one in six"
    recommendation: "yes, always the elephant"
    status: answered
    answer: "yes, always the elephant"
    by: marc
    on: 2026-12-01
  - id: d5
    who: marc
    q: "How do the generator's six looks line up with ten ART levels?"
    options:
      - "pairs of levels share a look"
      - "ten distinct looks"
    recommendation: "pairs of levels share a look"
    status: answered
    answer: "Pairs until the higher levels: look 1 = levels 1 and 2; look 2 = levels 3 and 4; look 3 = levels 5 and 6; look 4 = levels 7 and 8; look 5 = level 9; look 6 = level 10. Within a pair the pool is shared: half of it done moves up one level, the rest moves up into the next look."
    by: marc
    on: 2026-12-01
  - id: d6
    who: marc
    q: "When a pair of levels shares a pool of an odd size, which level gets the smaller half?"
    options:
      - "the earlier level (earlier levels are easier)"
      - "the later level"
    recommendation: "the earlier level (earlier levels are easier)"
    status: answered
    answer: "Always default to earlier levels being easier. With a pool of 9: level 1 is 4 drawings, level 2 is 5, level 3 is 4 (better looking), and so on in pairs; a level that has its look to itself (9 and 10) asks for the whole pool, 9 each. The earlier level of a pair gets the smaller half (floor), the later gets the rest."
    by: marc
    on: 2026-12-01
  - id: d12
    who: marc
    q: "Freeze generator version 1 now (a later look ships as version 2 beside it, so saved drawings never change)?"
    options:
      - "yes, freeze version 1 when this ships"
      - "not yet"
    recommendation: "yes, freeze version 1 when this ships"
    status: answered
    answer: "yes, freeze version 1 when this ships"
    by: planner
    on: 2026-12-03
needs: [{who: marc, kind: try, why: "Play it: cd ~/Dev/repos/mcordova47/sim-worktrees/260-art-skill-draw-task && npm run dev; walk to the standing desk, Tab until it reads Draw, E. ?skillrecord=art:5:0 starts at another level. Judge: is the pace of levelling right (39 drawings to level 10 as built; the numbers are one table in src/game/art-skill.ts), and do you see every subject over time? Then say merge, or what to change", since: 2026-12-03}]
---

## Goal
Part of the ART skill and drawing plan (docs/drawing-design.md, issues 256 and 258). Marc's answers (issue 256): d2 a calm draw-in (pick a subject, the page draws itself, a card shows it); d3 you draw at THE DESK (the note's draft said the dining table: use the desk, the standing desk where the typing and journal tasks are, and say where the player stands); d4 the fridge from ART level 2 for any drawing, frames for a drawing made at level 4 or later; d5 frames are a FREE UNLOCK at ART level 4 (not a gift or an encounter item: reaching level 4 gives you frame items); d6 no selling or giving for now; d7 the skill is ART (issue 258: drawing is the first medium; painting and sculpting may come later; one skill and one set of levels, later mediums as tasks its levels unlock). The skill starts at level 1 from the moment it ships and never counts old history (issue 253). Quiet collecting: nothing required, no scarcity, no grades.

## Scope (from section 10 of the note, adjusted for the answers above)
an `art` row in SKILLS named ART, counting the `draw` task (so later `paint` and `sculpt` tasks can be added to the same ids, section 8.1; epoch 0, no legacyFrom, more 0,3,5,8,12,18), six level names and lines (section 8), the `draw` task at the table (menu of subjects by level, a six-second reveal, reduced motion shows the finished page, a result card in the Examine style at 4x), the drawing recorded in the sketchbook at the level at the time, the level-up toast and the skills page working through the existing code, copy for the text review, tests (skills start at level 1 on a save with history; the reveal; reduced motion; phone and keyboard).

## Acceptance criteria
- Read docs/drawing-design.md first (the sections named in the scope) and the mock-ups in docs/drawing-mockups/. Tests as the note lists; the viewing requirement: look at everything you draw or change in the dev server at 1x and 4x, wide and narrow, and say plainly what you saw; a fresh reviewer too; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); no readable text; palette only; unverified items listed.

## Progress log
- 2026-11-30 (planner): filed on main from the drawing design (issues 256 and 258) after Marc's answers.
- 2026-12-03 (planner): the generator (259) is merged. Marc's later answers change this build, see decisions d1, d3 to d6 here and 264 d13: ART has 10 levels (not six) and six looks paired up (levels 1-2 look 1, 3-4 look 2, 5-6 look 3, 7-8 look 4, 9 look 5, 10 look 6); the `SKILLS` row needs ten levels with increments set by the pool rule in d3 and d6 (the list hides subjects already drawn at this level; earlier level of a pair asks for the smaller half), so level lengths are derived from the number of unlocked subjects, not a fixed `more`: design how that sits beside `settleSkill` and the saved record (a small new record of subjects drawn at this level, synced like the skills record); the snake is always the elephant one and unlocks at level 1 (hat at looks 1-2, cut-away at looks 3-4, coil at looks 5-6): remove the plain snake and the one-in-six choice from the generator (259 built them); unlocks: fridge at ART 2, frames at 4 (263), paint by numbers 6, painting 8, sculpting 10 (issues 268 to 270); levels 3, 5, 7 and 9 unlock nothing.
