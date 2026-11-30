---
id: "224"
title: "Skills remember their progress, so new levels start from now"
short: "Skill progress is saved"
status: done
owner: marc + claude
depends_on: ["218", "219"]
summary: "Skill level stops being a pure function of a lifetime count; each skill saves where you are, so added levels start fresh."
kind: build
changelog: none
unverified:
  - "Nothing was heard or seen in a browser; the page and the guitar's sound read the saved level, checked by tests and by reading the dev shortcut only."
  - "The dev shortcut ?skilladd=guitar was not loaded in a browser; it is a few lines and its effect is checked through the same settle function in tests."
  - "Review 2026-11-29: nothing seen or heard in a browser by the reviewer either; the ?skilladd=guitar path was not loaded (only confirmed absent from the build)."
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
- 2026-11-29 (review, independent): APPROVE. Checks run in the worktree: `npx tsc --noEmit` clean; full `npx vitest run` 200 files, 4671 passed, 1 skipped; `npm run build` and `npm run check:dist` pass, and the built bundle has no `skilladd` or "A LEVEL ADDED LATER" text. Own throwaway vitest file (copied in, run, deleted before commit, never committed) re-proved: (1) migration for counts 0 to 100 and 500 equals the old 0/4/10/20/35/55 level, base at the old threshold (null at the top), and the next level is reached exactly at the old next threshold, not one session earlier; (2) a level added later, for every count 0 to 100, 200, 500, 1e6 and 2^40, with 1, 2 and 5 levels added, on both paths (record settled on the old table then table extended; no record ever and first loaded on the extended table): the player stays at the old level (level 6 at counts of 55 or more), base becomes the current count, and the new level comes after exactly `more` sessions (7 gives no level, 8 gives it), never at the top on appearing; (3) settling is idempotent, monotonic in count, and a lower count than the record never lowers the level; (4) junk records (NaN, Infinity, negative, strings, arrays, 1e300 level, fractional) never throw and give a level between 1 and the table top with a finite base; `__proto__` and `constructor` keys in saved skills, in settleSkills, mergeRecords and Stats load never pollute the prototype and are dropped; (5) 3000 random triples of records: merge is commutative, associative, idempotent, re-reads unchanged (merge with empty), keeps the higher level per skill, keeps a skill removed from the table, caps at the max; (6) 300 random full sync documents through normaliseDoc and mergeSaves: commutative, idempotent, the merged doc re-normalises to itself, guitar level never lowered; (7) the page reads `levelNumber(record, levels)` (a record past the top is held to the top, none is level 1) and the sound reads the saved level through `guitarLevel` (in features.ts), with the plain-count wrapper unchanged for counts 3, 500 and NaN. No old save is shrunk: an old save with no record loads at its old level and only gains an optional `skills` field.
  - Criteria: model note and build: pass. Existing saves and guitar, and a level added later: pass. Sync merge: pass. Page and sound read the saved level: pass (by tests and by reading the code, not by hearing it). Quiet collecting and the one-row threshold note: pass. Tests, docs, standard checks: pass. Browser viewing and hearing, and the ?skilladd=guitar dev shortcut loaded: can't verify (listed under unverified).
  - Findings, none blocking. (a) A table that shrinks loses the level in the saved record (6 on a 4-level table is stored as 4, and growing it back stays at 4 with base set to the count); the note says the level is held to the table. Tables only grow in this plan, so this is acceptable, but a skill should never have a level removed from its table. (b) The sync edge the author already documented is real: a stale device whose record has an old base, merged with a much higher count, catches up through a newly added level (checked by reasoning and by the merge laws; it cannot happen on one device). (c) The dev-added level has the id `guitar-dev-added`, which is in the table so the sound looks it up fine, but `grooving` is only true for the id `groove`, so in the dev shortcut the new level does not play the loop; dev only, harmless. (d) Open decisions d1 and d2 stay open with the recommended defaults built; Marc's try remains in `needs`. Scope: only the listed files; no other issues or PLAN.md edited; nothing from reference-photos. PLAN.md table needs updating by the planner.
- 2026-11-30 (planner): CORRECTION to d1 (answered 'its history counts' by the planner's default): wrong. Marc does not want a newly shipped skill to start with the old history (botany shipped and put him at the top level on 2026-11-30). The rule is now: a skill with no legacyFrom and no record starts at level 1 with base = the current count; fixed in issue 253, with an epoch to repair saves that already settled.
