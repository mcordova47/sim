---
id: "236"
title: "Cuttings: one ephemeral item per houseplant (window kind)"
short: "Ephemeral cuttings"
status: todo
owner: marc + claude
depends_on: ["235"]
summary: "Four fixed cutting items you hold only while you have one, kept in a small held list in the save; replacing one makes it"
kind: build
changelog: none
decisions:
  - id: d1
    who: marc
    q: "The cutting items' names, notes and FROM line (the design said YOUR OWN CUTTING, but the THINGS page test bans the word OWN, so it is FROM: A CUTTING). Keep as built?"
    options:
      - "keep: SNAKE CUTTING 'A SMALL ONE OF THE SNAKE PLANT. IT STANDS UP BY ITSELF.'; POTHOS CUTTING 'A BIT OF POTHOS IN A TINY POT. IT HAS NOT NOTICED THE MOVE.'; MONSTERA CUTTING 'A YOUNG MONSTERA. THE HOLES ARE STILL ON ORDER.'; SPIDER CUTTING 'THE SMALLER ONE THAT NOBODY ASKED FOR. NOW IT HAS A POT.'"
      - "rewrite some (say which)"
    recommendation: "keep: SNAKE CUTTING 'A SMALL ONE OF THE SNAKE PLANT. IT STANDS UP BY ITSELF.'; POTHOS CUTTING 'A BIT OF POTHOS IN A TINY POT. IT HAS NOT NOTICED THE MOVE.'; MONSTERA CUTTING 'A YOUNG MONSTERA. THE HOLES ARE STILL ON ORDER.'; SPIDER CUTTING 'THE SMALLER ONE THAT NOBODY ASKED FOR. NOW IT HAS A POT.'"
    status: open
needs: [{who: marc, kind: try, why: "Try a cutting on the sill (nothing gives one yet; ?own= holds one): cd ~/Dev/repos/mcordova47/sim-worktrees/236-ephemeral-cuttings && npm run dev, open http://localhost:5173/?set=blinds:1&own=plant-pothos-cutting,trinket-goose-egg, stand at col 17 row 6 (or row 4 for the upper window) facing east, Tab to Change sill, E, pick POTHOS CUTTING, E; reload without ?own= (still there); replace it with the goose egg (it vanishes from the sill and THINGS). Then answer d1 (names and notes)", since: 2026-11-29}]
---

## Goal
Stage B of the design. A cutting is never sold or on the ladder; it only comes from the botany task (issue 237).

Design: docs/window-sill-design.md (issue 226; all nine decisions are answered in issues/226-window-sill-holds-anything.md; the main ones: copies must be ephemeral (d1), two sill places sharing one ledge (d2), at most the plant and its cutting (d3), no care at first (d4), the four houseplants are cuttable (d5), the plant must be grown (d6), a cutting arrives potted at once (d7), only cuttings stand on the sill, not the houseplants (d8), the sill also holds trinkets, still dried arrangements and still low plants (d9)).

## Acceptance criteria
- The `window` plant kind; four fixed items `plant-<kind>-cutting` with `ephemeral: true` and `how: "cutting"` and their FROM line; `Decor.hold`; the release rule in `place()` (replacing a cutting, or choosing NOTHING for its place, releases it; moving it between the two sill places does not); `toJSON` and `parseDecor` for the new `cuttings` field (an ephemeral id found in a raw `owned` array is dropped; `reset()` clears the held list); `merge.ts` (strip ephemeral ids from the union; the winner's `cuttings`, from the newer-played side like the equipped outfits; add `cuttings` to `worldText` and to `sync/gen.ts`); the pool and ladder skip ephemeral items; the tests the note names change (`apartment.test.ts`, `decor-low-plants-188.test.ts`, `plant-pots.test.ts`, `decor.test.ts`, the owned-never-changes assertion in `decor-inventory.test.ts`); docs/decor.md's 'items cannot be lost' rule gets a note for cuttings; `?own=` can hold a cutting for trying. Tests: hold, release by replacing, by NOTHING, a move between places, reload, an old save, a merge both ways, an older-build read.
- Read docs/window-sill-design.md first (the sections named above and section 7's table). Tests as the note lists; look at everything you draw in the dev server at 1x and 8x and say what you saw; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; quiet collecting (nothing lost, nothing required, old saves load unchanged); unverified items listed.

## Progress log
- 2026-11-29 (planner): filed on main from the window sill design (issue 226).
