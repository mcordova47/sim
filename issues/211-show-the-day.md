---
id: "211"
title: "Show the current day in the pause menu"
short: "Day in pause menu"
status: todo
owner: marc + claude
depends_on: ["209"]
summary: "Somewhere easy to reach in the pause menu, the player can see what day it is in the game."
kind: build
changelog: "The pause menu now shows what day it is."
decisions:
  - id: d1
    who: marc
    q: "What should the pause menu show for the current day? Issue 209 chose to show no month or date anywhere in the game; the occasions follow a hidden calendar."
    options:
      - "the day count: DAY 37 (counting from day zero, which is your birthday)"
      - "the calendar date: a month and day, like 20 MAY (so the player can see the occasions coming)"
      - "both, on one line: DAY 37, 20 MAY"
    recommendation: "the day count: DAY 37"
    status: answered
    answer: "the day count: DAY 37 (counting from day zero, which is your birthday)"
    by: marc
    on: 2026-11-28
needs: [{who: marc, kind: try, why: "See DAY n in the pause screen header: cd ~/Dev/repos/mcordova47/sim-worktrees/211-show-the-day && npx vite --port 5211, open http://localhost:5211/?days=37 and press L (phone: add &touch=1 and tap PAUSE)", since: 2026-11-28}]
---

## Goal
Marc (2026-11-29): add the current day somewhere accessible via the pause menu. What it shows is decision d1 (open).

## Acceptance criteria
- To follow once d1 is answered: a read-only line or small panel reachable from the pause menu without hunting (say where it fits at 320x192 and at the phone layout; the pause hint line, the list page header, or the THINGS page: pick with a one-line reason; keyboard and touch both reach it), drawn from state with no new save data; reduced-motion and the quiet-collecting rule respected (no countdown, no 'days until').
- Tests; look at it in the dev server (wide and phone) and say what you saw; a fresh reviewer too. Docs. Standard checks pass.

## Progress log
- 2026-11-29 (planner): filed on main from Marc's request; waiting on d1 before building.
