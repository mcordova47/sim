---
id: "229"
title: "Fingerstyle 2: the sound (loop origin, hit, thunk, tick)"
short: "Fingerstyle: sound"
status: todo
owner: marc + claude
depends_on: ["228"]
summary: "The fingerstyle activity starts the loop at its own origin, plays hits on the slots, and a wrong arrow thunks softly."
kind: build
changelog: none
decisions:
  - id: d1
    who: marc
    q: "Is the quiet marker tick on by default in the timing game?"
    options:
      - "on, at gain 0.08"
      - "off (&tick=on compares it)"
    recommendation: "on, at gain 0.08"
    status: open
  - id: d2
    who: marc
    q: "Does pausing end the timing-game session (like Escape: nothing paid, nothing counted), or hold it and resume the loop on the beat?"
    options:
      - "a pause ends the session (the audio clock can't be held and a session is about 19 s)"
      - "hold it and resume the loop on the beat"
    recommendation: "a pause ends the session (the audio clock can't be held and a session is about 19 s)"
    status: answered
    answer: "a pause ends the session (the audio clock can't be held and a session is about 19 s)"
    by: planner
    on: 2026-11-30
needs: [{who: marc, kind: try, why: "Listen to the timing game: cd ~/Dev/repos/mcordova47/sim-worktrees/229-fingerstyle-sound && npm run dev, open http://localhost:5173/?fingerstyle=1&pattern=full-1, press any key once (audio starts), play the arrows as the lane shows; &mute=1 silent, &tick=off or &tick=on compares the tick, &guitarvoice=nylon the other string. Judge by ear: loop holes, hits in the pocket, a late hit, melody level (melodyGain), the thunk soft enough (thunkGain), the tick (d1), record ducking, Escape stops at once. Then answer d1 (tick default) in the issues tool", since: 2026-11-30}]
---

## Goal
Part of the fingerstyle timing game (research: docs/fingerstyle-research.md, issue 225; Marc's answers d1 to d5 are in issues/225-fingerstyle-research.md; d6, where the timing game unlocks, is open there: the recommended option 1 is assumed here: no new level, the one guitar task runs the timing game at level 6, replacing the groove). The timing game takes over the role of the old level 6 groove, which did not work well without correct timing (Marc, 2026-11-29). If d6 is answered differently, revise this issue before starting.

## Acceptance criteria
- The sound feature starts `GuitarGroove` when the activity starts (the same origin as the cues); the activity is the judge and the feature asks it what a press was (one decision); a hit plays `melodyNote(chord, dir)` on the slot if ahead, otherwise at once; a wrong arrow in a window plays a soft muted thunk (new data effect, d3); the optional quiet marker tick on the music bus; mute still judges; the loop and the activity stop together (end, Escape, pause); the record ducks as the groove did. The old groove path is untouched here (it goes in 230, which ports its behaviour tests). Tests with `fake-audio`. Marc listens (section 11).
- Read docs/fingerstyle-research.md first (sections named in the text). Tests as the note says; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; nobody can hear audio in an agent run: whatever the note says Marc judges by ear is listed as unverified with the exact command to hear it.

## Progress log
- 2026-11-29 (planner): filed on main from the fingerstyle research (issue 225).
