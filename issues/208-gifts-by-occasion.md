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
needs: [{who: marc, kind: try, why: "Read the design: the branch copy at ~/Dev/repos/mcordova47/sim-worktrees/208-gifts-by-occasion/docs/gifts-by-occasion-design.md (year table in section 3; mockups; build plan stages A to D)", since: 2026-11-28}]
decisions:
  - id: d1
    who: marc
    q: "Which occasions should there be? Proposed: your birthday (day 0 of each game year), First Snow, Friend's Visit, Move-In Anniversary and First Warm Day (five a year)."
    options:
      - "five: birthday, First Snow, Friend's Visit, Move-In Anniversary, First Warm Day"
      - "four: drop First Warm Day"
      - "other names (say which)"
    recommendation: "five: birthday, First Snow, Friend's Visit, Move-In Anniversary, First Warm Day"
    status: answered
    answer: "gifts about once a month (12 per 365-day year, one about every 30 game days); your birthday (day zero) and the two solstices and two equinoxes are among them; random encounters unchanged (Marc, changed from 'about five a year' on 2026-11-28)"
    by: marc
    on: 2026-11-28
  - id: d2
    who: marc
    q: "Should any real holiday be an occasion, by name?"
    options:
      - "no, only the invented occasions"
      - "yes (say which)"
    recommendation: "no, only the invented occasions"
    status: answered
    answer: "no, only the invented occasions"
    by: planner
    on: 2026-11-28
  - id: d3
    who: marc
    q: "How long is a game year?"
    options:
      - "36 game days (about 6 hours of play)"
      - "48 game days (about 8 hours of play)"
      - "60 game days (about 10 hours of play)"
    recommendation: "48 game days (about 8 hours of play)"
    status: answered
    answer: "365 game days (a year of the sun: solstices and equinoxes about 91 days apart)"
    by: marc
    on: 2026-11-28
  - id: d4
    who: marc
    q: "How many gifts does an occasion bring (twelve a year, about one every 30 game days, one every 4.5 to 6 hours of play)?"
    options:
      - "one item each, twelve a year"
      - "the birthday two items, the others one, thirteen a year"
    recommendation: "one item each, twelve a year"
    status: answered
    answer: "one item each, twelve a year"
    by: marc
    on: 2026-11-28
  - id: d5
    who: marc
    q: "The three achievement gifts (Green Thumb, Desk Job, Record Keeper) are small acknowledgements, not on a schedule. Keep them, or let them go to the pool and the occasion lists?"
    options:
      - "keep them as they are"
      - "retire them too: those three items come only from the pool and the occasions"
    recommendation: "keep them as they are"
    status: answered
    answer: "keep them as they are"
    by: marc
    on: 2026-11-28
  - id: d6
    who: marc
    q: "Old saves: retire the day-based gift checkpoints (days 1 to 108) for everyone, so their items come only from the occasions and the pool (nothing owned is lost)?"
    options:
      - "yes, retire them for everyone"
      - "no, keep the old days running for saves that already started"
    recommendation: "yes, retire them for everyone"
    status: answered
    answer: "yes, retire them for everyone"
    by: marc
    on: 2026-11-28
  - id: d7
    who: marc
    q: "The seven months without a sky day or the birthday (May, July, August, October, November, January, February) each bring a plain box on the 20th. Name them, or keep them plain?"
    options:
      - "plain: a short unnamed line, nothing about the month"
      - "name the month in the line (a real month name, no holiday)"
      - "invented names for each box (say which)"
    recommendation: "plain: a short unnamed line, nothing about the month"
    status: answered
    answer: "the plain boxes read as a package from someone: mom, brother, sister, a friend, a partner (a generic relation, no names); the sender changes from box to box"
    by: marc
    on: 2026-11-28
  - id: d8
    who: marc
    q: "Day zero is the birthday, in April. Which date (it is never shown in the game; it only sets the day numbers)?"
    options:
      - "12 April"
      - "another April date (say which)"
    recommendation: "12 April"
    status: answered
    answer: "13 April"
    by: marc
    on: 2026-11-28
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
- 2026-11-28 (Marc): the birthday month is April (so the game calendar's day zero falls in April; gifts are once a month on a real-month calendar).
