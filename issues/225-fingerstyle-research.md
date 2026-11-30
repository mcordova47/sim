---
id: "225"
title: "Research: the fingerstyle guitar game, enough to file the build issues"
short: "Fingerstyle research"
status: todo
owner: marc + claude
depends_on: []
summary: "Look into the fingerstyle timing game for the guitar and write up ready-to-file build issues."
kind: research
changelog: none
decisions:
  - id: d1
    who: marc
    q: "Where does fingerstyle live: a second task at the same guitar (Tab to cycle), or does it replace the plain notes task once unlocked?"
    options:
      - "a second task, 'Play fingerstyle', at the same guitar; the notes task stays"
      - "it replaces the notes task at the new level"
    recommendation: "a second task, 'Play fingerstyle', at the same guitar; the notes task stays"
    status: answered
    answer: "changed 2026-11-29 (Marc): neither: the timing game takes over the role of the level 6 groove (the looping groove with arrow-key melody notes played over it in the notes task did not work well without correct timing); so the timing game is where the groove's melody-over-a-groove lives, and the plain notes task no longer plays a groove"
    by: marc
    on: 2026-11-29
  - id: d2
    who: marc
    q: "How many more finished guitar sessions does the new level take once it appears (you start from the moment it appears)?"
    options:
      - "25"
      - "12"
      - "40"
    recommendation: "25"
    status: answered
    answer: "25"
    by: marc
    on: 2026-11-29
  - id: d3
    who: marc
    q: "What does a miss do? (A wrong key, or no key, at a cue. Never a penalty or a lost point either way.)"
    options:
      - "silence only: the slot stays empty and the cue fades"
      - "a soft muted-string thunk on a wrong key; a right key a little early or late just plays where it fell"
      - "the note always plays, wherever it fell"
    recommendation: "a soft muted-string thunk on a wrong key; a right key a little early or late just plays where it fell"
    status: answered
    answer: "a soft muted-string thunk on a wrong key; a right key a little early or late just plays where it fell"
    by: planner
    on: 2026-11-29
  - id: d4
    who: marc
    q: "Add a timing nudge for slow speakers, Bluetooth or a laggy phone? My simulation says 80 ms of lag takes a steady player from 98% to 74% hits."
    options:
      - "yes, in the first build: automatic from the audio device's reported latency plus a manual nudge on the pause screen"
      - "automatic only, no setting"
      - "no, the plain notes task is the relaxed way to play"
    recommendation: "yes, in the first build: automatic from the audio device's reported latency plus a manual nudge on the pause screen"
    status: answered
    answer: "yes, in the first build: automatic from the audio device's reported latency plus a manual nudge on the pause screen"
    by: planner
    on: 2026-11-29
  - id: d5
    who: marc
    q: "Does the mode get harder inside itself, or does each session pick any pattern at random?"
    options:
      - "no tiers: each session picks any pattern at random; the new guitar level is the only progress"
      - "three tiers by fingerstyle sessions done, saved as a second skill"
    recommendation: "no tiers: each session picks any pattern at random; the new guitar level is the only progress"
    status: answered
    answer: "no tiers: each session picks any pattern at random; the new guitar level is the only progress"
    by: planner
    on: 2026-11-29
  - id: d6
    who: marc
    q: "Where is the timing game unlocked, and is it the guitar task itself? (Your d1 answer changes the shape.)"
    options:
      - "at level 6, as what the one guitar task does at that level: everyone at 55 or more sessions has it at once, replacing the groove they already had; no new level, no second task"
      - "at level 6, as a second task next to a plain notes task that plays the level 5 chords"
      - "at a new level 7 (25 more sessions from when it appears), as a second task, keeping the old groove until then"
    recommendation: "at level 6, as what the one guitar task does at that level: everyone at 55 or more sessions has it at once, replacing the groove they already had; no new level, no second task"
    status: open
---

## Goal
Marc (2026-11-29) asked for a research agent to file the fingerstyle issue. The idea is parked in docs/ideas.md ('Guitar: a timing game (the notes, like a rhythm game)', Marc, 2026-10-29): a separate activity, unlocked after a certain guitar skill level, that is the only mode with fingerstyle: the melody note must be pressed at the right moment, guitar-hero or DDR style; it only has to tell the player which key to press and when; the level 6 groove already has fixed rest slots (about every 0.52 s) so the 'when' is known; a miss might sound off (the wrong-note idea in issue 114's 'Later ideas'), cost nothing (zen rule), and it is its own node or what level 6 becomes. Marc's constraint (2026-11-29): when it ships he must not already be at the top skill level because he played guitar a lot; levels are saved progress now (issue 224, docs/skills-research.md 'Progress model'): the unlock is a new level at the end of the guitar's table, whose increment is chosen at release, so the player starts from the moment it appears.

## Acceptance criteria
- A note, docs/fingerstyle-research.md, self-contained (Marc sometimes works without Claude), covering: (1) how the guitar works today (the notes game and its activity, the level 6 groove, the arrow-key melody over it, chords per level, timing constants, `docs/guitar-skill-design.md`, issues 114, 114a, 114b, the sound engine, how the guitar task and the guitar on its stand work, the skills table and the saved progress of issues 218, 219 and 224); (2) what the fingerstyle mode is: a separate task and activity (what to call it, where you play it, how it starts and ends, duration, points as for other tasks: no change to the scoring philosophy), how cues work on a 320x192 screen at 1x and on a phone with touch (which key, when: a quiet tick or flash on the approaching slot; no scrolling lane needed unless it is cheap; lanes for several fingers?), what 'a note at the right time' means (the snap window 0.12 s), what a miss does (silence, a muted thunk, nothing; never a penalty or a score loss, no streak shame), how the melodies are chosen (a short set of seeded patterns over the groove's progression; how many; easy to extend as data), how skill matters (levels inside the mode, e.g. more notes per bar; or the single new guitar level that unlocks it), reduced motion (a steady cue instead of a flash), accessibility (readable cues; a mode with no timing pressure at all as an option?), and no real songs or brands; (3) the guitar skill integration: the new guitar level and its increment, how it unlocks the task (the task requires the level: how the game says it is not yet available in its plain voice), the numeric level display, and an explicit migration check that an existing player lands at the old top with progress starting from the moment the level appears (a test using the skills machinery); (4) tests: deterministic timing logic (a fake clock), cue schedule, hit and miss, no points exploit; (5) quiet collecting: nothing required, no pressure, no scarcity; (6) a staged build plan with sizes and the issues to file, ready to paste (title, summary, size, dependency each), open decisions with a recommended default each (in the issue file with `npm run issues -- ask`, not in chat), and the short list to ask Marc first.
- A prototype is welcome only in the scratchpad or as a throwaway script (for example a simulation of the cue timing and snap window against the groove's slots, reporting how forgiving the window is for typical key latency); report numbers in the note if you do. Nobody can hear audio in an agent run: say what Marc must judge by ear.
- No game code changes. A fresh reviewer checks the claims about the code against the code and the constraints. Standard checks pass (`npm run issues:check -- --validate`).

## Progress log
- 2026-11-29 (planner): filed on main from Marc's request and started.
