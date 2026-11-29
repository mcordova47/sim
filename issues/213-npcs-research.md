---
id: "213"
title: "Research: NPC items that do their own thing"
short: "NPC research"
status: done
owner: marc + claude
depends_on: []
summary: "Research how items that are alive (a roomba, a dog) could roam the apartment without being in the way."
kind: research
changelog: none
decisions:
  - id: d1
    who: marc
    q: "What should 'not in the way' mean for a creature that walks about?"
    options:
      - "Swap places: walk into it and it scoots aside; it only rests on tiles chosen for that"
      - "Never solid: you walk through it and it draws under you"
      - "Solid, with a Move option to relocate it"
    recommendation: "Swap places: walk into it and it scoots aside; it only rests on tiles chosen for that"
    status: answered
    answer: "Swap places: walk into it and it scoots aside; it only rests on tiles chosen for that"
    by: marc
    on: 2026-11-29
  - id: d2
    who: marc
    q: "Which living thing should come first?"
    options:
      - "A cat that sleeps on a spot (walks later)"
      - "A goldfish bowl (never moves)"
      - "A roomba"
    recommendation: "A cat that sleeps on a spot (walks later)"
    status: answered
    answer: "something that moves on its own (a candle already animates, so a still creature reads as an object); confined at first: a goldfish swimming in a bowl, a bunny in a cage, or a cat that moves between a couple of spots or stays on the sofa or bed; a roomba works too; not being solid is fine if that is simpler; the choice depends on what it derisks (planner: first the thing that derisks the moving-on-its-own part without the in-the-way problem)"
    by: marc
    on: 2026-11-29
  - id: d3
    who: marc
    q: "Where may a walking creature go?"
    options:
      - "Only its home room, kitchen first"
      - "Every room"
    recommendation: "Only its home room, kitchen first"
    status: answered
    answer: "Only its home room, kitchen first"
    by: planner
    on: 2026-11-29
  - id: d4
    who: marc
    q: "How do you get one?"
    options:
      - "Through the ad and gift ladder like other items"
      - "A special delivery"
    recommendation: "Through the ad and gift ladder like other items"
    status: answered
    answer: "Through the ad and gift ladder like other items"
    by: planner
    on: 2026-11-29
  - id: d5
    who: marc
    q: "Should you be able to pet it?"
    options:
      - "Yes: one press, no points, nothing lost if you never do"
      - "No interaction at all"
    recommendation: "Yes: one press, no points, nothing lost if you never do"
    status: answered
    answer: "Yes: one press, no points, nothing lost if you never do"
    by: planner
    on: 2026-11-29
  - id: d6
    who: marc
    q: "What should it sound like? (by ear)"
    options:
      - "Silent, except a very soft chirp when petted"
      - "Fully silent"
    recommendation: "Silent, except a very soft chirp when petted"
    status: answered
    answer: "Silent, except a very soft chirp when petted"
    by: planner
    on: 2026-11-29
needs: [{who: marc, kind: try, why: "Read the research: ~/Dev/repos/mcordova47/sim-worktrees/213-npcs-research/docs/npcs-research.md (headline and section 4.1 first)", since: 2026-11-29}]
---

## Goal
From docs/ideas.md ('NPCs', Marc, 2026-11-07): you can acquire certain items that are intelligent, like a roomba or a dog. They do their own thing throughout the day. One challenge is making sure they are not in the way; an immediate idea is an option to move them. Marc (2026-11-29) asked for a research agent on this before any design.

## Acceptance criteria
- A research note, docs/npcs-research.md, self-contained (Marc sometimes works without Claude), with: (1) what the engine has today that matters: how the player moves (the grid and `Grid`, blocking and tiles, `src/game/player.ts`, facing), how furniture and decor block tiles, how rooms and doors work, how the clock and time of day drive the day (schedule, night, sleep), how drawing and sprites are layered (draw order with the player, 16x16 sprites, `drawPlayer`), how items are acquired and saved (decor items, the owned list, the sync merge), the pool and ladder, the Examine card and THINGS page; with file references. (2) What NPC could mean here, with a short list of candidate creatures and gadgets (a roomba, a dog, a cat, a plant that moves, a hovering lamp, a toy train, a goldfish bowl that stays put, a robot, a bird, a very small gremlin; keep it generic: no real brands, no named pets of real people), each with a one-line behaviour (wanders, naps in a spot, follows you, cleans, sits at the window), and which need movement across tiles versus staying in place with an animation. (3) The hard problems with options and a recommendation each: not being in the way (can the player walk through or swap places, push, a Move option, NPCs avoid the player's path and the task zones, or NPCs only use free tiles and sleep spots; what if an NPC is on a task's tile when the player wants it), movement and pathfinding on the grid (random wander, waypoints, A* on a 20-ish tile room; the cost), daily schedule against the clock (when they nap, play, sleep), multiple rooms (do they stay in one room), time away (the game runs while closed? simulate on load; a quiet way to show where they are on return), art (walk frames in four directions at 16x16 versus fewer: the cheapest set that still reads; the two-frame walk the game already uses), sound (no audio listening in agent runs: say what you propose, by ear is Marc's), saving (position, state, the sync merge; saves from before the feature), performance, tests (deterministic seeded movement), the quiet-collecting rule (no needs to feed, no dying, no guilt, no pressure; it is a presence, not a chore: say whether any interaction like petting is a one-press nicety), reduced motion (how it behaves when the browser asks), and accessibility (readable at 1x; Examine and the THINGS page).
- A prototype is welcome only if it stays in the scratchpad or a throwaway script (no repo changes besides the note and the issue): for instance a small simulation script that runs a wandering NPC on the real apartment grid for a simulated day and reports how often it blocks the player's task tiles under each approach. Report the numbers in the note if you do.
- A staged build plan with sizes (for example: stage 1 one stay-in-place creature on a spot, stage 2 a wandering one with a Move option, stage 3 schedules, stage 4 the roomba's cleaning), open decisions with a recommended default each (put them in the issue file with `npm run issues -- ask`, not in chat), and a short list of what to ask Marc first. No code changes in the game. A fresh reviewer checks the claims about the code against the code and that every constraint is met. Standard checks pass (`npm run issues:check -- --validate`).

## Progress log
- 2026-11-29 (planner): filed on main from Marc's request and started.
- 2026-11-29 (claude): worked in ~/Dev/repos/mcordova47/sim-worktrees/213-npcs-research. Wrote docs/npcs-research.md (engine facts with files, candidate creatures, 14 hard problems with options and a recommendation, a staged plan). Ran a throwaway simulation outside the repo (scratchpad npc-sim.ts: real APARTMENT grids, 40 simulated days per policy, five policies) and put the numbers in section 4.1: the main room is one lane (21 of 45 walkable tiles cut the room), so a solid wandering creature stalls the player about 283 s of a 720 s day there; swap places gives zero stalls in all rooms. Added six open decisions (d1 to d6) with `npm run issues -- ask`. No game code changed. Left over: nothing. Status review.
- 2026-11-29 (reviewer, independent): verdict APPROVE. Verified in the worktree on branch issue/213-npcs-research.
  - Scope: `git diff main...HEAD` touches only docs/npcs-research.md and this file; no game code. `npm run issues:check -- --validate` passes (248 valid; warnings only on other issues' summaries). No real brands, living artists, real people's pets or reference-photo description found (the word "roomba" is Marc's own from docs/ideas.md and the issue; the note glosses it as a small round cleaning robot). Quiet-collecting rule is stated and kept (no needs, no dying, petting pays nothing). Decisions d1 to d6 are in the front matter, open, each with a recommended default. Status pass.
  - Section 2 checked against code, all hold: TILE 16, DESKTOP_VIEW 20x12, NARROW_VIEW 14x13, WALK.stepTime 0.16, turnTime 0.08, TIMESTEP 1/60, CLOCK.minutesPerSecond 2, lateFrom 22, DIALOG.pauseClock true, `clock` var initial 8; Grid.setSolids/isBlocked; player startStep asks only grid.isBlocked and reports bumpedThisUpdate once; update order (tickClock, interaction, player.update, step/bump events, enterDoor); routeTo is a BFS avoiding door tiles; drawWorld stable sort with the player added last; Game.addLayer; flickerAt; DecorKind list; LADDER tiers easy/normal/hard; sync merge unions owned and keeps placed/hours/fired/encounters with the more recently played side; Examine (48x48 close-up at 3x, holdsClock, completed false quiet true); EXAMINES in tasks.ts; Interaction.setItems; game `random` option; room sizes 19x10, 13x10, 9x6 and the doors (main west wall two tiles, kitchen to bath one).
  - Section 4.1 table recomputed with my own script (outside the repo): walkable 45/40/12, standing tiles 38/15/8, cut tiles 21/0/2, tiles left 3/25/4. All match exactly. The author's script also reproduces (main: free solid 7.7 stalls, 283 s; swap 0 stalls, 12.7 swaps). My own simpler stall simulation (random task, random-step creature, 40 days) agrees on the shape but not the size: main solid 10.8 stalls and 152 s (note: 283 s), kitchen 3.3 stalls and 10 s (note: 16 s), bath 9.3 stalls and 152 s (note: 88 s); swap places 0 stalls everywhere (14.1 / 9.4 / 20.3 swaps a day). So the conclusion holds (main and bath are bad for a solid wanderer, kitchen is fine, swap places fixes it) and the second-level numbers are model-sensitive, as the note says.
  - Non-blocking wording problems in the note (none changes a recommendation; fix at the next touch):
    - [ ] Section 1 and 4.1 say a free solid wanderer is on a cut tile "about two thirds of the day". The author's script gives 67.7% because the stalled creature lingers on the lane; a freely walking one in my model sits on a cut tile 49% of the time (21 of 45 tiles is 47%). Say "about half to two thirds".
    - [ ] Section 2 lists `render/player-sprite.ts` but the file is `src/render/player-sprite.ts` (the section says paths are under `src/game/` unless they start with `src/`, so this one points at a path that does not exist). Same for any other `render/` path.
    - [ ] Section 4.1 option C says `bumpedThisUpdate` is the hook for the swap. Today that event fires only when `grid.isBlocked` is true, and a creature is not in the Grid, so a bump would never fire for a creature; the build needs either the creature's tile added to the blocked check or a separate occupancy check in `Player.startStep`. Say so.
    - [ ] Headline 4 and section 4.11 say position is a pure function of (creature, hour, seed). That holds for resting spots and schedule windows, but wandering inside a window with swap places depends on the player's route, so it is not derivable; the note's own 4.3 says "inside a window it is the wander rule". Say which part is derived and what is not saved (the in-window wander position is simply not kept across a load).
    - [ ] Stage 1 says "everything else exists" for the Examine card, but `tasks.ts` EXAMINES only builds a task for slots whose kinds include trinket or instrument; a new decor kind needs that filter widened.
    - [ ] The "reserved" and "rest" policies in the 4.1 results give 0 stalls only because the creature never moves (the note says so for reserved; say it for rest as well, which is in the table as 0 and never moves).
  - Could not verify (added to `unverified:`): how swap places and a creature's step speed feel in a browser; sound by ear; art and size estimates.

- 2026-11-29 (claude): after Marc's answers (the first creature must move on its own): the note's headline, recommendation and staged plan now start with the goldfish bowl, then a cat or bunny between two spots with swap places, then the roomba in the kitchen; added the guest as a future idea (section 4.15); numbers unchanged. Front matter copied from main (all decisions answered).
- 2026-11-29 (reviewer, second pass after Marc's answers): verdict APPROVE, status stays done. (1) The note matches the answers: headline 3, section 3 table and first-set line, 4.6, 4.13, plan stages 1 to 5 and section 6 item 2 all say the first creature moves on its own (goldfish bowl, then a cat or bunny between two spots, then the roomba in the kitchen); no text calls a sleeping cat stage 1 or stage 1 still. Remaining stay-put rows (bird, moving plant, hovering lamp) are later candidates, not stages. (2) Section 4.15 and the guest row are sensible and keep the rules (generic friend, no real people or brands, nothing owed). (3) Section 4.1 numbers unchanged (45/38/21/3, 283 s, swap 0). (4) Front matter equals main's except status done, no `docs:` pointers, `npm run issues:check -- --validate` passes (248 valid). Non-blocking: section 6 items 1 and 3 to 6 still read as questions with "(recommended)"; only item 2 says Answered. Nothing new that I could not check beyond the earlier unverified items (feel, sound, estimates).

