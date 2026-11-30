---
id: "253"
title: "New skills start from the moment they ship; reset botany for existing saves"
short: "Skills start fresh"
status: todo
owner: marc + claude
depends_on: ["224", "220"]
summary: "Botany took the old watering history and put Marc at the top level on release; new skills must start at level 1, and botany must be reset."
kind: fix
changelog: none
decisions:
  - id: d1
    who: marc
    q: "Keep the guitar's tie rule when two records at the same level merge (the smaller base wins, crediting more progress), or let the larger base win so a merge never credits unearned progress?"
    options:
      - "keep the smaller base wins (the guitar's rule; consistent)"
      - "the larger base wins (a merge never credits unearned progress)"
    recommendation: "keep the smaller base wins (the guitar's rule; consistent)"
    status: answered
    answer: "keep the smaller base wins (the guitar's rule; consistent)"
    by: planner
    on: 2026-11-30
needs: [{who: marc, kind: try, why: "Check the botany reset: cd ~/Dev/repos/mcordova47/sim-worktrees/253-skills-start-fresh && npm run dev, open http://localhost:5173/?skills=botany:70&skillrecord=botany:6:0 (an old-shaped level-6 record with 70 waterings), reload once WITHOUT ?skillrecord, press L then K: BOTANY 1/6, A MUG OF WATER. For Change plants: place a pothos with ?skills=botany:12, then reload with ?skillrecord=botany:6:0: the pothos stays and the list shows TOO FUSSY UNTIL BOTANY 3", since: 2026-11-30}]
---

## Goal
Marc (2026-11-30), after deploying: he is already at the top botany level although there was no botany skill before. Cause (planner): issue 224 d1 said a skill with no old thresholds and an existing task count counts its history (level 1, base 0, so the levels are caught up from the lifetime `water-plant` count); that was a planner default, and it contradicts what Marc has said repeatedly (he does not want to land at the top the moment a skill ships; see issue 224's goal). Fix the rule for every future skill, and repair the existing botany records, including saves on other devices and sync.

## Acceptance criteria
- Reproduce first with a test that fails on the current code: a save with 60 `water-plant` task counts and no skill record loads at level 6 for botany (the reviewer found '60 old waterings gives level 6'); it must load at level 1.
- New rule: a skill with no `legacyFrom` (only the guitar has one; keep it) and no saved record starts at level 1 with `base` set to the current task count when it is first settled (the moment it is introduced), so only waterings after that count. Change `settleSkill` and the loader accordingly; the guitar's legacy migration and every existing guitar test stay as they are. Update docs/skills-research.md 'Progress model' (the rule for a skill without legacyFrom) and answer the open question: update issue 224's d1 answer note in a progress line (the planner's default was wrong).
- Repairing botany for saves that already settled: a saved botany record `{ level, base }` made by the old rule must be corrected once. Design a versioned way that survives sync (the merge rule 'the higher level wins' would otherwise bring a reset back from a stale device): for example an `epoch` number on each skill table row and on each saved record, default 0; botany's row gets epoch 1; on load a record with an epoch lower than its row's is discarded and the skill starts fresh (level 1, base = current count); in `mergeRecords` a higher epoch wins over a higher level, and records of a lower epoch lose; a record with no epoch counts as 0; tolerant of garbage; the guitar keeps epoch 0 and is not reset. Show the whole path in tests: a settled-at-6 botany record from the old rule resets to level 1 with base at the current count; a stale device with the old record merges with the reset one and the reset wins, in both merge directions; waterings after the reset count (the next level needs the botany row's increments); the guitar is untouched; a save with no record starts fresh; two fresh devices merge sanely; the sync merge laws hold (commutative, associative, idempotent) with epochs (extend the random tests).
- Things that depended on the botany level and are now locked again for a reset player: the pothos (level 3) and bonsai (level 5) harder plants (anything already placed stays placed), misting (level 2), the cutting task (level 4), repotting (level 6) and the skills page row; check that the reset player sees them reasonably (a placed pothos stays placed; a plant in the pot stays; cuttings held stay held), nothing is lost, and say what a reset player sees on the pause skills page (BOTANY 1/6).
- Check every other place the old lifetime count could make a new thing instantly maxed (list them: the skills table rows, achievements keyed by counts like Green Thumb are separate and untouched): say so in the log.
- Add a dev way to test the reset (`?skills=` already sets counts; make sure the reset path is reachable in tests and in the dev server with a save written by the old rule, for example `?skillrecord=botany:6:0` that writes the old-shaped record; dev only, forbidden in a build by `npm run check:dist`).
- The issue is a production fix: Marc will redeploy. After the fix his save must show botany at 1/6 on the first load, no matter what his device had. A fresh reviewer re-proves the migration and merge edge cases with their own tests (junk epochs, negative, huge, a record from a future epoch, a device that never updates). Standard checks pass; look at the skills page and the Change plants list in the dev server for a reset save and say what you saw.

## Progress log
- 2026-11-30 (planner): filed on main from Marc's report after deploying; started.
