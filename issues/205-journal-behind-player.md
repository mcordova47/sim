---
id: "205"
title: "Journal appears behind the player when writing"
short: "Journal behind player"
status: review
owner: marc + claude
depends_on: []
unverified:
  - "How the journal looks in motion and on a phone-sized screen; only still frames were viewed."
summary: "The journal is drawn behind the player's back while writing; draw it in front."
kind: fix
changelog: "The journal now shows in front of you while you write in it."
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
