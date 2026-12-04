---
id: "261"
title: "Look through the sketchbook"
short: "Sketchbook look"
status: done
owner: marc + claude
depends_on: ["260"]
summary: "A quiet look at the table through your last twelve drawings in a spiral sketchbook, with a way to throw one away."
kind: build
changelog: "You can look back through your last drawings and toss one."
unverified:
  - "A toss keeps a hidden placeholder that holds one of the twelve slots, so a player who draws twelve, tosses eleven and draws one more loses the one kept page. I tried to see whether placeholders could be bounded apart from the pages and found they cannot while keeping the merge laws: if a toss frees a slot, a page trimmed out on one device can return from another (A has x, y, k; B tosses y; (A then B) keeps k live but (A trimmed, then B) has lost k), so the laws fail. Left as built; the cost is small at twelve only for someone who tosses almost everything."
  - "Real touch hardware: the phone view was a headless Chrome page at 390 x 844 with touch emulation; the first tap on the card did nothing there (the touch layer wakes on the first touch, as for every card) and the next ones worked. A real finger and the real pad and A button were not tried."
  - "How browsing and TOSS feel under a real hand (the 0.25 second tap grace, the size of the arrow buttons and TOSS) was not judged by a person."
  - "Two real devices syncing a toss: the merge is tested through the sync documents and fuzzed, but no two real browsers were paired."
  - "Reduced motion was not turned on in a browser: the card has no motion at all (a page change is instant), which the code and tests show."
  - "Other browsers and engines (Safari, Firefox, phones): only one Chrome."
  - "Reviewer, 2026-12-03: held keys were simulated through the DevTools protocol with autoRepeat; a real keyboard's repeat and a real finger were not tried. Touch was emulated only, so the card was seen after the touch layer woke and the pad drew under it (the screen is 336 px wide then, not the 195 px of the first frame)."
  - "Reviewer 2, 2026-12-03: the spiral card was judged from headless Chrome renders only (1x, 3x, 4x, phone 390 x 844 touch-emulated at 3x pixels); not seen on a real phone screen, in other browsers, or by Marc."
  - "Reviewer 2, 2026-12-03: closing a finished drawing with a tap (touch) was not driven in the browser; keys E and Esc were."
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
  - id: d7
    who: marc
    q: "You did not see all your drawings in the sketchbook. The book kept only the last 12 (docs/drawing-design.md 4.6). How many should it keep?"
    options:
      - "48: about 2 KB in the save and the sync, still a bounded quiet book"
      - "Every drawing you ever make (grows without end; browsing gets long)"
      - "Keep 12 (as designed)"
      - "other"
    recommendation: "48"
    status: answered
    answer: "Keep 12: browsing a long book gets annoying. The encoding stays as it is (a mark is about 40 bytes, twelve under 500 bytes; one master seed with derived seeds would save nothing worth the change)."
    by: marc
    on: 2026-12-03
  - id: d8
    who: agent
    q: "Marc wants the card to look like a sketchbook, not a plain white card. Which chrome?"
    options:
      - "Spiral: brown cover, wire rings through punched holes down the left, a warm grey-white sheet, a pencil-grey edge round the drawing"
      - "Stitched: the same cover with a line of tan thread stitches beside a gutter shade"
      - "Corner curl and a red ribbon marker over a blue-grey cover"
    recommendation: "Spiral"
    status: answered
    answer: "Spiral. I drew all three and looked at each at 3x: the spiral says sketchbook at a glance, even at 1x, and stays quiet (brown, grey-white and ink, no bright colour). The stitched one read as a plain wooden frame, and the curl was hidden under the TOSS button and made the corner busy. The sheet is the palette's cream grey (key l) so the drawings' own white pages sit on it with a pencil-grey edge like a print laid down. The page keeps the same layout as before: the arrows and TOSS stay on the sheet, clear of the rings (narrow: the words start right of the rings, and its note is one shorter line so it cannot touch TOSS). Palette only, no readable text; a test checks every colour and that nothing is painted outside the card."
    by: agent
    on: 2026-12-03
  - id: d9
    who: marc
    q: "A drawing backed out of during the six-second reveal is not kept, counted or paid (260). Should it be kept?"
    options:
      - "Keep as now: backing out keeps nothing"
      - "Keep it anyway"
    recommendation: "Keep as now: backing out keeps nothing"
    status: answered
    answer: "Keep as now: nothing changes."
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
- 2026-12-03 (author): starting. Plan: a `look-sketchbook` task at the standing desk after Draw (hidden while the book is empty, 0 points, quiet end), a `sketchbook` activity with a 4x card in Examine's layout, browse and TOSS, and a sticky toss mark in works.book so a sync cannot bring a tossed page back; tests, then look at it in the dev server at 1x, 4x and phone width.
- 2026-12-03 (author): done, for review.
  - What changed. (1) `src/game/activities/sketchbook.ts` (new): the card. It opens on the newest page, each page drawn again from its mark with `makeMark` at the look it was made at, 128 x 96 centred in Examine's field, the subject name beside or under it, one keyboard note line, two arrow buttons and a TOSS button. Left and right (or A and D) browse one page a press and stop at the ends; T, Delete or Backspace tosses; E, Esc, X or the back button close; taps: arrows, TOSS, anywhere else closes, none in the first 0.25 s. Nothing moves, so reduced motion has nothing to switch off. The class is "menu" in the key gate (no mashing: after it ends the gate lifts as soon as no key is held; a test plays Esc and walks at once). (2) Task `look-sketchbook` (tasks.ts: points 0, cooldown 0, `sketchbook: true`, `book` look), on the standing desk right after `draw` (apartment.ts), hidden by `Game` while `sketchbook.size` is 0 (game.ts, interactable.ts). Its id is not in the art row. (3) `works.ts`: `Mark.x`, a toss as a sticky placeholder (decision d4), `Sketchbook.remove` marks instead of deleting, `list()` and `size` skip placeholders, `add` numbers after them. `sync/gen.ts` now makes marks whose `n` belongs to the drawing and some tossed ones. (4) Tests: `src/game/sketchbook-261.test.ts` (28 tests: toss mark parsing, sticky merge, commutative/associative/idempotent fuzz over books and over random sync documents, a toss not returning from another device through `mergeSaves` in three merge orders, store behaviour, the card's keys and taps, the layout gaps, and the real game: not offered when empty, offered after a drawing, hidden again after the last toss, Escape then walking at once, no score change). Three existing tests were updated for the new task and activity type (game-activities, key-gate-menus) and for the changed meaning of `remove` (works.test.ts: an all-tossed book still saves, as placeholders).
  - Files: src/game/activities/sketchbook.ts, src/game/sketchbook-261.test.ts (new); src/game/drawing/works.ts, src/game/sync/gen.ts, src/game/tasks.ts, src/game/apartment.ts, src/game/game.ts, src/game/interactable.ts, src/game/activities/index.ts, and the tests game-activities.test.ts, key-gate-menus.test.ts, drawing/works.test.ts, plus this file.
  - Viewed in the dev server (headless Chrome, this worktree, a save with ART at level 5 and a book of eight drawings made at looks 1 to 6: mug, plant, house, sun, cat, lamp, plant, fish). The desk prompt reads "E LOOK AT SKETCHBOOK <5/8>" (the fifth of eight choices; it was seven before a drawing exists). Wide at 960 x 576: the card shows the newest drawing (a fish, look 6, with its cream border) at 4x in the dark field with FISH, the note, two arrow buttons under the words and TOSS in the bottom right corner; the right arrow is greyed on the newest page, the left on the oldest. Browsing left showed a plant at look 5, down to a one-colour red mug at look 1: each page keeps the look it was made at. At the true 1x (320 x 192) the same layout is small but every part is readable; at 1280 x 768 (4x) it is crisp. Phone 390 x 844 with touch emulation: the narrow layout has the picture on top, an arrow button on each side of it, the name with TOSS on its right, and the note under it (it first had TOSS touching the picture's border; I moved it down and made it shorter, and looked again: clear). T tossed a page (the saved list shows it with x:1 and the card moved to the next page); Delete on the last page closed the card, the prompt count went back to seven after a reload, and the save still holds the placeholder. Tapping the arrows moved pages, tapping TOSS tossed, tapping outside the buttons closed. No readable text in any drawing; every colour is the palette's.
  - Criteria: offered once there is a drawing (tested, seen: 7 then 8 choices); the same desk next to Draw (tested: same tiles; seen); a 4x card with browse by keys and touch (tested, seen); each page from its mark at its look (tested, seen); TOSS plain and final, deliberate keys, Esc always leaves (tested); empty book: not offered (tested, seen); no counts, no limit text (the note and card carry none; the toss of the last page closes quietly); counts nothing for ART, pays nothing (tested); sync: a tossed page does not come back (tested through `mergeSaves`, plus the fuzz laws for books and for random documents); phone and keyboard (tested and seen); key gate (tested: Esc then walking at once); reduced motion (nothing animates).
  - Not done, as told: nothing hung on a fridge or frame (262, 263).
  - Tests: npm test 219 files, 5167 passed, 1 skipped (was 215 files, 5079 passed on 260's branch: 28 new tests here and the 219th file is this issue's). npm run build, npm run sprites (git clean apart from my changes), check:dist and issues:check --validate (306 valid) pass.
- 2026-12-03 (reviewer): Review, verdict APPROVE (one thing for the planner to weigh, below; not a failure of a criterion).
  - Checks run in the worktree: npm test 219 files, 5167 passed, 1 skipped; npm run build ok; npm run sprites leaves git clean; check:dist ok; issues:check --validate 306 valid. Scope: 13 files, all named in the scope; PLAN.md, .claude, reference-photos untouched; the art row still lists only `draw` (read in the code and in the author's test).
  - Seen in a dev server (headless Chrome, a save with ART 5 and eight drawings written from a non-game page, walked to the desk, Tab to the look task, E): the desk list reads 1/8 with LOOK AT SKETCHBOOK right after DRAW (it is 1/7 with an empty book: not offered). 1x (320 x 192): whole card readable, picture, name, note, two arrows, TOSS bottom right. 960 x 576 and 1280 x 768 (4x): crisp, picture centred in its field with equal gaps, arrow to a missing page greyed (right on the newest, left on the oldest), the oldest page is the one-colour cat of look 1 and the newest the full-colour lamp, so each page keeps its look. Phone 390 x 844, touch emulation, 2x: first tap did nothing (touch layer waking), then the arrow buttons moved pages, TOSS tossed the shown page and the card moved to the next newer, the save showed that mark with x:1. In that layout TOSS sits right above the note with about a pixel to spare and the name row is tight against the note; readable, not pretty. No readable text in any drawing; palette colours only; no count or limit text anywhere.
  - Keys seen in the browser: left/right and A/D moved one page per press; a held T (eight autoRepeat events) tossed exactly one page; Esc closed and the book kept its placeholder. Unit-level: T, Delete and Backspace in one frame toss one page; E with T in one frame closes without a toss; Esc with T closes without a toss; X maps to cancel in controls.ts; taps are ignored until 0.25 s (0, 0.2 s: none; 0.26 s: four targets). (A very quick down and up inside one frame never registers as an arrow press; that is how every key is read in this game, not new here.)
  - Merge checks of my own (outside the repo): books with x placeholders are commutative and idempotent over 20,000 random triples. Associativity holds when a drawing has one `n` everywhere (as the game makes it); with the SAME drawing at DIFFERENT `n` on two devices and tossed marks it failed in 947 of 20,000 triples (it never fails without tossed marks, same generator). d4 states that assumption and the game cannot make that case (the order is copied with the drawing, seeds are random), so I record it, not fail it. Junk `x` values (0, 2, "1", true, null, -1, {}) are dropped (page kept); only 1 or 1.0 tosses. A saved book that is all placeholders loads with size 0, saves as placeholders, and adding a drawing makes it the only page. A drawing made again after a toss replaces the placeholder (a new page).
  - A card on a book with a page made by a newer version (v:99): the card skips that page (two pages shown out of three), tossing a shown page leaves the undrawable one untouched. Edge: if the book holds ONLY undrawable pages the task is still offered (size counts them), and the card opens and closes at once, quietly. Harmless, rare, and nobody can make such a page in this build; noted only.
  - For the planner (judgement, not a blocker): a toss keeps a placeholder in the newest twelve (d4, stated), so tossing makes the book hold fewer than twelve real pages. Measured: 12 drawings, toss 11, draw 1 more: the one page that was kept is gone and one page is left (the new one), because 13 entries trim to 12. The note says the 13th page makes the oldest fall out, and a player who tosses to keep the ones they like will see a kept page fall out earlier than they expect, without a word. d4 explains why the trim and the merge laws need it; if Marc dislikes it, a later change could trim real pages to twelve and keep placeholders under a separate bound. Left as built.
  - Criteria: standard checks pass; read the design; viewed at 1x, 4x, wide and narrow, with what I saw said above; no readable text, palette only; unverified items listed (author's five plus mine in the front matter).
  - Not tried by me: real touch hardware, real hand feel of browsing and TOSS, two real paired devices, reduced motion turned on in a browser (the card has no motion), other browsers. Listed in `unverified:`.
  - PLAN.md table needs updating by the planner (261 done). Branch to merge: issue/261-sketchbook-look.
- 2026-12-03 (author, after Marc tried it): two changes asked by the planner. (1) The card looks like a sketchbook (d8). (2) Marc did not see all his drawings: investigated before changing anything.
  - Investigation of the missing drawings, reproduced in the dev server (headless Chrome, fresh profile, reduced motion on so each page shows at once, the real list and keys; works.book read from localStorage after every step). Drawing 15 pages, closing alternately with E and with Esc: every one was kept at once (the saved list grew 1, 2, 3 ... 12 with its n, look and subject each time); with the 13th drawing the oldest (n 1) was gone, with the 14th n 2, with the 15th n 3 (the saved list read `[12] 4:... 15:...`). Closing with a tap was not drivable in the browser without the touch layer; the code path is the same `close()` and it is tested in art-260.test.ts. A drawing backed out of with Esc during the reveal is not kept (the saved list stayed empty: by design from 260, nothing is paid or counted for it). A reload keeps what was saved (the first run's saved book was read again by the next page load). The card opens on the newest page (seen). So: no bug. What Marc sees is the design: `BOOK_MAX` was 12, so only the last 12 are there, and ART needs many more drawings than that (the first levels alone ask 2, 3, 3, 4), so older ones fall out without a word. Other candidates ruled out: a toss costs a slot (d4) but only if you toss; parse caps (the load cap is four times the book); the merge keeps the newest by `n` and loses nothing else; two dev servers on different ports do keep separate saves (localStorage is per origin), which could also make a book look short, and I cannot tell if Marc did that. One harness note for the record: my first runs lost writes when Chrome was killed before it flushed localStorage, and the second draw once started Answer emails because the choice at the desk resets to the first task after a task ends; both were my script, not the game.
  - Fix: `BOOK_MAX` raised from 12 to 48 (drawing/kinds.ts, comments in works.ts), decision d7 for Marc, recommendation 48 as built. Size: about 40 bytes a mark, so 48 is about 2 KB against the 128 KB sync body and the 256 KB save code limit. Placeholders are not bounded separately: freeing a slot on a toss makes the merge lose associativity (a trimmed page could return from another device), so tossed placeholders still hold a slot (d4); at 48 that costs far less. The levelling rules (art-skill.ts) were not touched. The fuzz laws now exercise the trim for real (books of up to 68 marks, 240 possible drawings, 400 triples: about every second merge hits the cap): commutative, associative, idempotent still hold. Tests that said twelve now use `BOOK_MAX`; a new test keeps twenty drawings and reaches the oldest with the arrows. Browsing a long book is one page per press (no key repeat, no jump keys); say so if that is too slow.
  - Chrome (d8): `paintBook` in activities/sketchbook.ts paints a brown cover with an ink edge, a cream-grey sheet inset from it, wire rings and punched holes down the left, and the drawing laid on the sheet with a pencil-grey edge (the dark field is gone). Seen at 960x576 (3x), 1280x768 (4x), 320x192 (1x) and phone 390x844 with touch emulation: the three candidates side by side at 3x, then the chosen one at all four. First phone render had the name and note over the rings and the note touching TOSS; the words now start right of the rings and the narrow note is one short line ("ARROWS LOOK. T TOSS. E CLOSE."). A test checks every painted colour is in the palette and nothing leaves the card. No readable text in the art.
  - Checks: npm test 219 files, 5169 tests with 1 skipped (was 5167: one new test for the cap, one for the chrome, the fuzz made stronger); npm run build, npm run sprites (git clean), check:dist and issues:check --validate pass (re-run after the last edit, see the review entry below).
- 2026-12-03 (reviewer 2, of commit 4eb8e331: the spiral card and the cap): verdict APPROVE. d7 stays open for Marc (48 or every drawing); that is his call, not a failure.
  - Checks, in the worktree: npm test 219 files, 5169 passed, 1 skipped; npm run build ok; npm run sprites leaves git clean; check:dist ok; issues:check --validate 306 valid. `git diff main...HEAD --stat`: 14 files, all 261's (sketchbook, drawing/works and kinds, tasks, apartment, game, interactable, sync/gen, three updated tests, this file); art-skill.ts untouched (empty diff); no other issue file, PLAN.md, .claude or reference-photos changed.
  - Card, seen in a dev server (headless Chrome, save with ?skillrecord=art:5:0 and eight written marks, walked to the standing desk, Tab x4 to LOOK AT SKETCHBOOK, E). At 320 x 192, 960 x 576, 1280 x 768 and phone 390 x 844 (touch emulation, 3x pixels): it reads as a spiral sketchbook at first glance, even at 1x: brown cover with an ink edge, a warm grey-white sheet, a column of wire rings with dark punched holes down the left, the drawing laid on the sheet with a thin pencil-grey edge. It is calm (brown, grey-white, ink, the drawing's own colours; nothing bright, nothing moves). Wide: the name, the note and the two arrows sit in the right column, TOSS bottom right; none touches the rings, the picture or each other; the picture has equal margins. Phone: picture on top with an arrow button at each side clear of the rings and the picture, the name with TOSS on its right and the one-line note under it; the words start a few pixels right of the holes (close but not touching) and TOSS has about two native pixels of air above the note (tight, readable, no overlap). No clipping at any size; the dimmed room shows round the card. No readable text in the art; palette colours only (also checked by the new test over every fillRect).
  - The 48 cap, reproduced rather than taken on trust (fresh Chrome profiles, reduced motion on, works.book read from localStorage after every step). Drawings finished and closed alternately with E and Esc: each one kept at once (book 1; 1,2; 1,2,3; 1,2,3,4). A book seeded with 47 then drawn 3 more: 48 after the first, then the oldest falls out each time (2..49, 3..50): the cap is exactly 48 and trims the oldest. A seeded book of 60 loads as the newest 48 (n 13 to 60) after a reload; the card reaches the oldest of them with left presses and T tossed it (the book stays 48 entries, the oldest now a placeholder, as d4 says). Reload keeps the book.
  - Do I agree it is the design cap and not a bug? Yes for the cap: with 12 the 13th drawing pushed the oldest out silently, which matches what Marc saw. One other cause the author did not name in the log, by design from 260 and not a bug: with reduced motion off, a drawing closed (E or Esc) before the six-second reveal ends is never kept and pays nothing (seen: Esc after 2 s and E after 2 s left the book unchanged; the same draws closed after 8 s were kept). A player who skips the reveal will see fewer drawings than they started, with no word said. If Marc says the missing drawings were of that kind, the fix belongs to 260's Draw activity, not here. Also seen: after an aborted draw the desk choice stays on Draw (3 Tabs then land on Study Spanish), after a finished one it resets; harmless, harness-only. I found no cause in the card (it opens on the newest, pages from the cap are all reachable), the load (cap only trims past 48) or the merge.
  - Merge laws with the bigger cap, my own fuzz outside the repo (20,000 random triples of books of up to 78 marks, 30 percent tossed, 18,999 of 20,000 triples hit the 48 trim): where one drawing has one `n` on every copy (as the game makes it): commutative 0 failures, associative 0, idempotent 0. Where the same drawing carries different `n` on different copies: commutative and idempotent hold, associative fails in 3,480 of 20,000. That is the case I recorded in the first review (the game cannot make it: the order is copied with the drawing); the larger cap does not change it. Not a failure.
  - Criteria: the card now matches the stated sketchbook look (d8); the standard checks pass; no readable text, palette only; unverified items listed. Nothing else changed since the first approval except what the commit says.
  - PLAN.md table needs updating by the planner (261 done) if not already. Branch to merge: issue/261-sketchbook-look.
- 2026-12-03 (author, Marc's answers): d7 answered by Marc: keep the book at twelve, the encoding unchanged; d9 (backing out of the reveal keeps nothing) answered: keep as now, nothing changed. `BOOK_MAX` is back to 12 (drawing/kinds.ts, comments in works.ts), the 48 note and the `needs` entry are gone, the test that kept twenty now keeps twelve of twenty and reaches the oldest of them with the arrows, and the summary says twelve again. The merge fuzz still exercises the trim (books of up to 32 marks over 240 possible drawings). The spiral card (d8) stays. Tossed placeholders still hold a slot: I looked for a way to bound them apart from pages and there is none that keeps commutative, associative and idempotent (counterexample in `unverified:`), so it is stated rather than fixed.

- 2026-12-03 (reviewer 3, small re-check of commit 1e2aaa69: the book back at twelve): verdict APPROVE.
  - (a) With `BOOK_MAX` 12: twenty adds keep exactly the newest twelve (s 508 to 519, oldest first), save/load round trip identical. 12 drawn, 11 tossed, 1 drawn leaves 2 live (the stated cost). A shuffled 60-mark seeded save loads as 12 marks, but not the newest 12: `parseWorks` reads only the first `BOOK_MAX * 4` (48) entries before merging. That line is the same on main (not from this commit) and the game never writes more than 12, so only a hand-edited save is affected; noted, not a failure.
  - (b) My own fuzz (20000 triples, same n per drawing on every copy, 30% tossed, about 90% of merges at the cap): commutative, associative, idempotent, length at most 12, oldest first: 0 violations.
  - (c) The unbounded-placeholder claim: I tried a separate tombstone bound (live 12, tossed only newer than the oldest kept live page): associativity fails (found within 200000 random triples). I also tried a watermark floor (a dropped entry raises a floor that kills everything older): fails the laws in about 3 percent of triples. I did not find a design that works; I cannot prove none exists, but the author's claim holds for the obvious designs.
  - (d) No `48` left in src (grep); `art-skill.ts` untouched; diff stat holds only the issue's files (activities, apartment, drawing, game, interactable, sync/gen, tasks, tests, issue file).
  - (e) `npm test` 5169 passed, `npm run build` ok, `npm run sprites` leaves git clean, `check:dist` ok, `issues:check -- --validate` 306 valid.
