---
id: "254"
title: "Show a quiet message when a skill levels up"
short: "Skill level-up message"
status: review
owner: marc + claude
depends_on: ["219", "253"]
summary: "A small toast says which skill reached which level, in the game's plain voice, when you earn it."
kind: build
decisions:
  - id: d1
    who: marc
    q: "Should the toast show the level's name as well as its plain line?"
    options:
      - "no: title BOTANY 3/6 and the plain line only; the names stay on the skills page"
      - "yes: the name too (the guitar's names are up to 161 px, the toast line is 142, so the toast gets taller)"
    recommendation: "no: title BOTANY 3/6 and the plain line only; the names stay on the skills page"
    status: open
  - id: d2
    who: marc
    q: "Should a skill's first completion (it appears on the skills page at level 1) toast once?"
    options:
      - "no: level 1 is the starting point and the skills page shows it"
      - "yes: one toast saying the skill has started"
    recommendation: "no: level 1 is the starting point and the skills page shows it"
    status: open
  - id: d3
    who: marc
    q: "Should the dev ?skills= counts toast?"
    options:
      - "no: they set counts quietly, like every dev shortcut; water once after them to see the real toast"
      - "yes: toast the level they reach"
    recommendation: "no: they set counts quietly, like every dev shortcut; water once after them to see the real toast"
    status: open
unverified:
  - "Nothing was seen in a real browser or on a phone; the toasts were drawn with the repo's software canvas at 1x and 4x, wide and narrow, and the slide timing was checked in tests only."
changelog: "A small message now appears when you reach a new level in a skill."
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
- 2026-11-30 (claude): plan: report level changes from the one place a task finishes (`Stats.completed`), toast them through the existing `ToastQueue`, static when reduced motion is asked.
- 2026-11-30 (claude): built.
  - How it fires: `Stats.completed` settles first (any catch-up, epoch reset or legacy first look happens there), reads each skill's level, adds the count, settles again and returns the skills whose level rose (`SkillLevelUp`). Only the `taskComplete` handler in feature.ts calls it, so a load, a sync merge (`applyIncoming`), the epoch reset and `devSetTaskCounts` (`?skills=`) cannot toast: they never go through it. One task moves a level by one at most (the first settle absorbs the lag), so the "several levels" case is a single toast saying the last level by construction (`levelUpToast` also says only the level reached).
  - Never twice: levels never go down and the toast comes only from the before/after of one completion on this device, with no marker saved. A merge raises a record before the next task, so the next crossing starts from the merged level; two devices that each cross the same level by their own tasks each toast once for their own task (a merge never replays one).
  - Wording: title `BOTANY 3/6` (skill, level, ceiling, as the skills page), body the level's plain line, no exclamation. Level 1 and unknown skills give no toast. Decisions d1-d3 recorded with defaults. Several skills at once queue like toasts (max two shown).
  - Reduced motion: `ToastQueue.push(.., still)`: the level toast does not slide, it fades like the others; achievement toasts unchanged.
  - Files: src/game/achievements/{stats,toasts,feature}.ts, skill-toast.test.ts (12 tests), docs/text-review.md, docs/reduced-motion.md.
  - Checked: `npm test` (211 files pass), `npx tsc --noEmit`. Drew BOTANY 5/6 and GUITAR 4/6 with the software canvas at 1x and 4x, wide (320x192) and narrow (224x208): two boxes stacked at the right, title butter, line paper, the bonsai line wraps to two lines, all inside the box. Not opened in a browser.
