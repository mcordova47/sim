---
id: "189"
title: "Plant pots, stage E: small trees in the floor nook"
short: "Floor trees"
status: review
owner: marc + claude
depends_on: ["172", "182"]
summary: "A floor slot in the shut-in square next to the sofa, lamp and record stand, for small trees."
kind: build
unverified:
  - "Nothing was played by hand: every look was a headless Chrome screenshot of the dev server (340x260 at 1x, 1300x900 at about 4x and 8x via device scale 2, 390x800 phone), driven by script (keys for the walk, Tab, E and the list); how the trees feel on Marc's own screen and phone is unverified."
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
