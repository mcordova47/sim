---
id: "238"
title: "Sill water: one shared, never-punished watering for the sill's plants (optional)"
short: "Sill water"
status: todo
owner: marc + claude
depends_on: ["236"]
summary: "One free task waters the whole sill; a variable per place makes cuttings droop after four game days and recover when wat"
kind: build
changelog: none
---

## Goal
Stage D of the design (optional: Marc: care 'can come later'). Best after the shared clock of cut flowers (issue 171) if that is built first.

Design: docs/window-sill-design.md (issue 226; all nine decisions are answered in issues/226-window-sill-holds-anything.md; the main ones: copies must be ephemeral (d1), two sill places sharing one ledge (d2), at most the plant and its cutting (d3), no care at first (d4), the four houseplants are cuttable (d5), the plant must be grown (d6), a cutting arrives potted at once (d7), only cuttings stand on the sill, not the houseplants (d8), the sill also holds trinkets, still dried arrangements and still low plants (d9)).

## Acceptance criteria
- One variable per place (or one variable plus a `frozenVars` change: `frozenVars` freezes a slot's variables whenever it is empty or holds a still item, so one shared variable does not work); an ageing clock (or the three hand-written lines the note describes); the task 'Water sill plants'; the wilted look for cuttings (the wilted sprites exist); never a loss: a drooped cutting recovers when watered; tests.
- Read docs/window-sill-design.md first (the sections named above and section 7's table). Tests as the note lists; look at everything you draw in the dev server at 1x and 8x and say what you saw; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; quiet collecting (nothing lost, nothing required, old saves load unchanged); unverified items listed.

## Progress log
- 2026-11-29 (planner): filed on main from the window sill design (issue 226).
