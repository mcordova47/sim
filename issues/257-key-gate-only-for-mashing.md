---
id: "257"
title: "The extra key quiet window only for key-mashing tasks, not menus"
short: "Quiet window only for mashing"
status: done
owner: marc + claude
depends_on: ["212"]
summary: "After a menu or list closes the player feels stuck for a second; only mashing tasks need the extra quiet window."
kind: fix
unverified:
  - "How it feels in a real browser (walking away right after a swap list; Work in bed with real mashing): no browser was driven, only tests."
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
- 2026-11-30 (worker): worktree issue/257-gate-only-mashing. Plan: failing test first (src/game/key-gate-menus.test.ts), then a `mashesKeys` flag on the activity and the gate in `Game.update` using the quiet window only when the activity that raised it has the flag.
- 2026-11-30 (worker): classification (flags read from src/game/activities/*):

  | Activity | Flags before | Class | `mashesKeys` |
  |---|---|---|---|
  | typing | readsKeys | mashing | true |
  | notes | strayKeys | mashing | true |
  | fingerstyle | strayKeys | mashing | true |
  | flashcards | readsKeys, readsLetters (key screen only) | mashing (typed key, grading card after card) | true |
  | make-track (editor) | readsKeys, readsLetters while naming | mashing only while a name is typed; menu/arrows otherwise | getter: naming !== null |
  | swap-decor (swap lists) | readsKeys, readsLetters false | menu | false |
  | pot-slots (Change plants) | readsKeys, readsLetters false | menu | false |
  | pot-look | readsKeys, readsLetters false | menu | false |
  | outfit-slots | readsKeys, readsLetters false | menu | false |
  | examine (card) | readsKeys, readsLetters false | menu | false |
  | encounter | readsKeys false, staleKeys (getter) | no gate of its own; its dialog choices are menus | false |
  | wait, sleep, dialog, cutscene, take-cutting, collect-delivery, record-player | none | no key gate (not key games) | false |

  Only activities with `readsKeys` or `strayKeys` raise the gate at all; the flag only picks the rule after they end.
- 2026-11-30 (worker): cause proven by the failing test (on unchanged game.ts): after a swap list closes with E, a 100 ms all-keys-up gap, then an arrow does not walk (2 of the new tests fail: player stays on the same tile), because the gate waited `gateQuietSeconds` = 0.3 s regardless of the activity.
- 2026-11-30 (worker): fix. `Activity.mashesKeys` (activity.ts); `Game.update` records `keysGateMash` from the running key game and lifts the gate when `age >= gateMaxSeconds` or (a real key is not active this frame and the quiet time has reached `mashesKeys ? gateQuietSeconds : 0`). So menus get the pre-212 rule (lift on the first frame with no key held, cap `gateMaxSeconds`, now 2 s as 212 left it). Kept for both classes: `hotkeyBlocked` while the gate is up (blocks hotkeys; a key arriving restarts the quiet time, which only matters for mashing), the dialog `inputDelay`/`strayWindow` (a dialog opening during or just after any key activity, menus included, still ignores keys 0.5 s: that protects the chooser key, not walking), Escape free. Added `registeredActivityTypes()` for the pin test. Docs: paragraph in docs/mobile.md. Existing 212 tests unchanged and pass.
- 2026-11-30 (worker): checks: tsc clean; full vitest 212 files, 4999 passed, 1 skipped; npm run build ok; issues:check validate ok. New tests (6): walk at once after list closes with a 100 ms gap; chooser key held does nothing, next press walks; cap for a stuck key; hotkey not fired while the chooser key is down; table of every registered activity type (must match the registry, so a new one must choose); flag matches class for types real tasks use. Not checked: feel in a browser.
- Open decision (recommended default in brackets): flashcards as mashing [yes, keep: grading is rapid key presses]; make-track outside naming as menu [yes]; a dialog opening right after a menu keeping the 0.5 s `inputDelay` [keep; say if the pause after a menu dialog also feels stuck, then it can be skipped for menus].
- 2026-11-30 (reviewer, independent): verdict APPROVE. Checked against the criteria:
  - Classification table: pass. Re-read the flags in src/game/activities/*; typing, notes, fingerstyle, flashcards, make-track (naming getter) mash; swap-decor, pot-slots, pot-look, outfit-slots, examine are menus; encounter has only `staleKeys`; the rest raise no gate. Matches the author's table.
  - Reproduction test fails on old code: pass. Copied the branch to a scratch dir outside the repo with main's `game.ts`: `key-gate-menus.test.ts` gives 2 failed (walk at once after a 100 ms gap; next press after the chooser key lifts), 4 passed (cap, hotkey and the two pin tests, which do not depend on game.ts).
  - Fix as an activity flag: pass. `mashesKeys` on the activity, no name list in game.ts. Gate condition `age < max && (active || quiet < (mash ? gateQuietSeconds : 0))`: for mashing it is identical to 212; for menus it lifts on the first frame with no key held. `hotkeyBlocked`, `inputDelay`/`strayWindow` and Escape are untouched (diff confirms).
  - Mashing unchanged: pass. Full vitest 212 files, 4999 passed, 1 skipped; tsc clean; `npm run build` ok. No existing test edited.
  - Tests and pin of every class: pass (registered types must equal the table).
  - Docs: pass (paragraph in docs/mobile.md).
  - My own edge checks (scratch dir, not committed), all passed: Escape out of a swap list then walk at once; arrow held through the close is ignored until lifted, then walks with no 0.3 s wait; a stuck key lifts at `gateMaxSeconds` then walking works; typing still holds the arrow after a 100 ms gap and releases after a longer quiet; `make-track` flag is false in the editor and true while `naming` is set, and after cancelling out of the editor an arrow walks at once, after cancelling while naming it is held through a 100 ms gap; flashcards `mashesKeys` is true.
  - Scope: pass. Only the issue file, docs/mobile.md, activity flags, game.ts, activity.ts (`registeredActivityTypes`) and the new test changed; PLAN.md untouched; no privacy concerns.
  - Not verified: feel in a real browser (swap list then walk away; Work in bed mashing). Left in `unverified:` and the `try` need for Marc.
  - Notes, not blockers: (1) the flag is the last one set by a running key game, so naming in the editor ending with Enter then leaving the editor counts as a menu; fine. (2) a dialog opening right after a menu keeps its 0.5 s `inputDelay` (the author's open decision); Marc can say if that pause still feels stuck.
  - PLAN.md table needs updating by the planner.

