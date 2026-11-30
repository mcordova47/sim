---
id: "239"
title: "A per-slot care clock shared by cut flowers, the bowl and the sill (optional)"
short: "Care clock"
status: todo
owner: marc + claude
depends_on: []
summary: "Generalise the plant pot's hour-adding dryness so any variable can age, for cut flowers, the bowl's mist and the sill's "
kind: build
changelog: none
---

## Goal
Optional, only if issues 171 (cut flowers), 190 (live low plants) or 238 (sill water) are wanted; see section 5 of docs/plant-pots-design.md. Three consumers.

Design: docs/window-sill-design.md (issue 226; all nine decisions are answered in issues/226-window-sill-holds-anything.md; the main ones: copies must be ephemeral (d1), two sill places sharing one ledge (d2), at most the plant and its cutting (d3), no care at first (d4), the four houseplants are cuttable (d5), the plant must be grown (d6), a cutting arrives potted at once (d7), only cuttings stand on the sill, not the houseplants (d8), the sill also holds trinkets, still dried arrangements and still low plants (d9)).

## Acceptance criteria
- An `ages: true` flag on a variable definition (or the equivalent the note describes) so a variable can add hours the way the plant pot's dryness does; no change to the existing plant pots' behaviour (tests prove the three pots are identical before and after); docs.
- Read docs/window-sill-design.md first (the sections named above and section 7's table). Tests as the note lists; look at everything you draw in the dev server at 1x and 8x and say what you saw; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; quiet collecting (nothing lost, nothing required, old saves load unchanged); unverified items listed.

## Progress log
- 2026-11-29 (planner): filed on main from the window sill design (issue 226).
