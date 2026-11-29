---
id: "212"
title: "After a typing task, keep stray keys quiet until a short pause"
short: "Debounce keys after typing"
status: todo
owner: marc + claude
depends_on: []
summary: "The key gate after a typing task lets go the moment no key is held; make it wait for a short quiet pause."
kind: fix
changelog: "Mashing keys at the end of a typing task no longer leaks into the pause menu or the next task."
needs: [{who: marc, kind: try, why: "Feel the quiet window after typing: cd ~/Dev/repos/mcordova47/sim-worktrees/212-key-gate-quiet-window && npm run dev; Work in bed, mash keys, let the task end while mashing, stop and press L within half a second (should not open), wait a second and press L (opens at once); also the sofa; Escape mid-task leaves cleanly. Tune DIALOG.gateQuietSeconds (0.3) in src/game/config.ts", since: 2026-11-29}]
---

## Goal
Marc's bug note (docs/bugs.md, 2026-11-28): some typing tasks do not debounce typed keys afterwards (working from the bed or sofa, for example). His diagnosis after reading the code (2026-11-29): the key gate (`keysGate` in src/game/game.ts, issue 081) lifts as soon as no key is held on a frame. Mashing does not keep a key down at every moment, so there can be a tenth of a second with every key up; the gate lifts; the next key press then does something: pressing L opens the pause screen, and other mashed keys act in the pause menu or start the next task. He wants a short window where nothing fires, or a debounced end; whatever solves it.

## Acceptance criteria
- Reproduce first with a test (it must fail on the current code): a typing task ends while the player is mashing; keys are up for a short gap (say 100 ms); then a key press (L, E, Tab, an arrow) arrives within about half a second of the end: today it fires. Cover the typing task at the desk, bed and sofa, and the notes game (`strayKeys`), and the flashcards or track editor if they use the same gate.
- Fix: the gate lifts only after a quiet window: no real key down or pressed for a set time (a named constant in `DIALOG` in src/game/config.ts, for example `gateQuietSeconds`, around 0.3 s; Marc tunes by feel, so keep it one constant), restarted by any key activity, with the existing cap (`gateMaxSeconds`) kept or raised so a stuck key cannot lock the player out (say what you chose and why). Escape is still free and never counts as stray. The dialog input delay (`inputDelay`, `strayWindow`) stays consistent with it (say whether it needs a change).
- No new delay for deliberate presses made well after the task ends (a press a second after the task ends fires at once); no change to how the typing itself works; the key-gate tests of issue 081 still pass or are updated with a reason.
- A fresh reviewer re-proves: the test fails on the old code, passes on the new one, and tries edge cases (a held key that never releases, a key pressed exactly at the end, Escape, dialogs that open as the task ends, an ad encounter right after a task). Standard checks pass. Marc's check by feel is recorded as a `try` need: the exact steps (dev server, a typing task at the bed, mash, then press L).

## Progress log
- 2026-11-29 (planner): filed on main from Marc's diagnosis and started.
