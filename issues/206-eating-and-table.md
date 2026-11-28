---
id: "206"
title: "Eating: show a plate only when it makes sense, and only offer eating with food on the table"
short: "Eating and the table"
status: review
owner: marc + claude
depends_on: []
summary: "Eating is only offered when there is food on the table, and the plate prop no longer looks odd over existing food."
kind: fix
unverified:
  - "Reviewer: not played in a real browser either (no way to drive the dev server here); checked with composed sprite frames and game-level tests instead."
  - "I did not play it in a browser; I checked the table with sprite frames composed from the art files and the rules with tests."
changelog: "Eating is only offered when there is food on the table, and the plate no longer clashes with food already there."
---

## Goal
Marc's bug notes: (a) "When eating, there is a green bar on the table, maybe a plate with a salad or something? When there is already food on the table, it looks a bit strange." (b) "Eating should probably only be an option when there's food on the table." Find what the green bar is (the eating task's prop), when food is on the table (takeout, cooking, deliveries; see src/game/takeout.ts and the food items), and how the eating task is offered.

## Acceptance criteria
- Say what the green bar is and reproduce with frames (before): with and without food already on the table.
- Eating is offered only when there is food on the table (say how you decide 'food': every food source the game has; check each: takeout, anything cooked, any leftover). If something sets up a different meal path (a snack or a drink), say so and leave those alone. If the rule would leave a player with no way to eat that matters, say so as a decision with a recommended default.
- The eating prop: it shows what is on the table (the existing food), or a plate that does not overlap it; no stray green bar. Tests; look in the dev server (and with ?own= or the dev helpers) and say what you saw; a fresh reviewer too. Standard checks pass.

## Progress log
- 2026-11-28 (planner): filed on main from Marc's notes in docs/bugs.md (2026-11-28) and started.
- 2026-11-28 (claude): plan: find the green bar, gate Eat dinner on food, fix the pose art.
- 2026-11-28 (claude): **What the green bar was.** It is part of the eating pose picture (`player-eat-table`, rows 4 to 6: a green-and-white bowl outlined in ink), drawn over the table's front edge when you eat or reheat. The table already draws its own plate (`table-plate`, on the tabletop at x 22 to 30) when food is out, so with food there it was a second dish on the apron, and with none it was a bowl with no food. Before frames (composed from the art, 6x): bare table plus pose showed the bar; table-plate plus pose showed the plate and the bar.
- 2026-11-28 (claude): **Fix, art.** Rows 4 to 6 of `player-eat-table` now copy the table's own front edge, so the pose adds nothing to the table; the 13 per-outfit pose files and the 3 towel option files are regenerated (`npm run sprites`) and the PNGs re-rendered. After frames: plate shows over the table, no bar, with and without the plate.
- 2026-11-28 (claude): **Fix, rule.** Eat dinner (`eat-dinner`) now requires `plate` at least 1 (reason NO FOOD ON THE TABLE). Food sources the game has: reheat and cook set `plate` 1; takeout (opening the box) sets `takeout` and `plate` 1 and has its own task, Eat takeout, which already required a meal; nothing else puts food on the table (no snack, leftover item or drink path; the mug and coffee are separate tasks and left alone). A refused task is not in the choice cycle, so with no food the table offers its other tasks. No dead end: Reheat leftovers and Cook dinner are always the way to get food out. Golden frame unchanged.
- 2026-11-28 (claude): files: `src/game/tasks.ts`, tests in `blinds-and-plate.test.ts`, `apartment-rules.test.ts`, `takeout.test.ts`, new `scripts/eat-pose.test.mjs`, the eat-table art and PNGs. Checks: `npx vitest run` 188 files pass; `npm run build` passes.
- Left over (not changed): with more than 8 dirty dishes, Eat dinner is refused (NO CLEAN PLATES) even with food already out. Pre-existing; washing up fixes it. Recommended default: leave it. `docs/tasks.md` and `docs/state.md` still say eating with no plate is allowed (docs are outside this issue's files; the planner can update them).
- 2026-11-28 (reviewer): **Review.** Verdict: approve. Own checks (scratch scripts outside the repo):
  - Criterion 1, name the green bar and show before/after: pass. The explanation matches the old art (rows 4 to 6 of the pose had the `f`/`6` bowl). I composed table and table-plate under 5 outfits' poses (default, casual hoodie, out blazer, pajamas robe, towel): no green anywhere; plate sits on the tabletop above the pose; bare table shows plain edge.
  - Criterion 2, eat only with food on the table: pass. Fresh game: the table cycle offers only coffee and reheat; with `plate` 1 it also offers eat-dinner; `plate` 1 with dishes 9 still gives NO CLEAN PLATES (pre-existing, as the author said); `takeout` 1 refuses Eat dinner (TAKEOUT IS WAITING) and Eat takeout works even with `plate` 0; takeout flow leaves plate 0 and takeout 0. Only reheat, cook, eat-dinner and eat-takeout touch `plate`; the saved/fresh state of `plate` 0 just refuses (no crash). No dead end (reheat is always available at the table).
  - Criterion 3, prop: pass. Every eat-table sprite (14 in art/src, 3 in art/options/towel) has rows 1 to 7 identical to the table's rows 17 to 23 at x 24..39 for both `table` and `table-plate`, and row 0 matches where drawn, no `6`/`f` colours in rows 0 to 7. The author's new test only covers 5 of the 17 files; mine covers all. `npm run sprites` regenerates identical PNGs (clean tree). Drink coffee and reheat use the same pose, so they get the same plain edge.
  - Standard checks: `npm run build` passes; `npx vitest run` 188 files, 4471 passed, 1 skipped.
  - Scope: only the issue's files plus art/PNGs, tests and tasks.ts; no PLAN.md, other issues or reference-photos touched.
  - Not verified: browser play (see `unverified`).
  - Follow-up for the planner, not a failure: `docs/tasks.md` line 9 and `docs/state.md` line 44 still say Eat dinner is allowed with no plate; they are now wrong.
- 2026-11-28 (claude, after Marc tried it): Cook and Reheat were allowed with a plate already out. Now both require `plate` 0 (reason FOOD ALREADY ON THE TABLE, after the takeout check so TAKEOUT IS WAITING still wins). Takeout box: not the same gap; `game.ts` already leaves the meal in the box while a plate is out (THERE IS A PLATE ON THE TABLE. THE TAKEOUT CAN WAIT.), so nothing doubles; left alone. No dead end: plate out offers Eat dinner, no plate offers Cook and Reheat. With more than 8 dirty dishes and a plate out, Cook, Reheat and Eat dinner are all refused (NO CLEAN PLATES), so the table offers coffee and the rest; washing up at the sink clears it (same as before for cooking). Docs updated: `docs/tasks.md` line 9 and the plates row, `docs/state.md` line 44. Test added in `blinds-and-plate.test.ts`.
