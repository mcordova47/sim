---
id: "235"
title: "Window sill: two places for still things on the east windows"
short: "Window sill places"
status: review
owner: marc + claude
depends_on: []
summary: "Two sill places, one per east window with a ledge, take trinkets, still dried arrangements, low plants and later cuttings."
kind: build
changelog: "The two east windows get a ledge that holds small things."
unverified:
  - "How the oak ledge reads in a long play session and on a phone-size screen (looked at 1x and 8x on desktop only)."
  - "The Change sill list opened in a browser and a trinket put on the sill by hand; the swap and Examine are checked by tests and by the prompts in a headless browser, not by pressing E through the list."
  - "Whether the dried arrangements sitting a little into the ledge (they reach the bottom of their cell) look right to Marc."
needs:
  - who: marc
    kind: try
    why: "Look at the three ledge looks on the options page (npm run tools -- options, group Window ledge) and the game, and pick one; the build uses A, the oak plank."
    since: 2026-11-29
decisions:
  - id: d1
    who: marc
    q: "Which ledge look for the two east windows? (Mockup: the options page group Window ledge, issue 235.)"
    options:
      - "A, an oak plank: cream top, tan front lip, the warm wood of the floor (in the build)"
      - "B, a white painted ledge, flush with the window frame and the radiator"
      - "C, a narrow slate stone slab, the coolest and shortest"
      - "something else"
    recommendation: "A, an oak plank: cream top, tan front lip, the warm wood of the floor (in the build)"
    status: open
---

## Goal
Stage A of the design. Replaces the sill half of issue 169 (169 keeps the wall shelf). Marc looks at a mockup of the ledge on a fresh game first (as issue 169 d1 did for the shelf): put the mockup on the options page or in docs and record a `try` need before building the final art.

Design: docs/window-sill-design.md (issue 226; all nine decisions are answered in issues/226-window-sill-holds-anything.md; the main ones: copies must be ephemeral (d1), two sill places sharing one ledge (d2), at most the plant and its cutting (d3), no care at first (d4), the four houseplants are cuttable (d5), the plant must be grown (d6), a cutting arrives potted at once (d7), only cuttings stand on the sill, not the houseplants (d8), the sill also holds trinkets, still dried arrangements and still low plants (d9)).

## Acceptance criteria
- `sill-window-lower` and `sill-window-upper` slots (no default), their props on the two windows (abs (288, 112) and (288, 64), 16x16), the window pieces renamed and each with its own swap task, the Examine gate (trinkets only) and the exclusion of the always-owned empty vase and bowl, `plantKinds` takes the new kind `window`; the two window sprites edited (a ledge, open and closed) and the base sprite `window-blinds.sprite` kept in step; tests including the `apartment.test.ts` name check; golden frames re-recorded only if a fresh game's frames change (they should not: the places start empty); a 'What issue 235 built' section in docs/decor.md.
- Read docs/window-sill-design.md first (the sections named above and section 7's table). Tests as the note lists; look at everything you draw in the dev server at 1x and 8x and say what you saw; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; quiet collecting (nothing lost, nothing required, old saves load unchanged); unverified items listed.

## Progress log
- 2026-11-29 (planner): filed on main from the window sill design (issue 226).
- 2026-11-29 (claude, start): worktree ~/Dev/repos/mcordova47/sim-worktrees/235-window-sill on branch issue/235-window-sill. Plan: draw the ledge first (three candidates, art/options/window-sill/), put a mockup group on the options page (the windows open and closed, a fresh game, a trinket, a dried arrangement, a low plant, the whole room), then, without waiting for the answer, build stage A with the recommended oak plank and keep the other two as open candidates.
- 2026-11-29 (claude, built, for review): stage A of docs/window-sill-design.md.
  - Art: the ledge (an oak plank, rows 26 to 31) baked into `window-blinds-open.sprite`, `window-blinds-closed.sprite` and the base `window-blinds.sprite`; candidates A (oak, in the build), B (white) and C (slate) with open, closed and base files each in `art/options/window-sill/`, plus the old windows as `sill-now-*`. The first drawing had a 5-row ledge with the top at cell row 12; low plants end at row 9 of their cell, so they floated 3 px above it. Redrawn 6 rows deep (top surface from cell row 10) so a low plant's pot touches the back edge, a trinket (foot row 12) stands in the middle and a dried arrangement (reaches row 15) stands at the front. The east windows are drawn edge-on (art-style: wall fixtures on side walls stay face-on to the wall), so the ledge is seen from the room, slightly above: ink back edge, three rows of top, a front lip.
  - Options page: group `window-sill` (kind `sill`, open) in `art/options/options.json`, built by `scripts/options.mjs` (`sillCard`): the old windows and each candidate, open and closed at 8x and 1x, a fresh game, a trinket on the lower sill and a dried arrangement on the upper, a low plant and a trinket, the vase and a low plant, and the whole room at 1x. `scripts/room-compose.mjs` got `closed` and `sill` options and learned the two window pieces.
  - Engine: slots `sill-window-upper` and `sill-window-lower` (no default); `PlantKind` `window`; props on the two windows; the window defs split into `upper window` and `lower window`, each with `examine-*` and `swap-*` ("Change sill"); the Examine gate (`heldKinds` on the task, `hidden` in `game.ts`); `slots` lists on the empty vase and bowl.
  - Tests: new `src/game/window-sill-235.test.ts` (13 tests). Changed: `apartment.test.ts` (window names), `side-project-room.test.ts` (ids and the stateful filter), `decor.test.ts`, `plant-pots.test.ts`, `decor-low-plants-188.test.ts`, `decor-plants-147.test.ts`, `decor-trinkets.test.ts`.
  - Golden frames: the test passes unchanged and was not re-recorded (the recorded calls name sprites, and the places start empty). The issue's criterion said they should not change; the design note's section 6 said they would re-record. They did not.
  - Docs: a 'What issue 235 built' section in docs/decor.md, including how to switch the look.
  - Checked: `npm test` (4709 passed), `npm run build`, `npm run sprites` (clean after committing the regenerated PNGs), `npm run check:dist`; the real game in headless Chrome with a seeded save: a fresh game with blinds open and closed, a trinket, dried arrangements, low plants, a lavender bundle and a vase on the sills at 8x; the prompt cycle at the lower window (a fresh game: blinds only; a spare owned: Change sill added; a trinket on the sill: Examine added; a plant on the sill: no Examine).
  - Not checked: see `unverified`. Files likely to conflict with issue 220: `decor-data.ts` (slots near the tree, the empty items' lines) and nothing else I know of.
