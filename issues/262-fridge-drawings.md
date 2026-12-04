---
id: "262"
title: "Drawings on the fridge"
short: "Fridge drawings"
status: done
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
  - "Reviewer (2026-12-04): no real finger or hand either; the phone taps (PICK, a place, HANG, TAKE DOWN) were puppeteer touch taps at 390 x 844, and the narrow buttons (HANG 31 x 14 game pixels, 1.5x on the phone) are small targets that only a real thumb can judge."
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
- 2026-12-04 (reviewer, independent): APPROVE.
  - Checks, in the worktree: npm test 220 files, 5215 passed, 1 skipped; npm run build ok; npm run sprites leaves git clean; check:dist ok; issues:check --validate 307 valid. Only the issue file is edited by this review.
  - My own checks (scripts outside the repo): (1) sync fuzz, 3000 triples of random documents with hung places (581 carry them, incl. junk ids, junk marks, `x` and `n` on hung marks, 40-char ids): merge is commutative, associative, idempotent (also merge(merge(a,b),b)), and the merged `works.hung` is always exactly the more recently played side's (canon equal to a's or b's, never a blend). Note the existing idempotence test only asserts merge(a,a) equals merge(a,a); the author's fuzz covers commute/assoc, mine covered the rest. (2) `parseHung` on hostile input: null, numbers, strings, arrays, empty id, upper case id, `__proto__` (JSON-parsed, not polluted, dropped), out of range s/k/l/m/v, 40 places (kept 16, by sorted id); a bad place id or k 99 is refused by `hang` (false). (3) Sketchbook store with a full 12-page book: hanging the oldest page then adding a new one rolls it out of the book but the door keeps its copy; replacing it with another puts the replaced drawing back (book stays at 12, never above); hanging the same drawing in a second place moves it (never two copies); a hung drawing tossed from the book stays hung and `takeDown` puts it back; hanging a drawing not in the book at all and taking it down puts it in the book. Nothing lost or duplicated in any of these. (4) Places by level 1/2/3/4/5/6/7/10 = 0/1/1/2/2/3/3/3. A save with three hung at ART 2 (or 1) keeps all three (painted on the door and in the close-up); the Hang card offers only the places the level allows and leaves the rest alone; at ART 1 Hang a drawing is hidden. (5) Keys: Esc, E, T, Delete, Backspace, arrows all read from the press lists (`cancelPressed`, `interactPressed`, `dirPressed`, `keys`), never the held list; Esc and E in one frame goes back/closes (cancel wins); T only works on the place step; the 0.25 s tap grace applies to taps on both cards.
  - Seen in the dev server (headless Chrome, port 5263, this worktree): at the fridge the task cycle is Stare, Hang a drawing, Look at fridge door, Refill humidifier at ART 2+ with something hung and a hangable page; at ART 1 Hang a drawing is gone (Stare, Look, Humidifier); with nothing hung there is no Look at fridge door (author's seed and code, not re-seeded by me beyond the unit check). 1x (320 x 192): the Hang page step is the sketchbook look with PICK; the place step is a white card with a mist door, papers at 4x, the chosen drawing shown in the highlighted place, PLACE n and EMPTY / SWAPS WITH WHAT IS HERE, HANG and TAKE DOWN (greyed when empty); T took one down and it came back into the book; the close-up shows the hung pages at 2x with a magnet and a plain name (CAT here), E TO CLOSE. 4x (1280 x 768): one place at ART 2, two at ART 4, three at ART 6; the papers on the door are tiny doodles, partly covered by the player's head when standing in front, but readable as a coloured strip; the card is mostly empty space at 4x (a lot of white), plain but calm. Phone 390 x 844 with touch emulation (game view 224 wide, 1.5x): the page card fits with PICK close above its note, the place card fits with a large empty area under the note, and the door close-up is two rows (FACE, MUG over HOUSE) with TAP TO CLOSE. Touch taps worked end to end: PICK, tap place 2, HANG hung there; TAKE DOWN took one down and it came back into the book. (A plain 224 x 208 browser window is not the narrow game view, the game shows the 320 layout cropped there; the narrow view is the phone portrait only, so I judged it through the phone viewport.) No readable text drawn inside any picture (the names and notes are card text in the game font, as on the sketchbook card); every colour I saw is a palette colour, and the tests check both cards.
  - Level lines: ART 2 A PLACE ON THE FRIDGE., ART 4 A SECOND PLACE ON THE FRIDGE., ART 6 A THIRD PLACE ON THE FRIDGE.; none says anything about the drawings getting better. Scope: no changes outside the issue's list (PLAN.md and reference-photos untouched; the tests, docs and the two activity-type test lists are in scope).
  - Judgement calls and minor findings, none blocking: (a) `hungCount` counts every saved place id, so a save carrying only a later build's place (for example a frame) or a hung mark of a newer drawing version offers Look at fridge door, which then ends at once with nothing shown. Cannot happen in this build (only fridge ids are written); worth a one-line guard when frames (263) land. (b) A save hung beyond the level's places shows all its papers on the door and in the close-up but cannot be taken down until the level allows; harmless, and nothing is lost. (c) The narrow Hang and Take down buttons are small (31 x 14 and 61 x 14 game pixels), same family as the sketchbook's TOSS. (d) The Hang card at 4x and on the phone is sparse. (e) `T DOWN` and `E`/`ESC` words are shown on the phone card, which the author already listed.
  - Could not verify: real touch hardware, how it feels, two real devices syncing, other browsers (listed in `unverified`).
  - Tell the planner: PLAN.md's table needs 262 marked done; branch to merge is issue/262-fridge-drawings. Issue 263 should extend the ART level 4 line (d3 of this issue).
