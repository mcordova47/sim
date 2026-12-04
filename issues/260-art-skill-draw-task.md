---
id: "260"
title: "ART skill and the Draw task at the desk"
short: "Art skill and Draw task"
status: done
owner: marc + claude
depends_on: ["259"]
summary: "Draw at the desk: pick a subject, watch it appear, see it kept; a ten-level ART skill that improves the drawings."
kind: build
changelog: "A new ART skill: draw at the desk, watch the page appear, and see your drawings get better."
unverified:
  - "How the six-second reveal feels in motion (its pacing and the number of steps) was only seen as stills at 1.5, 3.5 and 6.5 seconds, never played by a person."
  - "Real touch hardware: the phone view was a headless Chrome page at 390 x 844 with the touch layer on (the A button was not pressed there, only the keyboard); a real finger, the phone keyboard and a phone's real reduced-motion setting were not tried."
  - "Reduced motion was checked by tests (the finished card at once), not by turning the setting on in a browser."
  - "Other browsers and engines (Safari, Firefox, phones): the drawing is plain arithmetic and the golden test would show a difference, but it only ran in Node and one Chrome."
  - "Two real devices syncing the new record: the merge is tested through the sync documents and the live game loads and saves it, but no two real browsers were paired."
  - "Reviewer: the reveal for the simplest drawings has few steps (a level 1 mug is 3 pages, 2 seconds each); whether that reads as calm or as stuck was not judged in motion."
  - "The level lines (the toast text) were seen only for level 2 in the toast; the others are short (42 characters or fewer, tested) but were not each seen in the toast."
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
  - id: d7
    who: agent
    q: "How does the per-level pool rule sit beside settleSkill and the skills table's fixed `more`?"
    options:
      - "Derive each level's `more` from the pool rule in one table (src/game/art-skill.ts) and leave settleSkill, the record and the toast untouched"
      - "Teach settleSkill a second kind of level (a set of subjects drawn)"
    recommendation: "Derive each level's `more` from the pool rule in one table (src/game/art-skill.ts) and leave settleSkill, the record and the toast untouched"
    status: answered
    answer: "Derived `more`. The Draw list never offers a subject already drawn at the level, so every finished drawing is a new subject for the level and 'draw each offered subject once' is exactly 'N more finished sessions'. `more` for the level above L is drawingsNeeded(L): the earlier level of a pair gets floor(pool/2), the later the rest, levels 9 and 10 the whole pool, where pool(L) is the subjects unlocked at L. That gives [0,2,3,3,4,4,5,4,5,9] (39 drawings to level 10). A test plays the real list, sketchbook and stats level by level and checks every level moves up at exactly its last needed drawing."
    by: agent
    on: 2026-12-03
  - id: d8
    who: agent
    q: "Where is 'which subjects were drawn at this level' saved, and how does it merge across devices?"
    options:
      - "works.here = { l: ART level, k: subject numbers }, beside works.book; the higher level wins, the same level takes the union"
      - "inside the skill record"
    recommendation: "works.here = { l, k }, beside works.book; the higher level wins, the same level takes the union"
    status: answered
    answer: "works.here, in the works field that already syncs (so the sketchbook and this record travel together; the skill record's shape and its epoch rules are unchanged). It only means something while `l` equals the level you are at, so it is never reset by hand: a level-up (by drawing, a merge, the dev ?skills=) makes it read as empty. Merge: the higher level (the further-along side; the other is old), at the same level the union of drawn subjects (the safer side: nothing already drawn at this level is offered again). Never an empty menu: if the union covers everything unlocked while the level has not moved up (two devices' counts are joined by maximum, not summed), the whole list is offered again. Commutative, associative, idempotent (tested, and fuzzed through the sync documents). At most nine small numbers saved."
    by: agent
    on: 2026-12-03
  - id: d9
    who: agent
    q: "Which subjects unlock at which level? (Marc fixed: snake at 1; 3, 5, 7, 9 unlock nothing; paint and sculpt come later.)"
    options:
      - "1: sun, mug, plant, snake; 2: house, cat; 4: fish, lamp; 6: face"
      - "other"
    recommendation: "1: sun, mug, plant, snake; 2: house, cat; 4: fish, lamp; 6: face"
    status: answered
    answer: "That table (pools 4, 6, 6, 8, 8, 9, 9, 9, 9, 9). It keeps the even levels as the ones that give you something to draw, as 2 (fridge) and 4 (frames) will be the ones that give you a place to put them. One table in src/game/art-skill.ts to move them."
    by: agent
    on: 2026-12-03
  - id: d10
    who: agent
    q: "When is a drawing kept and counted?"
    options:
      - "when the card is closed (E, Escape or a tap): the sketchbook mark, the subject noted for this level and the finished session together"
      - "when the page finishes drawing"
    recommendation: "when the card is closed"
    status: answered
    answer: "When the card is closed, so the three (the mark, the note and the count the skill reads) are one moment and cannot drift apart if the tab is closed in between. Backing out of the list or of the six-second page keeps, counts and pays nothing, with no cooldown (a quiet end). Escape on the card closes it and keeps the drawing, since the drawing is made. The mark keeps the generator look (1 to 6) the ART level had when you started, so a later level never changes an old page."
    by: agent
    on: 2026-12-03
  - id: d11
    who: agent
    q: "The small choices: points, hours, cooldown, the card's words, the level lines."
    options:
      - "planner defaults, below"
    recommendation: "planner defaults, below"
    status: answered
    answer: "55 points, mood +6 and the ordinary ten-second cooldown (the journal's shape; no points that rise with level). Best hours 15:00 to 19:00 (the afternoon, not the journal's). The player stands at the standing desk (its own tiles, facing it) with the book in hand, no new pose. The reveal is the generator's own order of shapes (makeSteps in src/game/drawing), six seconds, the clock running; the list and the card hold the clock. The card reuses Examine's layout and field with the page at 4x (128 x 96 in the 148 px field), the subject's name and 'KEPT IN THE SKETCHBOOK.' and nothing about quality. Level lines talk only about what is built (colour, neat lines, ground, shadows and sky, border, new things to draw); the fridge, frames, paint by numbers, painting and sculpting are left out of them until 262, 263 and 268 to 270 reword the level that unlocks them (a wording change, no epoch). Words for the text review: the ten names and lines in src/game/art-skill.ts, the menu prompt WHAT TO DRAW?, the nine subject names and the card line."
    by: agent
    on: 2026-12-03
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
needs: []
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
- 2026-12-03 (author): starting. Plan: remove the plain snake and the one-in-six choice from the generator (goldens re-recorded honestly); an ART row with ten levels whose `more` is derived from the pool rule (d7); a small `works.here` record beside the sketchbook (d8) wired into the save, the sync document, reset and load (259 left the game not reading `works`); a Draw activity at the desk; tests; look at it in the dev server.
- 2026-12-03 (author): done, for review.
  - What changed. (1) Generator: the plain snake, `isLump` and the one-in-six choice are gone, so the snake is always the elephant one (hat at looks 1 and 2, cut-away at 3 and 4, coil at 5 and 6). Goldens re-recorded honestly: only the snake entries for seeds 1, 424242, 4294967294 and 4294967295 changed (they were plain snakes); the seeds 4, 6 and 9 (always lumps) and every other subject are byte-identical. The dev lab page and `scripts/render-drawings.ts` lost their plain/lump notes. `makeSteps` (new) returns the pages a drawing passes through, after each shape, for the reveal; it only watches and its last page is `make`'s. (2) `src/game/art-skill.ts` (new): the ART table: ten levels, looks 1,1,2,2,3,3,4,4,5,6, unlocks (d9), `drawingsNeeded` and `offered`, level names and lines; `SKILLS` has an `art` row (epoch 0, no legacyFrom) with `more` derived [0,2,3,3,4,4,5,4,5,9] (d7). (3) `works.here` (d8) in `drawing/works.ts` (`Here`, `parseHere`, `mergeHere`, `Sketchbook.noteDrawn/drawnAt`), merged in `sync/merge.ts`, fuzzed by `sync/gen.ts`. 259 had left the game not reading or saving `works`: `ProgressStore` now saves and loads it, `AchievementsFeature` loads it, saves on change, puts it in the sync document, `applyProgress` and reset. (4) The `draw` task (tasks.ts, apartment.ts desk list, afternoon hours, `book` look) and `activities/draw.ts`: list (the game's menu), six-second reveal, reduced motion shows the finished page, card in Examine's layout at 4x, kept on close; `ActivityHost.art`, `Game.sketchbook`, `Game.artLevel` (set in features.ts). Three existing tests were updated for the new task and activity type (game-activities, key-gate-menus, task-choice).
  - Files: src/game/art-skill.ts, src/game/activities/draw.ts, src/game/art-260.test.ts (new); src/game/config.ts, tasks.ts, apartment.ts, game.ts, activity.ts, features.ts, achievements/feature.ts, achievements/progress.ts, activities/index.ts, drawing/{generator,index,kinds,works}.ts, drawing/drawing.test.ts, drawing/golden/drawings.json, sync/{merge,gen}.ts, lab/drawing-lab.ts, scripts/render-drawings.ts, and the three tests above.
  - Viewed in the dev server (headless Chrome, port 5199, this worktree): at 960 x 576 (3x) the desk prompt reads "E DRAW <4/7>" (draw is the fourth of seven choices at the desk); the list "WHAT TO DRAW?" with PLANT, MUG, SUN, SNAKE at level 1 and nine rows at level 7 (it fits); the page draws itself (a single red-pen line plant half done at about 3.5 s, finished at 6.5 s); the card shows the page at 4x (each drawing pixel 12 screen pixels, centred in the dark field) with the name and "KEPT IN THE SKETCHBOOK." beside it. Cards at levels 3, 5, 7, 9, 10 (the cat): blue ink over dark fill with slipping colour (look 2), neat dark cat (look 3), grey cat on a cream ground (look 4), orange cat with shading (look 5), the same with a cream border (look 6): each reads as a better drawing than the last. At the true 1x (320 x 192) the card is the same layout, small but clear. Phone (390 x 844, touch layer on): the list and the narrow card (picture above, text below) fit with the pad and A and B buttons. After two drawings the toast read "ART 2/10 / A HOUSE AND A CAT TO DRAW." and the skills page listed "ART  A LITTLE MORE TO DRAW  2/10" under guitar and botany, with the long names fitting. I did not look at the snake card in the browser (it is covered by the unchanged generator's PNG sheets from 259 and the new golden and tests).
  - Criteria: ten levels and looks paired (tested); list hides repeats, last drawn levels up, top returns whole list, new unlock joins (tested, including a level-by-level play of the real list, sketchbook and stats: 39 drawings, every level moves up at exactly its last needed one); snake always the elephant one and at level 1 (tested); level 1 for a new skill with any history (tested, 253); merge/sync (laws tested, plus the live save, load, apply and reset); toast and skills page (seen); Draw at THE DESK, six-second reveal, reduced motion, card at 4x, recorded with the look (tested and seen); quiet-collecting and no text in the art (nothing is required, no score; the drawings are palette-key grids, tested palette-only); phone and keyboard both work (tapTargets, E, Esc, the game's menu; not mashing, class "menu" in the key-gate table).
  - Not built, as told: the fridge (262), frames (263), the sketchbook look (261). Nothing in the level lines mentions them.
  - Tests: npm test 215 files, 5079 passed, 1 skipped (was 214 files, 5033 passed): 45 new tests in src/game/art-260.test.ts, snake tests rewritten. npm run build, check:dist, sprites (git clean apart from my changes) and issues:check --validate pass.
- 2026-12-03 (reviewer, independent): approve. Checks run myself in the worktree: npm test 215 files, 5079 passed, 1 skipped; npm run build ok; npm run sprites leaves git clean; check:dist ok; issues:check --validate 306 valid. Own edge checks (vite-node, outside the repo): pools [4,6,6,8,8,9,9,9,9,9], need [2,3,3,4,4,5,4,5,9,9], `more` 0,2,3,3,4,4,5,4,5,9 (39), looks 1,1,2,2,3,3,4,4,5,6; a fresh `art` record is level 1 with base = the count at any history (0, 1, 50, 1000), junk records give level 1 or the top and never throw, a newer-epoch record is kept; `offered` clamps NaN, 0 and 99 and never answers an empty list; parseHere drops junk and parseWorks reads a save with no works, no book or a junk book; mergeHere 20000 random triples show no commutative, associative or idempotent violation; 9 subjects x 6 looks x 60 seeds: makeSteps ends at `make` every time and every cell is a palette key. Goldens: the diff touches only the snake entries (seeds 1, 424242, 4294967294, 4294967295). Nothing from reference-photos, PLAN.md or .claude is in the diff, and no fridge, frames or sketchbook page.
  - Real renders (headless Chrome, dev server on port 5288, this worktree): the desk prompt and the list "WHAT TO DRAW?" (level 1: PLANT, MUG, SUN, SNAKE; level 3 phone: six rows; level 9: nine rows, fits); the reveal as stills (a half-drawn red-free green plant line at about 1.5 s, finished by 6 s) with an empty right panel until the card; the card at 4x at levels 1, 5, 7 (true 1x 320 x 192: same layout, small but clear) and 10 (cat with cream border); the level 9 snake card (coiled snake round an elephant head, sky and ground); reduced motion on (prefers-reduced-motion): the card showed at once with no reveal; phone 390 x 844 with the touch layer: list and narrow card (picture above, words below) fit beside the pad. No readable text in any drawing; colours are the palette's.
  - Behaviour checked against the real save (localStorage): Esc in the list keeps nothing; Esc during the reveal keeps nothing (no count, no points, no mark, no cooldown); a tap during the reveal does nothing; closing the card with E, Esc or a tap writes the mark, `works.here` and the count together; the second list lacks the subject already drawn; two drawings at level 1 level up to ART 2/10 with the toast "A HOUSE AND A CAT TO DRAW." and the skills page row "ART  A LITTLE MORE TO DRAW  2/10"; after the level-up the stale `here` (l 1) reads as empty. Mouse clicks without the touch layer do nothing on the card (taps only exist in the touch layer, as for Examine).
  - Judgement of d7 to d11: sound. One point for Marc, not blocking: d6 can be read as one shared pool per pair, but the build takes each level's own pool (level 1 asks 2 of its 4, level 2 asks 3 of its 6, rather than splitting one pool); with a pool of 9 it gives exactly Marc's 4, 5, 4 example, and it is one table to change. Minor nits, not blocking: `noteDrawn` stores a subject number out of range in memory (it is dropped on save and load, and the game only passes valid ones); the simplest drawings have few reveal steps (level 1 mug: 3 pages).
  - Not verified: real touch hardware, how the reveal feels in motion, other browsers, two paired devices; listed in `unverified:`.
  - Verdict: approve. The PLAN.md table needs updating by the planner. Branch to merge: issue/260-art-skill-draw-task.
