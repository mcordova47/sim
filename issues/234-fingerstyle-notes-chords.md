---
id: "234"
title: "Fingerstyle 3b: the notes task at level 6 plays the level 5 chords; the old groove goes"
short: "Notes task without the groove"
status: todo
owner: marc + claude
depends_on: ["230"]
summary: "The plain guitar task stops playing the old groove at level 6 and plays the level 5 chords instead."
kind: build
changelog: "The plain guitar at the top level now plays chords again; the timing game is its own task."
---

## Goal
Marc (2026-11-29): the old level 6 groove (a loop with arrow-key melody notes over it) did not work well without correct timing; the timing game fills that role. With issue 225 d6 answered as option 2 (the timing game is a second task from level 6), the plain notes task at level 6 plays the level 5 chords (JAZZ), with no groove.

## Acceptance criteria
- At level 6 the notes task behaves as level 5 does (the JAZZ chord set; level 6 keeps its id `groove` and name FINGERS, SOMEHOW; its `line` text changes, wording Marc's: propose one and put it in docs/text-review.md). Levels 1 to 5 are unchanged.
- Remove the notes task's groove path: `features.ts` lines near 229 and 265 (`level === "groove"`), `playGroove`, the snap (`groove.snap`, `GuitarGroove.highSlotNear`, `?guitarsnap`) and the snap tests; keep the loop and `melodyNote` for the timing game. Port the behaviour tests of the old 'groove in the game (level 6)' block in guitar-groove.test.ts (pause, cancel, mute, duck, voice cap) to the timing game rather than dropping them (their last test, the loop-alone dev audition, stays). Update docs/guitar-skill-design.md (a superseded note on sections 1, 3, 5, 6, 6b, 7, 8 and 10) and add a pointer in docs/ideas.md; issue 114b stays as history.
- Saves, sync, the skills page (6/6) and counts are unchanged; tests for the above. Read docs/fingerstyle-research.md first (section on the groove removal scope). Standard checks pass; a fresh reviewer re-checks each criterion with their own evidence; what Marc judges by ear is listed as unverified with the exact command.

## Progress log
- 2026-11-29 (planner): filed on main after Marc answered issue 225 d6 (option 2); split from issue 230.
