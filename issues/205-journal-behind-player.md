---
id: "205"
title: "Journal appears behind the player when writing"
short: "Journal behind player"
status: done
owner: marc + claude
depends_on: []
unverified:
  - "How the journal looks in motion; only still frames were viewed by the implementer and the reviewer."
summary: "The journal is drawn behind the player's back while writing; draw it in front."
kind: fix
changelog: "The journal now shows in front of you while you write in it."
needs: []
---

## Goal
Marc's bug note: "When you write in your journal, looks like the journal appears behind your back". Find how the journal prop is drawn during the writing task (draw order and anchor) and fix it so it reads as held or resting in front of the player, in every facing and place the task can be done (desk, bed, sofa if allowed).

## Acceptance criteria
- Reproduce first: say exactly where and how it looks wrong, with a rendered frame (before).
- Fix with the smallest change in the draw order or the prop's anchor; check each place and facing the task can happen; add a test that pins the order (the journal is drawn after the player in that task).
- Look at it in the dev server and say what you saw; a fresh reviewer too. Standard checks pass.

## Progress log
- 2026-11-28 (planner): filed on main from Marc's notes in docs/bugs.md (2026-11-28) and started.
- 2026-11-28 (claude): plan: reproduce in the dev server, then fix.
- 2026-11-28 (claude): Reproduced (headless Chrome on the dev server, walk to the desk, Q Q E). The journal can be written only at the desk, facing up (back to us). The `held-book-up` overlay was drawn over the player's body, so the orange book sat on the lower back. Fix: items in `HELD_AHEAD` (poses.ts, book facing up) are drawn before the player and 12 px higher, so the book shows above the head on the desk, as if resting in front of them. Other facings and items unchanged. Files: src/game/game.ts, src/game/poses.ts, src/game/poses.test.ts (test checks, at every journal spot, the book is drawn before the player and above). Test fails on the old drawing. After: book visible above the head, nothing on the back. `npm run build` and `npm test` pass (4470). Golden frame unaffected. Not checked: motion feel.
- 2026-11-28 (reviewer, fresh agent): Review. Verdict: approve.
  - Reproduce first / before frame: pass by the log's account (I did not recheck the old drawing; by reading the diff the old code drew the overlay after the player, so the order test would fail on it).
  - Smallest fix in draw order: pass. Diff is 3 src files (game.ts, poses.ts, poses.test.ts) plus the issue file. `HELD_AHEAD` in poses.ts holds `book: up, lift 12`; game.ts draws such an item before the player when facing matches. No other file touched, no other issue or PLAN.md edited.
  - Every place and facing: pass. My own probe test (outside the repo, /private/tmp/claude-501/r205) tried every task spot and facing in all three rooms: the journal is offered only on the desk (D), standing at tiles (6,3), (7,3), (9,3), facing up. At all three: `held-book-up` at y 36 drawn before `player-idle-up` at y 48. Bed and sofa do not offer it (the `at(20, 24)` in tasks.ts is a plan-check spot, not a real place).
  - Edge cases (probe): mug carried (mug=1) while journaling: only the book is drawn, as before, in the same order. Missing `held-*` sprites: the player draws alone, no crash. Missing `player-*` sprites: book drawn, then the brick rectangle fallback, a logged warning, no crash. Laptop/mug/guitar are not in `HELD_AHEAD`, so they keep the old draw-after order (the existing held-item tests cover them). Book is used only by the journal task, so no other task is affected. Outfits: the book is drawn before the whole body whichever outfit sprite is picked, so the order does not depend on it (the probe used the default outfit; I did not run each outfit through a render).
  - Test pins the order: pass. It loops over every journal spot from `taskSpots`, checks the book is drawn before the player and above it.
  - Dev server (headless Chrome, 1000x700): D D W W, Q Q, E. Saw the player's back at the desk with a small orange book outline directly above the head, nothing on the back. At 390x700 the same frame is small but the same; the "Write in journal" banner sits over the top of that area on both sizes. Judgement call for Marc: the flat orange bar touching the top of the head can read as a hat or headband more than a book on the desk; it is no longer on the back, which is what the bug asked for. If it should read more as a book, that is a sprite or lift tweak, not a draw-order problem.
  - Checks: `npm run build` ok; `npm test` 4470 passed, 1 skipped; `npm run issues:check -- --validate` ok (243 valid; two summary-length warnings on other issues, not this one).
  - Scope, conventions, privacy: the tuning value (lift 12) lives in poses.ts next to the held-item data, in keeping with the surrounding file; no reference photos or personal details.
  - Not checked: motion feel (the player stands still during the task, so I viewed only frames, not a recording).
