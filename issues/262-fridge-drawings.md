---
id: "262"
title: "Drawings on the fridge"
short: "Fridge drawings"
status: review
owner: marc + claude
depends_on: ["260"]
summary: "Hang up to three drawings on the fridge door from ART level 2, and look closely at the door."
kind: build
changelog: "You can hang your drawings on the fridge."
unverified:
  - "Real touch hardware and a real hand: the narrow card was a headless Chrome page at 390 x 844 with touch emulation and keys; no finger, no real pad or A button."
  - "How the two cards feel to use (browsing, the place step, T to take down, the quarter second before taps count) was not judged by a person."
  - "Two real devices syncing what is hung: the merge is tested through the sync documents and fuzzed, no two real browsers were paired."
  - "Other browsers and engines (Safari, Firefox, phones): only one Chrome."
  - "On a phone the key words on both cards (E, T, ESC) are shown as on the sketchbook card; the buttons are drawn but a player with no keyboard is told keys. Same as Look at sketchbook."
decisions:
  - id: d1
    who: agent
    q: "The snake that has swallowed an elephant cannot be read at 8 x 6. Is it hung?"
    options:
      - "Not offered for the door (its page stays in the book)"
      - "Hung as a blank or generic paper"
    recommendation: "Not offered"
    status: answered
    answer: "Not offered: it is drawn on the page only (docs/drawing-design.md 4.5), so a paper would be blank. The list simply does not show it, with no message (like frames will for low-level drawings). If Marc wants the snake on the door, the close-up could show it (it can draw at 32 x 24) with a generic paper on the door; that is a later change."
    by: agent
    on: 2026-12-04
  - id: d2
    who: agent
    q: "Does hanging a drawing take it out of the sketchbook, and what happens to the one it replaces?"
    options:
      - "Hanging copies it; the page stays in the book. A replaced or taken-down drawing goes back into the book if it is no longer there"
      - "Hanging moves it out of the book; the replaced one goes back"
    recommendation: "Copy; a replaced one goes back if missing"
    status: answered
    answer: "A copy (the hung record is self-contained: docs/drawing-design.md 7.3), so nothing can dangle, and nothing is lost when the page rolls out of the twelve. A drawing that is replaced or taken down is put back in the book as the newest page when it is no longer there, so it is never thrown away (this can push the oldest page out of the twelve like any new page). A drawing already hung and hung again in another place moves."
    by: agent
    on: 2026-12-04
  - id: d3
    who: agent
    q: "Which ART levels say something about the fridge in the level-up line?"
    options:
      - "2, 4 and 6 (the first, second and third place)"
      - "Only 2"
    recommendation: "2, 4 and 6"
    status: answered
    answer: "2, 4 and 6: A PLACE ON THE FRIDGE. / A SECOND PLACE ON THE FRIDGE. / A THIRD PLACE ON THE FRIDGE. Each names only the unlock (no word about the drawings; the word DRAW stays out of every line). Issue 263 also unlocks at level 4, so its author should extend that line (the two edits to level 4 will touch the same line in src/game/art-skill.ts)."
    by: agent
    on: 2026-12-04
  - id: d4
    who: agent
    q: "Where does the player stand, and which tasks are there?"
    options:
      - "At the fridge's north side facing south, with its other tasks, after Stare into fridge"
      - "A new object"
    recommendation: "At the fridge, after Stare into fridge"
    status: answered
    answer: "The fridge's own tiles (the strip of door you see is the top of the sprite, so you stand on the kitchen leg's floor north of it, tile 10 or 11 of row 6, facing it). The list reads Stare into fridge, Hang a drawing, Look at fridge door, Refill humidifier; the two new ones are hidden until they apply, so a new game sees none of them."
    by: agent
    on: 2026-12-04
needs: []
---

## Goal
Part of the ART skill and drawing plan (docs/drawing-design.md, issues 256 and 258). Marc's answers (issue 256): d2 a calm draw-in (pick a subject, the page draws itself, a card shows it); d3 you draw at THE DESK (the note's draft said the dining table: use the desk, the standing desk where the typing and journal tasks are, and say where the player stands); d4 the fridge from ART level 2 for any drawing, frames for a drawing made at level 4 or later; d5 frames are a FREE UNLOCK at ART level 4 (not a gift or an encounter item: reaching level 4 gives you frame items); d6 no selling or giving for now; d7 the skill is ART (issue 258: drawing is the first medium; painting and sculpting may come later; one skill and one set of levels, later mediums as tasks its levels unlock). The skill starts at level 1 from the moment it ships and never counts old history (issue 253). Quiet collecting: nothing required, no scarcity, no grades.

## Scope (from section 10 of the note, adjusted for the answers above)
the fridge door papers and magnets painted over the fridge sprite (8 x 6, section 6.1), the Hang a drawing swap-style task, the Look at fridge door close-up (2x), places 1 at level 2, 2 at level 4, 3 at level 6, the `works.hung` field and its sync (world group).

## Acceptance criteria
- Read docs/drawing-design.md first (the sections named in the scope) and the mock-ups in docs/drawing-mockups/. Tests as the note lists; the viewing requirement: look at everything you draw or change in the dev server at 1x and 4x, wide and narrow, and say plainly what you saw; a fresh reviewer too; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); no readable text; palette only; unverified items listed.

## Progress log
- 2026-11-30 (planner): filed on main from the drawing design (issues 256 and 258) after Marc's answers.
- 2026-12-04 (author): starting. Plan: `works.hung` (self-contained copies by place id, world group for the sync) on the Sketchbook; papers and magnets painted over the fridge sprite in the room; two quiet tasks at the fridge, Hang a drawing (the sketchbook pages, then the places, hidden below ART 2, places 1 / 2 / 3 at ART 2 / 4 / 6) and Look at fridge door (2x close-up, offered once something is hung); the ART level lines for 2, 4 and 6 name the fridge's places and nothing about the drawings; tests; then look at everything in the dev server.
- 2026-12-04 (author): done, for review.
  - What changed. (1) `works.hung` (drawing/works.ts): `Hung` (place id to its own `{ s, k, l, m?, v? }`), `parseHung` (tolerant, at most 16 places, an unknown place id is kept so a later build's frames survive a sync through this one), `Sketchbook.hungAt / hungCount / hang / takeDown`, saved in the same `works` field and left out when empty, cleared by reset. (2) Sync (sync/merge.ts, sync/gen.ts): `hung` comes whole from the side played more recently, like `decor.placed`; the random documents of the fuzz now carry hung places. (3) drawing/fridge.ts: the places per level (`FRIDGE_STEPS`: 1 at ART 2, 2 at 4, 3 at 6), where the three 8 x 6 papers and 2 px magnets go on the fridge sprite, the paper and page rows (cached), and `paintPapers`. (4) game.ts paints the papers over the fridge sprite in the room (nothing changes with nothing hung, so the golden frames are untouched). (5) Two tasks at the fridge (tasks.ts, apartment.ts, interactable.ts, game.ts `hidden`): Hang a drawing (the `skill` gate hides it below ART 2; hidden when no page can be hung) and Look at fridge door (hidden until something is hung); 0 points, no cooldown, quiet end, neither id in the ART row. (6) activities/hang-drawing.ts: the sketchbook look to pick a page, then the door with its places as papers at 4x, E hangs, T takes down, Esc steps back. activities/fridge-door.ts: the door close-up with each hung page at 2x, its magnet and its plain name. (7) art-skill.ts: the level lines of 2, 4 and 6 (see d3). (8) Docs: docs/sync.md row, docs/drawing-design.md 6.3 as-built note.
  - Files: src/game/drawing/works.ts, drawing/fridge.ts (new), activities/hang-drawing.ts and fridge-door.ts (new), activities/index.ts, game.ts, interactable.ts, tasks.ts, apartment.ts, art-skill.ts, sync/merge.ts, sync/gen.ts, tests fridge-262.test.ts (new, 36 tests), art-260.test.ts (the lines), game-activities.test.ts and key-gate-menus.test.ts (the two new activity types), docs/sync.md, docs/drawing-design.md, this file.
  - Checks: npm test 220 files, 5215 passed, 1 skipped; npm run build ok; npm run sprites leaves git clean; check:dist ok; issues:check --validate 307 valid.
  - Viewed in the dev server (headless Chrome, this worktree, a save standing in the kitchen at tile 10, row 6 facing the fridge, six drawings in the book, ART written with ?skillrecord). The prompt list at the fridge reads OPEN FRIDGE 1/3 at ART 6 with an empty door, 1/4 once something is hung (Stare, Hang a drawing, Look at fridge door, Refill humidifier). Hang card, 960 x 576: the sketchbook look (spiral cover) opens on the newest page that can be hung (the snake, newest, is not shown), with PICK in the corner; the place step is a white card with a mist door strip, the highlighted place in butter holding the chosen drawing at 4x with its magnet, the other places dusk squares or what hangs there, and the line PLACE n / EMPTY or SWAPS WITH WHAT IS HERE; one place at ART 2, two at ART 4, three at ART 6; HANG and TAKE DOWN (greyed when empty). Phone 390 x 844 touch emulation: the same cards fit (the page card has PICK close above its note, about as tight as TOSS on the sketchbook card; readable). Room: three papers and magnets on the door strip at 4x (1280 x 768) and 8x (crop): colourful doodles, as designed; the player standing in front covers part of the top edge so the magnets are small. Close-up at 1x (320 x 192), 4x and phone: a steel field with the hung pages at 2x, each under a magnet, with its name below (CAT, MUG, HOUSE); wide it is one row, narrow rows of two. No readable text in any picture; every colour is from the palette (a test checks both cards).
  - Criteria: places 1, 2, 3 at ART 2, 4, 6 (tested, seen); Hang a drawing swap-style (tested, seen); Look at fridge door at 2x offered once something is hung (tested, seen); `works.hung` saved and synced as the world group (tested, fuzzed); quiet collecting (no pay, no cooldown, nothing required, no count text, a replaced drawing is never lost); player-made drawings sync (the hung copy rides the save and the sync document); the ART level lines name only the unlocks (tested).
  - Not done, as scoped: frames (263). The snake is not hung (d1).
