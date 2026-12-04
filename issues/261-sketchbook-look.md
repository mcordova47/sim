---
id: "261"
title: "Look through the sketchbook"
short: "Sketchbook look"
status: review
owner: marc + claude
depends_on: ["260"]
summary: "A quiet look at the table through the last twelve drawings, with a way to throw one away."
kind: build
changelog: "You can look back through your last drawings and toss one."
unverified:
  - "Real touch hardware: the phone view was a headless Chrome page at 390 x 844 with touch emulation; the first tap on the card did nothing there (the touch layer wakes on the first touch, as for every card) and the next ones worked. A real finger and the real pad and A button were not tried."
  - "How browsing and TOSS feel under a real hand (the 0.25 second tap grace, the size of the arrow buttons and TOSS) was not judged by a person."
  - "Two real devices syncing a toss: the merge is tested through the sync documents and fuzzed, but no two real browsers were paired."
  - "Reduced motion was not turned on in a browser: the card has no motion at all (a page change is instant), which the code and tests show."
  - "Other browsers and engines (Safari, Firefox, phones): only one Chrome."
decisions:
  - id: d1
    who: agent
    q: "Where does the player look at the sketchbook?"
    options:
      - "The standing desk, right after Draw in its list, with the same held book look"
      - "A new object (a shelf or the table)"
    recommendation: "The standing desk, right after Draw in its list"
    status: answered
    answer: "The standing desk, next to Draw (same tiles, listed right after it, the `book` look held). Marc's d3 of issue 256 says you draw at the desk and the look is the same table; a second object would add art and a second place to learn. It is offered only while the book has a page (Game `hidden`, like a swap with nothing to swap to), so an empty book shows no prompt."
    by: agent
    on: 2026-12-03
  - id: d2
    who: agent
    q: "What does the task pay, and does it count for ART?"
    options:
      - "0 points, no cooldown, ends quietly like Examine; its id is not in the art row"
      - "A small payout"
    recommendation: "0 points, ends quietly, not in the art row"
    status: answered
    answer: "Nothing: points 0, cooldown 0, `completed: false, quiet: true` like Examine, so there is nothing to farm and it cannot level ART (the row still lists only `draw`; a test checks it). A look back is its own reward (quiet collecting)."
    by: agent
    on: 2026-12-03
  - id: d3
    who: agent
    q: "How do you toss a page, so that a stray tap or key cannot do it?"
    options:
      - "Keys T, Delete or Backspace (never a browse key, never E), and a TOSS button set apart from the arrows; Esc, E and X always just close; no confirm"
      - "A confirm dialog"
    recommendation: "A deliberate key and a separate button, no confirm"
    status: answered
    answer: "T, Delete or Backspace, only on the press (a held key does nothing). Browse is the arrows or A and D, one page per press, stopping at the ends. On touch: arrow buttons, a TOSS button in the far corner (wide) or the end of the name row (phone), and a tap anywhere else closes; nothing is tappable for the first quarter second, so the tap that opened the card cannot land on TOSS. Tests keep TOSS at least 8 px from both arrows in both layouts. After a toss the card shows the next newer page (or the one before when the newest went) and closes quietly when the book is empty."
    by: agent
    on: 2026-12-03
  - id: d4
    who: agent
    q: "A plain union merge would bring a tossed page back from another device. How is a toss kept?"
    options:
      - "Keep the tossed mark in the saved list with `x: 1` (a hidden placeholder), joined by OR on a merge"
      - "A separate small list of tossed marks, merged by union"
    recommendation: "The placeholder mark with x: 1"
    status: answered
    answer: "A tossed mark stays in works.book as `{ s, k, l, n, x: 1 }`: never drawn or counted (`Sketchbook.list()` and `size` skip it), but it holds its place in the newest twelve and numbering continues after it. `mergeBooks` is still a union by drawing with the larger `n`, and `x` is sticky (tossed on either side is tossed). A separate tombstone list could not be both bounded and associative with the trim to twelve; the placeholder rides the same trim, so the laws hold. One honest edge: the placeholder rolls out after twelve newer drawings like any page, so a page tossed on one device and still in the other's twelve after twelve unsynced drawings on the first could return; that is the book's ordinary rolling over and needs no warning. The laws assume what the game does (the order `n` belongs to the drawing and is copied with it, so every copy of one drawing agrees on it). A drawing made again with the same seed, subject and look after a toss is a new page (the old placeholder is replaced)."
    by: agent
    on: 2026-12-03
  - id: d5
    who: agent
    q: "The task name: the issue says Look at the sketchbook, but task wording (issue 174) forbids the word 'the'."
    options:
      - "Look at sketchbook"
      - "Look through sketchbook"
    recommendation: "Look at sketchbook"
    status: answered
    answer: "Name and prompt are both 'Look at sketchbook', the same rule every other task follows (task-wording.test.ts)."
    by: agent
    on: 2026-12-03
  - id: d6
    who: agent
    q: "Does the card show where you are in the book (a number, or a wrap-around)?"
    options:
      - "No number and no wrap: it opens on the newest page, arrows stop at the ends (the arrow greys out)"
      - "A page counter"
    recommendation: "No number, no wrap"
    status: answered
    answer: "No number, no 'of 12', no limit text anywhere (the note says only: left and right to look, T to toss, E to close). The arrow towards a missing page greys out so the ends are felt, not counted. The hint line is keyboard words; on a phone it is harmless and the buttons are drawn."
    by: agent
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
- 2026-12-03 (author): starting. Plan: a `look-sketchbook` task at the standing desk after Draw (hidden while the book is empty, 0 points, quiet end), a `sketchbook` activity with a 4x card in Examine's layout, browse and TOSS, and a sticky toss mark in works.book so a sync cannot bring a tossed page back; tests, then look at it in the dev server at 1x, 4x and phone width.
- 2026-12-03 (author): done, for review.
  - What changed. (1) `src/game/activities/sketchbook.ts` (new): the card. It opens on the newest page, each page drawn again from its mark with `makeMark` at the look it was made at, 128 x 96 centred in Examine's field, the subject name beside or under it, one keyboard note line, two arrow buttons and a TOSS button. Left and right (or A and D) browse one page a press and stop at the ends; T, Delete or Backspace tosses; E, Esc, X or the back button close; taps: arrows, TOSS, anywhere else closes, none in the first 0.25 s. Nothing moves, so reduced motion has nothing to switch off. The class is "menu" in the key gate (no mashing: after it ends the gate lifts as soon as no key is held; a test plays Esc and walks at once). (2) Task `look-sketchbook` (tasks.ts: points 0, cooldown 0, `sketchbook: true`, `book` look), on the standing desk right after `draw` (apartment.ts), hidden by `Game` while `sketchbook.size` is 0 (game.ts, interactable.ts). Its id is not in the art row. (3) `works.ts`: `Mark.x`, a toss as a sticky placeholder (decision d4), `Sketchbook.remove` marks instead of deleting, `list()` and `size` skip placeholders, `add` numbers after them. `sync/gen.ts` now makes marks whose `n` belongs to the drawing and some tossed ones. (4) Tests: `src/game/sketchbook-261.test.ts` (28 tests: toss mark parsing, sticky merge, commutative/associative/idempotent fuzz over books and over random sync documents, a toss not returning from another device through `mergeSaves` in three merge orders, store behaviour, the card's keys and taps, the layout gaps, and the real game: not offered when empty, offered after a drawing, hidden again after the last toss, Escape then walking at once, no score change). Three existing tests were updated for the new task and activity type (game-activities, key-gate-menus) and for the changed meaning of `remove` (works.test.ts: an all-tossed book still saves, as placeholders).
  - Files: src/game/activities/sketchbook.ts, src/game/sketchbook-261.test.ts (new); src/game/drawing/works.ts, src/game/sync/gen.ts, src/game/tasks.ts, src/game/apartment.ts, src/game/game.ts, src/game/interactable.ts, src/game/activities/index.ts, and the tests game-activities.test.ts, key-gate-menus.test.ts, drawing/works.test.ts, plus this file.
  - Viewed in the dev server (headless Chrome, this worktree, a save with ART at level 5 and a book of eight drawings made at looks 1 to 6: mug, plant, house, sun, cat, lamp, plant, fish). The desk prompt reads "E LOOK AT SKETCHBOOK <5/8>" (the fifth of eight choices; it was seven before a drawing exists). Wide at 960 x 576: the card shows the newest drawing (a fish, look 6, with its cream border) at 4x in the dark field with FISH, the note, two arrow buttons under the words and TOSS in the bottom right corner; the right arrow is greyed on the newest page, the left on the oldest. Browsing left showed a plant at look 5, down to a one-colour red mug at look 1: each page keeps the look it was made at. At the true 1x (320 x 192) the same layout is small but every part is readable; at 1280 x 768 (4x) it is crisp. Phone 390 x 844 with touch emulation: the narrow layout has the picture on top, an arrow button on each side of it, the name with TOSS on its right, and the note under it (it first had TOSS touching the picture's border; I moved it down and made it shorter, and looked again: clear). T tossed a page (the saved list shows it with x:1 and the card moved to the next page); Delete on the last page closed the card, the prompt count went back to seven after a reload, and the save still holds the placeholder. Tapping the arrows moved pages, tapping TOSS tossed, tapping outside the buttons closed. No readable text in any drawing; every colour is the palette's.
  - Criteria: offered once there is a drawing (tested, seen: 7 then 8 choices); the same desk next to Draw (tested: same tiles; seen); a 4x card with browse by keys and touch (tested, seen); each page from its mark at its look (tested, seen); TOSS plain and final, deliberate keys, Esc always leaves (tested); empty book: not offered (tested, seen); no counts, no limit text (the note and card carry none; the toss of the last page closes quietly); counts nothing for ART, pays nothing (tested); sync: a tossed page does not come back (tested through `mergeSaves`, plus the fuzz laws for books and for random documents); phone and keyboard (tested and seen); key gate (tested: Esc then walking at once); reduced motion (nothing animates).
  - Not done, as told: nothing hung on a fridge or frame (262, 263).
  - Tests: npm test 219 files, 5167 passed, 1 skipped (was 215 files, 5079 passed on 260's branch: 28 new tests here and the 219th file is this issue's). npm run build, npm run sprites (git clean apart from my changes), check:dist and issues:check --validate (306 valid) pass.
