---
id: "214"
title: "Stove animations for cooking and stovetop coffee"
short: "Stove animations"
status: todo
owner: marc + claude
depends_on: []
summary: "Little animations at the stove while you cook and while you make stovetop coffee (percolator, moka pot, briki), like the ones for making coffee."
kind: build
changelog: "Cooking and stovetop coffee now show a little animation at the stove while you do them."
decisions:
  - id: d1
    who: marc
    q: "The task banner covers the top of the pot when you stand east of the stove, and the top of the microwave while you sit to reheat (the lit window stays visible). Move the banner?"
    options:
      - "leave it (moving the banner is a separate issue)"
      - "move the banner now"
    recommendation: "leave it (moving the banner is a separate issue)"
    status: answered
    answer: "leave it (moving the banner is a separate issue)"
    by: planner
    on: 2026-11-29
needs: [{who: marc, kind: try, why: "Watch Cook, each stovetop pot and Reheat: cd ~/Dev/repos/mcordova47/sim-worktrees/214-stove-animations && npm run dev, open /?own=coffee-percolator,coffee-moka-pot,coffee-briki; kitchen (west door), stand north of the stove at column 5 row 2 facing down; Tab to Change coffee gear, E, pick a pot, E, Esc; Tab to Make stovetop coffee, E; Tab to Cook dinner. Reheat: main room, below the dining table at the west end (column 2 row 3) facing up, Tab to Reheat leftovers, E", since: 2026-11-29}]
---

## Goal
Marc (2026-11-29), using the percolator: we should have little stove animations, similar to making coffee, for cooking and for making stovetop coffee.

## Acceptance criteria
- Find how the existing coffee-making animation works (the pose and held item, any prop frames, steam or pour, the two-frame style and the state-driven drawing: src/game/poses.ts, tasks.ts, game.ts drawPlayer and props, docs/decor.md 'What issue 148 built' and 168 for the apparatus and stations) and what Cook, Reheat and the stovetop coffee tasks (percolator, moka pot, briki, and any other stove apparatus) show today at the stove.
- Add small animations at the stove for: cooking (and reheating, if it reads right as a lighter version: say which), and each stovetop coffee apparatus while it brews (percolator perks with a bubble or two, the moka pot's steam, the briki foaming): a few state-driven frames on the stove prop or pot and a steam wisp, with the player's stir or watch pose if the engine already has one for coffee. Palette only, 16x16 style and the two-frame rhythm the game already uses (no sprite sheets); no readable text; reuse the existing coffee machinery wherever it fits rather than a new engine.
- Reduced motion: with `liveReducedMotion()` (docs/reduced-motion.md) the animation holds still on one clear frame (steam shown static), as the rest of the game does. No flashing.
- Tests pin which task draws which frames, that the frames are tied to the task (not left on after it ends or after load), and the reduced-motion hold; golden frames unchanged unless a stove task is on screen (say so). Look at each in the dev server at 1x and 4x (`?own=` the apparatus ids; stand at the stove) and say what you saw; a fresh reviewer too. Sound is out of scope (nobody can listen in an agent run): say if a stove sound would be a nice follow-up.
- Docs: 'What issue 214 built' in docs/decor.md. Standard checks pass.

## Progress log
- 2026-11-29 (planner): filed on main from Marc's request and started.
