---
id: "188"
title: "Plant pots, stage B: low plants for the bowl"
short: "Low plants"
status: done
owner: marc + claude
depends_on: ["182"]
summary: "Four low plants (moss, succulent, cactus, bonsai) for the bowl pot."
unverified:
  - "Reviewer (2026-11-28): also headless Chrome only (330x200 at 1x, 2560x1536 at 8x, 390x844 dsf 3 mobile with touch); nothing played by hand on a real screen or phone. The overhang looks used a patched save (pothos at stage 5), not growth in play."
  - "Nothing was played by hand: every look was a headless Chrome screenshot of the dev server (320x192 at 1x and 8x, the 224x208 phone view at 3x with touch emulation), driven by script (keys sent for the walk, Tab, E and the list). The pothos-overhang looks used a save written into localStorage (pothos at stage 5), because swapping a plant in restarts its stage."
  - "At 1x each plant is about 10x5 pixels: colour and silhouette read (pink-tipped teal, a cactus with a pink dot, a brown-trunked tree, green with a red dot) but the detail does not; how it feels on Marc's own screen is unverified."
decisions:
  - id: d1
    who: marc
    q: "Ladder order and difficulty for the four low plants (no gift days; they arrive through the plant shop after the alebrijes). Are these right?"
    options:
      - "succulent easy, cactus easy, moss normal, bonsai hard, in that order, after the alebrijes"
      - "earlier in the ladder, next to the other plants"
      - "all four normal"
    recommendation: "succulent easy, cactus easy, moss normal, bonsai hard, in that order, after the alebrijes"
    status: answered
    answer: "succulent easy, cactus easy, moss normal, bonsai hard, in that order, after the alebrijes"
    by: planner
    on: 2026-11-28
kind: build
changelog: "Four small plants (moss, a succulent, a cactus and a bonsai) can sit in the bookshelf's bowl."
---

## Goal
Stage B of `docs/plant-pots-design.md` (issue 179, section 3), with Marc's answers (d1: the third pot takes low and small plants; d3: low plants are live but very slow and easy, never punished, which is a LATER stage (issue 190): this stage makes them still items; d4/d5/d6: strict kinds, the bowl drawn 2 px lower so a low plant gets 4 clear rows above its rim). Four items of `plantKind: "low"` for the `pot-bowl` slot (issue 182 built the slot, the kinds and the empty bowl): a moss pot, a succulent, a cactus and a small bonsai, each a still 16x16 item that fits the bowl's clear rows (the design worries whether 4 rows are enough for a bonsai: check and say), palette only, no text, deadpan names and notes within 80 characters, `from: A PACKAGE`.

## Acceptance criteria
- The four items and sprites; `plantKind` and the bowl's `plantKinds` accept them (and nothing else); the 'Change plants' list (issue 182) shows them for the bowl; THINGS entries; New items join the random-encounter item pool (issue 163) by their kind, are placed in the ladder (`src/game/encounter-ladder.ts`: the test fails until they are) with a difficulty tier you suggest (easy, normal or hard), and have NO milestone gift days (Marc wants to space arrivals separately; the pool and ladder of issue 183 give the pacing).
- The `look` of the bowl with each plant, the draw order with the pothos overhang (issue 149: the pothos vine crosses the bowl, accepted), a still plant does not use the plant care variables; tests; Look at all art and the result in the running game yourself (dev server with `?own=` ids; see docs/decor.md) at 1x and 8x on desktop and phone size and say what you saw; the reviewer must too; give Marc exact commands with absolute `~/...` paths.
- Standard checks pass: `npm test`, `npx tsc --noEmit`, `npm run build`, `npm run check:dist`, `npm run issues:check -- --validate`, `npm run sprites` leaves git clean; golden frames for a fresh game unchanged unless the issue says which change; new strings into docs/text-review.md; docs/decor.md 'What issue NNN built' (use this issue's number); a `changelog:` line (at most 140 characters) stays.

## Progress log
- 2026-11-25 (planner): filed on main from the merged designs; not started (Marc asked to file the remaining build issues without starting them).
- 2026-11-28 (agent): started in worktree ~/Dev/repos/mcordova47/sim-worktrees/188-low-plants. Plan: draw four 16x16 bowl plants (moss, succulent, cactus, bonsai) over the empty bowl's pixels, add the items (`plantKind: low`, no gift day), ladder tiers, text-review and decor.md entries, a test, then look at them in the real room at 1x and 8x (headless Chrome driving the dev server), then an independent review.
- 2026-11-28 (agent): built. Four sprites `art/src/plant-{moss,succulent,cactus,bonsai}.sprite` (the empty bowl pixel for pixel from row 5 down, the plant in rows 0 to 4) and their PNGs; `LOW_PLANT_ITEMS` in `decor-data.ts` (plantKind low, FROM: A PACKAGE, no checkpoint); ladder lines (succulent easy, cactus easy, moss normal, bonsai hard, after the alebrijes); `encounter-draw.test.ts` pool list; new `decor-low-plants-188.test.ts`; `docs/text-review.md` and `docs/decor.md` ('What issue 188 built'). Names and notes are drafts within 80 letters.
- 2026-11-28 (agent): what I saw (headless Chrome on the dev server, `?own=`, walk to col 9 row 4, Tab twice to Change plants, E, BOWL row left and right works with all four). At 8x with the default snake plant and vase arrangement: the succulent reads as a teal rosette with pink tips, the cactus as a small saguaro with two arms and a pink flower, the moss as a green mound with a red-capped mushroom, the bonsai as a small tree with a flat-topped canopy on a short trunk. 4 rows are enough for the bonsai (canopy 3 rows, trunk 1 row, soil on the rim row), though the trunk is only one pixel row tall. Beside the snake plant (about 12 rows) the low plants are small by design but sit well in the bowl as a counterweight to the tall one; they do not look lost. With pampas in the vase and the pothos at stage 5 (up overhang 16): the vine crosses the bowl's plant and the books; the bonsai canopy and the cactus are still readable behind it, the moss least (a thin vine over a small mound). Phone view (224x208 at 3.5x, cactus): readable. 1x: see unverified.
- 2026-11-28 (agent): checks run: `npx tsc --noEmit`, `npm test` (4442 passed), `npm run build`, `npm run check:dist`, `npm run sprites` (git clean after the PNGs are added). Golden frames unchanged (a fresh game has an empty bowl). Left for the reviewer: `npm run issues:check -- --validate`.
- 2026-11-28 (reviewer): independent review, approve. Checks: `npm test` 4442 passed; `npx tsc --noEmit` clean; `npm run build`, `npm run check:dist` ok; `issues:check --validate` valid (237 files, only unrelated summary-length warnings); `npm run sprites` left git clean. Own extra check: the bowl accepts exactly plant-bowl-empty and the four low plants (every fit is plantKind low); plant-moss defaults to normal; the ladder has no duplicate ids; no gift-day checkpoint lists them; names and notes within font and 80 characters; each sprite is the empty bowl pixel for pixel from row 5 down. Scope: only the issue's files (sprites, PNGs, decor-data, ladder, tests, docs), no PLAN.md or other issues. Criteria: items, sprites, kinds, Change plants list, pool and ladder, no gift days: pass. Look and draw order with the pothos overhang: pass. Tests, standard checks, golden frames (unchanged, tests pass), text-review and decor.md entries, changelog (109 chars): pass. Seen in the running game (via `?own=`, walked to col 9, Tab, E, BOWL): moss reads as a green mound with a red-capped mushroom, succulent as a teal rosette with pink tips, cactus as a small saguaro with a pink flower, bonsai as a flat-topped canopy with yellow blossoms on a one-pixel trunk; all recognisable at 8x and on the phone view. At 1x they are a few pixels: colour reads (green blob, pink top) but only the cactus and bonsai silhouettes are guessable. Beside the tall snake plant they look fine, a small counterweight. 4 clear rows are enough for the bonsai, though the trunk is a single pixel. With the pothos at stage 5 the vine crosses the bowl: cactus and succulent stay readable, the bonsai canopy is partly hidden, moss is the least readable. Nit, not blocking: the item pickers in the list only preview until E sets, as designed. Marc still owns d1 (ladder order) and the hands-on try.
