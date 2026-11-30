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
