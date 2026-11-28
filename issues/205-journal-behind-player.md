---
id: "205"
title: "Journal appears behind the player when writing"
short: "Journal behind player"
status: todo
owner: marc + claude
depends_on: []
summary: "The journal is drawn behind the player's back while writing; draw it in front."
kind: fix
changelog: "The journal now shows in front of you while you write in it."
needs: [{who: marc, kind: try, why: "Check the journal no longer sits on your back (the book now shows above the head; may read as a hat): cd ~/Dev/repos/mcordova47/sim-worktrees/205-journal-behind-player && npm run dev, at the start walk right twice and up twice to the desk, press Q twice to pick Write in journal, then E", since: 2026-11-28}]
---

## Goal
Marc's bug note: "When you write in your journal, looks like the journal appears behind your back". Find how the journal prop is drawn during the writing task (draw order and anchor) and fix it so it reads as held or resting in front of the player, in every facing and place the task can be done (desk, bed, sofa if allowed).

## Acceptance criteria
- Reproduce first: say exactly where and how it looks wrong, with a rendered frame (before).
- Fix with the smallest change in the draw order or the prop's anchor; check each place and facing the task can happen; add a test that pins the order (the journal is drawn after the player in that task).
- Look at it in the dev server and say what you saw; a fresh reviewer too. Standard checks pass.

## Progress log
- 2026-11-28 (planner): filed on main from Marc's notes in docs/bugs.md (2026-11-28) and started.
