---
id: "192"
title: "Furniture: replacements for the nightstand, desk, sofa and bookshelf"
short: "Furniture pieces"
status: review
owner: marc + claude
depends_on: ["172"]
summary: "Replacement sprites for four single-sprite furniture pieces, as items in furniture slots like the record stand."
kind: build
decisions:
  - id: d1
    who: marc
    q: "Which nightstands? Open the options page (group Nightstand): A apple crates, B teal mid-century cabinet, C cane cabinet, D steamer trunk."
    options:
      - "A, B and D (keep three)"
      - "all four"
      - "none of these: I will look up inspo"
    recommendation: "A, B and D: C (cane) reads as a flat strip at this size"
    status: open
  - id: d2
    who: marc
    q: "Which desks? Group Desk: A white laminate on steel legs, B dark walnut, C teal with a drawer, D pale pine on trestle legs."
    options:
      - "all four"
      - "A, B and D"
      - "none of these: I will look up inspo"
    recommendation: "all four (they differ most in colour and legs, and all keep the laptop, the two corners and the knee space)"
    status: open
  - id: d3
    who: marc
    q: "Which sofas? Group Sofa: A teal velvet, B dusk-blue Chesterfield, C cream linen with a knit throw, D mustard corduroy daybed."
    options:
      - "A, B and D"
      - "all four"
      - "none of these: I will look up inspo"
    recommendation: "A, B and D (C is pale and the closest to the floor tone; D is loud but clear)"
    status: open
  - id: d4
    who: marc
    q: "Which cube bookshelves? Group Cube bookshelf: A white, B dark walnut, C black frame with a light top, D dusk blue."
    options:
      - "A, B and D"
      - "all four"
      - "none of these: I will look up inspo"
    recommendation: "A, B and D (C's side rails crowd the pots)"
    status: open
  - id: d5
    who: marc
    q: "The starting things are now 18, so the THINGS page has two pages on the wide view (it had one). Leave it, or add a fourth row of cells?"
    options:
      - "leave it: two pages"
      - "a fourth row on the wide view"
    recommendation: "leave it: two pages (nothing is lost, and the page already pages)"
    status: open
needs:
  - who: marc
    kind: decide
    why: "Pick the furniture designs on the options page (d1 to d4); nothing ships until you do."
    since: 2026-11-27
unverified:
  - "The swap lists with a real replacement (not a placeholder) in the running game, and the new designs as items in the item ladder and the furniture shop: nothing ships until Marc picks."
  - "How the swaps and the poses feel with a real keyboard or a real phone (the reviewer drove a headless Chrome by key events and looked at stills only, so no animation, timing or touch feel)."
changelog: "New nightstands, desks, sofas and bookshelves can turn up and replace the old ones."
decisions:
  - id: d1
    who: marc
    q: "Which nightstands? Open the options page (group Nightstand): A apple crates, B teal mid-century cabinet, C cane cabinet, D steamer trunk."
    options:
      - "A, B and D (keep three)"
      - "all four"
      - "none of these: I will look up inspo"
    recommendation: "A, B and D: C (cane) reads as a flat strip at this size"
    status: open
  - id: d2
    who: marc
    q: "Which desks? Group Desk: A white laminate on steel legs, B dark walnut, C teal with a drawer, D pale pine on trestle legs."
    options:
      - "all four"
      - "A, B and D"
      - "none of these: I will look up inspo"
    recommendation: "all four (they differ most in colour and legs, and all keep the laptop, the two corners and the knee space)"
    status: open
  - id: d3
    who: marc
    q: "Which sofas? Group Sofa: A teal velvet, B dusk-blue Chesterfield, C cream linen with a knit throw, D mustard corduroy daybed."
    options:
      - "A, B and D"
      - "all four"
      - "none of these: I will look up inspo"
    recommendation: "A, B and D (C is pale and the closest to the floor tone; D is loud but clear)"
    status: open
  - id: d4
    who: marc
    q: "Which cube bookshelves? Group Cube bookshelf: A white, B dark walnut, C black frame with a light top, D dusk blue."
    options:
      - "A, B and D"
      - "all four"
      - "none of these: I will look up inspo"
    recommendation: "A, B and D (C's side rails crowd the pots)"
    status: open
  - id: d5
    who: marc
    q: "The starting things are now 18, so the THINGS page has two pages on the wide view (it had one). Leave it, or add a fourth row of cells?"
    options:
      - "leave it: two pages"
      - "a fourth row on the wide view"
    recommendation: "leave it: two pages (nothing is lost, and the page already pages)"
    status: open
needs: [{who: marc, kind: try, why: "Browse the 16 furniture candidates: cd ~/Dev/repos/mcordova47/sim-worktrees/192-furniture-pieces && npm run tools -- options (open groups); pick per piece (the agent recommends nightstand A, B, D; desk all four; sofa A, B, D; bookshelf A, B, D) or say 'go with your recommendations'; also whether THINGS stays at two pages", since: 2026-11-27}]
---

## Goal
Step N of `docs/decor-expansion-design.md` (section 8), with Marc's answer (furniture only through the delivery pipe and the item pool, one piece at a time) and the pattern issue 172 built for the record stand (a `furniture` slot on the piece, the piece keeps its sprite name and object name, the old piece goes to the inventory): nightstand (48x16 at (224, 16): keep the phone prop at local x 18, the painting above, the top strip free in the middle, the swap task for the bed painting), standing desk (64x32 at (96, 16): keep the laptop where the typing pose is (local x 32-47) and the two free corners (the trinket slot and clutter)), sofa (96x32 at (32, 80): keep the cushions where the poses are (`sit-sofa` local x 61, `read-sofa` local x 45), the north side stays the standing edge), cube bookshelf (16x64 at (160, 16): keep the plant pots and their props, the bare oak where the pots sit and no baked items there; it now has three pot slots and the cubbies: check issues 182 and 187). Poses that draw their own piece (typing at the desk, sitting on the sofa) must still look right with a replacement: say how each pose finds its piece and what you did.

## Acceptance criteria
- Per piece: a `furniture-<piece>` slot with the current piece as the owned default, a swap task ('Change nightstand', 'Change desk', 'Change sofa', 'Change bookshelf': no 'the'), 2 to 4 replacement designs each as items (Marc picks designs like for the record stand: put candidates on the options page first (`npm run tools -- options`) and ship only after Marc picks; ask via an open decision), the viewpoint rule (the south-wall pieces are drawn from behind: the sofa is, and the front faces north: remember the orientation lesson of issue 172: look at the original as the template), the THINGS cell for big things (crop or reduce: decide and say), the new items are in the item pool and the ladder (a furniture shop exists from issue 172), no gift days; tests (the poses, task spots, solids unchanged, the golden frames for a fresh game unchanged); Look at all art and the result in the running game yourself (dev server with `?own=` ids; see docs/decor.md) at 1x and 8x on desktop and phone size and say what you saw; the reviewer must too; give Marc exact commands with absolute `~/...` paths.
- Stage the work if it is too big for one review: the nightstand first, then desk, sofa, bookshelf, each independently releasable.
- Standard checks pass: `npm test`, `npx tsc --noEmit`, `npm run build`, `npm run check:dist`, `npm run issues:check -- --validate`, `npm run sprites` leaves git clean; golden frames for a fresh game unchanged unless the issue says which change; new strings into docs/text-review.md; docs/decor.md 'What issue NNN built' (use this issue's number); a `changelog:` line (at most 140 characters) stays.

## Progress log
- 2026-11-25 (planner): filed on main from the merged designs; not started (Marc asked to file the remaining build issues without starting them).
- 2026-11-27 (claude): started, in worktree sim-worktrees/192-furniture-pieces. Plan: (1) the mechanism for all four pieces (slots, defaults, swap tasks, non-obtainable placeholders, THINGS fit); (2) 3 to 4 candidates per piece on the options page only, nightstand first, then desk, sofa, bookshelf; nothing ships as an item until Marc picks.
- 2026-11-27 (claude): stage 1, the mechanism for all four pieces, and stage 2, the candidates for all four. Slots `furniture-nightstand` (48x16 at abs (224, 16)), `furniture-desk` (64x32 at (96, 16)), `furniture-sofa` (96x32 at (32, 80)) and `furniture-bookshelf` (16x64 at (160, 16)), each on its legend piece (name, sprite name and solids unchanged), each with the current piece as the owned default (`furniture-<piece>-old`), the swap tasks "Change nightstand", "Change desk", "Change sofa", "Change bookshelf" (the desk's before Examine so Examine stays last but one), and four non-obtainable placeholders (`furniture-test-*`, borrowed sprites). Poses: `type-desk` and `sit-sofa`/`read-sofa` find the piece by its sprite name (`desk`, `sofa-td`), which a swap never changes. The sofa poses are only the person, so they work over any sofa with plain cushion at x 45 to 77. The typing pose had a copy of the old desk's front edge baked into its rows 0 to 5; I emptied those rows in `player-type-desk` and regenerated the outfit versions (`npm run sprites`), so a new desk shows its own front; with the current desk the room is the same pixels (golden frames unchanged, tests green). THINGS: the entry draws a thing taller than 32 at 1x (the bookshelf, 16x64); the grid cell crops a tall thing to its top rows like the pantry and scales the wide ones down; the starting things are 18 now so the wide view has two pages (d5; test updated). Count and group tests updated; new test `src/game/decor-furniture-192.test.ts`. No gift days, no ladder entries, no shop change: nothing ships until Marc picks (d1 to d4, recommendations in the file).
- 2026-11-27 (claude): what I saw. I composed each candidate into the real room (`scripts/room-compose.mjs` now draws the props on the piece, the player at the task spot and the poses) and looked at 6x and 8x crops and the whole room at 1x, with the piece now beside each. NIGHTSTAND (a top strip for the phone, a front below): A apple crates reads clearly (books standing in the left crate, a basket in the right, a plank across); B teal mid-century reads as a painted cabinet on slim legs, the first draft was a thin bench and was redrawn with deeper drawers; C cane has a front only four pixels tall so it reads as a flat woven strip, the weakest; D steamer trunk reads best of all (straps, studs, latch), and the phone sits on the free middle of every top. DESK (laptop kept pixel for pixel): A white laminate on steel legs reads clean and modern, B walnut dark and heavy (first draft hairpin legs were jagged, redrawn as straight rods), C teal with a drawer and tapered legs, D pale pine with trestle ends (the first draft had a plank seam through the laptop and messy A-frame legs, fixed); with the typing pose playing, the chair and the player sit under the apron of each and the player is seen against the desk's own front, no old desk pixels show. SOFA (drawn from behind and above, the front on the north strip like the original): A teal velvet with channelled back and thin legs reads as a sofa, B dusk-blue Chesterfield with rolled arms and buttons reads best, C cream linen with a striped throw is pale against the floor but clear, D mustard corduroy daybed is loud and clear; the sitting and reading poses sit on the cushion with the seam left of the head on all four. BOOKSHELF (top view, pots kept bare): A white, B walnut and D dusk blue keep the vase, bowl and plant clear; C with slate side rails narrows the pots' ground and looks busy; the books on the tray and the band below are kept. Dropped before the page: none; the first drafts above were redrawn.
- 2026-11-27 (claude): stopping point. Everything in the issue's scope that does not need Marc is built; the delivery of a picked design (item entries, ladder tiers, the shop, text-review lines, the final sprites in `art/src` and `public/sprites`) is for after d1 to d4, per piece, like the record stand.
- 2026-11-27 (review, claude): STAGED REVIEW, verdict: CHANGES NOT NEEDED FOR WHAT IS BUILT; the issue stays in `review` because the acceptance criteria about shipped items are waiting on Marc's pick (d1 to d4). No fix is required from the author for the stage built. Checks: `npx tsc --noEmit` clean; `npm test` 182 files, 4327 passed, 1 skipped (the golden frames for a fresh game included); `npm run build` and `npm run check:dist` pass; `npm run issues:check -- --validate` 232 files valid (only older warnings); `npm run sprites` leaves `git status` clean; `npm run tools -- options` builds.
  - PASS (mechanism): my own script over `Decor` (not the author's test): saves with no decor, null, `{}`, wrong shapes load to the four old pieces; a save placing a test piece it does not own, an unknown id, another piece's test or old item, the record stand's test item, or an object in a furniture slot falls back to the default (98 assertions, 0 failures); owned and placed test pieces survive a save round trip and the old piece shows in the inventory; preview and clearPreview work and refuse unowned or wrong-size items; `place(null)` is refused; a fresh game has no new prompt (`canChange` false) and saves `placed: {}`; the piece's name, sprite, bounds and tiles are the same before and after any swap; `checkLevel` and `swapProblems` are empty; swapping all four at once round-trips.
  - PASS (poses): `type-desk`, `sit-sofa` and `read-sofa` find their piece by sprite name (`desk`, `sofa-td`), which a swap never changes. Rows 0 to 5 of `player-type-desk` and all 13 outfit versions (plus the three towel option versions) are empty and the other rows are identical to main (checked file by file against `git show main:`); with the current desk the room composited with the old pose and the new pose is identical (0 byte differences). The guitar pose is not drawn over any of the four pieces (its neck is north of the sofa), so it is unaffected.
  - PASS (candidates, pixel checks, all 16): every sprite is the exact slot size (48x16, 64x32, 96x32, 16x64), palette characters only, no parse errors. Nightstand: x16 to 34, rows 1 to 5 is plain surface (one colour per row) on all four. Desk: the laptop (x21 to 42, rows 3 to 15) is identical to `desk.sprite` on all four; both corners are plain top (right edge column is shaded); sofa: seat x49 to 77 is plain cushion (only the shaded top and bottom rows differ), the seam is on x47 to 48 only (A, B, C) and D has none, as its blurb says; bookshelf: rows 0 to 26 and 36 to 51 are bare (border row plus one body row), the book tray and band at rows 27 to 35 are kept (the books are identical, only the side and band colours follow each candidate).
  - Nits in the blurbs (not failures, the pictures are right): (1) the desk blurb says the laptop is kept for x20 to 44, rows 2 to 16, but row 16 (the old outline under the laptop) is the candidate's own apron colour on A, B and C; the laptop rows 3 to 15 are exact. (2) the desk blurb says the knee space x12 to 50, rows 22 to 31 is transparent: true for B and C only; A has the same one-pixel foot at x12, row 31 that the old desk has, and D's trestle leg reaches x12 (rows 22 to 31) and x13 (rows 30 to 31). The chair is at local x32 to 47, so nothing collides. (3) docs/decor.md says the tray is rows 27 to 32 and the issue file says 27 to 35: pick one.
  - PASS (THINGS): only the bookshelf (16x64) is affected by the `entryScale` change (the only item with h over 32 and w up to 96; rugs are wider); the entry shows it whole at 1x on the wide view and on the phone view (touch=1). The new cells are on page 1 of 2 on both. Look (nit for Marc, d5 already covers the pages): the bookshelf cell is the cropped top of the shelf, a plain tan block with no feature, so it reads as an empty tile; cropping to the front slice or scaling it down would show more. Not a failure: the criterion says decide and say, and the docs say crop.
  - SAW (options page, headless Chrome 1500 px wide, all four groups, every card): no horizontal overflow, cards stack in one column, 8x and 1x pictures, the in-room crop, the pose crops for desk and sofa and the whole room at 1x all draw. Candidates in the room (also combined four at a time at 3x): the nightstands read as a crate stand, a cabinet, a cane cabinet (a flat strip) and a steamer trunk, the trunk best; the phone prop sits on a plain strip on all four. Desks: laptop and corners intact, the typing pose shows the chair and the player under each desk's own apron, no old desk pixels. Sofas: from behind and above like the original, the sitting and reading poses sit on the plain cushion on all four, the Chesterfield reads best. Bookshelves: pots bare and clear on A, B and D; C's slate rails crowd the pots (agrees with the recommendation).
  - SAW (running game, vite dev server on port 5292 from the worktree, `?own=test`, headless Chrome driven by key events, 3x): the prompts 'Change nightstand' (3/3), 'Change desk' (8/8), 'Change sofa' (5/5), 'Change bookshelf' (4/4) appear at their pieces only when the test piece is owned (a fresh game has none); the list opens ('SOFA (IN PLACE)', 'TEST SOFA', 'SOFA GOES TO THE INVENTORY'), Down previews the placeholder in the room, E puts it up and the prompt stays offered because the old piece is now in the inventory. Doomscroll draws the sitting pose over the swapped sofa and Work at desk plays the typing pose over the swapped desk (chair and player at the desk). The phone, the pots and the plant stay on the swapped nightstand and bookshelf. One tooling note: headless Chrome set the page hidden after the first E until focus emulation was switched on; that is the harness, not the game.
  - STILL TO DO after Marc picks (the criteria not met yet, expected): the picked designs as items (`how`, `from`, `note`, `tags`), their ladder tiers and the furniture shop entries (no gift days), the text-review lines for those items, the final sprites in `art/src` and `public/sprites`, the real replacement run through the swap lists and poses in the running game at 1x and 8x on desktop and phone size, an explicit test that solids and task spots do not change (the author's test covers task spots and bounds; solids are covered only through the golden frames), and the `changelog:` line (set now, true only once something ships).
  - Scope: the diff against the merge base touches only this issue's files; `issues/197-options-page-fold.md` differs only because main moved on. `scripts/options.mjs` is also edited by the issue 197 worktree (the `furnitureCard` function here, the folding there), so expect a merge conflict to resolve by hand when both land. No `reference-photos/` content and no personal details found in the added files.
