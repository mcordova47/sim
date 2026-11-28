---
id: "208"
title: "Fewer gifts, tied to occasions in a game year"
short: "Gifts by occasion"
status: review
owner: marc + claude
depends_on: []
summary: "One gift about a month, on a real-month calendar: the April birthday on day zero and the four sky days; encounters unchanged."
kind: design
changelog: none
unverified:
  - "How the pacing feels when played (twelve gifts a year, about one every 4.5 to 6 hours of play): nobody has played it; the design rests on the measured 9 to 12 minute game day."
needs:
  - who: marc
    kind: decide
    why: "Five open decisions (d7, d4, d5, d6, d8) after the redesign, each with a recommended default; answer in that order."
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
    status: open
  - id: d5
    who: marc
    q: "The three achievement gifts (Green Thumb, Desk Job, Record Keeper) are small acknowledgements, not on a schedule. Keep them, or let them go to the pool and the occasion lists?"
    options:
      - "keep them as they are"
      - "retire them too: those three items come only from the pool and the occasions"
    recommendation: "keep them as they are"
    status: open
  - id: d6
    who: marc
    q: "Old saves: retire the day-based gift checkpoints (days 1 to 108) for everyone, so their items come only from the occasions and the pool (nothing owned is lost)?"
    options:
      - "yes, retire them for everyone"
      - "no, keep the old days running for saves that already started"
    recommendation: "yes, retire them for everyone"
    status: open
  - id: d7
    who: marc
    q: "The seven months without a sky day or the birthday (May, July, August, October, November, January, February) each bring a plain box on the 20th. Name them, or keep them plain?"
    options:
      - "plain: a short unnamed line, nothing about the month"
      - "name the month in the line (a real month name, no holiday)"
      - "invented names for each box (say which)"
    recommendation: "plain: a short unnamed line, nothing about the month"
    status: open
  - id: d8
    who: marc
    q: "Day zero is the birthday, in April. Which date (it is never shown in the game; it only sets the day numbers)?"
    options:
      - "12 April"
      - "another April date (say which)"
    recommendation: "12 April"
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
- 2026-11-28 (reviewer, independent): verdict CHANGES NEEDED (small, all in the note). No code changed (git diff main --stat: PLAN.md, the note, this file only). `npm run issues:check -- --validate`: 243 valid (one length warning on this issue's summary, 124 chars).
  - Checked by my own script against src/game/delivery-checkpoints.ts: 46 checkpoints, 46 unique ids and items; every one appears exactly once in the section 4 table with the right trigger and item; the five lists have 13, 8, 9, 6, 7 = 43 items, no repeats, equal to the 43 day items; every "Occasion N" position in the table matches the list order; all 46 items are in LADDER. Pass.
  - Game time: CLOCK.minutesPerSecond 2 gives 12 real minutes a day; SLEEP_WAKE 7h/06:30 and wakeJump match; sleep 2+5+9 s; hours/24 at achievements/feature.ts:384; clock starts 8; day 0 fires on the first check (0 >= 0); ENCOUNTERS firstDay 2, maxPerDay 2; maxFired 200 and the 30-year figure ((200-46)/5); the `?days=N` dev shortcut. Pass. Rates quoted (every ~8 days, 3 to 4 times fewer, 11 a year for 3 and 2) are arithmetically fine; "about 4 years" for the 3-and-2 lists is really 3 to 4.5.
  - Old saves: parseDeliveries keeps `fired` ids (cap 200) and nothing reads retired ones; `check` marks owned items fired; owned items stay; consistent with the note. Pass.
  - Decisions: d1 to d6 present in front matter, each with options and a recommendation matching the note; needs entry is kind decide. Pass.
  - Naming and quiet collecting: no brands, living artists, recent bands or real holidays in the note (grepped); no calendar, counter or nag; nothing missable. Pass.
  - Fails or gaps, please fix in the note:
    - [x] Section 8/9 undercount the fallout of retiring `CHECKPOINTS`. The note names two tests (checkpoints-stage-a, deliveries). 14 test files import CHECKPOINTS (also decor-worn, decor-trinkets, decor-rug, decor-plants-147, decor-coffee-168, decor-alebrijes-201/204, decor-low-plants-188, decor-record-stand-172, decor-furniture-192, encounter-draw, encounter-ladder), and src/game/sync/gen.ts uses the ids. decor-worn.test.ts:40-42 and encounter-ladder.test.ts:27 read the day order; encounter-draw.test.ts:69 asserts at least 34 checkpoints. Stage B is bigger than "M" says, or the old list should stay as data (for the order) while only firing is retired. Say which.
    - [x] Section 8: the occasion line is carried on the pending entry as `note`, but a delivery then becomes `waitingIds: string[]` (ids only) and `onArrive(ids, meal)` and `open()` return ids only, so the line is lost before `collectDeliveries` (game.ts:496-505) can say it. The note must say how it survives arrival (waiting stays a string list for saves; needs a parallel field) and that parseDeliveries drops unknown fields today.
    - [x] d1 "four": say where First Warm Day's 7 items go (the list is not mentioned). d6 "no": say what the caught-up rule does when the old days keep running (possible double gifts).
    - [x] Section 7 says a far-along save gets a box "at their current or next occasion"; by the rule it gets the latest reached one at the first check after the update (a gift right away). Say so.
  - Out of scope, for the planner: this branch edits PLAN.md (row 208 todo to in-progress). Only the planner edits it.
  - Not verifiable by anyone yet: how the pacing feels when played (added to unverified:).
- 2026-11-28 (claude): round 2. Fixed all four review items in the note: fallout sized (day checkpoints stay as ordering data, only firing retired; 14 test files and sync/gen.ts named; stage B now L), the occasion id carried on pending and waiting entries and returned by open(), d1 "four" and d6 "no" alternatives spelled out, section 7 says a far-along save gets one box right away, and the 3-and-2 figure corrected. Reverted the PLAN.md row change that `npm run issues` had regenerated on this branch (only the planner edits it). Status back to review.
- 2026-11-28 (reviewer, independent, round 2): verdict APPROVE. `git diff 159c656 --stat`: only docs/gifts-by-occasion-design.md and this file (PLAN.md untouched, no code). `npm run issues:check -- --validate`: 243 valid (the same 124-character summary warning).
  - Re-ran my own script against src/game/delivery-checkpoints.ts and the note after the edits: 46 real checkpoints (dev-days-1 belongs to DEV_CHECKPOINTS, not CHECKPOINTS); all 46 in the section 4 table with the right trigger and item; the five lists are 13, 8, 9, 6, 7 = 43, no repeats, equal to the 43 day items; every "List N" position matches the list order; the three achievement gifts say they stay. Table and lists still agree.
  - Round-1 items, checked in the note and code, not by the ticks: (1) section 8/9 says the day entries stay as ordering data and only firing is retired; 14 test files import CHECKPOINTS (grep confirms, plus deliveries.ts, decor-dev.ts, sync/gen.ts in code); decor-worn.test.ts:40-42 and encounter-draw.test.ts:69 (at least 34) are named; stage B is L and says "the other 12". Pass. (2) The occasion id rides on the pending and waiting entries, open() returns it, the line is looked up by id and not saved, and parseDeliveries dropping unknown fields is stated. Pass. (3) d1 "four" sends First Warm Day's 7 items to First Snow (outfits) and Move-In (plants); d6 "no" explains possible double gifts and the skip-as-owned-or-queued rule. Pass. (4) Section 7 says a far-along save gets one box right away. Pass.
  - Numbers: day 83 save, 48-day year: year 1 occasions at 48, 58, 67, 77, 86; latest reached is Move-In at day 77; hours 83 x 24 = 1992. Correct. Alternate year lengths (36: 0,7,14,22,29; 60: 0,12,24,36,48; "four": 0,12,24,36) fine. 6 items a year vs about 19 today is 3 times fewer; 11 a year about 2 times fewer; 3-and-2 lists last 3 to 4.5 years; list lifetimes correct.
  - Small, not blocking: the unverified: list holds two near-duplicate pacing entries; the "20 to 40 items already owned" figure in section 7 is an estimate, not measured.
  - Not verifiable by anyone yet: how the pacing feels when played (kept in unverified:). Decisions d1 to d6 are still open for Marc (needs: decide stays).
  - For the planner: update row 208 in PLAN.md (only the planner edits it) and mirror the decisions onto main.
- 2026-11-28 (claude): round 3, redesign after Marc answered d1 and d3 on main. Occasions are now the birthday (day 0) and the four sky days (spring equinox day 80, summer solstice 171, autumn equinox 262, winter solstice 353) in a 365-day year, one item each (about five a year, a year about 55 to 73 hours of play); random encounters untouched. All 46 checkpoints remapped to five themed lists (15, 7, 6, 9, 6 items plus the 3 achievement gifts); early game checked (starting set, day-zero box, encounters from day 2 and a ladder that slides by ownership) with no change proposed. Day-zero and a spring-equinox mockup written. Front matter here now carries main's d1 and d3 answers (copied, not changed) and reworded open d2, d4, d5, d6. Status back to review for a fresh re-review.
- 2026-11-28 (reviewer, independent, round 4): verdict CHANGES NEEDED, for one reason: main's d1 moved after this redesign started. Main commit 4049f71 (17:30) changed Marc's d1 answer to "gifts about once a month (12 per 365-day year, one about every 30 game days); your birthday (day zero) and the two solstices and two equinoxes are among them; random encounters unchanged (changed from 'about five a year')". This branch's d1 still has the five-a-year answer and the note is built on it. Main also has d2 answered (by planner: "no, only the invented occasions"); here d2 is open (fine to leave open or mirror, the planner decides). d3 matches main exactly.
  - [ ] Redesign the note for about 12 gifts a year: the birthday and the four sky days plus about seven more occasion or gift days spaced roughly 30 game days apart (names to invent, calm and generic, and no real holidays; or another mechanism Marc accepts). Then redo every figure that assumes five a year or 91-day gaps: the section 2 paragraph (gaps of 14 to 18 hours, the first gift 12 to 16 hours in), the section 3 table and "how long the lists last" (lists now shared among about 12 occasions, so the 43 items split differently), the section 4 mapping and list positions, the section 7 and 8 catch-up examples (day 83 save, latest-reached rule), the 30-year `maxFired` figure ((200-46)/12 is about 13 years), the section 9 data example, and the section 11 decisions text.
  - [ ] Copy main's d1 answer into this front matter exactly (it differs now), and reword d4 (gifts per occasion) and the summary for the new rate. Keep d4, d5, d6 open with options and a recommendation that matches the note. Note that main's d4/d5/d6 wording differs from this branch's (main d4 recommends birthday 2 items, others 1; here it recommends one each); reconcile so the note, this file and main agree.
  - Checked against the code and still correct (will carry over): `CHECKPOINTS` 46 entries, 46 unique ids and items, every one in the section 4 table exactly once with the right trigger and item (my own script, outside the repo); the five lists hold 15, 7, 6, 9, 6 = 43 items, no repeats, equal to the 43 day items, every table position matches list order; the 3 achievement gifts stay and are not on a list; all 46 items are in LADDER. Game time: CLOCK.minutesPerSecond 2 gives 12 real minutes a day; SLEEP_WAKE 7 and 6.5, sleep 2+5+2 = 9 real seconds (the note's "fall 2 + asleep 5 + wake 2"); about 9 minutes with a night's sleep; 365 days is 54.8 to 73 hours; day numbers 0/80/171/262/353 give gaps 80, 91, 91, 91, 12 (and 12 days before day 365); real-time first-occurrence hours 12 to 16, 25.6 to 34.2, 39.3 to 52.4, 53 to 70.6: all correct. Early game: ENCOUNTERS firstDay 2, chance 0.22, maxPerDay 2, cooldownHours 3, window size 5, failure chances easy 0.1, normal 0.2, hard 0.4, the ladder starts art-robin, art-concert-poster, lamp-warm, plant-dried, art-snow-wagon; starting set is how: "start" (owned from the first run), and the first gift items are how: "gift", not owned. DELIVERIES.maxFired 200. Old-save rules consistent with the code. Quiet collecting kept (no countdown or calendar), no brands, living artists, recent bands or real holidays named; the day-zero and equinox mockups exist (section 6).
  - Process: `npm run issues:check -- --validate`: 243 valid (a 130-character summary warning on this issue). `git diff 159c656 --stat`: only docs/gifts-by-occasion-design.md and issues/208-gifts-by-occasion.md; PLAN.md untouched.
  - Not verifiable by anyone yet: how the pacing feels when played (kept in unverified:; update its "five gifts a year, about 60 hours" wording when the rate changes).
- 2026-11-28 (claude): round 4, redesign after main's d1 changed to about one gift a month and Marc chose April for the birthday month. The year is a real-month calendar (365 days, no leap day), day zero = 12 April; twelve occasions: the birthday, the four sky days on their usual dates (days 342, 70, 163, 253) and seven plain boxes on the 20th of their months (days 38, 99, 130, 191, 222, 283, 314); gaps 28 to 38 days, then 23 to the next birthday. One item each, 12 a year, a year about 55 to 73 hours of play. All 46 checkpoints remapped to six lists (Birthday 8, Monthly box 13 shared by the seven plain boxes, spring 7, summer 6, autumn 3, winter 6; the 3 achievement gifts stay); every item is in the ladder; the early game still has the starting set, the day-zero box, a gift every few hours and the unchanged encounters (no change proposed). Front matter: main's d1, d2, d3 copied unchanged, d4 to d6 reworded, d7 (plain or named boxes) and d8 (the April date) added. Status review.
