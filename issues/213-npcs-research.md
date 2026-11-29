---
id: "213"
title: "Research: NPC items that do their own thing"
short: "NPC research"
status: todo
owner: marc + claude
depends_on: []
summary: "Research how items that are alive (a roomba, a dog) could roam the apartment without being in the way."
kind: research
changelog: none
---

## Goal
From docs/ideas.md ('NPCs', Marc, 2026-11-07): you can acquire certain items that are intelligent, like a roomba or a dog. They do their own thing throughout the day. One challenge is making sure they are not in the way; an immediate idea is an option to move them. Marc (2026-11-29) asked for a research agent on this before any design.

## Acceptance criteria
- A research note, docs/npcs-research.md, self-contained (Marc sometimes works without Claude), with: (1) what the engine has today that matters: how the player moves (the grid and `Grid`, blocking and tiles, `src/game/player.ts`, facing), how furniture and decor block tiles, how rooms and doors work, how the clock and time of day drive the day (schedule, night, sleep), how drawing and sprites are layered (draw order with the player, 16x16 sprites, `drawPlayer`), how items are acquired and saved (decor items, the owned list, the sync merge), the pool and ladder, the Examine card and THINGS page; with file references. (2) What NPC could mean here, with a short list of candidate creatures and gadgets (a roomba, a dog, a cat, a plant that moves, a hovering lamp, a toy train, a goldfish bowl that stays put, a robot, a bird, a very small gremlin; keep it generic: no real brands, no named pets of real people), each with a one-line behaviour (wanders, naps in a spot, follows you, cleans, sits at the window), and which need movement across tiles versus staying in place with an animation. (3) The hard problems with options and a recommendation each: not being in the way (can the player walk through or swap places, push, a Move option, NPCs avoid the player's path and the task zones, or NPCs only use free tiles and sleep spots; what if an NPC is on a task's tile when the player wants it), movement and pathfinding on the grid (random wander, waypoints, A* on a 20-ish tile room; the cost), daily schedule against the clock (when they nap, play, sleep), multiple rooms (do they stay in one room), time away (the game runs while closed? simulate on load; a quiet way to show where they are on return), art (walk frames in four directions at 16x16 versus fewer: the cheapest set that still reads; the two-frame walk the game already uses), sound (no audio listening in agent runs: say what you propose, by ear is Marc's), saving (position, state, the sync merge; saves from before the feature), performance, tests (deterministic seeded movement), the quiet-collecting rule (no needs to feed, no dying, no guilt, no pressure; it is a presence, not a chore: say whether any interaction like petting is a one-press nicety), reduced motion (how it behaves when the browser asks), and accessibility (readable at 1x; Examine and the THINGS page).
- A prototype is welcome only if it stays in the scratchpad or a throwaway script (no repo changes besides the note and the issue): for instance a small simulation script that runs a wandering NPC on the real apartment grid for a simulated day and reports how often it blocks the player's task tiles under each approach. Report the numbers in the note if you do.
- A staged build plan with sizes (for example: stage 1 one stay-in-place creature on a spot, stage 2 a wandering one with a Move option, stage 3 schedules, stage 4 the roomba's cleaning), open decisions with a recommended default each (put them in the issue file with `npm run issues -- ask`, not in chat), and a short list of what to ask Marc first. No code changes in the game. A fresh reviewer checks the claims about the code against the code and that every constraint is met. Standard checks pass (`npm run issues:check -- --validate`).

## Progress log
- 2026-11-29 (planner): filed on main from Marc's request and started.
