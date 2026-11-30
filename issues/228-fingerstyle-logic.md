---
id: "228"
title: "Fingerstyle 1: the pure cue schedule, the judge and the activity"
short: "Fingerstyle: cues and judge"
status: todo
owner: marc + claude
depends_on: []
summary: "The timing logic and a playable fingerstyle activity with its cue lane, behind no task yet."
kind: build
changelog: none
decisions:
  - id: d1
    who: marc
    q: "The cues count bars from the loop's origin, so the lead-in plays chord A and the cues run E, F#m, D, A twice. Alternatively make the first cue bar A. Which?"
    options:
      - "keep it: needs no change to the loop and each pass ends on A"
      - "make the first cue bar A"
    recommendation: "keep it: needs no change to the loop and each pass ends on A"
    status: answered
    answer: "keep it: needs no change to the loop and each pass ends on A"
    by: planner
    on: 2026-11-29
needs: [{who: marc, kind: try, why: "See the timing lane (muted, no sound): cd ~/Dev/repos/mcordova47/sim-worktrees/228-fingerstyle-logic && npm run dev, open http://localhost:5173/?fingerstyle=1; arrows or WASD press the cues after a ~2 s lead-in; add &pattern=full-1 for a pattern, &reduced=1 for the stepped lane, &touch=1 in a narrow portrait window for the phone layout; a run lasts ~19 s, shows N OF M CUES, restarts after 3 s; Escape stops it", since: 2026-11-29}]
---

## Goal
Part of the fingerstyle timing game (research: docs/fingerstyle-research.md, issue 225; Marc's answers d1 to d5 are in issues/225-fingerstyle-research.md; d6, where the timing game unlocks, is open there: the recommended option 1 is assumed here: no new level, the one guitar task runs the timing game at level 6, replacing the groove). The timing game takes over the role of the old level 6 groove, which did not work well without correct timing (Marc, 2026-11-29). If d6 is answered differently, revise this issue before starting.

## Acceptance criteria
- Pure `fingerstyleCues` and `judge`, patterns as data (`FINGERSTYLE` in `config.ts`: window 0.12, lead-in one bar, two passes, about 12 patterns of 4 bars x 4 slots, with data-test rules), the activity (cancellable, quality = hits/cues, an injected audio-clock, first press in a window decides, nearest-cue assignment, free play outside windows, reads reduced motion once), the lane (scrolling, and stepped for reduced motion) at 320x192 and 224x208, registration with a validator. Tests as in section 6. No task starts it yet.
- Read docs/fingerstyle-research.md first (sections named in the text). Tests as the note says; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; nobody can hear audio in an agent run: whatever the note says Marc judges by ear is listed as unverified with the exact command to hear it.

## Progress log
- 2026-11-29 (planner): filed on main from the fingerstyle research (issue 225).
