---
id: "214"
title: "Stove animations for cooking and stovetop coffee"
short: "Stove animations"
status: done
owner: marc + claude
depends_on: []
summary: "Cooking and stovetop coffee animate at the stove, and the microwave lights up while you reheat leftovers."
kind: build
unverified:
  - "How the animations feel in a real browser at play speed (the author saw still frames from a headless Chrome at 1x and 4x, not motion)."
  - "That the stove and microwave read well on a phone-sized narrow view (checked 1x desktop only)."
  - "No sound was added or heard (out of scope; a stove simmer is a possible follow-up)."
  - "Reviewer (2026-11-29) also saw only still frames from headless Chrome: motion feel at real play speed, and whether the small steam puffs read against the pale kitchen wall in motion, are unchecked."
decisions:
  - id: d1
    who: marc
    q: "The task banner sits over the top of the pot when you stand east of the stove, and over the microwave while you sit to reheat, so the animation is partly hidden there (standing north of the stove shows it clearly). Leave the banner, or move it for stove and microwave tasks?"
    options:
      - "leave it (the animation is visible beside the banner; stand north of the stove to see the pot)"
      - "move the banner for stove and microwave tasks (a separate issue)"
    recommendation: "leave it"
    status: open
needs:
  - who: marc
    kind: try
    why: "Watch Cook, a stovetop coffee and Reheat in the dev server and say if the pan, pot frames, steam and lit microwave look right."
    since: "2026-11-29"
changelog: "Cooking and stovetop coffee now animate at the stove, and the microwave lights up while you reheat."
---

## Goal
Marc (2026-11-29), using the percolator: we should have little stove animations, similar to making coffee, for cooking and for making stovetop coffee.

## Acceptance criteria
- Find how the existing coffee-making animation works (the pose and held item, any prop frames, steam or pour, the two-frame style and the state-driven drawing: src/game/poses.ts, tasks.ts, game.ts drawPlayer and props, docs/decor.md 'What issue 148 built' and 168 for the apparatus and stations) and what Cook, Reheat and the stovetop coffee tasks (percolator, moka pot, briki, and any other stove apparatus) show today at the stove.
- Add small animations at the stove for: cooking (and reheating, if it reads right as a lighter version: say which), and each stovetop coffee apparatus while it brews (percolator perks with a bubble or two, the moka pot's steam, the briki foaming): a few state-driven frames on the stove prop or pot and a steam wisp, with the player's stir or watch pose if the engine already has one for coffee. Palette only, 16x16 style and the two-frame rhythm the game already uses (no sprite sheets); no readable text; reuse the existing coffee machinery wherever it fits rather than a new engine.
- Reduced motion: with `liveReducedMotion()` (docs/reduced-motion.md) the animation holds still on one clear frame (steam shown static), as the rest of the game does. No flashing.
- Tests pin which task draws which frames, that the frames are tied to the task (not left on after it ends or after load), and the reduced-motion hold; golden frames unchanged unless a stove task is on screen (say so). Look at each in the dev server at 1x and 4x (`?own=` the apparatus ids; stand at the stove) and say what you saw; a fresh reviewer too. Sound is out of scope (nobody can listen in an agent run): say if a stove sound would be a nice follow-up.
- Reheat (Marc, 2026-11-29: "maybe the microwave could light up or something"): not a stove animation. The microwave in the apartment is the teal block at the west end of the dining table (part of the `table` art, no prop of its own). While Reheat runs its window lights warmly in two gentle frames (palette only, a glimmer for the turntable if it reads); nothing after the task ends. Reduced motion: a steady lit window, no flicker. Shown at 1x and 4x, and checked by the reviewer.
- Docs: 'What issue 214 built' in docs/decor.md. Standard checks pass.

## Progress log
- 2026-11-29 (planner): filed on main from Marc's request and started.
- 2026-11-29 (claude): started in worktree ~/Dev/repos/mcordova47/sim-worktrees/214-stove-animations (branch issue/214-stove-animations). Plan: coffee-making today is steam particles only (no pose, no prop frames), so reuse the particle table and add a small two-frame table (`TASK_FRAMES`) for the pan, the pots' `-b` frames and the microwave window; reduced motion holds a frame and swaps in still steam.
- 2026-11-29 (planner, Marc): added Reheat. Not a stove animation: the microwave lights up while it runs. The microwave is the teal block drawn into the `table` sprite (west end); no prop exists, so the smallest change is a 16x16 overlay (window pixels x 5 to 9, y 11 to 14) drawn over the table while Reheat runs. Added to the criteria above.
- 2026-11-29 (claude): built. Files: `src/game/config.ts` (`TASK_FRAMES`, `EmitterDef.heldItem`, kinds `perk`, `foam`, `sizzle`, `steamStill`, `foamStill`, `taskEmitters.cook` and `["coffee-stove"]`), `src/game/game.ts` (`taskFrame`, the pot frame in the props loop, the overlay drawables), `src/game/particles/feature.ts` (the `heldItem` filter), `src/render/sprite-names.ts`, art `stove-pan-a/b`, `coffee-percolator-b`, `coffee-moka-pot-b`, `coffee-briki-b`, `microwave-lit-a/b` (sources and PNGs), `src/game/stove-214.test.ts`, `docs/decor.md`.
  - What exists today at the stove (criterion 1): coffee-making = steam particles only; Cook, Reheat and stovetop coffee showed nothing. There is no stir or watch pose in the engine, so none was added (the poses are scenes over a piece of furniture, a bigger change than the issue asked for).
  - Reheat is the microwave light only (Marc's note), not a lighter stove version.
  - Seen in the dev server (headless Chrome, `?own=coffee-percolator,coffee-moka-pot,coffee-briki`), 1x and 4x: the pan sits on the left burner with food and two rim flames, steam and a few spit dots rise; the percolator's knob bubble moves and a wisp rises from the spout; the moka pot hops one pixel with steam above; the briki's foam rises with a foam dot; the microwave window shows warm orange with the glimmer in a new corner each frame. With reduced motion everything held one frame and the steam stood still. After each task the stove and window were plain again. The banner hides the top of the pot (east of the stove) and of the microwave (the seated pose); standing north of the stove shows the pot clearly (decision d1).
  - Checks: `npx tsc --noEmit`, the whole `npx vitest run` (195 files pass, including the golden frames unchanged: no stove task or Reheat is on screen in them), new tests in `stove-214.test.ts`.
- 2026-11-29 (claude, independent review): verdict **approve**. Nothing was fixed by the reviewer.
  - Checks: `npx tsc --noEmit` clean; whole `npx vitest run` 195 files, 4569 passed (goldens included); `npm run build` ok; `npm run issues:check -- --validate` ok; `npm run sprites` re-rendered 508 sprites with no change to `public/sprites/` (the PNGs match the sources), no new files. Diff `main...HEAD` touches only the issue file, config, game, particles feature, sprite-names, the 7 new sprites (sources and PNGs), the test and docs/decor.md; no PLAN.md or other issue edits. Sprite sources read: 16x16, palette letters only, no text (comment line only).
  - My own edge tests (kept outside the repo, run against the worktree): Escape mid-Cook cancels it (Cook shows "ESC TO STOP") and the pan is gone at once and no particles are left after 1.5 s; reduced motion flipped on mid-task holds one frame for Cook and the percolator, and flipping it off again after the task leaves no frame behind; after each pot's task the pot steam is gone within about 1.2 s (the steam still seen later is the carried-mug steam, which is old behaviour); swapping the pot mid-task shows the new pot's frame, emptying the slot mid-task draws nothing and does not throw; with an empty stove slot the Tab list at the stove has only Cook and Change coffee gear (no stovetop coffee choice); Reheat draws a single `table` sprite plus one microwave frame, the overlay piece is found once; a fresh game draws no working frames.
  - Seen in the dev server with headless Chrome (`?own=coffee-percolator,coffee-moka-pot,coffee-briki`), 1x and 4x (device scale 4, cropped), standing at col 5, row 2 facing down; each task run started with E after Tab, and again with `prefers-reduced-motion: reduce`:
    - Cook: the pan sits on the top-left burner with food and rim flames in different spots frame to frame, a few spit dots and steam puffs above it; the task banner sits above the player, clear of the stove. After it ends the stove is plain. Pass.
    - Percolator: the bubble in the glass knob moves, a small wisp rises from the top; the wisp is faint against the pale wall. Moka pot: the pot drops and rises one pixel, steam above. Briki: the foam in the cup changes and a foam dot rises, orange ring unchanged. All three return to their plain sprite when the task ends. Pass.
    - Reduced motion: percolator, moka pot and briki hold on the second frame with a still puff, no change between shots; Cook holds on one pan frame. Pass.
    - Reheat (at the table, seated pose): the microwave window goes warm orange and butter with a cream glimmer that is in a different corner each frame; with reduced motion it is the same lit frame in every shot; after the task the microwave is dark again and the table shows the plate. The banner covers the top of the microwave and the desk items but not the window (this is decision d1). Pass.
  - Criteria: 1 (how coffee works today, documented in decor.md and the log) pass. 2 (stove animations for Cook and each pot, palette only, no text, reuse of the particle machinery; no stir or watch pose added, stated as such) pass. 3 reduced motion pass. 4 tests pin the frames and the hold, goldens unchanged and the new test file passes; dev-server look done at 1x and 4x, sound out of scope and flagged as a follow-up pass. 5 Reheat microwave light pass. 6 docs section present, standard checks pass.
  - Could not verify (added to `unverified`): motion feel in real play, a phone-narrow view, sound (none).
  - Open for Marc, not blocking: decision d1 (banner over the pot east of the stove and over the microwave while seated) and the `try` need. PLAN.md needs updating by the planner.
