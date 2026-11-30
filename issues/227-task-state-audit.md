---
id: "227"
title: "Research: which tasks are not connected to state, and which should be"
short: "Task state audit"
status: in-progress
owner: marc + claude
depends_on: []
summary: "Audit every task for whether it changes or reads game state, and propose which meaningless ones should become stateful."
kind: research
changelog: none
---

## Goal
Marc (2026-11-29): go through all the tasks and find which ones are not connected to a state machine. They do not all have to be, but he bets more of them could be. Example: taking out the garbage feels meaningless: a bar shows time passing, the trash can looks the same, and after some time, regardless of what you do, you can take it out again. Some tasks are purposely not state-related (looking at art, studying Spanish, working on the side project); those are fine. Marc has already seen the eating and plate flow (issues 206 and 216) work better once it was tied to state (plate, dishes, takeout, mug).

## Acceptance criteria
- A research note, docs/task-state-audit.md, self-contained (Marc sometimes works without Claude): (1) how a task relates to state today (the `requires` and `effects` on a task in src/game/tasks.ts, the state variables in state-vars.ts and the apartment variables such as plate, dishes, mug, takeout, plants, laundry if any, trash, the cooldown and the time-of-day, props and sprites tied to variables, the pause/THINGS visuals): explain the pattern in plain words with one good example (cook, eat, dishes) and a bad one; (2) a table of EVERY task in the game (all ids, name, where it is done, what it requires, what it changes, what the player sees change, whether it has a cooldown, and a verdict: stateful, partly stateful, stateless by design (say why), stateless and probably should not be); read the code, do not guess; include tasks created by decor items (swap tasks, coffee, plants, instruments, trinkets), outfits tasks, the side project, the encounters if they count; (3) for each 'should not be stateless' task, a concrete proposal: the state it should read or change (a visible one: a full trash bag by the door, a bin that fills over days, a laundry basket, a pile of mail, dust, a dirty mug, a made or unmade bed, a lit lamp, an open window), what the player sees before and after, what it requires and what it effects in the existing vocabulary, what art (new sprites or reuse), the interactions with other tasks (the garbage fills when you cook and order takeout; the boxes already exist from takeout and the 'Flatten boxes' task: how does trash fit), the quiet-collecting rule (nothing is a chore: a state that is full is a small nudge, never a penalty; no needs bar that punishes; refusals give a plain reason like the existing ones; no dead ends), and a size; (4) group the proposals into staged build issues with sizes and dependencies, ready to paste (title, summary, size), the garbage first as the worked example; open decisions with a recommended default each (in the issue file with `npm run issues -- ask`, not in chat); (5) which tasks to leave alone, with the reason.
- No game code changes. A fresh reviewer checks the table against the code (every task id listed, claims verified) and that every constraint is met. Standard checks pass (`npm run issues:check -- --validate`).

## Progress log
- 2026-11-29 (planner): filed on main from Marc's request and started.
- 2026-11-29 (claude): worktree ~/Dev/repos/mcordova47/sim-worktrees/227-task-state-audit. Plan: dump every task from the real data with a throwaway script (scratchpad), read the apartment map, decor tasks, delivery and takeout code, and the 206 and 216 changes, then write docs/task-state-audit.md (pattern, full table, proposals with the garbage as the worked example, staged build issues, what to leave alone). Open decisions go in this file with `issues ask`.
