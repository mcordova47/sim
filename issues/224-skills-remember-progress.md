---
id: "224"
title: "Skills remember their progress, so new levels start from now"
short: "Skill progress is saved"
status: review
owner: marc + claude
depends_on: ["218", "219"]
summary: "Skill level stops being a pure function of a lifetime count; each skill saves where you are, so added levels start fresh."
kind: build
changelog: none
unverified:
  - "Nothing was heard or seen in a browser; the page and the guitar's sound read the saved level, checked by tests and by reading the dev shortcut only."
  - "The dev shortcut ?skilladd=guitar was not loaded in a browser; it is a few lines and its effect is checked through the same settle function in tests."
needs: [{who: marc, kind: try, why: "Try a level being added later with the dev shortcut (commands in the hand-back), then say merge", since: 2026-11-29}]
decisions:
  - id: d1
    who: marc
    q: "A skill added later that has no old thresholds (not the guitar) and already has a count: does that history count toward its levels, or does it start at level 1 with nothing done?"
    options:
      - "history counts (level 1, base 0; the levels are caught up from the count)"
      - "starts from now (base set to the count when the skill is first seen)"
    recommendation: "history counts: it is what the tasks you already did mean, and only levels added to a skill you already hold start from now"
    status: open
  - id: d2
    who: marc
    q: "Should the skills page ever show progress toward the next level (for example 3/8 sessions)? The model now keeps it (skillProgress), but 219 shows only current/ceiling."
    options:
      - "no, keep the page as it is (quiet)"
      - "show it as a small line in the footer"
    recommendation: "no, keep the page as it is"
    status: open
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
- 2026-11-29 (claude): started in worktree ~/Dev/repos/mcordova47/sim-worktrees/224-skills-remember-progress. Plan: tests for migration and "a level added later starts from now" first, then the model in src/game/skills.ts, the record in StatsData, the merge, the page and sound reading the saved level, a dev shortcut, the note.
- 2026-11-29 (claude): built, status review. Model as recommended, with two changes of detail. (1) Levels are `more` increments and the guitar also keeps a frozen `legacyFrom` (0/4/10/20/35/55) for the one-off migration, so a save loaded for the first time after a level was added still lands at its old level and starts the new one from now. (2) The record is `stats.skills[id] = { level, base }` (inside StatsData, so it rides save, transfer and sync with no new group); the level is a 1-based number, not an id, so a table can be reordered or extended without a stale id. Settling (`settleSkill`) runs on load, on a finished task and on dev set; the merge (`mergeRecords`) does not settle (settling inside the merge broke associativity in the random tests), the game settles when it loads the merged save. Guitar migration: counts 0 to 100 and 500 give exactly the old level (tests, against a frozen copy of the old rule), base at the old threshold, null at the top. Sound reads the saved level through a new `guitarLevel` option (the old `guitarSessions` stays as a fallback and for the 114 tests). Page: `levelNumber(record, levels)`. Dev: `?skilladd=guitar` adds a fake seventh level (8 more sessions) before the save is read; check:dist forbids it in a build. Files: docs/skills-research.md ("Progress model"), scripts/check-dist.mjs, src/game/{skills,skills.test,skills-save.test,config,features}.ts, achievements/{stats,feature,skills-dev,skills-page.test}.ts, sound/{feature,guitar-skill,guitar-skill.test}.ts, sync/{merge,gen}.ts, src/main.ts. Checks: tsc and vite build, full vitest (all pass), check:dist. Not checked: a browser; two open decisions above (d1, d2) with recommended defaults built.
