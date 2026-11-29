---
id: "213"
title: "Research: NPC items that do their own thing"
short: "NPC research"
status: review
owner: marc + claude
depends_on: []
summary: "Research how items that are alive (a roomba, a dog) could roam the apartment without being in the way."
kind: research
unverified:
  - How a creature feels to walk past (step speed, the swap) was not played in a browser; the note is research only.
  - The simulation is a model of the real rooms with an invented player, so its numbers size the problem and do not predict play.
  - The sound is proposed and was not heard; it is Marc's to judge by ear.
needs:
  - who: marc
    kind: decide
    why: Six open decisions on the NPC design, each with a recommended default; the first is what 'not in the way' means.
    since: 2026-11-29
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
    doc: "docs/npcs-research.md"
    status: open
  - id: d2
    who: marc
    q: "Which living thing should come first?"
    options:
      - "A cat that sleeps on a spot (walks later)"
      - "A goldfish bowl (never moves)"
      - "A roomba"
    recommendation: "A cat that sleeps on a spot (walks later)"
    doc: "docs/npcs-research.md"
    status: open
  - id: d3
    who: marc
    q: "Where may a walking creature go?"
    options:
      - "Only its home room, kitchen first"
      - "Every room"
    recommendation: "Only its home room, kitchen first"
    doc: "docs/npcs-research.md"
    status: open
  - id: d4
    who: marc
    q: "How do you get one?"
    options:
      - "Through the ad and gift ladder like other items"
      - "A special delivery"
    recommendation: "Through the ad and gift ladder like other items"
    doc: "docs/npcs-research.md"
    status: open
  - id: d5
    who: marc
    q: "Should you be able to pet it?"
    options:
      - "Yes: one press, no points, nothing lost if you never do"
      - "No interaction at all"
    recommendation: "Yes: one press, no points, nothing lost if you never do"
    doc: "docs/npcs-research.md"
    status: open
  - id: d6
    who: marc
    q: "What should it sound like? (by ear)"
    options:
      - "Silent, except a very soft chirp when petted"
      - "Fully silent"
    recommendation: "Silent, except a very soft chirp when petted"
    doc: "docs/npcs-research.md"
    status: open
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
