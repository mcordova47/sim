---
id: "208"
title: "Fewer gifts, tied to occasions in a game year"
short: "Gifts by occasion"
status: todo
owner: marc + claude
depends_on: []
summary: "Replace the fast run of gifts (one every few days) with a few occasions per game year, starting with a birthday on day zero."
kind: design
changelog: none
---

## Goal
Marc (2026-11-28): the gifts arrive too quickly. He wants far fewer, tied to specific occasions, a few times per game year, and suggests calling day zero the player's birthday.

Today gifts are delivery checkpoints (`src/game/delivery-checkpoints.ts`, docs/decor.md 'Checkpoints'): items arrive on game days 1, 3, 5, 8 ... up to the hundreds, plus achievement-triggered ones. Items also arrive through random encounters (the ladder), which is not what Marc is changing.

## Acceptance criteria
- A design note (docs/gifts-by-occasion-design.md, self-contained: Marc sometimes works without Claude) covering: how long a game year is and what a game day is in real time (measure it from the code and say); a list of occasions with invented, non-brand, non-religious-or-political names or neutral ones (the birthday on day zero is Marc's; propose three to five more that are calm and generic, such as the first snow, a friend's visit, a move-in anniversary; no real holidays by name unless Marc picks them: ask as a decision); how many gifts each occasion brings (one item, or a small box), and how the existing roughly 100 gift checkpoints (list them all) map onto the occasions: which stay as gifts, which move to the random-encounter pool (the pool already holds every item), which become browse or find only; what a player sees on day zero and on the first occasions in a fresh game (the dialog line and the delivery), how it respects the quiet-collecting rule (no scarcity, no pressure, nothing missable forever, no calendar nagging), and what happens to existing saves (items already owned stay; checkpoints already fired stay fired; no one loses anything).
- Mockups where useful (the birthday dialog line and delivery) as text or small renders; a staged build plan with sizes; open decisions with a recommended default each (asked one at a time in the issue file via `npm run issues -- ask`, not in chat).
- A fresh reviewer reads it against the code (every checkpoint listed, claims about game time verified). No code changes. Standard checks pass (`npm run issues:check -- --validate`).

## Progress log
- 2026-11-28 (planner): filed on main from Marc's idea and started.
