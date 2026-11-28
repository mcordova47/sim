---
id: "207"
title: "Balance the random-encounter fight music volume"
short: "Encounter music volume"
status: todo
owner: marc + claude
depends_on: []
summary: "The fight music in random encounters is much quieter than the other music; measure and balance it."
kind: fix
changelog: "The random-encounter fight music is now as loud as the other music."
needs: [{who: marc, kind: try, why: "Listen to the encounter music against a record: cd ~/Dev/repos/mcordova47/sim-worktrees/207-encounter-music-volume && npm run dev, open http://localhost:5173/?encounter=ad-candle&again=1, press E to unlock audio; if too loud or quiet, move ENCOUNTERS.music.gain (now 0.9) in src/game/config.ts", since: 2026-11-28}]
---

## Goal
Marc's bug note: "The random encounter fight music is pretty low compared to the other music." Find how the encounter fight music is made and mixed (src/audio and the encounter code), measure the loudness of it against the other tracks (peak and RMS of the rendered audio, offline), and raise it to match. Marc tunes by ear, so keep the change a single clearly named gain constant he can move.

## Acceptance criteria
- Report measured levels (before and after) for the fight music and at least three other tracks; match their loudness without clipping (say the peak). One named constant carries the change.
- Tests for any new gain logic; nobody can hear audio in the agent run, so say plainly that the by-ear check is Marc's, with the exact command and URL to hear it (?encounter=... dev shortcut if it exists). A fresh reviewer re-measures. Standard checks pass.

## Progress log
- 2026-11-28 (planner): filed on main from Marc's notes in docs/bugs.md (2026-11-28) and started.
