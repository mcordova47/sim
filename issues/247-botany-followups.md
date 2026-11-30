---
id: "247"
title: "Botany follow-ups: a pot picker for repotting and a fresher look for misted low plants"
short: "Botany follow-ups"
status: todo
owner: marc + claude
depends_on: ["220"]
summary: "Repotting opens a menu to pick the pot; misting swaps a low plant for a fresher picture."
kind: build
changelog: "Repotting now lets you pick the pot, and misted low plants look fresher."
decisions:
  - id: d1
    who: marc
    q: "What replaces the repot cooldown? Built with the first option."
    options:
      - "repot is offered only once the soil has dried a little (reason SOIL IS FRESH), so a repot always does something"
      - "repot is always offered, with no cooldown or state rule"
    recommendation: "repot is offered only once the soil has dried a little (reason SOIL IS FRESH), so a repot always does something"
    status: answered
    answer: "repot is offered only once the soil has dried a little (reason SOIL IS FRESH), so a repot always does something"
    by: planner
    on: 2026-11-29
needs: [{who: marc, kind: try, why: "Try the pot picker and the fresher misted plants: cd ~/Dev/repos/mcordova47/sim-worktrees/247-botany-followups && npm run dev, open /?own=plant-cactus,plant-moss,plant-bonsai,plant-pothos,plant-succulent&skills=botany:55, walk to the tile just west of the cube bookshelf's plant pot facing east; Tab to Change plants (BOWL row, pick a low plant), Tab to Mist (fresher picture, 8 game hours), Tab to Repot (up and down preview the pots, E repots, Esc backs out); repot is only offered once the soil has dried a little", since: 2026-11-29}]
---

## Goal
Marc (2026-11-29), after trying botany (issue 220), answered d6 and d8 of that issue: (1) repotting should open a menu to pick the pot, instead of stepping through colours on a timer; (2) try a second, fresher picture per low plant for misting (instead of the drop overlay).

## Acceptance criteria
- Repotting (botany level 6, `repot-plant`, `potLook`, overlay sprites `pot-look-1..3`; read 'What issue 220 built' in docs/decor.md and docs/skills-research.md): the task opens a list (the same swap-list pattern as the clothes and plant lists: up and down pick, E chooses, Escape changes nothing, no explanatory text) to pick the pot: the original and the three colours (terracotta, teal, blush); the choice shows in the room at once as a preview; the pot look is remembered (the existing saved variable) and the soil effect (fresh soil, the dry clock restarts, no growth) happens when you confirm a different pot or the same one; replace the 120-minute cooldown with the state rule that fits (a repot that changes nothing is not offered or is a no-op: say which); `STATE_GATED` and the reason text per the other tasks; tests; the Change plants list and the old stepping behaviour are replaced, not kept.
- Misting (level 2, `mist-bowl`, `bowlMist`, the `prop-bowl-mist` overlay): instead of drops over the plant, each of the four low plants (moss pot, succulent, cactus, small bonsai) gets a second, fresher picture (greener, plumper, a glistening look: draw it, palette only, 16x16 to the same bowl footprint as the plain pictures, no text) shown while `bowlMist` is on, and the plant item picture elsewhere stays plain; four new sprites; keep the 8-hour wear-off, the nap and sleep rules, and the STILL MISTY reason. Remove the drop overlay and its prop and sprite, or keep them if you find the fresh pictures alone read too weakly (say which and why).
- Look at everything in the dev server at 1x and 4x (`?own=plant-cactus,plant-moss,plant-bonsai,plant-pothos&skills=botany:55`) and say what you saw (misted vs dry for each of the four; the pot picker with each look; the pothos vine over a repotted pot); a fresh reviewer re-checks each criterion with their own evidence; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); quiet collecting (nothing required, nothing lost); update docs/decor.md ('What issue 247 built') and docs/text-review.md; unverified items listed.

## Progress log
- 2026-11-29 (planner): filed on main from Marc's answers to issue 220 d6 and d8, and started.
