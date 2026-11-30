---
id: "252"
title: "Bring the fingerstyle melody into a realistic range, and add steady test patterns"
short: "Melody range"
status: review
owner: marc + claude
depends_on: ["228", "251"]
summary: "The melody sat two octaves up on the high e string; it now lies on the B and e strings at low frets, with steady patterns for timing."
kind: fix
changelog: none
unverified:
  - "Nobody has heard the new melody against the loop: whether the notes sound natural, and whether the melody is now too loud (its peak is about 2 dB under the loudest loop note), is Marc's to judge by ear."
  - "Nobody has played the steady patterns: whether steady-1, steady-2a and steady-2b feel even in the lane and in the ears is Marc's to judge."
  - "The sound branch of issue 229 (unmerged) was not run against this mapping; its tests that assume the old mapping need a follow-up there."
decisions:
  - id: d1
    who: marc
    q: "The melody's RIGHT arrow is the highest note: in E and D it is B4 on the high e string at fret 7 (A and F#m: fret 5). Fret 7 is a little past the open position. Keep it, or choose lower-fret notes there (E: F#4 at fret 2, which is not a chord tone)?"
    options:
      - "keep fret 7 for E and D (chord tones: B is the fifth of E, the sixth of D)"
      - "use only frets 0 to 5, adding a non-chord tone in E and D"
    recommendation: "keep fret 7 for E and D"
    status: open
  - id: d2
    who: marc
    q: "The melody is now in the same register as the loop's mid notes, so with the existing melody gain and tilt it is louder than before (its loudest note is about 2 dB under the loudest loop note, was about 4 dB). Leave the gain alone until you have heard it?"
    options:
      - "leave it, judge by ear, and lower the melody gain in a follow-up if it is too loud"
      - "lower the melody gain now"
    recommendation: "leave it, judge by ear"
    status: open
needs:
  - who: marc
    kind: try
    why: "Listen to the new melody and the steady patterns and say whether they sound right (URLs in the log)."
    since: 2026-11-30
---

## Goal
Marc (2026-11-30), reading the tab of a run (issue 251): the melody notes feel unrealistic next to the chord: every arrow lands on the high e string at frets 5 to 24 (the game plays each arrow `melodyOctave` = 24 semitones above the chord root) and nothing is played on the B string, so the melody sounds super high compared to everything else. His tab of a run: `e |--12--16----19--21--|--24--21----14--17--|` over G, A, E strings. Second request: test with a steady melody rhythm (say, playing every third note), to judge the timing and the sound without the irregular patterns getting in the way.

## Acceptance criteria
- Melody range (the fix): change how an arrow maps to a note (`melodyNote(chord, dir)` in src/game/groove-timing.ts, `melodyOctave` and related data in GUITAR_SKILL.groove / config) so that the four arrows are chord tones (or chord-scale tones) that sit in a realistic fingerstyle range, mostly on the B and high e strings at frets 0 to about 5 (and never above fret 12), in the same register as the chord's top strings, for each of the four chords (A, E, F#m, D; the loop's voicings A x02220, E 022100, F#m 244222, D x00232). Propose a mapping per chord as data (for example UP = the high e at an open or low-fret chord tone, LEFT, DOWN and RIGHT on the B and e strings), keep each arrow to one consistent direction-feel (for example LEFT lowest, RIGHT highest) across the chords so Marc learns the keys once, no duplicate notes between arrows within a chord, and keep the melody audible over the loop (re-measure levels offline). Show the new mapping as the tab (use `npm run tools -- fingerstyle-tab`, from issue 251, and update docs/fingerstyle-patterns.md with `--write`; the test that checks the doc stays) and in a legend table in the issue log; where a choice exists say why.
- Do NOT change the cue schedule, the judge, the patterns' timing, or the loop; this is the note mapping only (plus the data the tab reads). The sound branch for issue 229 (~/Dev/repos/mcordova47/sim-worktrees/229-fingerstyle-sound, unmerged: it plays `melodyNote` for hits and a thunk) calls the same `melodyNote`: do not depend on it, keep the function's signature so that it keeps working, and say in your hand-back if anything in it needs a follow-up.
- Steady test patterns (revised by Marc, 2026-11-30: not every third hole, which is uneven): add `steady-1` (a cue on every hole: the loop's own short-long groove), `steady-2a` (every other hole, on holes 1 and 3 of each bar) and `steady-2b` (every other hole, on holes 2 and 4) as data (`FINGERSTYLE.steady`), the arrows cycling through all four in a fixed order (`steadyOrder`, lowest note to highest), the same order every cycle. No `steady-3`: the holes are plucks 4, 6, 12 and 14 of 16 (gaps of 2 and 6 plucks, 0.261 s and 0.783 s), so every other hole is an even 8-pluck pulse (1.043 s, half a bar), and every third hole alternates 10 and 14 plucks. Every third pluck of the loop cannot be a cue grid: the melody must land on the holes, and of plucks 3, 6, 9, 12, 15 only pluck 3 is a hole. Say which rules a steady pattern relaxes (the least cues a bar; the per-pass counting), reachable by `&pattern=steady-2a` (and `steady-2b`, `steady-1`) in the dev shortcut (`?fingerstyle=1`), excluded from the random pool (dev only), with tabs in the doc. Say how each lines up with the bar so Marc can judge.
- Tests: the mapping per chord and arrow equals the data; every note is on a valid string and fret in the range; the patterns' data tests; the tab doc matches. Nobody can hear: say exactly what Marc must judge by ear (the new melody against the loop, the steady patterns), with the exact URLs (`?fingerstyle=1&pattern=steady-3`). Standard checks pass; a fresh reviewer who can read tab checks the new tabs against what `melodyNote` returns and says whether the melodies lie under the hand on a real fretboard.

## Progress log
- 2026-11-30 (planner): filed on main from Marc's feedback on the tab (issue 251 d1 answered: lower it) and started.
- 2026-11-30 (claude): started in ~/Dev/repos/mcordova47/sim-worktrees/252-melody-range (branch issue/252-melody-range). Plan: change `GUITAR_SKILL.groove.melody` to absolute notes on the B and e strings (dropping `melodyOctave`), keep `melodyNote(chord, dir)` as is; steady patterns as data; the tab doc; tests.
- 2026-11-30 (claude): done, status review. What changed: (1) `melody` in config is now absolute semitones from A4 per chord, order left, right, up, down; `melodyOctave` is gone; `melodyNote` keeps its signature (it just looks the note up). (2) `FINGERSTYLE.steady` (steady-1, steady-2a, steady-2b, with `every` and `offset`) and `steadyOrder` "LDUR"; `steadyPatterns()`/`allPatterns()` in src/game/fingerstyle.ts; `fingerstyleCues` lays steady cues by slot number across the whole session; the random pool (`FINGERSTYLE.patterns`, the task's default pick and the dev shortcut's default) is unchanged, a steady pattern is reached by id only. (3) src/lab/fingerstyle-tab.ts: steady tabs, a new doc section, and `tabProblems` now checks the melody is on the B or high e string, at most fret 12, with four different notes a chord; docs/fingerstyle-patterns.md regenerated (`npm run tools -- fingerstyle-tab --write`). (4) Tests: the mapping spec, the steady patterns, the lab snapshot, and guitar-groove.test.ts's old assumption (root + 24, a fifth between left and up) replaced.
  Mapping (strings: B = string 2, e = string 1; standard tuning; pitch rises LEFT, DOWN, UP, RIGHT in every chord; LEFT is the chord's own B-string note):

  | Chord (voicing) | LEFT | DOWN | UP | RIGHT |
  |---|---|---|---|---|
  | A (x02220) | C#4 B2 | E4 e0 | F#4 e2 | A4 e5 |
  | E (022100) | B3 B0 | E4 e0 | G#4 e4 | B4 e7 |
  | F#m (244222) | C#4 B2 | E4 e0 | F#4 e2 | A4 e5 |
  | D (x00232) | D4 B3 | F#4 e2 | A4 e5 | B4 e7 |

  Why: the choices are chord tones (A: third, fifth, sixth, root; E: fifth, root, third, fifth; F#m: fifth, seventh, root, third; D: root, third, fifth, sixth), the sixth or seventh only where a fourth distinct low-fret chord tone does not exist (A has no chord tone between E4 and A4 below fret 9; F#m's E4 is its seventh). LEFT sits where the voicing already has a finger on the B string (A and F#m fret 2, D fret 3; E open). Open decisions: d1 (fret 7 for RIGHT in E and D) and d2 (melody level).
  Measured offline (guitar-groove.test.ts, the offline mix, melody gain 0.6, tilt 5): steel melody peaks 0.017 to 0.030, loop mid 0.011 to 0.013, loop bass 0.025 to 0.037; before (main) the melody was 0.008 to 0.023. So the melody is now 2 to 7 dB under the loudest loop note (was about 4 to 13 dB); the existing balance test (at most 2 dB over, at most 16 dB under) passes in both voices; the melody's strongest note is still over the loop's mid notes. Nylon is the same within 1 dB.
  Steady patterns: every hole is 4 a bar (gaps 2 then 6 plucks), steady-2a is plucks 4 and 12 of each bar (every 8 plucks, 1.043 s), steady-2b is plucks 6 and 14 (2 plucks, 0.261 s, after 2a); the cues count across both passes so the pulse never breaks at the pass boundary (16 cues each, 32 for steady-1); arrows go left, down, up, right round and round (a cycle is one bar of steady-1, two bars of the 2s). Rules relaxed for steady patterns: the least cues a bar, and the one-pass counting of the share rule (it counts all cues); the 40 percent share and the quick-repeat rules still hold (the arrows never repeat in a row).
  Listen (Marc: the dev server needs `npm run dev` in ~/Dev/repos/mcordova47/sim-worktrees/252-melody-range; the dev shortcut has no sound, so the lane only; sound comes with issue 229): `?fingerstyle=1&pattern=steady-1`, `?fingerstyle=1&pattern=steady-2a`, `?fingerstyle=1&pattern=steady-2b`; and the melody against the loop only once issue 229's sound branch has this mapping.
  Not checked: nothing can be heard here; the sound branch (229, unmerged) calls the same `melodyNote` and keeps working, but its tests (fingerstyle-sound.test.ts, guitar-groove.test.ts copies) that assume the old pitches need a follow-up when it is rebased onto this.
