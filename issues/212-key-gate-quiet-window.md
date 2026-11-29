---
id: "212"
title: "After a typing task, keep stray keys quiet until a short pause"
short: "Debounce keys after typing"
status: done
owner: marc + claude
depends_on: []
summary: "The key gate after a typing task lets go the moment no key is held; make it wait for a short quiet pause."
kind: fix
unverified:
  - "How the quiet window (0.3 s) and the cap (2 s) feel in a real browser with real keyboard mashing (reviewer could not run a browser with real mashing)."
  - "Flashcards and track editor were not given their own end-of-task test; they share the gate through readsKeys, which the reviewer confirmed by reading game.ts, and their existing tests pass."
  - "Walking resumption after an ad-encounter menu closes: reviewer's own probe was inconclusive (player stayed busy in both old and new code); only the existing stray-keys encounter tests cover it."
needs:
  - who: marc
    kind: try
    why: "Feel check: dev server in the worktree, Work in bed, mash keys and let the task end, then press L; also the sofa."
    since: "2026-11-29"
changelog: "Mashing keys at the end of a typing task no longer leaks into the pause menu or the next task."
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
- 2026-11-29 (worker): worktree issue/212-key-gate-quiet-window. Wrote src/game/key-gate-quiet.test.ts first (desk, bed, sofa typing and the notes game): a 100 ms all-keys-up gap after mashing, then L / arrow / E. On the old code 12 of 20 failed (L fires, arrow walks, restart-window check), which proves the cause: the gate in `Game.update` lifted on the first frame with no key held.
- 2026-11-29 (worker): fix in src/game/game.ts: the gate now lifts only when no real key (modifiers and Caps Lock excluded) has been down, pressed, or sent to `hotkeyBlocked` for `DIALOG.gateQuietSeconds` = 0.3 s (new, in config.ts); any key activity restarts it. Cap `gateMaxSeconds` raised 1.5 -> 2 s: the cap now also bounds honest mashing that carries on after the end, and a stuck key still frees the player after 2 s. Escape: never counts, and an Escape frame drops the gate at once (needed because Escape inside a dialog is turned into no input before the gate sees it). `inputDelay` (0.5) and `strayWindow` (0.3) left unchanged: strayWindow already equals the quiet window, and inputDelay covers the dialog's own first frames. Deliberate presses after the window fire at once (tested at 1 s). Flashcards, track editor, pots, outfit slots and swap-decor share the gate through `readsKeys`.
- 2026-11-29 (worker): updated existing tests that assumed a one-frame gate, each only to wait out the quiet window before pressing: stray-keys.test.ts (L, Caps Lock, release once), touch.test.ts (pad release then walk), decor-swap.test.ts (standAt), decor-trinkets.test.ts (Tab after a swap). Behaviour they assert is unchanged. Full suite 4545 pass, tsc clean. Not checked: feel in a browser.
- 2026-11-29 (reviewer): independent review on branch issue/212-key-gate-quiet-window against main. Checks: `npm run build` ok; `tsc --noEmit` clean; `vitest run` 194 files, 4545 passed, 1 skipped.
  - Test fails on old code: copied the branch to a scratch dir with main's game.ts and ran key-gate-quiet.test.ts: 12 of 20 fail (L fires, arrow walks, restart check) for desk, bed, sofa and notes; passes 20 of 20 on the branch.
  - Criterion 1 (reproduce first, cover desk/bed/sofa/notes): pass. Flashcards and track editor: no dedicated test, but they gate through the same `readsKeys` path (game.ts); existing tests pass. Counted as pass with a note.
  - Criterion 2 (fix, one constant `DIALOG.gateQuietSeconds` 0.3, any key restarts, cap kept/raised with reason, Escape free, inputDelay/strayWindow addressed): pass. Cap 1.5 -> 2 s is explained; inputDelay and strayWindow left as is, with a reason.
  - Criterion 3 (no delay for later deliberate presses; typing unchanged; 081 tests): pass. A press 1 s after the end fires at once (tested). Existing tests changed only to wait out the quiet window, each with a stated reason; assertions unchanged.
  - Criterion 4 (reviewer re-proof and edge cases), my own checks outside the repo: a held key that never releases frees the gate at 2.02 s (cap); a key arriving between frames restarts the window; a key after the window lifts it at about 0.3 s; Escape frees the gate at once; the encounter tests in stray-keys.test.ts pass. My own probe of walking after an ad-encounter menu closes was inconclusive (player stayed busy in both old and new code), so it is not counted.
  - Note (not a failure): `hotkeyBlocked` while the gate is up counts as key activity, so a probing or stray key restarts the window by design. Escape inside a mash drops the gate at once, so keys mashed in the same moment as Escape are not held back.
  - Scope: only game.ts, config.ts, the new test, four existing tests and this issue file changed; no PLAN.md or other issue edits. No reference-photos or personal details.
  - Not verified: feel in a browser with real mashing (the `try` need stays for Marc).
  - Verdict: approve. PLAN.md table needs updating by the planner.
