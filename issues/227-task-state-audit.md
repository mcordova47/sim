---
id: "227"
title: "Research: which tasks are not connected to state, and which should be"
short: "Task state audit"
status: done
owner: marc + claude
depends_on: []
summary: "Audit every task for whether it changes or reads game state, and propose which meaningless ones should become stateful."
kind: research
unverified:
  - "Nothing was played in a browser; the garbage, desk pile and humidifier sprites are described, not drawn, so how they read on screen is unchecked."
  - "The proposed numbers (battery threshold 80, 10 points per bin level, bin levels 0 to 2) are judgement, not tested."
  - "Reviewer: not played in a browser either; sprites are described, not drawn; the tuning numbers (80, 10 per level, 0 to 2) are judgement and were not tested."
  - who: marc
    kind: decide
    why: "Six open decisions about which tasks to make stateful, starting with how to build the garbage (d1)."
    since: 2026-11-29
changelog: none
decisions:
  - id: d1
    who: marc
    q: "Garbage: should Marc build the first version himself as learn module 5 (a 0 or 1 trash variable on learn/full-bin), or should it be a normal build issue for the full version (empty, some, full; cooking and takeout fill it)?"
    options:
      - "a normal build issue for the full version; update learn module 5 afterwards to point at the real result"
      - "Marc builds the 0 or 1 version as learn module 5; a follow-up issue adds the third look and the takeout fill"
    recommendation: "a normal build issue for the full version; update learn module 5 afterwards to point at the real result"
    status: answered
    answer: "Marc builds the 0 or 1 version as learn module 5; a follow-up issue adds the third look and the takeout fill"
    by: marc
    on: 2026-11-29
  - id: d2
    who: marc
    q: "Should the bin also fill with the passing of time, or only with what you do (cooking, eating takeout)?"
    options:
      - "only what you do"
      - "also a little with time (about one level a game week)"
    recommendation: "only what you do"
    status: answered
    answer: "only what you do"
    by: planner
    on: 2026-11-29
  - id: d3
    who: marc
    q: "Should a fuller bin pay more points for Take out trash (10 per level, like the dishes in the sink)?"
    options:
      - "yes, 10 per level"
      - "no, a flat 50"
    recommendation: "yes, 10 per level"
    status: answered
    answer: "yes, 10 per level"
    by: planner
    on: 2026-11-29
  - id: d4
    who: marc
    q: "Should Charge your phone be offered by the battery (when it is at 80 or less) instead of a 60 second cooldown?"
    options:
      - "yes, at 80 or less"
      - "no, keep the timer"
    recommendation: "yes, at 80 or less"
    status: answered
    answer: "yes, at 80 or less"
    by: planner
    on: 2026-11-29
  - id: d5
    who: marc
    q: "Should the desk collect a small pile (from journaling and opening packages) that Clean desk clears?"
    options:
      - "yes, after the garbage is built"
      - "no, leave Clean desk a gag"
    recommendation: "yes, after the garbage is built"
    status: answered
    answer: "yes, after the garbage is built"
    by: planner
    on: 2026-11-29
  - id: d6
    who: marc
    q: "Should the fridge humidifier get a water level that falls with game time and a Refill humidifier that needs it low?"
    options:
      - "not yet; it needs a small engine change first"
      - "yes, build it after the desk"
      - "no, leave it a gag"
    recommendation: "not yet; it needs a small engine change first"
    status: answered
    answer: "not yet; it needs a small engine change first"
    by: planner
    on: 2026-11-29
---

## Goal
Marc (2026-11-29): go through all the tasks and find which ones are not connected to a state machine. They do not all have to be, but he bets more of them could be. Example: taking out the garbage feels meaningless: a bar shows time passing, the trash can looks the same, and after some time, regardless of what you do, you can take it out again. Some tasks are purposely not state-related (looking at art, studying Spanish, working on the side project); those are fine. Marc has already seen the eating and plate flow (issues 206 and 216) work better once it was tied to state (plate, dishes, takeout, mug).

## Acceptance criteria
- A research note, docs/task-state-audit.md, self-contained (Marc sometimes works without Claude): (1) how a task relates to state today (the `requires` and `effects` on a task in src/game/tasks.ts, the state variables in state-vars.ts and the apartment variables such as plate, dishes, mug, takeout, plants, laundry if any, trash, the cooldown and the time-of-day, props and sprites tied to variables, the pause/THINGS visuals): explain the pattern in plain words with one good example (cook, eat, dishes) and a bad one; (2) a table of EVERY task in the game (all ids, name, where it is done, what it requires, what it changes, what the player sees change, whether it has a cooldown, and a verdict: stateful, partly stateful, stateless by design (say why), stateless and probably should not be); read the code, do not guess; include tasks created by decor items (swap tasks, coffee, plants, instruments, trinkets), outfits tasks, the side project, the encounters if they count; (3) for each 'should not be stateless' task, a concrete proposal: the state it should read or change (a visible one: a full trash bag by the door, a bin that fills over days, a laundry basket, a pile of mail, dust, a dirty mug, a made or unmade bed, a lit lamp, an open window), what the player sees before and after, what it requires and what it effects in the existing vocabulary, what art (new sprites or reuse), the interactions with other tasks (the garbage fills when you cook and order takeout; the boxes already exist from takeout and the 'Flatten boxes' task: how does trash fit), the quiet-collecting rule (nothing is a chore: a state that is full is a small nudge, never a penalty; no needs bar that punishes; refusals give a plain reason like the existing ones; no dead ends), and a size; (4) group the proposals into staged build issues with sizes and dependencies, ready to paste (title, summary, size), the garbage first as the worked example; open decisions with a recommended default each (in the issue file with `npm run issues -- ask`, not in chat); (5) which tasks to leave alone, with the reason.
- No game code changes. A fresh reviewer checks the table against the code (every task id listed, claims verified) and that every constraint is met. Standard checks pass (`npm run issues:check -- --validate`).

## Progress log
- 2026-11-29 (planner): filed on main from Marc's request and started.
- 2026-11-29 (claude): worktree ~/Dev/repos/mcordova47/sim-worktrees/227-task-state-audit. Plan: dump every task from the real data with a throwaway script (scratchpad), read the apartment map, decor tasks, delivery and takeout code, and the 206 and 216 changes, then write docs/task-state-audit.md (pattern, full table, proposals with the garbage as the worked example, staged build issues, what to leave alone). Open decisions go in this file with `issues ask`.
- 2026-11-29 (claude): wrote docs/task-state-audit.md. 65 tasks (all placed in rooms; the table was generated from the real TASKS and APARTMENT with a throwaway script in the scratchpad, and a second check confirmed every id is in the doc once). Counts: 36 stateful (19 with variables, 17 through the decor store), 20 partly, 9 stateless (6 by design; `take-trash`, `tidy-desk`, `humidifier` should not be). `charge-phone` is flagged as a timer standing in for the battery. Garbage is the worked example (section 3.1); four staged build issues in section 4; what to leave alone in section 5. Six decisions asked in this file (d1 to d6), recommended default each. Found along the way: learn module 5 already invents a 0 or 1 `trash` variable, which is why d1 asks how to build the garbage; the shower and sleep tasks write the outfit slots through `OUTFIT_OCCASIONS`, so they are not stateless. No game code changed. Not checked: any browser play. `npm run issues -- ask` also rewrites the PLAN.md table; I reverted that, the merge updates it.
- 2026-11-29 (reviewer): **Review.** Verdict: approve. Own checks (scripts in the scratchpad, outside the repo; `npx vite-node`):
  - Table against the real data: loaded `TASKS` and `APARTMENT` and compared all 65 rows with the doc: every id is in the doc once, every id is placed in a room (no unplaced task), and requires, changes and cooldown match for all 65 (default 10 where the doc says default); where (room and object, from the zone positions) matches, including doomscroll at sofa and bed and the blinds at both windows. Good hours for `take-trash` (18 to 22) and `tidy-desk` (8 to 11) are right. Counts: 65 tasks, 36 stateful, 20 partly, 9 stateless (6 by design, 3 should be stateful) add up and match the verdict column.
  - "What the player sees" claims: bed variants (brick unmade, leaf made), blinds, dining table `table-plate` at plate 1, sink `dishes-1/2/3`, mug prop `when mug max 0`, package tile `blockedWhen parcel`, kitchen bin `N` with no variants, boxes variants, `OUTFIT_OCCASIONS` (sleep to pajamas, shower to robe), `nap` leaves the bed alone, `check-plant` offered only when the other two plant tasks are not: all as the code says. `State.tick` names `plantDry` and `battery` as the doc says; `STATE_GATED` and `DEFAULT_TASK_COOLDOWN` 10 and `repeatDecay` 0.5 are right (the doc says 90 seconds; checked the window in config).
  - Section 1: the 206 and 216 descriptions match both issue files (Eat dinner needs food; the clean-plate requirement removed in 216; Cook and Reheat keep NO CLEAN PLATES). `docs/tasks.md` says `take-trash` is among "nothing stops spamming".
  - Garbage proposal references: `cooldowns.test.ts` line 27 lists `take-trash` as `DEFAULT_TASK_COOLDOWN` in the kept table; `docs/learn/05-state-and-sprites.md` does invent a 0 or 1 `trash` variable on `learn/full-bin` (no such branch exists yet; the doc does not claim one); golden frames are `main-room-frames.json` and `sleep-frames.json` only; "Kitchen Regular" (`take-trash`) and "Completionist" are in `achievements/data.ts`; `boxes.test.ts` expects `take-trash` points 50, which the proposal keeps as the base; `AchievementsFeature`/`restoreWorld` ignore unknown variables and keep initial for missing ones. No `trash` variable exists today.
  - Constraints: quiet collecting (no chore, no penalty, no dead end, plain refusal reasons) holds in all four proposals; garbage is first and the worked example; four staged issues each with title, summary and size; six decisions in the issue file each with a recommended default, matching section 6; a "leave alone" section with reasons.
  - Scope: `git diff main --stat` shows only `docs/task-state-audit.md` and this issue file; no game code, `PLAN.md`, flashcards or reference-photos. `npm run issues:check -- --validate`: 262 files valid (only older warnings on other issues).
  - Self-contained for Marc without Claude: yes. It explains the pattern in plain words with a good and a bad example, gives paths for everything, lists the exact tests and docs a build must touch, and the decisions are in this file. It reads long but works without any chat.
  - Small defects, none blocking (fix in the note when convenient or ignore): (1) 3.3 says the desk "is a furniture slot with five alternative desks"; there are five desks including the default (the old desk plus four gifts, plus a test desk), not five alternatives. (2) `check-plant` is called "stateful" but the four `mirror-*` tasks, which also only read state and change nothing, are "partly"; the counts would move by one if made consistent. (3) The achievement check is done for `take-trash` only: "Desk Job" needs `tidy-desk` and "Kitchen Regular" needs `humidifier`, so the desk pile (starting at 0, so Clean desk is hidden until you journal or open a package) and the humidifier tank (initial value not stated; if it starts full, Refill humidifier is hidden until a game day passes) should say they stay reachable; they do, with a delay, no dead end. (4) 3.2 says the battery reaches 80 after "half a game day"; 20 points at 1 per game hour is about 20 game hours, nearly a day (starting battery is 40, so it is offered at once on a fresh game). (5) The note says the fridge has no contents; the kitchen does have a pantry piece (issue 072), but it is art only and has no state, so the conclusion stands.
  - Not verified (also in `unverified`): nothing was played in a browser; sprites are described, not drawn; tuning numbers are judgement. I did not check the proposals' effect on the golden frames by running them (no game code to run).
  - Tell the planner: PLAN.md table needs updating for 227 (done). Marc's six decisions (d1 to d6) are still open in this file; that is separate from the research being approved.
