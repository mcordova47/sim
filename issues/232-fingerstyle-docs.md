---
id: "232"
title: "Fingerstyle 5: docs and a tuning pass by ear"
short: "Fingerstyle: docs and tuning"
status: todo
owner: marc + claude
depends_on: ["230", "234"]
summary: "Document the timing game and tune the window, tick and thunk by ear."
kind: chore
changelog: none
---

## Goal
Part of the fingerstyle timing game (research: docs/fingerstyle-research.md, issue 225; Marc's answers d1 to d5 are in issues/225-fingerstyle-research.md; d6, where the timing game unlocks, is open there: the recommended option 1 is assumed here: no new level, the one guitar task runs the timing game at level 6, replacing the groove). The timing game takes over the role of the old level 6 groove, which did not work well without correct timing (Marc, 2026-11-29). If d6 is answered differently, revise this issue before starting.

## Acceptance criteria
- `docs/tasks.md`, `docs/activities.md`; the numbers Marc chooses by ear (window, tick gain, thunk, melody gain, nudge default, session length). Marc's step, an agent writes the docs.
- Read docs/fingerstyle-research.md first (sections named in the text). Tests as the note says; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; nobody can hear audio in an agent run: whatever the note says Marc judges by ear is listed as unverified with the exact command to hear it.

## Progress log
- 2026-11-29 (planner): filed on main from the fingerstyle research (issue 225).
