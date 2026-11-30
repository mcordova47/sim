---
id: "247"
title: "Botany follow-ups: a pot picker for repotting and a fresher look for misted low plants"
short: "Botany follow-ups"
status: review
owner: marc + claude
depends_on: ["220"]
summary: "Repotting opens a menu to pick the pot; misting swaps a low plant for a fresher picture."
kind: build
unverified:
  - "The pothos at stages 4 and 5 over a repotted pot was not looked at in a browser (only the first stage)."
  - "Not seen on a real phone or the touch buttons; the REPOT list was seen in a desktop browser only."
  - "Reviewer: the REPOT list drawing and the pot picker with each look were not driven in a browser by the reviewer (no way to walk the player to the shelf from outside); covered by unit tests only. Pothos at stages 4 and 5 over a repotted pot, real phone or touch, and 1x feel on a real screen were also not checked."
  - "How the fresher pictures feel at 1x on a real screen: seen in a headless browser, where the difference is small at 1x."
changelog: "Repotting now lets you pick the pot, and misted low plants look fresher."
---

## Goal
Marc (2026-11-29), after trying botany (issue 220), answered d6 and d8 of that issue: (1) repotting should open a menu to pick the pot, instead of stepping through colours on a timer; (2) try a second, fresher picture per low plant for misting (instead of the drop overlay).

## Acceptance criteria
- Repotting (botany level 6, `repot-plant`, `potLook`, overlay sprites `pot-look-1..3`; read 'What issue 220 built' in docs/decor.md and docs/skills-research.md): the task opens a list (the same swap-list pattern as the clothes and plant lists: up and down pick, E chooses, Escape changes nothing, no explanatory text) to pick the pot: the original and the three colours (terracotta, teal, blush); the choice shows in the room at once as a preview; the pot look is remembered (the existing saved variable) and the soil effect (fresh soil, the dry clock restarts, no growth) happens when you confirm a different pot or the same one; replace the 120-minute cooldown with the state rule that fits (a repot that changes nothing is not offered or is a no-op: say which); `STATE_GATED` and the reason text per the other tasks; tests; the Change plants list and the old stepping behaviour are replaced, not kept.
- Misting (level 2, `mist-bowl`, `bowlMist`, the `prop-bowl-mist` overlay): instead of drops over the plant, each of the four low plants (moss pot, succulent, cactus, small bonsai) gets a second, fresher picture (greener, plumper, a glistening look: draw it, palette only, 16x16 to the same bowl footprint as the plain pictures, no text) shown while `bowlMist` is on, and the plant item picture elsewhere stays plain; four new sprites; keep the 8-hour wear-off, the nap and sleep rules, and the STILL MISTY reason. Remove the drop overlay and its prop and sprite, or keep them if you find the fresh pictures alone read too weakly (say which and why).
- Look at everything in the dev server at 1x and 4x (`?own=plant-cactus,plant-moss,plant-bonsai,plant-pothos&skills=botany:55`) and say what you saw (misted vs dry for each of the four; the pot picker with each look; the pothos vine over a repotted pot); a fresh reviewer re-checks each criterion with their own evidence; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); quiet collecting (nothing required, nothing lost); update docs/decor.md ('What issue 247 built') and docs/text-review.md; unverified items listed.

## Progress log
- 2026-11-29 (planner): filed on main from Marc's answers to issue 220 d6 and d8, and started.
- 2026-11-29 (agent): started in the worktree on branch issue/247-botany-followups.
  - Misting: `DecorItem.misted` and `DecorSlot.mistVar`, `Decor.look` shows the fresher picture; four new sprites; the drop overlay (prop, sprite) removed because the fresh pictures read on their own (plumper, greener, paper glints), small but clear at 1x.
  - Repotting: `pot-look` activity (REPOT list: ORIGINAL, TERRACOTTA, TEAL, BLUSH), preview in the room, E repots, Escape changes nothing. State rule instead of the cooldown: the task needs soil that has dried a little (`plantDry` above 0, reason SOIL IS FRESH); no no-op is offered. Confirming the same pot still gives fresh soil.
  - Looked at in a headless browser (dev server, `?own=...&skills=botany:55`): each of the four plants dry vs misted at 3x (a 3x scaled 1280 wide window) and the cactus at about 1x; the REPOT list with the teal pick previewed, Escape putting the white pot back. Pothos only at its first stage (larger stages not grown in the browser).
  - Docs: decor.md 'What issue 247 built', text-review.md, plant-pots-design.md.
  - Checks: npm test (4735 pass), npm run build, npm run sprites (only the new/removed sprite files), check:dist, issues:check --validate. Golden frames unchanged. Status set to review.
- 2026-11-29 (review, independent agent): verdict CHANGES NEEDED (one small defect; everything else passes).
  - Checks run by me: npm test 4735 pass; npm run build ok; npm run sprites leaves git clean; check:dist ok; issues:check --validate ok (282 valid). Dev server loaded `?own=...&skills=botany:55` with no console errors. No reference left to `prop-bowl-mist` or the `bowl-mist` sprite except the test that asserts it is gone and docs that say it was removed.
  - My own edge tests (a temporary test file, deleted, tree clean), all passed: Escape through the real game restores the pot and the soil and pays nothing, and the task is offered again at once; confirming the same pot gives fresh soil, keeps the pot, then the task is blocked with SOIL IS FRESH and offered again after an hour; hidden below level 6; a misted bowl then swapping the plant gives bowlMist 0 and the new plant plain; potLook 0 to 3 from old saves load as they are and 4 clamps to 3.
  - Sprites: four new 16x16, palette only, nothing readable as text, bottom rows of the bowl identical to the plain ones, glints are paper pixels; looked at all four plain vs misted at 10x (greener, plumper, glints; moss is a little wider but inside 16x16).
  - Criteria: pot list (pass, except the item below), STATE_GATED/SOIL IS FRESH rule explained (pass), old stepping and cooldown gone (pass), drop overlay removed with reason (pass), four misted sprites (pass), standard checks (pass), docs (pass), quiet collecting (pass, nothing required), looked at in a browser (can't verify: not driven by me; author's evidence only, and the pothos stages 4/5, phone and 1x feel are listed as unverified).
  - Defect: the list keeps its preview in the saved variable `potLook` (set on every up/down, put back only by Escape). The game saves on tab hidden and on a timer (`achievements/feature.ts` `save()`), so a save taken while the list is open writes the unconfirmed pot, which stays after a reload or sync without the soil effect or points. The other lists preview without touching saved state, and the file comment "Nothing is saved before E" is not true. Checklist:
    - [ ] Keep the preview out of what is saved (for example a preview override that the room's `prop-pot-look` reads, or write the variable only on E), so a save with the list open still holds the old pot; add a test.
- 2026-11-29 (agent): round 2, fixing the review's one defect: the REPOT list wrote `potLook` while previewing, so a save taken with the list open could keep an unconfirmed pot. The preview now lives in `Decor.potLookPreview` (never saved, cleared by `clearPreview` and by the game when no task is running); `potLook` is written only on E; the room draws the preview in place of the saved look. Test added (the variable and `decor.toJSON()` stay untouched during the preview). Looked at again in the browser: teal preview in the room, confirm keeps it. Files: decor.ts, game.ts, activities/pot-look.ts, botany-220.test.ts. Status review.
