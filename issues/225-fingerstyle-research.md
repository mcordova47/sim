---
id: "225"
title: "Research: the fingerstyle guitar game, enough to file the build issues"
short: "Fingerstyle research"
status: review
owner: marc + claude
depends_on: []
summary: "Look into the fingerstyle timing game for the guitar and write up ready-to-file build issues."
kind: research
changelog: none
unverified:
  - "Nothing was heard or seen: the lane layout, the 0.12 s window, the tick and the thunk are judged by Marc's ear and eye."
  - "The player model in the timing simulation is an assumption; no human or device latency was measured."
  - "Real audio output latency (Bluetooth, phone touch, outputLatency reporting) was not measured."
needs:
  - who: marc
    kind: decide
    why: "Answer the five fingerstyle decisions (d1 to d5), in order, then file the five build issues from the note."
    since: 2026-11-29
decisions:
  - id: d1
    who: marc
    q: "Where does fingerstyle live: a second task at the same guitar (Tab to cycle), or does it replace the plain notes task once unlocked?"
    options:
      - "a second task, 'Play fingerstyle', at the same guitar; the notes task stays"
      - "it replaces the notes task at the new level"
    recommendation: "a second task, 'Play fingerstyle', at the same guitar; the notes task stays"
    doc: "docs/fingerstyle-research.md"
    status: open
  - id: d2
    who: marc
    q: "How many more finished guitar sessions does the new level take once it appears (you start from the moment it appears)?"
    options:
      - "25"
      - "12"
      - "40"
    recommendation: "25"
    doc: "docs/fingerstyle-research.md"
    status: open
  - id: d3
    who: marc
    q: "What does a miss do? (A wrong key, or no key, at a cue. Never a penalty or a lost point either way.)"
    options:
      - "silence only: the slot stays empty and the cue fades"
      - "a soft muted-string thunk on a wrong key; a right key a little early or late just plays where it fell"
      - "the note always plays, wherever it fell"
    recommendation: "a soft muted-string thunk on a wrong key; a right key a little early or late just plays where it fell"
    doc: "docs/fingerstyle-research.md"
    status: open
  - id: d4
    who: marc
    q: "Add a timing nudge for slow speakers, Bluetooth or a laggy phone? My simulation says 80 ms of lag takes a steady player from 98% to 74% hits."
    options:
      - "yes, in the first build: automatic from the audio device's reported latency plus a manual nudge on the pause screen"
      - "automatic only, no setting"
      - "no, the plain notes task is the relaxed way to play"
    recommendation: "yes, in the first build: automatic from the audio device's reported latency plus a manual nudge on the pause screen"
    doc: "docs/fingerstyle-research.md"
    status: open
  - id: d5
    who: marc
    q: "Does the mode get harder inside itself, or does each session pick any pattern at random?"
    options:
      - "no tiers: each session picks any pattern at random; the new guitar level is the only progress"
      - "three tiers by fingerstyle sessions done, saved as a second skill"
    recommendation: "no tiers: each session picks any pattern at random; the new guitar level is the only progress"
    doc: "docs/fingerstyle-research.md"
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
- 2026-11-29 (claude): started in worktree ~/Dev/repos/mcordova47/sim-worktrees/225-fingerstyle-research. Plan: read the guitar code and docs, simulate the cue timing and snap window in a throwaway script outside the repo, write docs/fingerstyle-research.md, record the open decisions with `npm run issues -- ask`, then an independent review.
- 2026-11-29 (claude): wrote docs/fingerstyle-research.md and asked five decisions (d1 to d5, in the order to ask Marc) in this file. Checked the code claims by reading config.ts, notes.ts, feature.ts, guitar-groove.ts, guitar-skill.ts, skills.ts, tasks.ts, interaction.ts and the docs. Throwaway scripts in the scratchpad (not committed) simulated the snap window against the real groove slots and ran the real settleSkill/mergeRecords with a seventh row. Findings: (1) the built snap forgives only early presses, so a judge must be symmetric; (2) feature.ts lines 229 and 265 test level === "groove" and would drop the groove for a new top level; (3) first-press-decides keeps mashing at chance (25 percent). No game code changed. Status review. Could not check: anything by ear or eye; real device latency. The five build issues are in section 8 of the note, ready to paste.
