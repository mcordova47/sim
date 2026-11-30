---
id: "225"
title: "Research: the fingerstyle guitar game, enough to file the build issues"
short: "Fingerstyle research"
status: done
owner: marc + claude
depends_on: []
summary: "Look into the fingerstyle timing game for the guitar and write up ready-to-file build issues."
kind: research
changelog: none
unverified:
  - "Nothing was heard or seen: the lane layout, the 0.12 s window, the tick and the thunk are judged by Marc's ear and eye."
  - "The player model in the timing simulation is an assumption; no human or device latency was measured."
  - "Real audio output latency (Bluetooth, phone touch, outputLatency reporting) was not measured."
  - "Review: the reviewer also saw and heard nothing: the lane fit on the 224 x 208 picture, the stepped reduced-motion cue, the tick and thunk, and whether the empty slots are audible enough to play into are all unverified."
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
- 2026-11-29 (claude, independent review): verdict CHANGES NEEDED (status left at review at the planner's request; the review-issue skill would say in-progress). The note is thorough and most of it checks out, but two claims about the code are wrong and one of them would ship a bug through a build issue that is meant to be pasted as it stands. Checked against the code in the worktree:
  - Verified true: GUITAR_SKILL (config.ts 1015 to 1024, six levels, `more` 0, 4, 6, 10, 15, 20), SKILLS and legacyFrom (1131), groove data and snap (window 0.12, enabled), `groovePattern()` = `rmahrhamrmahrham`, `h` at plucks 3, 5, 11, 13, pluck 0.1304 s, bar 2.087 s, progression 8.35 s; feature.ts lines 229 and 265 really test `=== "groove"` (a new top level would drop the groove and the snap from the notes task); NotesActivity constants (count 6, max 14, window 1.2, gap 0.3, lead-in 0.6), task `guitar` (55 points, mood +10, pointsBonus 0.3, good hours 17 to 23, pose and held guitar), Tab and Q cycle with Shift reversing, quality factor 0.5 to 1.5, repeatDecay 0.5 in 90 s, keyboard.ts ignoring key repeat, `dirPressed` the newest key, touch d-pad raising W A S D, views 320 x 192 and 224 x 208, maxVoices 96 on the effects bus only, lookahead 0.25 and skipLate 0.08, `life.sound.v1`, the dev shortcuts `?skills=` and `?skilladd=`; the issues and docs it cites exist.
  - Re-run by me (scripts in the scratchpad, not committed): the h-slot times (0.3926, 0.6535, 1.4361, 1.6970 s ...) and gaps (0.261, 0.783, 0.261, 0.783 s; mean 0.522 s; widest non-overlapping window 0.1304 s); the section 5.3 migration with a seventh row appended to the real table, against the real settleSkill, skillProgress and mergeRecords: a six-level save {6, null} at 55, 120, 500 becomes {6, base = count}; a record-less save at 500 becomes {6, 500}; from base 500 level 6 at 500, 510, 524 (0, 10, 24 of 25) and 7 at 525; a record {5, 35} gives 6 at 55 (base 55), still 6 at 79 and 7 at 80, also when settled one count at a time; merge {6, null} with {6, 500} gives {6, 500}, and {7, null} beats {6, 500}. All as the note says. My own timing and mashing simulation (different random generator, nearest-cue assignment, 40,000 presses a cell) reproduces the tables in 4.1 and 4.2 within 1 to 2 points (98 to 73 percent for SD 50 ms at bias 0 and +80; window 0.08 gives 88 and 43; window 0.13 gives 99 and 80), and mashing at 4, 8, 12, 20, 30 presses a second: first-press-decides 24, 25, 26, 26, 24 percent, any-press-counts 25, 41, 55, 75, 88 percent. So "first press decides" does keep mashing at chance.
  - Scope: `git diff main...HEAD --stat` shows only docs/fingerstyle-research.md and the issue file (the two-dot diff against main also shows issues/220-botany-skill.md as changed only because main moved on after the branch; the branch does not touch it). No game code, no PLAN.md, nothing from reference-photos. `npm run issues:check -- --validate` passes (260 files valid; only older warnings). No real songs, brands or living artists found; no penalty, streak or tease designed in, except as noted in error 2.
  - Acceptance: all six parts of (1) to (6) are present, the note is self-contained, the five build issues in section 8 have title, summary, size and dependency, five decisions with a recommended default are in this file. Not met cleanly: the "plain voice when not yet available" design (error 2) and the accuracy of the code claims (errors 1 and 2). Prototype: only a throwaway script, numbers reported and marked simulated; what must be judged by ear is listed in section 11.
  - Could not verify (recorded in `unverified`): everything heard or seen (lane layout and fit, window feel, tick, thunk, stepped reduced-motion cue, whether empty slots are audible enough), the player model (an assumption), real device and touch latency.
  - Checklist for the author (do not file the build issues until done):
    - [ ] Error 1 (wrong code claim, section 2.1, and a gap in issue 228): the note says the pose and `guitarOut` "already follow a task on the piece; the piece lists the new task id and nothing else changes". They do not. `syncGuitar` in src/game/game.ts line 477 tests `this.interaction.active?.item.id === "guitar"`, so a `fingerstyle` task would play with the guitar still drawn on its stand and also in the player's hands. The pose and held item (tasks.ts line 317) and the good hours (line 354) are also keyed by task id, so 228 must add entries for `fingerstyle` there (it already lists pose and good hours) and must also change `syncGuitar` (by piece or by a list of ids) with a test; add it to the 5.4 checklist. Also the achievement `guitar-3` (data.ts line 35) is by task id, so fingerstyle sessions will not count toward it; say so.
    - [ ] Error 2 (design contradiction, sections 5.2 and 7): the plan is a `needs` check in `unavailableReason`, with the reason `NEEDS MORE GUITAR` shown when the plain guitar task is on cooldown. In `interaction.ts` (lines 180 to 202) the greyed task is `inReach[0]`, the first task on the piece. If fingerstyle is listed first, every player, including one at level 1 who has just played, would read `NEEDS MORE GUITAR` while the guitar is cooling down: a tease of what is coming that the quiet-collecting rule and section 7 ("hidden until the level", "no tease") forbid. If it is listed second, the message can never show and the "plain voice" the issue asks for is dead text. The game already has a hook for this: `interaction.hidden` (game.ts line 244), whose tasks are not offered and not in the cycle. Decide which way it should go (recommended: hide it below the level and keep the plain reason only for a dev or debug path, or explain why a visible reason is wanted) and fix 5.2, 7 and the text of issue 228.
    - [ ] Smaller inconsistencies to fix: (a) section 2.1 says the lead-in is "about 1.5 s" and also "the loop starts alone for the first bar"; a bar is 2.09 s (and the 19 s total uses 2.09); (b) section 2.2 says 12 plucks (1.56 s) hold "about 3 cues", the pattern can fit 4 (slots 3, 5, 11 then 13 are 10 plucks apart); and 144 px beside a marker at the left third of 224 px leaves about 5 px, so the last arrow glyph would not fit, so say that the lane needs a smaller look-ahead on the phone or the marker further left; (c) section 5.2 says "the guitar task always can" start, but it has the default cooldown; (d) section 3 leaves open who judges a press: the sound feature plays on the keydown event but the activity judges at the next frame from `dirPressed`; say which one decides hit or thunk (so the sound and the judge cannot disagree) in issue 227; (e) "up to 83 points" leaves out the mood bonus and good-hour multiplier (the 9 s comparison with the guitar is fine as a rough figure).
    - [ ] After those edits, a short re-review (the numbers, the migration and the scope checks above need no repeat).
- 2026-11-29 (claude): addressed the reviewer's checklist in docs/fingerstyle-research.md. Verified its two code findings first: syncGuitar (game.ts 477), the pose and hours tables and the guitar-3 achievement are keyed by task id; a greyed reason would show the first task on the piece (interaction.ts 180 to 202). Fixes: section 2.1 and issue 228 now extend syncGuitar, pose and hours to the new id; the locked task is hidden through interaction.hidden (not greyed), so no tease; lead-in one bar; the lane's cue count and the 224 px phone fit; who judges a press; the points note. Set to review for a short re-review.
- 2026-11-29 (claude, independent re-review): verdict APPROVE. Checked each checklist item against the code, not the author's description (diff 59aa2387..582ec29e touches only the note and this file).
  - [x] Error 1 (syncGuitar, pose, hours, achievement): true as now written. `syncGuitar` (game.ts 475 to 479, the test at 477) uses `active.item.id === "guitar"`; LOOKS (tasks.ts 317) and the hours table (354) are keyed by task id; `guitar-3` (achievements/data.ts 35) is `task: "guitar"`; the `guitar` piece has `tasks: ["guitar"]` (apartment.ts 161); the pose is keyed by piece, so only syncGuitar needs a code change, and the note and issue 228 say to extend syncGuitar plus the pose/held and hours rows. No other task-id "guitar" use in src needs the new id (skills `taskIds` deliberately stays).
  - [x] Error 2 (greyed reason as a tease): fixed and feasible. `interaction.hidden` (game.ts 244) is filtered into `inReach` (interaction.ts 180) before the cycle, `canStart` and the greyed `inReach[0]` fallback, so a hidden task is never listed, cycled or greyed. A skill-level check can be a `hidden` clause. Note for the build (not a blocker): "through a callback the game passes (the same way it reads the clock)" is loose. The clock is a state variable; `game.ts` has no skills access at all. The saved record is kept by the achievements stats and reached only through `attachFeatures` in features.ts (a `level` closure over `achievements.stats.toJSON().skills`, created after the Game and passed to sound as `guitarLevel`). So 228 needs a new Game/InteractionSystem hook set from features.ts (or a wrap of `interaction.hidden` there), a default for a Game built without features (tests), and care that `hidden` runs every frame for items in reach while `stats.toJSON()` is not free. Still about the size claimed (M); the builder should expect this plumbing.
  - [x] Smaller fixes: (a) lead-in now one bar, 2.09 s; two passes 16.7 s plus 2.09 is about 19 s, consistent across sections 2.1, 8 and 9. (b) Lane arithmetic holds: 12 px per pluck = 92 px/s (0.1304 s a pluck); 12 plucks = 144 px = 1.56 s; `h` slots at plucks 3, 5, 11, 13 give up to 4 cues in 12 plucks, 3 on average; the marker at 224/3 is about 75 px, so 75 + 144 = 219 leaves 5 px, less than a scale-2 glyph, so "too wide on the phone" is right; 8 plucks = 96 px = 1.04 s, 2 to 3 cues. (c) Cooldown wording fixed (a greyed fingerstyle can no longer occur: hidden tasks never grey). (d) Who judges a press is stated (the activity; the sound feature asks it). (e) 83 points is 55 x 1.5 at best quality, with the mood bonus and hours multiplier now mentioned; 25 percent quality pays 0.75x (interaction.ts 333, config.ts 478 to 479).
  - New claims checked: `ARROW` and the colours (`butter`, `dusk`, `leaf`, `brick`) match notes.ts; the `NICE`/`SLOPPY` text is game.ts 212; the level table and union are config.ts 1015 to 1024; feature.ts 229 and 265 still test `=== "groove"`. Whole-note re-scan: no real songs, brands or living artists (A, E, F#m, D is just a progression; "Travis-style" is a technique), no penalty, streak, grade or scarcity design (such words appear only as "none"), no remaining inconsistency found. `npm run issues:check -- --validate`: 260 files valid, older warnings only.
  - Scope: only the note and this file; no game code, PLAN.md or reference-photos. The earlier numbers, simulation and migration checks stand (the author's edit did not touch them). Still unverified (in `unverified`): everything heard or seen, the player model, real device latency. Status done; the PLAN.md table needs updating by the planner. Open decisions d1 to d5 remain Marc's (the `needs` entry stays).
- 2026-11-29 (claude): revised docs/fingerstyle-research.md for Marc's change to d1 (the timing game takes the groove's role; front matter now matches main, plus unverified). Recommended plan: no new level; at level 6 the one guitar task (same id) runs the timing game; the notes task loses its groove path (feature.ts 229, 265, snap) but the loop is kept. New decision d6 asked (where it is unlocked; options 2 and 3 kept in the note). Build issues recomputed as 228 to 232; d2 applies only to option 3.
