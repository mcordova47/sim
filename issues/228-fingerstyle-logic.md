---
id: "228"
title: "Fingerstyle 1: the pure cue schedule, the judge and the activity"
short: "Fingerstyle: cues and judge"
status: review
owner: marc + claude
depends_on: []
summary: "The timing logic and a playable fingerstyle activity with its cue lane, behind no task yet."
kind: build
changelog: none
unverified:
  - "Nothing was heard: this stage makes no sound. The window, the loop's holes, the tick and the thunk are for issues 229 and 232, by ear."
  - "Nobody tried the keys by hand in a real browser session: the lane was only looked at in headless screenshots with a few scripted key presses, so how the lane feels to play (reading three arrows 0.261 s apart, the marker steadiness) is Marc's to judge."
  - "The lane was looked at in Chrome at 320x192 (1x and 4x), at 224x208 through the phone layout (1x and 4x) and stepped for reduced motion, but never on a real phone or with real touch."
  - "Which colour is dim enough for a missed arrow, yet still readable, was judged by eye on a screenshot only."
needs:
  - who: marc
    kind: try
    why: "Look at the cue lane and press the arrows: run the dev server and open ?fingerstyle=1 (no sound)."
    since: 2026-11-29
decisions:
  - id: d1
    who: marc
    q: "The loop's first bar is the lead-in and plays chord A, so the cues begin on E (E, F#m, D, A, twice) and a pass ends on A. Keep that, or make the first cue bar A (the lead-in then plays D)?"
    options:
      - "keep: the loop counts bars from its origin as it does today, the lead-in is A and the cues run E F#m D A twice"
      - "the first cue bar is A: the loop's chord for the lead-in bar would be D, so the sound stage (229) starts the loop one bar back"
    recommendation: "keep: it needs no change to the loop, and ending each pass on the home chord A is a natural resolve"
    doc: "docs/fingerstyle-research.md"
    status: open
---

## Goal
Part of the fingerstyle timing game (research: docs/fingerstyle-research.md, issue 225; Marc's answers d1 to d5 are in issues/225-fingerstyle-research.md; d6, where the timing game unlocks, is open there: the recommended option 1 is assumed here: no new level, the one guitar task runs the timing game at level 6, replacing the groove). The timing game takes over the role of the old level 6 groove, which did not work well without correct timing (Marc, 2026-11-29). If d6 is answered differently, revise this issue before starting.

## Acceptance criteria
- Pure `fingerstyleCues` and `judge`, patterns as data (`FINGERSTYLE` in `config.ts`: window 0.12, lead-in one bar, two passes, about 12 patterns of 4 bars x 4 slots, with data-test rules), the activity (cancellable, quality = hits/cues, an injected audio-clock, first press in a window decides, nearest-cue assignment, free play outside windows, reads reduced motion once), the lane (scrolling, and stepped for reduced motion) at 320x192 and 224x208, registration with a validator. Tests as in section 6. No task starts it yet.
- Read docs/fingerstyle-research.md first (sections named in the text). Tests as the note says; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; nobody can hear audio in an agent run: whatever the note says Marc judges by ear is listed as unverified with the exact command to hear it.

## Progress log
- 2026-11-29 (planner): filed on main from the fingerstyle research (issue 225).
- 2026-11-29 (claude): started in worktree ~/Dev/repos/mcordova47/sim-worktrees/228-fingerstyle-logic. Plan: pure `fingerstyleCues`/`judge`/lane layout in `src/game/fingerstyle.ts`, the 12 patterns as data (`FINGERSTYLE` in config.ts), `FingerstyleActivity` in `src/game/activities/fingerstyle.ts`, a dev-only `?fingerstyle=1`, tests, then an independent review. Note for the planner: the Goal above assumes d6 option 1, but d6 is answered on main (issue 225) as option 2 (a second task beside the plain notes task). That changes issue 230 and not this stage: the activity, the judge and the lane are the same either way. No change made to this issue's text.
- 2026-11-29 (claude): built. Files: src/game/fingerstyle.ts (pure: `fingerstyleCues`, `judgePress`, `judge`, `closeWindows`, `patternProblems`, `laneGeometry`, `laneLayout`), src/game/groove-timing.ts (the loop's pure timing and `melodyNote`, MOVED out of sound/guitar-skill.ts which re-exports them, because the game must not import sound code: a test in sound/feature.test.ts enforces it), src/game/activities/fingerstyle.ts (activity, lane drawing, registration with a validator that checks every pattern and a named one), src/game/activities/index.ts, `FINGERSTYLE` in src/game/config.ts (window 0.12, lead-in 1 bar, 2 passes, 12 patterns, data-test rules, lane sizes), an optional `audioNow?()` on `ActivityHost` (the audio clock; the activity falls back to its own clock when the host has none, so 229 only has to supply it), src/game/fingerstyle-dev.ts and a line in src/main.ts (`?fingerstyle=1`, dev server only), scripts/check-dist.mjs (the build must not read it), tests in src/game/fingerstyle.test.ts and src/game/activities/fingerstyle.test.ts. Behaviour: the symmetric 0.12 s judge, nearest cue, first press in a window decides (right or wrong), a later press for the same cue or outside every window is free play; quality = hits / cues; ends after the lead-in and two passes (9 bars, 18.8 s); Escape cancels with nothing paid; reduced motion read once at construction. Cue bars are counted from the loop's origin (lead-in = bar 0 = chord A), so the cues run E, F#m, D, A twice: asked as d1. The activity records `lastPress` (time, arrow, hit/wrong/free) for the sound stage to read, and `origin` for the loop to start on. No sound anywhere in this stage. Looked at the lane in the dev server (see the hand-back for what was seen). Checks: `npm test` (205 files), `npx tsc --noEmit`, `npm run build`, `npm run check:dist`, `npm run sprites` (git clean).
