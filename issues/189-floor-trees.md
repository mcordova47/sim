---
id: "189"
title: "Plant pots, stage E: small trees in the floor nook"
short: "Floor trees"
status: done
owner: marc + claude
depends_on: ["172", "182"]
summary: "A floor slot in the shut-in square next to the sofa, lamp and record stand, for small trees."
kind: build
unverified:
  - "Third review (2026-11-29): the round-2 redraw was looked at in headless Chrome only (1x at 340x260, about 4x crop); Marc's own screen and phone are unverified and whether he likes the trees is his call."
  - "Second review (2026-11-29): the redraw was looked at in headless Chrome only (1x, about 4x, 8x), no phone viewport; Marc's own screen is unverified and whether the leaf clusters read as the plants is his call."
  - "Nothing was played by hand: every look was a headless Chrome screenshot of the dev server (340x260 at 1x, 1300x900 at about 4x and 8x via device scale 2, 390x800 phone), driven by script (keys for the walk, Tab, E and the list); how the trees feel on Marc's own screen and phone is unverified."
  - "Reviewer (2026-11-29): same limits as the worker. Only headless Chrome and scripted keys were used; how the trees feel on Marc's own screen and phone (a real touch device) is unverified, and the d1 ladder tiers are Marc's call."
  - "Redrawn near top-down (2026-11-29): looked at in headless Chrome only; Marc has not yet seen the redraw. The rubber plant and fig leaves read as leaf clusters rather than detailed leaves."
  - "At 1x each tree is about 14x14 pixels: colour and silhouette read (a fan of fronds in a terracotta pot, dark leaves in a grey pot, light leaves on a trunk in a white pot) but not the detail."
decisions:
  - id: d1
    who: marc
    q: "Ladder difficulty for the three trees (no gift days; they come through the plant shop after the low plants). Are these right?"
    options:
      - "palm easy, rubber plant normal, fiddle-leaf fig hard"
      - "all three hard (trees are the big find)"
      - "all three normal"
    recommendation: "palm easy, rubber plant normal, fiddle-leaf fig hard"
    status: open
changelog: "Small trees can stand in the nook next to the sofa, the lamp and the record stand."
---

## Goal
Stage E of `docs/plant-pots-design.md` (issue 179, section 7), with Marc's answers (d2: trees on the floor later; d8: 16x16 small trees in the shut-in square, with a swap task on the record stand): the only unreachable floor tile is col 8, row 7, abs (128, 112), shut in by the lamp table, the record stand and two walls (reachable standing spots col 9 row 6 and col 10 row 7). A slot `tree-floor` (kind plant, `plantKind: "tree"`, 16x16, empty by default so a fresh game is unchanged) with a prop on that tile, a swap task offered on the record stand piece (the record stand now has its own 'Change record stand' task: check the choice cycle and the zones, and the task spots) or the lamp table, whichever the design and the map allow, and three small trees as still items (a potted palm, a rubber plant, a fiddle-leaf fig), the crown staying inside the tile (a tall 16x32 tree was rejected: it would cover the lamp).

## Acceptance criteria
- The slot, prop, task and the three trees (sprites palette only, no text, deadpan notes, `from: A PACKAGE`); draw order against the lamp table, the record stand and the player; the tile stays unreachable and solid as before; tests; New items join the random-encounter item pool (issue 163) by their kind, are placed in the ladder (`src/game/encounter-ladder.ts`: the test fails until they are) with a difficulty tier you suggest (easy, normal or hard), and have NO milestone gift days (Marc wants to space arrivals separately; the pool and ladder of issue 183 give the pacing).
- Look at all art and the result in the running game yourself (dev server with `?own=` ids; see docs/decor.md) at 1x and 8x on desktop and phone size and say what you saw; the reviewer must too; give Marc exact commands with absolute `~/...` paths.
- Standard checks pass: `npm test`, `npx tsc --noEmit`, `npm run build`, `npm run check:dist`, `npm run issues:check -- --validate`, `npm run sprites` leaves git clean; golden frames for a fresh game unchanged unless the issue says which change; new strings into docs/text-review.md; docs/decor.md 'What issue NNN built' (use this issue's number); a `changelog:` line (at most 140 characters) stays.

## Progress log
- 2026-11-25 (planner): filed on main from the merged designs; not started (Marc asked to file the remaining build issues without starting them).
- 2026-11-29 (worker): started. Plan: slot `tree-floor` at col 8 row 7 as a prop on the record stand, a third task on the stand (Change tree), three 16x16 trees, pool and ladder entries, tests and docs.
- 2026-11-29 (worker): built. `PlantKind` gains `tree`; slot `tree-floor` (no default) and `TREE_ITEMS` in `decor-data.ts`; prop `tree` on `R` at (-16, 0) and `swap-tree-floor` in `R.tasks` (`apartment.ts`); "Change tree" in `tasks.ts`; ladder (palm easy, rubber plant normal, fig hard, after the low plants); three sprites `art/src/plant-tree-{palm,rubber,fig}.sprite`; tests in `decor-floor-trees-189.test.ts` and three existing tests updated for the new slot and items (`decor.test.ts`, `plant-pots.test.ts`, `encounter-draw.test.ts`); docs/decor.md and docs/text-review.md. The map is untouched: the nook is still enclosed and unreachable (tested by flood fill); golden frames unchanged (the slot starts empty). Looked at all three trees in the running game at 1x, about 4x and 8x with the sofa, lamp table, stand, player and bookshelf plants around: the crown stays in the tile and the lamp is clear; the trees draw after the lamp table. Open decision d1 (ladder tiers) records the recommended default.
- 2026-11-29 (reviewer): independent review. Verdict: **approve**.
  - Checks run: `npm test` (201 files, 4686 passed), `npx tsc --noEmit`, `npm run build`, `npm run check:dist`, `npm run issues:check -- --validate` (263 valid), `npm run sprites` (git clean afterwards): all pass.
  - Slot, prop, task: pass. My own vite-node script: no solid touches the nook rect (128,112,16,16) and the map is untouched; flood fill shows it enclosed (lamp table above, stand right, walls left and below), so it stays unreachable (it was never a solid tile, only shut in, as before). Walking in the running game from col 9 row 6 and col 10 row 7 never reached it. Change tree is offered only with a spare tree, with Tab cycling beside Choose a record (2 choices at 1x with trees owned, no Change record stand without a spare stand).
  - Draw order: pass. Props sort by the stand's bottom (128) and the lamp table's bottom is 112, so the tree draws after the lamp table; the player at col 9 row 6 (bottom 112) draws before it and never overlaps the tile. Seen at 1x, 4x, 8x: lamp clear, crown inside the tile.
  - Trees, sprites, notes: pass. Three 16x16 palette-only sprites (read as a palm in a terracotta pot, rubber plant in a grey pot, fig in a white pot at 8x); names and notes deadpan, FROM: A PACKAGE, no checkpoint (no gift day). Fit only `tree-floor`.
  - Save: pass. Old save with no tree key loads with the slot empty and no tree owned; a save placing a non-tree or an unknown id there is cut down to empty; round trip of a placed tree tested.
  - Pool and ladder: pass (palm easy, rubber normal, fig hard after plant-bonsai; in `itemPool`). Tiers stay open decision d1.
  - Look at the game: pass at 340x260 (1x), 1300x900 and 2400x1600 at device scale 2 (about 4x and 8x), and 390x800 phone viewport with touch emulation: no console errors, swap list TREE IN THE NOOK works, tree appears next to the stand.
  - Scope: the branch is behind main (the three-dot diff touches only issue 189's files; two-dot shows main's later issue files, not this branch's). Docs (decor.md, text-review.md) updated. No privacy problems.
  - Unverified: feel on Marc's own screen and phone.
- 2026-11-29 (worker): Marc: the trees were drawn from the front, but the nook is on the south wall, so they must be near top-down. Redrew all three (`plant-tree-*.sprite`): a round pot top seen from above (terracotta, grey, white) with soil and an ink rim, and the crown seen from above spreading over it: palm = thin fronds from a hub, rubber plant = broad dark ink-edged leaves with a light midrib, fiddle-leaf fig = four big violin leaves with dark veins around a short trunk. Still 16x16, palette only, crown inside the tile, same draw order; ids unchanged. The item picture in the lists is the same sprite. Pinned sprite test relaxed from front-view rows to 'fills the tile'; docs updated. Looked at the room again at 1x, about 4x and 8x with sofa, lamp table, stand, player and bookshelf plants: the three read apart (fan, dark rosette, X of big bright leaves) and nothing crosses the lamp table. Needs a fresh review.
- 2026-11-29 (reviewer, second review after the redraw): verdict **changes needed**; status stays `review` as asked.
  - Checks run: `npm test` (201 files, 4686 passed), `npx tsc --noEmit`, `npm run build`, `npm run check:dist`, `npm run issues:check -- --validate` (263 valid), `npm run sprites` (git clean): all pass.
  - Perspective (south-wall rule): pass. All three are round pot tops with a crown seen from above, no front face, in the same near top-down class as the record stand crate, sofa and lamp table beside them.
  - Palette only, 16x16, crown inside the tile: pass (sprite test; at 8x nothing crosses the lamp table, the stand or the sofa). Draw order after lamp table, sofa and player: pass (props sort by the stand's bottom, tested; seen in game). Item picture in lists is the same sprite (`sprite: id`, tested): pass.
  - Recognisable and distinct at 1x: **weak**. Looked at 1x (340x260), about 4x and about 8x with the sofa, lamp, stand and player around.
    - Palm: best of the three. A fan of fronds over a terracotta rim reads as a potted plant from above, though a little like a wreath.
    - Rubber plant: reads as a four-leaf clover or a green rosette. The grey pot top is almost entirely hidden by the leaves, so nothing says "pot" or "rubber plant".
    - Fiddle-leaf fig: reads as a butterfly or a bow tie (two big leaf pairs on a vertical trunk). The white pot is hidden except one stray grey-white pixel at the bottom edge that looks like a mistake. Not clearly a fig.
    - Rubber and fig are both big green leaf clusters of about the same size and colour, so at 1x they read apart by outline only (clover vs bow); only the palm is clearly different by colour (terracotta).
  - Checklist for the author:
    - [ ] Let more of the pot top show on the rubber plant and the fig (rim and soil), as the palm does, so each is clearly a plant in a pot from above.
    - [ ] Fix or remove the stray pixel at the fig's bottom edge (column 8, row 15 region in the game).
    - [ ] Give the rubber plant and fig a more different look (leaf shape, colour or size), so the rubber plant is not a clover and the fig is not a bow tie.
    - [ ] Redo the look at 1x, 4x and 8x and say what each reads as.
  - Scope: only art, one test, docs/decor.md and this file in the redraw commit. No privacy problems.
  - Unverified: how the redraw looks on Marc's own screen and phone (headless Chrome only, no phone viewport or touch this time); whether Marc finds the leaf clusters recognisable is his call. The look verdict above is my reading of screenshots.
- 2026-11-29 (worker, round 2): worked the reviewer's checklist. Rubber plant is now a six-point star of long dark leaves with a red centre leaf and the grey pot rim showing between; the fig is three big bright leaves fanned from a short trunk with the white rim and soil showing, and the stray pixel is gone (the fig no longer has a fifth leaf). Looked again at 1x, 4x and 8x with the sofa, lamp table, stand, player and shelf plants: palm = fan on a terracotta pot, rubber = dark star on grey, fig = three broad light leaves on white. Checklist ticked: [x] more pot top, [x] stray pixel, [x] rubber vs fig distinct, [x] looked again. Needs a new review.
- 2026-11-29 (reviewer, third review, final): verdict **approve**; status `done`.
  - Checks run: `npm test` (201 files, 4686 passed), `npx tsc --noEmit`, `npm run build`, `npm run check:dist`, `npm run issues:check -- --validate` (263 valid), `npm run sprites` (git clean): all pass.
  - Looked at the running game (`?own=` the three trees, dev server on 5190) at 1x (340x260) and about 4x (1300x900, device scale 2, cropped on the nook), with the sofa, lamp table, record stand and player around.
    - Palm: a fan of green fronds over an orange terracotta rim, reads as a potted palm from above.
    - Rubber plant: a dark green six-point star with a red centre leaf on a grey pot rim, reads as a plant in a pot from above; no longer a clover.
    - Fiddle-leaf fig: three broad light-green leaves fanned from a short brown trunk on a white rim with soil; reads as a leafy plant from above and is clearly different from the dark star. The stray pixel is gone.
    - The three are distinct by colour and shape at 1x and 4x (orange fan, dark star on grey, light three-leaf on white). At 1x each is a small green blob in the nook, as expected at 16x16, but it reads as a plant.
  - Perspective (south-wall rule), palette only, crown inside the tile (nothing crosses the lamp table, stand or sofa), draw order after lamp table, sofa and player, item picture in lists is the same sprite: pass (as in the second review; the round-2 commit touched only two sprites, their PNGs, one docs line and this file).
  - Scope and privacy: fine.
  - Decent, not perfect: hand-drawn 16x16; Marc can ask for more. Open decision d1 (ladder tiers) stays his.
  - PLAN.md table needs updating by the planner.
