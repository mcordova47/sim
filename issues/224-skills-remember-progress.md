---
id: "224"
title: "Skills remember their progress, so new levels start from now"
short: "Skill progress is saved"
status: todo
owner: marc + claude
depends_on: ["218", "219"]
summary: "Skill level stops being a pure function of a lifetime count; each skill saves where you are, so added levels start fresh."
kind: build
changelog: none
decisions:
  - id: d1
    who: marc
    q: "A future skill that has no old thresholds but an existing task count: does its history count toward its first levels?"
    options:
      - "yes: its history counts (level 1, base 0)"
      - "no: it starts from now"
    recommendation: "yes: its history counts (level 1, base 0)"
    status: answered
    answer: "yes: its history counts (level 1, base 0)"
    by: planner
    on: 2026-11-29
  - id: d2
    who: marc
    q: "Show progress toward the next level on the skills page?"
    options:
      - "no: keep the page quiet"
      - "yes"
    recommendation: "no: keep the page quiet"
    status: answered
    answer: "no: keep the page quiet"
    by: planner
    on: 2026-11-29
needs: [{who: marc, kind: try, why: "Check the saved progress: cd ~/Dev/repos/mcordova47/sim-worktrees/224-skills-remember-progress && npm run dev; open /?skills=guitar:100 then L, K (6/6); open /?skilladd=guitar then L, K (6/7, same level name); open /?skilladd=guitar&skills=guitar:108 (7/7, 8 sessions after the level appeared)", since: 2026-11-29}]
---

## Goal
Marc (2026-11-29): a skill cannot be a pure function from the number of times something is done to a level (as built in issue 218: `skillLevel(count)` over cumulative thresholds). New levels will be added to skills later (for example five more guitar levels, a fingerstyle level), and he will often be far past the old ceiling by then; he does not want to land at the top the moment they are added. Progress must depend on the current level and on what has been done since, so the skill keeps some progress state in the save (for example the count at the time a level was reached), and levels added later start from the moment they appear. Concrete example from Marc: he does not want to add the fingerstyle game and already be at the hardest level because he played the guitar many times.

## Acceptance criteria
- Design the model in a short note section (docs/skills-research.md, a 'Progress model' section, self-contained) and build it. The recommended shape (change it if you find a better one and say why): each skill saves `{ level, base }`: the highest level reached (never goes down) and `base`, the task count when that level was reached (or when the next level first became available: `base` is null at a ceiling and is set to the current count the first time a new level is added past it). Levels in the table become 'needs N more sessions than the previous' (increments), not cumulative thresholds; progress toward the next level is `count - base`. The count itself stays `stats.taskCounts` (no new counter); the saved record is small and optional.
- Existing saves and the guitar: a player with any count today keeps exactly the level they have now (thresholds 0/4/10/20/35/55 as cumulative equivalents: migrate lazily on first load from the old rule, then never re-derive); a save with no skill records loads and migrates; tests for counts 0 to 100 and 500 against the old levels. Then adding a level to the end of a skill's table (a test adds a fake seventh level) leaves a player at the old top where they are, with progress starting from the moment it appears (not from zero history).
- Sync merge: per skill keep the higher level; on a tie keep the record with more progress (the smaller `base`, or whatever your model needs); never lowers a level; tolerant load of a missing or garbage record (`merge.ts` and the save loader: look at how `seen` and `outfits` do additive optional fields); the save shrinks no old save.
- The skills page and the sound feature read level from the new function; the numeric level on the page (issue 219: current/ceiling) uses the current ceiling (so adding levels changes 6 to 7 for everyone, which is expected).
- Quiet collecting: no loss, no decay, nothing required. Marc's later fingerstyle level will use this; say in the note how the threshold for a new level is chosen at release (a one-row addition).
- Tests, docs, standard checks, a fresh reviewer re-proving the migration and merge edge cases (junk, negative, huge, two devices at different levels, a skill removed from the table).

## Progress log
- 2026-11-29 (planner): filed on main from Marc's request; to start after issue 219 merges (both touch the skills code and the page).
