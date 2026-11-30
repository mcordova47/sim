---
id: "235"
title: "Window sill: two places for still things on the east windows"
short: "Window sill places"
status: done
owner: marc + claude
depends_on: []
summary: "Two sill places, one per east window with a ledge, take trinkets, still dried arrangements, low plants and later cuttings."
kind: build
changelog: "The two east windows get a ledge that holds small things."
unverified:
  - "How the oak ledge reads in a long play session and on a phone-size screen (looked at 1x and 8x on desktop only)."
  - "The Change sill list opened in a browser and a trinket put on the sill by hand; the swap and Examine are checked by tests and by the prompts in a headless browser, not by pressing E through the list."
  - "Whether the dried arrangements sitting a little into the ledge (they reach the bottom of their cell) look right to Marc."
  - "Review 2026-11-29: not checked in a real browser either: pressing E through the Change sill list (only the Game-level prompt cycle and the plan/place rules were exercised), a long play session, a phone-size screen, and whether Marc likes the oak plank (open decision d1)."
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
- 2026-11-29 (claude, review): independent review of branch issue/235-window-sill (one commit, 93bfa159 on main fef6f87b). Verdict: APPROVE.
  - Checks I ran myself: `npm test` 4709 passed, 1 skipped (202 files); `npm run build` ok; `npm run sprites` leaves `git status` clean; `npm run check:dist` ok; `npm run issues:check -- --validate` ok (281 files; only the 120-character summary warnings, one of them this file at 122).
  - Slots and props: `sill-window-upper` (288, 64) and `sill-window-lower` (288, 112), 16x16, no default, props on `w`/`W` at (0, 16); `PlantKind` has `window` and no item uses it yet. Pass.
  - Window pieces: `upper window` and `lower window`, each with the two blinds tasks plus its own `examine-` and `swap-` ("Change sill"); no "window and blinds" left in code (only in older docs, as history). Task stands: upper from (17, 4); lower from (17, 6) and (17, 7); every zone lies on its own window's tiles. Pass.
  - What fits (my script over all items): the 5 dried arrangements (including the vase arrangement), the 4 low plants and all 22 trinkets (including the goldfish bowl); all 16x16. Does not fit: the four houseplants, the empty pot, the empty vase and bowl (their `slots`), instruments, art, tree. The empty vase and bowl are not in a sill's choices and still are in their own pot's. Pass.
  - Examine gate, at Game level through the Tab cycle, both windows: trinket (three kinds tried): Examine and Change sill offered; dried arrangement, low plant: Change sill only; empty sill: blinds only; the desk's Examine unchanged. Pass.
  - Moves: sill to sill swaps; sill to empty works; a bowl or vase item to an empty sill is refused with the existing "CANNOT BE EMPTY" rule (the pot has a default), as the existing `plan` rule says, and is an ordinary swap once the sill holds something that fits the pot. Not a new behaviour. Reload round trip keeps the sill; an old save, a save naming an unowned or unfitting item on a sill, and a duplicate placement load without loss (the sill is just empty, placed stays free of it). A fresh game: `placed` is `{}`, no new prompt, the owned list unchanged. Pass (quiet collecting).
  - Drawing order: props are pushed after their piece with the same bottom edge as the window, so a sill item draws over the ledge, and the player cannot overlap it (the window column is blocked, the player stands at col 17). Pass by reading `game.ts` (not seen with a player walking by).
  - Art (rendered the three candidates open, closed and base at 1x and 8x, each with a trinket, the five dried arrangements and the four low plants on the oak ledge at 6x and 14x, and built the options page elsewhere and looked at the group "Window ledge (issue 235)"): the three candidates' rows 0 to 25 are byte-identical to the originals in git history for open, closed and base; each candidate's ledge rows (26 to 31) are the same in its open, closed and base files; `art/src` open, closed and base equal candidate A's files apart from the header comment. The base sprite keeps its own stripe glass, in step with the ledge. Palette only (`npm run sprites` validates), no text or brand. Edge-on, face-on to the wall, as art-style.md asks for east-wall fixtures. The oak plank reads clearly at 1x; trinkets stand in the middle of the top, low plants touch the back edge, dried arrangements stand in front and cover the lip and the bottom ink row (the eucalyptus, with its blue glass base, replaces the lip over its width). Fine to me, and already on the unverified list for Marc.
  - Small notes, not blockers: the closed blinds lost their pull cord (rows 27 to 28 of the old sprite, now under the ledge); the mockup files' header comments say "rows 27 to 31" while the ledge is rows 26 to 31 (comment only); the design note's section 6/7 say golden frames re-record, the issue criterion says they should not, and they do not (the test names sprites) so nothing to re-record. Tests changed in other files are all widened to the new places, none weakened.
  - Scope: only the files the issue names plus the mockup builders (`scripts/options.mjs`, `scripts/room-compose.mjs`, `art/options/`); no PLAN.md edit, no other issue edited; nothing from reference-photos; no personal data.
  - Could not verify (listed in `unverified`): the feel over a long session and on a phone-size screen; pressing E through the Change sill list in a real browser; Marc's liking of the oak plank (d1 and the `try` need stay open for Marc; the build is releasable with A).
  - Verdict: approve, status done. PLAN.md table needs updating by the planner.
