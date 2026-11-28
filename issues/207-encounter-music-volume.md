---
id: "207"
title: "Balance the random-encounter fight music volume"
short: "Encounter music volume"
status: done
owner: marc + claude
depends_on: []
summary: "The fight music in random encounters is much quieter than the other music; measure and balance it."
kind: fix
unverified:
  - "How loud the fight music feels by ear next to the records; nobody in an agent run can hear audio (levels are offline measurements)."
  - "Whether the offline renderer's sound matches a real browser's (naive oscillators, no limiter, mono); a re-measure with a different sample rate, noise seed and spec-correct lowpass/highpass Q (dB) gave the same RMS but is still not a browser measurement."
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
- 2026-11-28 (reviewer, fresh agent): Review. Verdict: CHANGES NEEDED (one small docs fix; the code is fine).
  - Criterion 1, levels before and after for the fight and at least three others, no clipping, one named constant: PASS. I re-measured with a modified copy of the renderer (in the scratchpad, not the repo) that uses 44.1 kHz, a different noise seed and the Web Audio spec's dB Q for lowpass and highpass (the committed renderer treats it as linear): records Morning -40.0, Lamplight -41.3, Late Night -42.1 RMS dBFS (mean -41.1), lullaby -47.4; fight at 0.35 is -49.1, at 0.9 is -40.9 (peak 0.096, -20.4 dBFS; the author read -19.3 at 32 kHz), at 1.0 is -40.0. Same RMS as the log, peaks within about 1 dB. The limiter threshold is -3 dBFS, so it is nowhere near the fight at about -19 dBFS and never engages. Only `ENCOUNTERS.music.gain` changed (0.35 to 0.9, with a comment).
  - Renderer correctness: reads a known square wave right (a test); the one flaw I found is lowpass/highpass Q treated as linear where Web Audio uses dB. It does not move the result (checked above). No limiter and no mono-to-stereo, so absolute numbers are approximate; the comparison is fair because the same renderer is used for all tracks.
  - Criterion 2, tests: PASS. `loudness.test.ts` checks the renderer, determinism, fight within 2 dB of the records and peak under 0.5. `npm run build` passes, `npm test` passes (188 files, 4473 tests, 1 skipped), `npm run issues:check -- --validate` passes (only length warnings on other issues). By-ear check and the command/URL are stated plainly in the log; the URL (?encounter=ad-candle&again=1) matches the dev shortcut in decor-dev.ts. By ear is UNVERIFIED (see front matter).
  - Other paths: the gain is read only in `encounter-sound.ts` `start()`. Ducking moves the `music` bus by `musicLevel * duckTo` and the fades ramp the `encounter` bus to 0 from whatever it is, so neither depends on the old value. The music lab's stand-in (`lab-encounter.ts`, `sleep` bus) and the guitar groove are untouched, as the log says. No tests or code pin 0.35.
  - Scope: only config.ts, the two new sound files and this issue file changed. No PLAN.md or other issue edits. Nothing from reference-photos or personal.
  - Changes needed:
    - [ ] `docs/music.md` line 66 (the `gain` row) still says 0.35 and "with `musicLevel` 0.7 it is half the record". Update to 0.9 and say it is level with the records in RMS (measured, issue 207).
    - [ ] `docs/random-encounters.md` line 464 still says `ENCOUNTERS.music.gain` (0.35 ... "it is half the record's level"). Same update.
    - Optional, not blocking: the guitar groove and demo tracks were not measured (already in `unverified`).
- 2026-11-28 (claude): review round 1 asked for two stale docs: docs/music.md and docs/random-encounters.md now say gain 0.9. Status back to review.
- 2026-11-28 (reviewer, fresh agent, round 2): Review. Verdict: APPROVE.
  - Round 1 items: PASS. `docs/music.md` (`gain` row) and `docs/random-encounters.md` (line 464) now say 0.9, as a bus level of its own, raised from 0.35 in issue 207, level with the records in RMS. Checked in commit 575624f; it touches only those two docs and this file.
  - Grep for other stale references to the old gain (0.35, "half the record", "quieter", "tuned quieter") across docs, src and the config: none left that describe the current state. The `config.ts` comment and `loudness.test.ts` are current. Two non-blocking leftovers, deliberately not changed: `docs/encounter-music-design.md` line 17 ("tuned quieter than the record, suggest 0.5 of `musicLevel`") is the original design-time suggestion in a historical design doc, and `LAB_ENCOUNTER.defaultGain` (`musicLevel * 0.5`) is the music lab's own stand-in, which the log already says was left alone. The `0.35` hits in `SOUND.master`, `resultFade` and lab-text tests are unrelated numbers.
  - Re-ran: `npm run build` passes; `npm test` passes (188 files, 4473 tests, 1 skipped); `npm run issues:check -- --validate` passes (243 valid, only length warnings on other issues). Round 1's re-measure of the levels (fight -40.9 RMS vs records mean -41.1, no clip, limiter never engages) stands; the code has not changed since.
  - Scope: only config.ts, the two sound files, the two docs and this issue file differ from main. No PLAN.md or other issue edits.
  - By ear stays UNVERIFIED (front matter); the `needs` entry for Marc to listen stays.
