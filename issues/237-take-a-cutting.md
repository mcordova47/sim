---
id: "237"
title: "Take a cutting from a grown houseplant (botany level 4)"
short: "Take a cutting"
status: done
owner: marc + claude
depends_on: ["236", "220"]
summary: "At the cube bookshelf a free task makes a cutting of the grown plant in the pot and puts it on the sill; the parent is untouched."
kind: build
changelog: "At botany level 4 you can take a cutting of a grown houseplant and put it on the window sill."
decisions:
  - id: d1
    who: marc
    q: "The BOTANY level 4 line now reads 'A GROWN PLANT CAN SPARE A CUTTING.' (the level name CHECKS UNDER LEAVES is unchanged) and the task pays 8 points. Keep both?"
    options:
      - "keep both"
      - "change the line or the points (say which)"
    recommendation: "keep both"
    status: answered
    answer: "keep both"
    by: planner
    on: 2026-11-30
  - id: d2
    who: marc
    q: "A held cutting can't be swapped directly for the vase arrangement on the sill (it would go to the vase, which doesn't take it); the list says so and you choose NOTHING first. Fine as it is?"
    options:
      - "fine as it is"
      - "make the swap work (the cutting goes away)"
    recommendation: "fine as it is"
    status: answered
    answer: "fine as it is"
    by: planner
    on: 2026-11-30
needs: [{who: marc, kind: try, why: "Take a cutting: cd ~/Dev/repos/mcordova47/sim-worktrees/237-take-a-cutting && npm run dev, open http://localhost:5173/?own=plant-pothos&skills=botany:20&set=plantStage:2, walk right 4 tiles to col 9 row 4 facing the cube bookshelf, Tab to Take a snake plant cutting (or Change plants for the pothos, then &set=plantStage:2 again), E; the cutting stands on the lower window sill; at col 17 row 6 facing right pick Change sill, move up to NOTHING (SNAKE CUTTING GOES AWAY), E; the task is offered again", since: 2026-11-30}]
unverified:
  - "Only the lower window sill was looked at in the dev server (headless Chrome at 1x, 4x and 8x); the upper sill uses the same data and art."
  - "How it feels to take a cutting by hand (2 seconds, no line, the cutting just appears) was not judged by a person."
  - "The window art is the old art; issue 250 replaces it on another branch, so how the cutting sits in the new frame was not looked at."
---

## Goal
Stage C of the design. Replaces the cutting part of issue 220; 220 keeps misting, repotting and drying cut flowers.

Design: docs/window-sill-design.md (issue 226; all nine decisions are answered in issues/226-window-sill-holds-anything.md; the main ones: copies must be ephemeral (d1), two sill places sharing one ledge (d2), at most the plant and its cutting (d3), no care at first (d4), the four houseplants are cuttable (d5), the plant must be grown (d6), a cutting arrives potted at once (d7), only cuttings stand on the sill, not the houseplants (d8), the sill also holds trinkets, still dried arrangements and still low plants (d9)).

## Acceptance criteria
- The task at the cube bookshelf, visible only with the botany level 4 and a grown parent (stage 2 or later), with a plain line; the cutting goes on a free sill place or into your things; the parent plant is untouched and you can take another any time no cutting of that kind is held; text into docs/text-review.md. Needs the skills table and BOTANY (issue 220) for the level.
- Read docs/window-sill-design.md first (the sections named above and section 7's table). Tests as the note lists; look at everything you draw in the dev server at 1x and 8x and say what you saw; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; quiet collecting (nothing lost, nothing required, old saves load unchanged); unverified items listed.

## Progress log
- 2026-11-29 (planner): filed on main from the window sill design (issue 226).
- 2026-11-29 (planner): from the review of issue 236: the swap-list preview for replacing a held cutting says 'POTHOS CUTTING GOES TO THE INVENTORY' (src/game/activities/swap-decor.ts, `GOES TO THE INVENTORY` near lines 108 and 110) but the cutting is actually released; fix the wording (for example 'POTHOS CUTTING GOES AWAY') before a player can take one: part of this issue.
- 2026-11-30 (claude): built. `take-cutting` task at the cube bookshelf (config `BOTANY_SKILL.unlocks.cutting` 4, `cuttingStage` 2; `Interactable.cutsSlot`; `Decor.cuttingFor`/`takeCutting`; activity `activities/take-cutting.ts`, 2 s wait, takes nothing if you back out; the cutting goes on the lower sill, else the upper, else into your things; plant untouched; 8 points, no cooldown). Hidden unless BOTANY 4+, the plant in the pot is live and at stage 2+, and that cutting is not held. Named from the plant: Take a pothos cutting / snake plant / monstera / spider plant. Swap-list preview now says GOES AWAY for a held cutting (swap-decor.ts). The 235 test about the window kind already matched (236 updated it). Level 4's line changed to name the cutting. Text in docs/text-review.md. Tests: src/game/cutting-237.test.ts (12) and the activity-type list in game-activities.test.ts. Checks: `npm test` 4794 pass, `npm run build`, `npm run sprites` clean, `check:dist`. Dev server (headless Chrome, `?own=plant-pothos&skills=botany:20&set=plantStage:2`) at 1x, 4x, 8x: took a snake plant cutting (shown on the lower sill, +8 points, task gone from the list), opened Change sill (preview SNAKE CUTTING GOES AWAY), chose NOTHING (sill empty, task back), took another (back on the sill). Golden frame unchanged. Not seen: the pothos cutting itself in the browser (tests cover it).
- 2026-11-30 (claude): Marc's change after trying it: a cutting starts at the first stage. The four cuttings now use `plant-0`, `pothos-0`, `monstera-0`, `spider-0` (stage 0, 16x16; `CUTTING_ITEMS` sprite field only). Notes and task names unchanged (all still true for a sprout). Merged main into the branch (resolved the issue file; main's answered d1/d2 kept). Tightened the pinned test in window-sill-235.test.ts: every item that fits a sill, cuttings too, stays inside x 1 to 14 (the stage 0 art does, so the ephemeral exemption is gone). Updated decor-cuttings-236 and cutting-237 tests, docs/decor.md (236 section and a new 237 section) and docs/window-sill-design.md. `npm test` 4819 pass, tsc clean. Dev server at 3x and 8x (headless Chrome): all four cuttings placed on the two sills (snake and pothos, then monstera and spider); each reads as a plain small sprout in its own pot (snake white pot, pothos orange, monstera teal, spider white; the spider one is the sparsest). Not looked at: the Examine/close-up (cuttings are plants, there is none) and the THINGS page by eye.
- 2026-11-30 (review, second pass, fresh reviewer): APPROVE. Checked the first-stage change and the merge. Evidence: `CUTTING_ITEMS` use plant-0, pothos-0, monstera-0, spider-0; their .sprite files exist in art/src, each size 16x16, rows 16 wide, pixels not blank (56 to 61 filled), x ranges 4 to 11 / 3 to 12 / 3 to 12 / 3 to 12 (all inside 1 to 14), PNGs exist in public/sprites. No conflict markers anywhere (git grep); front matter valid, d1 and d2 still answered. Cuttings come from DECOR_DATA so the items list and THINGS take them as before; notes (sprout, small, young, smaller) read true for a stage 0 art; task names unchanged. No remaining claim that the cutting art is stage 2: the remaining 'stage 2' mentions are the parent's grown threshold (cuttingStage, docs, test) and docs/decor.md and the design doc say 'first written as stage 2' as history. The pinned test in window-sill-235 now has no ephemeral exemption and passes; decor-cuttings-236 expects -0. `npm test` 4819 pass, 1 skipped; `npm run build` ok; `npm run sprites` leaves git clean; `check:dist` ok; `issues:check -- --validate` 285 valid (only the summary-length warning, 129 chars). Dev server (port 5238, headless Chrome 3x and 8x, ?own=four cuttings&skills=botany:20, Change sill at the lower window): saw pothos cutting (orange pot) and snake cutting (white pot) on the two sills, then monstera (teal pot) and spider (white pot, sparsest sprout); each a small sprout inside its pot, clear of the frame edges, no clipping. Scope: nothing outside the feature's files.
