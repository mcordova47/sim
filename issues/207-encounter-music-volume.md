---
id: "207"
title: "Balance the random-encounter fight music volume"
short: "Encounter music volume"
status: review
owner: marc + claude
depends_on: []
summary: "The fight music in random encounters is much quieter than the other music; measure and balance it."
kind: fix
unverified:
  - "How loud the fight music feels by ear next to the records; nobody in an agent run can hear audio (levels are offline measurements)."
  - "The guitar groove and any demo or user-made tracks were not measured; only the three placeholder records and the sleep lullaby."
needs:
  - who: marc
    kind: try
    why: "Listen to a random encounter against a playing record and nudge ENCOUNTERS.music.gain (src/game/config.ts) if 0.9 is not right."
    since: "2026-11-28"
changelog: "The random-encounter fight music is now as loud as the other music."
---

## Goal
Marc's bug note: "The random encounter fight music is pretty low compared to the other music." Find how the encounter fight music is made and mixed (src/audio and the encounter code), measure the loudness of it against the other tracks (peak and RMS of the rendered audio, offline), and raise it to match. Marc tunes by ear, so keep the change a single clearly named gain constant he can move.

## Acceptance criteria
- Report measured levels (before and after) for the fight music and at least three other tracks; match their loudness without clipping (say the peak). One named constant carries the change.
- Tests for any new gain logic; nobody can hear audio in the agent run, so say plainly that the by-ear check is Marc's, with the exact command and URL to hear it (?encounter=... dev shortcut if it exists). A fresh reviewer re-measures. Standard checks pass.

## Progress log
- 2026-11-28 (planner): filed on main from Marc's notes in docs/bugs.md (2026-11-28) and started.
- 2026-11-28 (claude): plan: render the tracks offline with a small software audio context, measure peak and RMS, raise the encounter bus gain to match.
- 2026-11-28 (claude): done. Cause: the fight loop plays on its own `encounter` bus at `ENCOUNTERS.music.gain` 0.35, while records play on the music bus at `SOUND.musicLevel` 0.7 (half the level), and the loop is sparser than the records, so it rendered about 8 dB lower in RMS.
  Measured offline (master 0.35, no limiter, naive oscillators, two loop passes), peak / RMS in dBFS:
  | track | before | after |
  |---|---|---|
  | record Morning | -21.3 / -40.0 | same |
  | record Lamplight | -21.1 / -41.3 | same |
  | record Late Night | -24.1 / -42.1 | same |
  | sleep lullaby (bus 0.55) | -29.5 / -47.4 | same |
  | fight (gain 0.35 then 0.9) | -27.5 / -49.1 | -19.3 / -40.9 |
  Records average -41.1 RMS; the fight is now -40.9, peak 0.108 linear (-19.3 dBFS), no clipping.
  Fix: `ENCOUNTERS.music.gain` 0.35 to 0.9 (src/game/config.ts), the one named constant. Added src/game/sound/offline-render.ts (software audio context and `measure`) and src/game/sound/loudness.test.ts (renderer check, fight within 2 dB of the records, no clip). `npm run build` and `npm test` pass (4473 tests).
  By ear is Marc's: `cd ~/Dev/repos/mcordova47/sim-worktrees/207-encounter-music-volume && npm run dev`, open http://localhost:5173/?encounter=ad-candle&again=1 , press a key (E) to unlock audio and start a record from the record player to compare. Not touched: the music lab's own stand-in default (src/lab/lab-encounter.ts, still musicLevel * 0.5) and the guitar groove.
