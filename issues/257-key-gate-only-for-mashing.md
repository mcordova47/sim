---
id: "257"
title: "The extra key quiet window only for key-mashing tasks, not menus"
short: "Quiet window only for mashing"
status: todo
owner: marc + claude
depends_on: ["212"]
summary: "After a menu or list closes the player feels stuck for a second; only mashing tasks need the extra quiet window."
kind: fix
changelog: "Walking away right after choosing something in a menu no longer feels stuck."
decisions:
  - id: d1
    who: marc
    q: "Do flashcards count as a key-mashing activity (they keep the quiet window)?"
    options:
      - "yes, keep"
      - "no, treat as a menu"
    recommendation: "yes, keep"
    status: answered
    answer: "yes, keep"
    by: planner
    on: 2026-11-30
  - id: d2
    who: marc
    q: "Does the track editor outside naming count as a menu (no quiet window)?"
    options:
      - "yes"
      - "no"
    recommendation: "yes"
    status: answered
    answer: "yes"
    by: planner
    on: 2026-11-30
  - id: d3
    who: marc
    q: "A dialog opening right after a menu keeps its 0.5 s input delay. Keep it, or skip it for menus (if that pause also feels stuck)?"
    options:
      - "keep"
      - "skip it for menus"
    recommendation: "keep"
    status: answered
    answer: "keep"
    by: planner
    on: 2026-11-30
needs: [{who: marc, kind: try, why: "Feel the menu fix: cd ~/Dev/repos/mcordova47/sim-worktrees/257-gate-only-mashing && npm run dev; open a swap list (for example the art on the table), choose with E and press an arrow right away: you should walk at once; then Work in bed, mash, let it end: keys stay quiet (L must not open the pause screen mid-mash). If the 0.5 s pause after a dialog also feels stuck, say so (d3)", since: 2026-11-30}]
---

## Goal
Marc (2026-11-30): the key-mashing protection (issue 212: after a key game ends the keys stay quiet until no key has been down for `DIALOG.gateQuietSeconds` = 0.3 s, capped at `gateMaxSeconds` = 2 s) works well for typing tasks, but now when he is not doing a typing task, for example just selecting something in a menu, and presses the arrows to walk away quickly, the game is frozen for a second afterwards; it feels stuck (or would, to someone who did not know what was going on). For most tasks the earlier protection worked well: wait until all keys are lifted to respond. Only the key-mashing tasks need the extra debounced quiet window.

## Acceptance criteria
- Find which activities and tasks make the game set the key gate (the logic in src/game/game.ts `update`: `keyGame = running.readsKeys || running.strayKeys`, `keysGate`, `keysGateAge`, `sinceKeyGame`, `hotkeyBlocked`, `strayKeysPossible`, and the Activity flags `readsKeys`, `strayKeys`, `staleKeys` in src/game/activity.ts) and classify every one: key-mashing (typing, the notes game, fingerstyle, track editor naming if it reads letters) versus menus and lists (the swap lists, the Change plants / pot-look / outfit lists, the encounter card, a dialog with choices, the flashcards if it applies). Write the table in the issue log with each activity's flags.
- Reproduce first with a test that fails on the current code: a menu or list activity (a swap list, `pot-look`, the outfit list) closes with an arrow key still down or just released; then an arrow press within 0.3 s must walk at once (or as soon as no key is held, as before issue 212), but today the quiet window holds it.
- Fix: only the key-mashing activities get the quiet window (`gateQuietSeconds`); menu and list activities keep the earlier rule (the gate lasts only while any real key is held, up to `gateMaxSeconds`, as it did before issue 212). Implement it as a flag on the activity (for example `mashesKeys: true` set on typing, notes, fingerstyle and any other you classified) rather than a list of names in game.ts, so a new mashing activity opts in and a new menu does not; keep `hotkeyBlocked` and the dialog `inputDelay` behaviour consistent for each class (say which classes keep them). Typing, notes and fingerstyle behaviour must be exactly as issue 212 left it (the 212 tests still pass unchanged).
- Tests: the new menu cases (walk away at once after a list closes; no hotkey fires from the key that chose the entry), the mashing cases unchanged, every activity class pinned (a test lists each registered activity and its class so a new one must choose). Look at it in the dev server (pick something in a swap list and walk away; Work in bed, mash, and the quiet window still holds) and say what you saw; a fresh reviewer too. Standard checks pass; update docs/state.md or wherever the key gate is described.

## Progress log
- 2026-11-30 (planner): filed on main from Marc's report and started.
