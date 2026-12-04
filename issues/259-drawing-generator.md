---
id: "259"
title: "Drawing generator and the sketchbook store"
short: "Drawing generator"
status: done
owner: marc + claude
depends_on: []
summary: "A seeded, palette-only drawing generator and a tiny saved sketchbook of drawings, as pure code with tests and no game change."
kind: build
changelog: none
unverified:
  - "Nothing was run in a browser game: the generator is pure code checked in Node (tests and PNGs viewed); the dev lab page (drawing-lab.html) was only confirmed to be served and to compile, not looked at in a browser."
  - "That the pixels are identical in other browsers (Safari, Firefox, phones) was not tested: only one JavaScript engine was available. The sine is plain double arithmetic (no Math.sin) and the golden test would show a difference, but it has only run in Node."
  - "The 16x12 and 8x6 pictures were seen as PNG sheets only, not placed on the real fridge or wall."
  - "The `works` field is in the sync document and its merge, but the live game does not read or save it yet (stage B must add it to the save, the document the game builds, and applyProgress)."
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
needs: []
---

## Goal
Part of the ART skill and drawing plan (docs/drawing-design.md, issues 256 and 258). Marc's answers (issue 256): d2 a calm draw-in (pick a subject, the page draws itself, a card shows it); d3 you draw at THE DESK (the note's draft said the dining table: use the desk, the standing desk where the typing and journal tasks are, and say where the player stands); d4 the fridge from ART level 2 for any drawing, frames for a drawing made at level 4 or later; d5 frames are a FREE UNLOCK at ART level 4 (not a gift or an encounter item: reaching level 4 gives you frame items); d6 no selling or giving for now; d7 the skill is ART (issue 258: drawing is the first medium; painting and sculpting may come later; one skill and one set of levels, later mediums as tasks its levels unlock). The skill starts at level 1 from the moment it ships and never counts old history (issue 253). Quiet collecting: nothing required, no scarcity, no grades.

## Scope (from section 10 of the note, adjusted for the answers above)
port docs/drawing-mockups/drawing-gen.mjs to src/game/drawing/ as TypeScript: draw(subject, seed, level, size), no Math.sin (integer noise or a table), a version number, nine subjects (the snake with its one-in-six lump chosen by the seed), a medium in the entry point (`make(medium, ...)`, drawing the only one), three sizes; a golden test of a few seeds; tests for repeatability, palette-only and "every level adds something"; the optional `works` save field (`works: { book }`, marks {s,k,l,n,m?} capped at 12, tolerant load, sync merge as a union, left out when empty); a dev-only sample page. No task, no skill, no UI.

## Acceptance criteria
- Read docs/drawing-design.md first (the sections named in the scope) and the mock-ups in docs/drawing-mockups/. Tests as the note lists; the viewing requirement: look at everything you draw or change in the dev server at 1x and 4x, wide and narrow, and say plainly what you saw; a fresh reviewer too; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); no readable text; palette only; unverified items listed.

## Progress log
- 2026-11-30 (planner): filed on main from the drawing design (issues 256 and 258) after Marc's answers.
- 2026-12-01 (claude): started in worktree ~/Dev/repos/mcordova47/sim-worktrees/259-drawing-generator on branch issue/259-drawing-generator. Plan: src/game/drawing/ with kinds.ts (names, sizes, mark type: no generator code, so the store stays light), noise.ts (mulberry32 and a sine from plain arithmetic only, so every engine gives identical pixels), generator.ts (the port, nine subjects, plain snake and the one-in-six lump chosen by a hash of the seed), index.ts (make(medium, ...) with validation), works.ts (the sketchbook store, merge and parse); `works` added to the sync progress (merge.ts, gen.ts, worldText); tests plus a golden file; a dev page drawing-lab.html (like the music lab, never in the build) and scripts/render-drawings.ts (vite-node) for PNGs; check-dist learns to refuse the lab and the generator in a build.
- 2026-12-01 (claude): built. Files: src/game/drawing/{kinds,noise,generator,index,works}.ts, golden/drawings.json, drawing.test.ts, works.test.ts; src/game/sync/merge.ts (works in SyncProgress, normaliseProgress, mergeSaves, worldText), sync/gen.ts (random books), docs/sync.md (one row); drawing-lab.html and src/lab/drawing-lab.ts (dev page, not a build input); scripts/render-drawings.ts (PNG sheets); scripts/tools.mjs (`drawing-lab`, `drawings`); scripts/check-dist.mjs and deploy.test.mjs (the lab page and the generator must not be in a build); .gitignore (dist-drawings/).
  - Port: a plain port of the mock-up with `Math.sin`, `Math.cos`, `Math.hypot` and `**` removed (noise.ts has a sine from addition and multiplication only; distances are compared as squares). Compared with the mock-up generator on 8706 pictures (all subjects, seeds 0 to 59, levels 1 to 6, three sizes; the snake on the seeds that choose the lump): 0 different pixels. So the polynomial sine flips no pixel in that set, and the ported pictures are the mock-up's pictures.
  - One thing the mock-up did by accident: four lines were `tint(a) && tint(b)`, and `tint` returns nothing, so the second tint never ran (a cat at level 6 never got its sky window, a house at 5 no paper band, a sun at 5 no paper strip, the lump coil no paper band). The port keeps the pictures the author and Marc saw, so the dead second calls are removed, not "fixed".
  - Entry point: `make(medium, subject, seed, level, size)` (medium 0 = drawing; anything else refused), `draw(subject, seed, level, size)` for the drawing medium, `makeMark(mark, size)` which draws a stored mark again or answers null (unknown version, medium, subject, a size the snake has no look for). Subjects by name or number `k` (order: cat, plant, mug, house, sun, face, fish, lamp, snake). Version `DRAWING_VERSION = 1`. Validation: level must be a whole number 1 to 6, seed a whole number 0 to 4294967295, subject known, size one of the three, snake page-only; all RangeError.
  - Snake: `isLump(seed)` is a hash of the seed alone (about 16.7 percent over 60000 seeds), not the random run, so it does not move the other numbers. Lump seeds get the mock-up's hat, cutaway and coil looks exactly; the others get a new plain snake (two bends, head, eye, tongue; bands at 4, a light belly line at 5, dithered shade and a border at 6). Both are 32 x 24 only.
  - Store (works.ts): `Mark {s,k,l,n?,m?,v?}`, `parseMark` and `parseWorks` tolerant (junk dropped, defaults left out, capped, undefined when empty), `mergeBooks` (union by the drawing's inputs, larger n wins, newest 12 by n then by the marks' own numbers, so it is commutative, associative and idempotent), and a `Sketchbook` class (add numbers after the newest, rolls over quietly at 12, remove, load, toJSON, onChange). Sync: `progress.works` read in normaliseProgress, joined by union in mergeSaves, in worldText as the note asked (it only affects a tie), left out when empty, so an old save has the same text. The old-save test compares the canonical text of a progress with and without an empty works.
  - Not done on purpose (stage B): the live game does not build, save or apply `works` (feature.ts `doc()`, `applyProgress`, ProgressStore.save). Until then a document that arrives holding works would be reported as changed on each merge, but no build can make one. Stage B must plumb it.
  - Tests: drawing.test.ts (repeatable and palette-only for all 9 subjects x 6 levels x sizes x 12 seeds; the source holds no Math.sin or other engine-dependent function; sine within 1e-6; golden pictures; the level ladder; the snake; validation) and works.test.ts (store, tolerant load, the merge laws on random books and random documents). Golden: 3 seeds x levels 1, 3, 6 at 32 x 24 for every subject, 4 lump seeds for the snake, plus two 16 x 12 and two 8 x 6 per subject.
  - "Every level adds something" is tested as the note's table states it, not as strictly more of everything: level 1 is at most 3 colours (pen, paper, ink); a ground from level 4 and not before (the bottom-left pixel is no longer bare paper); a cream border at level 6 only; more colours two levels on on average (L1 to L3, L2 to L4, L3 to L5, L4 to L6), and level 6 at least 3 colours above level 1. Raw colour counts do dip by a level (a level 3 cat uses fewer than a level 2 one, since the slipping colour and the pen go).
  - Viewing: rendered every subject at levels 1 to 6 and all three sizes with `npm run tools -- drawings` and looked at the PNGs next to the mock-ups: the ladder (rows 1 to 8) looks the same as 01-ladder-all-subjects-by-level-4x.png, the cat at seed 21 is the same cat as 02-cat-levels-1-to-6-8x.png, the lump snake has the same hat, cutaway and coil as 09 (a different seed, so different colours), the 16 x 12 and 8 x 6 renders look like 07b. The plain snake is new.
  - Checks: `npm test` (214 files, 5033 passed), `npm run build`, `npm run check:dist` (ok; the bundle does not contain the generator), `npm run sprites` left git clean, `npm run issues:check -- --validate` ok, `tsc --noEmit` ok (part of build).
  - Status: review.
- 2026-12-01 (independent review, claude): verdict approve.
  - Checks I ran: `npm test` (214 files, 5033 passed, 1 skipped), `npm run build`, `npm run check:dist` (ok), `npm run sprites` (git status clean after), `npm run issues:check -- --validate` (299 valid; the only new warning is the 125-character summary of this issue, a headline nit). The generator is imported only inside src/game/drawing and the lab; the game bundle reaches only works.ts and kinds.ts (through sync/merge.ts), and the bundle holds no generator marker.
  - My own edge checks (outside the repo, a vite-node script): every bad level (0, 7, 1.5, NaN, Infinity, -1, a string, null, undefined), seed (negative, fractional, NaN, 4294967296, a string), subject (unknown name, 9, -1, 1.5, NaN, empty, "constructor", "__proto__", null), medium (1, -1, NaN, 0.5, undefined), size (23 rows, 0x0, 16x24, null, {}) and the snake at 16x12 or 8x6 throws a RangeError; the edges (seed 0, seed 4294967295, level 6, subject 8) draw. The snake lump: `isLump` is 16.68 percent over 60000 seeds, a plain seed and a lump seed give different level 1 pictures, and drawing another picture between two calls changes nothing. 9 subjects x 6 levels x allowed sizes x 40 seeds: 0 non-repeatable, every picture has the right rows and width, and only the 22 palette keys appear. No Math.sin, cos, hypot, pow, ** or other engine-dependent call in the generator or noise (only a mention in a comment; floor, imul, round, min and max remain). makeMark answers null for a later version, an unknown medium, a snake at the frame size and an unknown subject. Sketchbook: parse drops junk (out of range, NaN, fractional n, unknown medium, version 0, a non-list book), keeps no unknown fields, empty is undefined; over 5000 random triples of books with many ties in n and in the inputs, merge is commutative, associative (both groupings and the three-way form), idempotent and never longer than 12; 15 adds leave the newest 12; remove, a repeat add (no duplicate, n moves up), the n ceiling and a refused level 9 all behave.
  - Viewing (Read tool on my own renders in the review scratch folder, next to docs/drawing-mockups): the ladder (rows cat to lamp, six levels) matches 01-ladder-all-subjects-by-level-4x.png pixel for pixel as far as I can see; the cat at the mock-up seed matches 02-cat; the 32x24, 16x12 and 8x6 rows match 07b (the same page and its twin: the 8x6 papers are a few colour blobs, as in the mock-up, readable as 'a drawing of something' only by colour); the lump snake has the hat, the cutaway elephant and the coil of 09 (the seed differs, so the colours differ). They match the mock-ups. The plain snake (new): an orange snake in two bends with a tongue, a purple one-pen outline at level 1, slipped colour at 2, an ink outline at 3, a floor at 4, sky and a shadow at 5, a belly dither and a cream border at 6. It reads clearly as a snake, is calm and on style with the cat and fish; the body is thin next to the lump snake and the head small, but fine. I would accept it; Marc's d1 stays open for him.
  - Standing rules: no readable text in any picture; no real brands or characters; no book or author is named anywhere in the added code, comments, tests or issue text (searched the diff; the lump is called 'a big meal' and 'the elephant' only); nothing from reference-photos/; no personal details; quiet collecting (no counts, no scarcity, no grades in the code). Scope: only the files the issue named, plus docs/sync.md (one row) and the check-dist and tools scripts; no other issue or PLAN.md touched.
  - Per criterion: tests as the note lists (golden, repeatable, palette-only, every level adds something, validation, merge laws): pass. Viewing requirement by a fresh reviewer: pass for PNGs in Node (see unverified). Standard checks: pass. No readable text and palette only: pass. Unverified items listed: pass.
  - Nits, no change needed: the summary is 125 characters (validator warning); the 'level adds something' test is the note's table, not strict more of everything, as the author said, and I agree. The port keeps the four dead `tint(a) && tint(b)` second calls out so the pictures are the mock-up's; correct choice.
  - Not verified by me (left in unverified): other browser engines, the lab page in a real browser, the 16x12 and 8x6 pictures in the real fridge or wall, and the live game not yet reading or saving works (stage B).
  - Status: done. PLAN.md's table needs updating by the planner. Branch to merge: issue/259-drawing-generator.
