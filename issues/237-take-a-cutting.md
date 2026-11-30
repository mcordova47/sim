---
id: "237"
title: "Take a cutting from a grown houseplant (botany level 4)"
short: "Take a cutting"
status: review
owner: marc + claude
depends_on: ["236", "220"]
summary: "At the cube bookshelf a free task makes a cutting of the grown plant in the pot and puts it on the sill; the parent is untouched."
kind: build
changelog: "At botany level 4 you can take a cutting of a grown houseplant and put it on the window sill."
decisions:
  - id: d1
    who: marc
    q: "Level 4 of BOTANY now says A GROWN PLANT CAN SPARE A CUTTING. (it said YOU LOOK UNDER THE LEAVES., the other levels name their unlock). Keep? And the task pays 8 points, free, nothing consumed."
    options:
      - "keep the new line and 8 points"
      - "keep the old line (the level name CHECKS UNDER LEAVES stays either way)"
    recommendation: "keep the new line and 8 points"
    status: open
  - id: d2
    who: marc
    q: "On the sill's change list, a held cutting cannot be swapped for the vase arrangement (it would go to the vase, which does not take it; the list says so). You choose NOTHING first. Is that fine?"
    options:
      - "fine as it is"
      - "let the vase arrangement replace the cutting (the cutting goes away)"
    recommendation: "fine as it is"
    status: open
unverified:
  - "Reviewer also did not see the pothos cutting or the upper sill in a browser (the snake cutting on the lower sill at 1x and 8x only)."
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
