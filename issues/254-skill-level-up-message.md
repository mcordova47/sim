---
id: "254"
title: "Show a quiet message when a skill levels up"
short: "Skill level-up message"
status: todo
owner: marc + claude
depends_on: ["219", "253"]
summary: "A small toast says which skill reached which level, in the game's plain voice, when you earn it."
kind: build
changelog: "A small message now appears when you reach a new level in a skill."
decisions:
  - id: d1
    who: marc
    q: "Should the level-up toast show the level's name (the guitar's names are up to 161 px against a 142 px line)?"
    options:
      - "no: show the plain line; the names stay on the skills page"
      - "yes, if it fits (shorten or wrap)"
    recommendation: "no: show the plain line; the names stay on the skills page"
    status: answered
    answer: "no: show the plain line; the names stay on the skills page"
    by: planner
    on: 2026-11-30
  - id: d2
    who: marc
    q: "Should a skill's first completion (it appears on the skills page for the first time) toast once?"
    options:
      - "no"
      - "yes, once"
    recommendation: "no"
    status: answered
    answer: "no"
    by: planner
    on: 2026-11-30
  - id: d3
    who: marc
    q: "Should the dev ?skills= counts toast?"
    options:
      - "no"
      - "yes"
    recommendation: "no"
    status: answered
    answer: "no"
    by: planner
    on: 2026-11-30
needs: [{who: marc, kind: try, why: "See the level-up toast: cd ~/Dev/repos/mcordova47/sim-worktrees/254-skill-level-up && npm run dev; guitar: open /?skills=guitar:3 and do Play guitar once (GUITAR 2/6, THE ARROWS PLAY CHORDS.); botany: open /?skills=botany:3 and water once (BOTANY 2/6, THE LOW PLANTS CAN BE MISTED.; it arrives ~4 s late behind the Green Thumb and Same Three Chords achievement toasts). Mark the wording in docs/text-review.md, section Skill level-up toast (issue 254)", since: 2026-11-30}]
---

## Goal
Marc (2026-11-30): show some kind of message when you level up a skill (guitar, botany and any future skill).

## Acceptance criteria
- Find how the game shows small messages today (the achievement toasts: `drawToasts` in src/game/achievements/draw.ts, the popups, any dialog line) and use the same quiet style, not a new kind of popup: one toast that says the skill name, the new level number (n/6, the same numbers as the skills page) and the level's plain line, in the game's plain voice (for example `BOTANY 2/6: ...` using the level name and the existing level text from docs/text-review.md; propose the wording, deadpan, capitals, within the toast's width; no exclamation, no confetti, nothing that reads as a score or a goal). It must respect quiet collecting (a nicety, nothing required), reduced motion (no motion beyond what toasts already do; in reduced motion a static toast), and the phone layout.
- When it fires: only when a level is earned by doing the thing (a completed task that moves the skill past a threshold, `settleSkill` on completion), never from loading a save, a sync merge, the epoch reset, a dev shortcut that sets counts (`?skills=`) unless you say it should (decide and say so), or a catch-up that skips several levels (if one task crosses several levels, say the new level once). Several skills at once queue like toasts do. It must never fire twice for the same level (a saved marker is not needed if the settle step returns the old and new level: say how you guarantee it, including with two devices syncing the same level up).
- The guitar's levels have names (STILL THREE CHORDS ... FINGERS, SOMEHOW): decide whether the toast shows the level name and say so; the first level of a skill (level 1) never toasts (it is the starting point). A skill that appears on the skills page for the first time (its first completion) may toast once: propose and ask as a decision with a default.
- Tests: toast on a crossing task completion, none on load or merge or the reset, once for a multi-level jump, never twice, text fits the toast width at every level of every skill, reduced motion. Look at it in the dev server (a skill one task below a threshold: `?skills=botany:3` then water once; the guitar `?skills=guitar:3`) at 1x and 4x, wide and the narrow layout, and say what you saw; a fresh reviewer too. Standard checks pass; docs/text-review.md gets the wording.

## Progress log
- 2026-11-30 (planner): filed on main from Marc's request and started.
