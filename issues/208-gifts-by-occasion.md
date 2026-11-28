---
id: "208"
title: "Fewer gifts, tied to occasions in a game year"
short: "Gifts by occasion"
status: review
owner: marc + claude
depends_on: []
summary: "Replace the fast run of gifts (one every few days) with a few occasions per game year, starting with a birthday on day zero."
kind: design
changelog: none
unverified:
  - "How a box every 8 game days feels in a real session was not played; the design rests on the measured 12-minute day."
needs:
  - who: marc
    kind: decide
    why: "Six open decisions (d1 to d6), each with a recommended default; answer in order."
    since: 2026-11-28
decisions:
  - id: d1
    who: marc
    q: "Which occasions should there be? Proposed: your birthday (day 0 of each game year), First Snow, Friend's Visit, Move-In Anniversary and First Warm Day (five a year)."
    options:
      - "five: birthday, First Snow, Friend's Visit, Move-In Anniversary, First Warm Day"
      - "four: drop First Warm Day"
      - "other names (say which)"
    recommendation: "five: birthday, First Snow, Friend's Visit, Move-In Anniversary, First Warm Day"
    status: open
  - id: d2
    who: marc
    q: "Should any real holiday be an occasion, by name?"
    options:
      - "no, only the invented occasions"
      - "yes (say which)"
    recommendation: "no, only the invented occasions"
    status: open
  - id: d3
    who: marc
    q: "How long is a game year?"
    options:
      - "36 game days (about 6 hours of play)"
      - "48 game days (about 8 hours of play)"
      - "60 game days (about 10 hours of play)"
    recommendation: "48 game days (about 8 hours of play)"
    status: open
  - id: d4
    who: marc
    q: "How many gifts does an occasion bring?"
    options:
      - "birthday 2 items, the others 1"
      - "birthday 3 items, the others 2"
      - "one item each"
    recommendation: "birthday 2 items, the others 1"
    status: open
  - id: d5
    who: marc
    q: "The three achievement gifts (Green Thumb, Desk Job, Record Keeper) are small acknowledgements, not on a schedule. Keep them as they are?"
    options:
      - "keep them as they are"
      - "fold them into the occasions"
    recommendation: "keep them as they are"
    status: open
  - id: d6
    who: marc
    q: "Old saves: retire the day-based gift checkpoints for everyone, so a save that has not reached day 33 yet gets those items from occasions (slower, nothing lost)?"
    options:
      - "yes, retire them for everyone"
      - "no, keep the old days running for saves that already started"
    recommendation: "yes, retire them for everyone"
    status: open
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
- 2026-11-28 (claude): started in worktree issue/208-gifts-by-occasion. A first session ended before anything was written; resumed from a clean worktree. Plan: read the checkpoint, delivery, ladder and encounter code, measure game time, write docs/gifts-by-occasion-design.md (no code), record the open decisions here with `npm run issues -- ask`, then get an independent review.
- 2026-11-28 (claude): wrote docs/gifts-by-occasion-design.md (no code changed). Measured: a game day is 12 real minutes awake, about 9 with a night's sleep; there are 46 gift checkpoints, not about 100 (43 day gifts on days 1 to 108, 3 achievement gifts), all in the encounter ladder. Proposal: 48-day year, five occasions (birthday day 0, First Snow 10, Friend's Visit 19, Move-In Anniversary 29, First Warm Day 38), birthday 2 items and the others 1, every checkpoint item mapped to an occasion list, caught-up rule for old saves, staged plan A to D. Six open decisions d1 to d6 asked above (defaults recorded). Could not check: how it feels to play. Out of scope, noted: the decisions live on this branch's issue file; the planner should mirror them onto main.
