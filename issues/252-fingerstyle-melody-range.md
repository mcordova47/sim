---
id: "252"
title: "Bring the fingerstyle melody into a realistic range, and add steady test patterns"
short: "Melody range"
status: todo
owner: marc + claude
depends_on: ["228", "251"]
summary: "The melody arrows sit 24 semitones above the chord root, far too high; move them onto the B and e strings at low frets, and add steady patterns."
kind: fix
changelog: none
decisions:
  - id: d1
    who: marc
    q: "Keep fret 7 for the RIGHT arrow in E and D (they are chord tones, B4 on the high e), or keep to frets 0 to 5 with a non-chord tone?"
    options:
      - "keep fret 7 (chord tones)"
      - "frets 0 to 5 only, with a non-chord tone"
    recommendation: "keep fret 7 (chord tones)"
    status: open
  - id: d2
    who: marc
    q: "Leave the melody gain alone until you have heard it (the melody is now 2 to 7 dB under the loudest loop note, was 4 to 13 dB)?"
    options:
      - "yes: lower it in a follow-up if it is too loud"
      - "lower it now"
    recommendation: "yes: lower it in a follow-up if it is too loud"
    status: answered
    answer: "yes: lower it in a follow-up if it is too loud"
    by: planner
    on: 2026-11-30
needs: [{who: marc, kind: try, why: "Read and try the new melody: cd ~/Dev/repos/mcordova47/sim-worktrees/252-melody-range && npm run tools -- fingerstyle-tab steady-2a (also steady-2b, steady-1, full-1) for the tab; lane only (no sound in this branch): npm run dev, open ?fingerstyle=1&pattern=steady-2a (or steady-2b, steady-1); the sound for hearing it is issue 229 which needs this merged first. Then answer d1 (fret 7)", since: 2026-11-30}]
---

## Goal
Marc (2026-11-30), reading the tab of a run (issue 251): the melody notes feel unrealistic next to the chord: every arrow lands on the high e string at frets 5 to 24 (the game plays each arrow `melodyOctave` = 24 semitones above the chord root) and nothing is played on the B string, so the melody sounds super high compared to everything else. His tab of a run: `e |--12--16----19--21--|--24--21----14--17--|` over G, A, E strings. Second request: test with a steady melody rhythm (say, playing every third note), to judge the timing and the sound without the irregular patterns getting in the way.

## Acceptance criteria
- Melody range (the fix): change how an arrow maps to a note (`melodyNote(chord, dir)` in src/game/groove-timing.ts, `melodyOctave` and related data in GUITAR_SKILL.groove / config) so that the four arrows are chord tones (or chord-scale tones) that sit in a realistic fingerstyle range, mostly on the B and high e strings at frets 0 to about 5 (and never above fret 12), in the same register as the chord's top strings, for each of the four chords (A, E, F#m, D; the loop's voicings A x02220, E 022100, F#m 244222, D x00232). Propose a mapping per chord as data (for example UP = the high e at an open or low-fret chord tone, LEFT, DOWN and RIGHT on the B and e strings), keep each arrow to one consistent direction-feel (for example LEFT lowest, RIGHT highest) across the chords so Marc learns the keys once, no duplicate notes between arrows within a chord, and keep the melody audible over the loop (re-measure levels offline). Show the new mapping as the tab (use `npm run tools -- fingerstyle-tab`, from issue 251, and update docs/fingerstyle-patterns.md with `--write`; the test that checks the doc stays) and in a legend table in the issue log; where a choice exists say why.
- Do NOT change the cue schedule, the judge, the patterns' timing, or the loop; this is the note mapping only (plus the data the tab reads). The sound branch for issue 229 (~/Dev/repos/mcordova47/sim-worktrees/229-fingerstyle-sound, unmerged: it plays `melodyNote` for hits and a thunk) calls the same `melodyNote`: do not depend on it, keep the function's signature so that it keeps working, and say in your hand-back if anything in it needs a follow-up.
- Steady test patterns: add steady patterns as data (for example `steady-1` a cue on every melody hole, `steady-2` on every other hole, `steady-3` on every third hole) to the FINGERSTYLE patterns, with a rule in the pattern data tests where they differ (steady patterns are allowed to repeat the same arrow across a gap if the existing rules forbid it: say which rule you relax and why: a steady pattern should cycle through the four arrows in a fixed order, so the player can focus on the timing), reachable by `&pattern=steady-3` in the dev shortcut (`?fingerstyle=1`), and excluded from the random pick if they would be boring in play (say whether they are part of the random pool; recommended: excluded, dev only), with tabs in the doc. Explain what 'every third note' means in terms of the loop (the loop has four melody holes per bar; the cue positions are the holes) and how each steady pattern lines up with the bar so Marc can judge.
- Tests: the mapping per chord and arrow equals the data; every note is on a valid string and fret in the range; the patterns' data tests; the tab doc matches. Nobody can hear: say exactly what Marc must judge by ear (the new melody against the loop, the steady patterns), with the exact URLs (`?fingerstyle=1&pattern=steady-3`). Standard checks pass; a fresh reviewer who can read tab checks the new tabs against what `melodyNote` returns and says whether the melodies lie under the hand on a real fretboard.

## Progress log
- 2026-11-30 (planner): filed on main from Marc's feedback on the tab (issue 251 d1 answered: lower it) and started.
