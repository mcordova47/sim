---
id: "216"
title: "Plate on the table but Eat dinner refused until the dishes are done"
short: "Eat with a plate out"
status: todo
owner: marc + claude
depends_on: []
summary: "With a plate already on the table, Eat dinner is refused while there are many dirty dishes; it should not be."
kind: fix
changelog: "You can now eat a plate of food that is already on the table even when the dishes have piled up."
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
needs: [{who: marc, kind: try, why: "Eat with a full sink: cd ~/Dev/repos/mcordova47/sim-worktrees/216-eat-with-plate-and-dirty-dishes && npm run dev, open the URL with ?set=plate:1,dishes:9 (dev only), go to the dining table: Eat dinner should be offered and start; eating clears the plate; Do dishes at the sink still works", since: 2026-11-29}]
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
