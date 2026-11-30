---
id: "230"
title: "Fingerstyle 3: the guitar task runs it at level 6, and the old groove goes"
short: "Fingerstyle: switch on at level 6"
status: todo
owner: marc + claude
depends_on: ["228", "229"]
summary: "At level 6 the guitar task plays the timing game, and the notes task no longer plays a groove."
kind: build
changelog: "The guitar's top level now plays a timing game over the groove, instead of the old free groove."
---

## Goal
Part of the fingerstyle timing game (research: docs/fingerstyle-research.md, issue 225; Marc's answers d1 to d5 are in issues/225-fingerstyle-research.md; d6, where the timing game unlocks, is open there: the recommended option 1 is assumed here: no new level, the one guitar task runs the timing game at level 6, replacing the groove). The timing game takes over the role of the old level 6 groove, which did not work well without correct timing (Marc, 2026-11-29). If d6 is answered differently, revise this issue before starting.

## Acceptance criteria
- The task's activity is the notes game at levels 1 to 5 and the timing game at 6 (spec field or factory, reading the saved level through the host, default level 1 in tests); add the host's skill level (from `features.ts`) and make the sound feature's three `"notes"` tests (lines 163, 422, 432) follow the activity that runs; remove the notes task's groove path (`feature.ts` lines 229 and 265, `playGroove`, the snap and `highSlotNear`, `?guitarsnap`) and port its pause/cancel/mute/duck/voice-cap tests to the timing game; keep the loop and `melodyNote`; update level 6's `line` (Marc's text) and the dev shortcut docs; tests that the task runs the right activity at every level, that records, merges and counts are unchanged (section 5.3), and that nothing keyed by task id changed (`syncGuitar`, pose, hours, `guitar-3`); update `docs/guitar-skill-design.md` and `docs/ideas.md`. Skills page stays 6/6. A reviewer replays section 5.3.
- Read docs/fingerstyle-research.md first (sections named in the text). Tests as the note says; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; nobody can hear audio in an agent run: whatever the note says Marc judges by ear is listed as unverified with the exact command to hear it.

## Progress log
- 2026-11-29 (planner): filed on main from the fingerstyle research (issue 225).
