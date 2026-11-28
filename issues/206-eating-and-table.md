---
id: "206"
title: "Eating: show a plate only when it makes sense, and only offer eating with food on the table"
short: "Eating and the table"
status: todo
owner: marc + claude
depends_on: []
summary: "Eating is only offered when there is food on the table, and the plate prop no longer looks odd over existing food."
kind: fix
changelog: "Eating is only offered when there is food on the table, and the plate no longer clashes with food already there."
needs: [{who: marc, kind: try, why: "Check eating: no green bar over the table, and Eat dinner only offered with food out (Reheat or Cook first): cd ~/Dev/repos/mcordova47/sim-worktrees/206-eating-and-table && npm run dev, go to the table", since: 2026-11-28}]
---

## Goal
Marc's bug notes: (a) "When eating, there is a green bar on the table, maybe a plate with a salad or something? When there is already food on the table, it looks a bit strange." (b) "Eating should probably only be an option when there's food on the table." Find what the green bar is (the eating task's prop), when food is on the table (takeout, cooking, deliveries; see src/game/takeout.ts and the food items), and how the eating task is offered.

## Acceptance criteria
- Say what the green bar is and reproduce with frames (before): with and without food already on the table.
- Eating is offered only when there is food on the table (say how you decide 'food': every food source the game has; check each: takeout, anything cooked, any leftover). If something sets up a different meal path (a snack or a drink), say so and leave those alone. If the rule would leave a player with no way to eat that matters, say so as a decision with a recommended default.
- The eating prop: it shows what is on the table (the existing food), or a plate that does not overlap it; no stray green bar. Tests; look in the dev server (and with ?own= or the dev helpers) and say what you saw; a fresh reviewer too. Standard checks pass.

## Progress log
- 2026-11-28 (planner): filed on main from Marc's notes in docs/bugs.md (2026-11-28) and started.
