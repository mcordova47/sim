---
id: "216"
title: "Plate on the table but Eat dinner refused until the dishes are done"
short: "Eat with a plate out"
status: done
owner: marc + claude
depends_on: []
summary: "With a plate already on the table, Eat dinner is refused while there are many dirty dishes; it should not be."
kind: fix
changelog: "You can now eat a plate of food that is already on the table even when the dishes have piled up."
unverified:
  - "Not looked at in a browser (author and reviewer): Eat dinner with the dishes high was proven in the game tests only, not seen in the dev server."
needs:
  - who: marc
    kind: try
    why: "Check in the dev server that a plate with a full sink can be eaten (steps in the hand-back)."
    since: 2026-11-29
decisions:
  - id: d1
    who: marc
    q: "When a plate of food is already on the table and the dishes have piled up (more than 8), should Eat dinner work?"
    options:
      - "yes: the food is already plated, so eating it never needs a clean plate (eating still adds to the dirty dishes)"
      - "no: keep the rule and just show the reason more clearly"
    recommendation: "yes: the food is already plated, so eating it never needs a clean plate (eating still adds to the dirty dishes)"
    status: answered
    answer: "yes: the food is already plated, so eating it never needs a clean plate (eating still adds to the dirty dishes)"
    by: planner
    on: 2026-11-29
---

## Goal
Marc (2026-11-29), while checking the microwave animation: found a case where a plate is on the table but he cannot eat; after doing the dishes he can. He suspects the state machine. Cause found by the planner in src/game/tasks.ts: `eat-dinner` requires `NO_CLEAN_PLATES` (the `dishes` variable at most 8) like Cook and Reheat do, so a plate that was put out when there were few dirty dishes, or one that arrived another way, cannot be eaten once the dishes pile up past 8 (the reason shown is NO CLEAN PLATES). Issue 206 saw this and left it ('pre-existing; washing up fixes it'); Marc's report shows it reads as a bug. The planner's default (d1, answered, change if you disagree): eating a plate that is already on the table never needs a clean plate.

## Acceptance criteria
- Reproduce first with a test that fails on the current code: a plate on the table (`plate` 1), `dishes` above 8, Eat dinner offered and startable. Also check the other combinations (takeout waiting; a mug waiting; the plate out and dishes exactly 8 and 9) and say what the table offers in each; there must be no state where food is out and nothing at the table lets it be eaten or cleared, other than washing up (which stays always available at the sink).
- Fix: Eat dinner no longer requires clean plates (keep its other requirements: food on the table, no takeout waiting). Cook and Reheat keep NO CLEAN PLATES (making a new plate with no clean ones stays refused). Decide how eating interacts with dirty dishes when they are already above 8 (it still adds its dirty dishes; cap or not: say what the game does today for the variable's limit and keep it); the dishes variable must never exceed its limit or break the sink task.
- Review every task's `requires` for the same kind of mismatch (a task that consumes something already made but requires something only needed to make it): list each and say if it needs a change; do not change others without saying.
- Update docs/tasks.md and docs/state.md where they describe the rule; tests; look in the dev server (set the dishes high with the dev shortcuts if any, or a save) and say what you saw; a fresh reviewer re-proves it. Standard checks pass.

## Progress log
- 2026-11-29 (planner): filed on main from Marc's report and started; d1 answered with the planner's default.
- 2026-11-29 (claude): worktree ~/Dev/repos/mcordova47/sim-worktrees/216-eat-with-plate-and-dirty-dishes. Test first: src/game/eat-with-dishes.test.ts failed on the old code for plate 1 with dishes 9 (reason NO CLEAN PLATES), and for the table combinations at 9. Cause confirmed: `eat-dinner` had NO_CLEAN_PLATES (`dishes` max 8) in its requires; the variable's limit is 9, so 9 dirty dishes locked it, while the plate stayed on the table. Fix in src/game/tasks.ts: removed NO_CLEAN_PLATES from eat-dinner (kept NO_TAKEOUT and FOOD_ON_TABLE). Eating still adds 2 dirty dishes; `dishes` clamps at its limit 9 (unchanged), so eating at 8 or 9 leaves 9 and Do dishes (needs at least 1) still works.
  - Table matrix (plate / takeout / mug, at 8 and 9 dishes): plate 1, no takeout: Eat dinner offered (was refused at 9). plate 1 + takeout 1: Eat dinner refused (TAKEOUT IS WAITING), Eat takeout offered (needs only takeout). Mug waiting: Drink coffee has no plate requirement, so it is offered. Plate 0: nothing to eat; Cook and Reheat refused at 9 (NO CLEAN PLATES, unchanged) and washing up at the sink is always available with at least 1 dirty dish. No state with food out and nothing to eat it.
  - Review of other requires: Cook, Reheat: make a plate, so need a clean one: correct. Coffee and coffee-stove: make a mug, need NO_CLEAN_PLATES: correct (coffee needs a clean mug; left as is). Drink coffee: needs only the mug: correct. Eat takeout: needs only takeout: correct. Order takeout: no plate needs: correct. Do dishes: needs 1+ dirty: correct. Flatten boxes: needs boxes: correct. No other mismatch; only Eat dinner changed. Note: src/game/placeholder-level.ts has an old demo task with dishes max 8; it is not part of the apartment, untouched.
  - Docs: docs/tasks.md (plate row and the cooldown table), docs/state.md (plate), docs/text-review.md (eat-dinner reasons). Checks: npm test (196 files pass), npm run build.
- 2026-11-29 (review, fresh agent): verdict approve. Evidence:
  - Diff main...branch touches only tasks.ts (eat-dinner requires), the new test, docs/state.md, docs/tasks.md, docs/text-review.md and this issue file. No PLAN.md or other issue edits; nothing from reference-photos.
  - Reproduce-first / fix: `eat-dinner` requires are now [NO_TAKEOUT, FOOD_ON_TABLE]; cook, reheat, coffee, coffee-stove keep NO_CLEAN_PLATES. pass.
  - My own exhaustive check (dishes 0,1,7,8,9 x plate x takeout x mug, real Game and apartment tables, outside the repo): whenever plate is 1, Eat dinner (no takeout) or Eat takeout (takeout waiting) is offered; Do dishes is offered at every dishes >= 1; at dishes 9 with no plate only Do dishes, Order takeout, Drink coffee (mug) and Eat takeout are offered (Cook, Reheat, both coffee makers refused, unchanged); Cook and Reheat never offered with a plate out. No stuck state. pass.
  - Clamp: dishes max is 9; adding 2 at 9 stays 9, eating at 8 or 9 leaves 9, Do dishes still works. Pre-existing behaviour kept (eating at 8 loses one dirty dish to the clamp, harmless). pass.
  - Review of other requires: agree with the author's list; no other task consumes a made thing while requiring something only needed to make it (drink-coffee and eat-takeout need only their item). Placeholder-level demo task untouched, not in the apartment. pass.
  - Docs: tasks.md, state.md, text-review.md match the code. pass.
  - Checks: `npm run build` ok; `npm test` 196 files, 4577 passed, 1 skipped.
  - Dev server: not looked at by me either; recorded as unverified. Marc's `try` need stays open.
