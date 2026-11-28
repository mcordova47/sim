# Gifts by occasion (design note, issue 208)

Status: design only, no code changed. Marc (2026-11-28): the gifts arrive too quickly; he wants far fewer, tied to occasions a few times per game year, with day zero the player's birthday. The open decisions are in `issues/208-gifts-by-occasion.md` (d1 to d6), each with a recommended default; this note builds on the defaults and says what changes if an answer differs.

This note is self-contained. Related reading: `docs/decor.md` ("What stage 3a built", the checkpoints), `docs/random-encounters.md` (sections 3 and 16), `src/game/delivery-checkpoints.ts`, `src/game/deliveries.ts`, `src/game/encounter-ladder.ts`.

## 1. Where things stand (measured from the code)

**How gifts work today.** `CHECKPOINTS` in `src/game/delivery-checkpoints.ts` is a list of milestones. Each names an item and a trigger: a game day (`stat: "days"`, `atLeast: N`) or an achievement. The first time the number is reached, `Deliveries.check` (`deliveries.ts`) marks the milestone fired in the save and queues the item to arrive `delayHours` (always 2) game hours later; a package appears at the door ("A PACKAGE HAS ARRIVED."), and opening it (E) adds the item and says "OPENED: NAME". An item you already own gives nothing, and the milestone still counts as fired.

**Game time, measured.**
- The clock runs `CLOCK.minutesPerSecond` = 2 game minutes per real second (`config.ts`), so **one game day (24 game hours) is 12 real minutes** of play. A game hour is 30 seconds.
- Sleeping skips game hours: you wake at least `SLEEP_WAKE.atLeast` = 7 hours later and never before 06:30, and the sleep sequence itself takes `fall 2 + asleep 5 + wake 2` = 9 real seconds. A day with a normal night's sleep is therefore about 17 awake hours, **about 9 real minutes**. Say "about 10 minutes a game day" for planning; the delivery clock counts the skipped hours too (`State.onClockSkip` calls `deliveries.advance`).
- The delivery clock is a running total of game hours, `hours`, saved with the game. The checkpoint's "day" is `hours / 24` (`achievements/feature.ts`, the `check` call). A fresh game has `hours = 0`, and the clock variable starts at 08:00 (`state-vars.ts`), so **day N is reached 24 x N game hours after the game began (08:00 on a calendar-less morning), not at midnight**. Day 0 is the first morning.
- A day gift arrives 2 game hours (one real minute) after its day is reached.
- There is no calendar and no year in the game today. A "game year" is new, and only exists as a number of game days.

**How fast gifts arrive today.** 46 gift checkpoints (not the roughly 100 the issue estimated; the list below is complete): 43 day gifts on days 1 to 108 and 3 achievement gifts. Days 1 to 16 are every 2 or 3 days; days 21 to 72 every 3 days; the rugs on 75 and 78; the trinkets and instruments from 81 to 108 every 3 days; the coffee gear on 85 to 100 every 3 days. That is one gift every 2 to 3 game days, about **one gift every 20 to 30 real minutes**, and all 46 are done by day 108 (about 18 real hours). Marc's note on issue 167 already said the spacing was a default to rethink.

**What does not change.** The random-encounter pool (`encounter-ladder.ts`, `LADDER`) already holds every gift item, plus many more that have no checkpoint (other rugs, famous paintings, more alebrijes, low plants, furniture). Encounters are gated by `ENCOUNTERS.firstDay` = 2 and `maxPerDay` = 2, with their own cooldown. This note does not touch them. So **every gift item stays reachable through the pool, whatever happens to the checkpoints**; the occasions only decide when a quiet present arrives unasked.

## 2. The proposal in one paragraph

A **game year is 48 game days** (about 8 hours of play) with **five occasions**: the birthday on day 0 (then day 48, 96 ...), and four invented ones. The birthday brings a box of **two** items, each other occasion **one**: six items a year, one about every 8 game days (80 real minutes), against one every 2 to 3 days today (3 to 4 times fewer). Each occasion has a themed list of items (its "wish list" is data, in order), and it gives the first items on that list you do not own. All 43 non-achievement gift items are assigned to a list, so **none is dropped**: the ones you reach late through occasions you may well have met earlier through the pool, and an owned item is simply skipped, as today. The three achievement gifts stay as they are (decision d5).

## 3. The occasions (decisions d1, d2, d3, d4)

Names are invented or plain, tied to no religion, nation or brand. No real holiday is used unless Marc picks one (d2, default none). A day is counted from the start of the game, so year 1 is days 0 to 47.

| # | Occasion | Day in the year (default) | First time | Box (d4 default) | What it gives (theme) |
|---|----------|---------------------------|------------|------------------|-----------------------|
| 1 | **Birthday** (Marc's idea) | 0 | day 0, the first morning | 2 items | art, lamps and small trinkets: things people give you |
| 2 | **First Snow** | 10 | day 10 | 1 item | warm clothes: pajamas, cardigans, coats |
| 3 | **Friend's Visit** | 19 | day 19 | 1 item | coffee gear and small instruments: things for company |
| 4 | **Move-In Anniversary** | 29 | day 29 | 1 item | rugs and house plants: things for the home |
| 5 | **First Warm Day** | 38 | day 38 | 1 item | dried flowers and lighter clothes |

The gaps are 10, 9, 10, 9 and 10 days: about an hour and a half to two hours of play between boxes. The occasions repeat every year (day 48 is the next birthday). Nothing says what season it is: "First Snow" is a name for a moment, not a weather system (the room has no weather). If d1 is answered "four", drop First Warm Day and spread the others (days 0, 12, 24, 36); its seven items (plant-pampas, plant-lavender, plant-eucalyptus, outfit-casual, outfit-out, outfit-out-button-up, outfit-out-blazer) go to the end of First Snow (the outfits) and Move-In Anniversary (the plants).

Other year lengths (d3): the day numbers scale: for 36 days use 0, 7, 14, 22, 29; for 60 days use 0, 12, 24, 36, 48. If d4 is "3 and 2" (birthday 3, the others 2), the rate is 11 items a year, about 2 times fewer than today, and the lists below run out in about 3 to 4.5 years instead of 6 to 9.

How long the lists last (default box sizes, 43 items): Birthday 13 items at 2 a year, 6.5 years; First Snow 8 at 1, 8 years; Friend's Visit 9, 9 years; Move-In Anniversary 6, 6 years; First Warm Day 7, 7 years. When a list is empty (you own everything on it), that occasion gives nothing, quietly. It is a long, calm tail: the pool is the fast route, the occasions are the slow one.

## 4. How the 46 existing checkpoints map

Rule (the default, decision d6): **every day-based checkpoint is retired** (its `gift-day-N` id stays in the file's history and in saves, see section 7), and its item moves onto an occasion list. Each list is read in the order shown, "the first one you do not own". The days below are where the old checkpoint was; the "home" is where the item now lives.

The `Pool` column says whether the item is also reachable through the encounter ladder today: **all 46 are** (`LADDER` lists every one). Nothing becomes browse-only or find-only; the table is the answer to "which stay as gifts": all of them, later. If Marc would rather a few items be pool-only (for instance, the whole coffee gear), say so and that list shrinks; nothing else changes.

| Old checkpoint id | Old trigger | Item | New home (order in the list) | Pool |
|---|---|---|---|---|
| gift-day-1 | day 1 | art-robin | Birthday 1 (day 0 box) | yes |
| gift-day-3 | day 3 | art-concert-poster | Birthday 2 (day 0 box) | yes |
| gift-day-5 | day 5 | lamp-warm | Birthday 3 | yes |
| gift-green-thumb | achievement plant-3 | plant-dried | stays an achievement gift (d5) | yes |
| gift-day-8 | day 8 | art-snow-wagon | Birthday 4 | yes |
| gift-day-10 | day 10 | lamp-stool-lamp | Birthday 6 | yes |
| gift-desk-job | achievement desk-all | art-serenity-now | stays an achievement gift (d5) | yes |
| gift-day-13 | day 13 | art-canoes | Birthday 5 | yes |
| gift-record-keeper | achievement records-all | lamp-candle | stays an achievement gift (d5) | yes |
| gift-day-16 | day 16 | art-great-wave | Birthday 7 | yes |
| gift-day-21 | day 21 | plant-pothos | Move-In Anniversary 3 | yes |
| gift-day-24 | day 24 | plant-pampas | First Warm Day 1 | yes |
| gift-day-27 | day 27 | plant-monstera | Move-In Anniversary 4 | yes |
| gift-day-30 | day 30 | plant-lavender | First Warm Day 2 | yes |
| gift-day-33 | day 33 | plant-spider | Move-In Anniversary 5 | yes |
| gift-day-36 | day 36 | plant-eucalyptus | First Warm Day 3 | yes |
| gift-day-39 | day 39 | outfit-casual | First Warm Day 4 | yes |
| gift-day-42 | day 42 | outfit-out | First Warm Day 5 | yes |
| gift-day-45 | day 45 | outfit-pajamas | First Snow 1 | yes |
| gift-day-48 | day 48 | outfit-casual-cardigan | First Snow 2 | yes |
| gift-day-51 | day 51 | outfit-casual-hoodie | First Snow 3 | yes |
| gift-day-54 | day 54 | outfit-casual-denim-jacket | First Snow 8 | yes |
| gift-day-57 | day 57 | outfit-out-jacket-scarf | First Snow 4 | yes |
| gift-day-60 | day 60 | outfit-out-button-up | First Warm Day 6 | yes |
| gift-day-63 | day 63 | outfit-out-blazer | First Warm Day 7 | yes |
| gift-day-66 | day 66 | outfit-out-peacoat | First Snow 5 | yes |
| gift-day-69 | day 69 | outfit-pajamas-striped | First Snow 6 | yes |
| gift-day-72 | day 72 | outfit-pajamas-robe | First Snow 7 | yes |
| gift-day-75 | day 75 | rug-striped | Move-In Anniversary 1 | yes |
| gift-day-78 | day 78 | rug-bed-field | Move-In Anniversary 2 | yes |
| gift-day-81 | day 81 | trinket-alebrije | Birthday 8 | yes |
| gift-day-84 | day 84 | trinket-telescope | Birthday 9 | yes |
| gift-day-87 | day 87 | trinket-finger-skateboard | Birthday 11 | yes |
| gift-day-90 | day 90 | trinket-goose-egg | Birthday 10 | yes |
| gift-day-93 | day 93 | trinket-worry-doll | Birthday 12 | yes |
| gift-day-96 | day 96 | trinket-raccoon-can | Birthday 13 | yes |
| gift-day-99 | day 99 | instrument-harmonica | Friend's Visit 7 | yes |
| gift-day-102 | day 102 | instrument-kalimba | Friend's Visit 8 | yes |
| gift-day-105 | day 105 | instrument-jaw-harp | Friend's Visit 9 | yes |
| gift-day-108 | day 108 | trinket-alebrije-cat | Move-In Anniversary 6 | yes |
| gift-day-85 | day 85 | coffee-french-press | Friend's Visit 1 | yes |
| gift-day-88 | day 88 | coffee-drip-machine | Friend's Visit 2 | yes |
| gift-day-91 | day 91 | coffee-pod-machine | Friend's Visit 3 | yes |
| gift-day-94 | day 94 | coffee-percolator | Friend's Visit 4 | yes |
| gift-day-97 | day 97 | coffee-moka-pot | Friend's Visit 5 | yes |
| gift-day-100 | day 100 | coffee-briki | Friend's Visit 6 | yes |

That is all 46 lines of `CHECKPOINTS` (10 first-ten, 6 plants, 12 outfits, 2 rugs, 10 trinkets and instruments, 6 coffee gear). The two lists the table reads:

- **Birthday (13):** art-robin, art-concert-poster, lamp-warm, art-snow-wagon, art-canoes, lamp-stool-lamp, art-great-wave, trinket-alebrije, trinket-telescope, trinket-goose-egg, trinket-finger-skateboard, trinket-worry-doll, trinket-raccoon-can.
- **First Snow (8):** outfit-pajamas, outfit-casual-cardigan, outfit-casual-hoodie, outfit-out-jacket-scarf, outfit-out-peacoat, outfit-pajamas-striped, outfit-pajamas-robe, outfit-casual-denim-jacket.
- **Friend's Visit (9):** coffee-french-press, coffee-drip-machine, coffee-pod-machine, coffee-percolator, coffee-moka-pot, coffee-briki, instrument-harmonica, instrument-kalimba, instrument-jaw-harp.
- **Move-In Anniversary (6):** rug-striped, rug-bed-field, plant-pothos, plant-monstera, plant-spider, trinket-alebrije-cat.
- **First Warm Day (7):** plant-pampas, plant-lavender, plant-eucalyptus, outfit-casual, outfit-out, outfit-out-button-up, outfit-out-blazer.

13 + 8 + 9 + 6 + 7 = 43, plus the 3 achievement gifts = 46. The first birthday box (day 0) is the Robin print and the concert poster (the old day 1 and day 3 gifts), the warmest start: a painting and a poster for the walls. New items added later (any number) are appended to a list; there is no cap.

Items that never had a checkpoint (the other eight rugs, famous paintings, the thirteen newer alebrijes, low plants, furniture) stay pool-only, exactly as before.

## 5. What the player sees

**Day zero, a fresh game.** At the first check (the first achievements tick, a few seconds in) the Birthday occasion for year 0 is reached (day 0 means `hours >= 0`), fires, and queues its two items for 2 game hours later (one real minute). Nothing is announced at the start, so the first minute is a normal first minute. About a minute in, the usual line appears:

```
A PACKAGE HAS ARRIVED.
```

The box sits by the front door (as every package does today). Opening it (E) is the one new bit of text: a short line first, then the usual lines, one page each:

```
IT IS YOUR BIRTHDAY. NOBODY MADE A BIG DEAL OF IT.
THERE WAS A BOX, THOUGH.
OPENED: ROBIN PRINT
OPENED: CONCERT POSTER
```

(Wording is a draft for the text pass, issue 037, in the game's deadpan voice. All caps like every dialog line.)

**The first occasions after that.** Day 10, First Snow: a package arrives, and opening it says:

```
IT SNOWED. SOMEONE SENT SOMETHING WARM.
OPENED: PAJAMAS
```

Day 19, Friend's Visit: `A FRIEND CAME BY. THEY LEFT SOMETHING ON THE COUNTER.` then `OPENED: FRENCH PRESS`. Day 29, Move-In Anniversary: `IT HAS BEEN A WHILE SINCE YOU MOVED IN. SOMEONE NOTICED.` then `OPENED: STRIPED RUG`. Day 38, First Warm Day: `THE WINDOWS ARE OPEN. A BOX CAME.` then `OPENED: PAMPAS PLUMES`. On day 48 it is the birthday again: `IT IS YOUR BIRTHDAY AGAIN. THERE IS A BOX.` and the next two items of the Birthday list you do not own. Between occasions the pool still works from game day 2 on, so a fresh game is not empty.

If the player is standing on the package's tile at arrival, the box waits (`canArrive`), as today. The package waits at the door until opened; it never expires.

## 6. How it respects quiet collecting

- **No scarcity, no pressure, no grade.** An occasion is a present, not a goal. There is nothing to do to earn it, and nothing is shown that counts items or occasions.
- **Nothing missable forever.** An occasion fires when its game day is reached; the game clock only moves forward and the player cannot skip a day without reaching it. If the player is away, the package waits. An item an occasion would give that the player has already bought from an ad is simply skipped; the occasion gives the next one on its list, so nothing is wasted either. An occasion whose list is empty gives nothing and does not retry.
- **No calendar nagging.** No date, year or "next occasion" appears anywhere: no HUD, no list, no hint, no countdown. The only trace is one sentence when the box is opened, and the occasion name appears nowhere else. A player may never know there is a year.
- **Not a schedule you can read.** The occasion names are in the opening line only, so the player learns the rhythm by living it, if at all.
- **No loss.** Nothing is taken, replaced, or reset by an occasion.

## 7. Existing saves

- **Items already owned stay owned.** The decor store is untouched.
- **Checkpoints already fired stay fired.** The save's `fired` list (up to `DELIVERIES.maxFired` = 200 ids) keeps every old `gift-day-*` id; retired checkpoints are no longer in the list, so their ids just sit unused. Nothing reads or removes them.
- **Old checkpoints not yet reached** (for example a save at day 30 that never reached day 33): with d6's default they are retired, and their items are on occasion lists instead (section 4). If d6 is answered "no" (keep the old days running for saves that already started), a save's old unfired checkpoints keep firing as today, so those players see both sources for a while; the caught-up rule then applies only to occasions, and an item an old checkpoint delivers is skipped by the occasion lists as owned or queued. That costs a flag on the save ("started under the old schedule") and a longer tail, which is why retiring is the default. The player loses nothing: every item is still reachable through the pool and still arrives by its occasion. It arrives slower, which is the point.
- **A save that is already far along** (say day 83, with `hours = 1992`): the new occasion ids are new, so without a rule every occasion since day 0 would fire at once. The rule: only the **latest reached** occasion that has not fired is delivered; every earlier reached one is marked fired without giving anything (a "caught up" pass). So at the first check after the update the player gets one box right away (the latest occasion already passed, here the Move-In Anniversary of day 29 in year 1, which is day 77), never a pile, and then follows the normal rhythm. Because lists give "the next ones you do not own", and an old-build player already owns about 20 to 40 of these items, their lists are mostly shorter, which is correct.
- **The queue and `canArrive`** are unchanged. A save made mid-delivery keeps its pending and waiting items (`parseDeliveries`).
- **The new occasion ids** are of the form `occasion-<name>-<year>` (for example `occasion-birthday-0`). At five a year they add 5 ids per game year; with the 46 old ids in a save, the 200 cap lasts about 30 years of play. If it ever fills, the check already stops (`maxFired`), which is quiet. A later issue could prune by year; not needed now.
- **A player who goes back** (resets progress from the achievements list) starts at year 0 with the birthday box, as a fresh game does.
- **Dev:** `?days=N` skips N game days, so `?days=48` shows the second birthday.

## 8. Data model and what to change (for the build)

One new, small data file (for example `src/game/occasions.ts`) next to `delivery-checkpoints.ts`, kept as data so Marc can edit it with no engine change:

```ts
export const YEAR_DAYS = 48;
export const OCCASIONS = [
  { id: "birthday", day: 0, count: 2, line: "IT IS YOUR BIRTHDAY. NOBODY MADE A BIG DEAL OF IT.", items: ["art-robin", ...] },
  { id: "first-snow", day: 10, count: 1, line: "...", items: ["outfit-pajamas", ...] },
  ...
];
```

`Deliveries.check` (or a sibling, `checkOccasions`) computes `year = floor(days / YEAR_DAYS)` and `dayInYear = days % YEAR_DAYS`, finds the latest reached occasion instance `occasion-<id>-<year>` not fired, marks all earlier unfired instances fired, and for the latest delivers its first `count` unowned items (using the same `deliver`, so an owned or queued item is skipped, a full queue retries later as today). The opening line needs one new thing: a package that came from an occasion carries a line to say first. Today a waiting package is only a list of item ids (`waitingIds: string[]`), `onArrive` and `open()` return ids only, and `parseDeliveries` drops any field it does not know, so the line would be lost before `collectDeliveries` (`game.ts`) could say it. The build therefore stores the occasion id next to the item on both the pending and the waiting entry (an optional `occasion` field in `DeliverySave`, read tolerantly: a save without it loads as before), and `open()` returns it so `collectDeliveries` can say the occasion's line once, before the OPENED lines. The line's text is looked up from `OCCASIONS` by id, so it is not saved. `Milestone` and `check` stay (the achievement gifts still use them). **The 46 day checkpoints are not deleted: the list stays as ordering data** (it is what `encounter-ladder.ts` says the ladder starts from, and many tests read it), but the day entries are marked retired and no longer fired (a `retired: true` flag that `check` skips, or move them to a `GIFT_ORDER` export; the build picks one). Fallout to size honestly: 14 test files import `CHECKPOINTS` (among them `decor-worn.test.ts` and `encounter-ladder.test.ts`, which read the day order, and `encounter-draw.test.ts`, which asserts at least 34 checkpoints and no repeated item), `deliveries.test.ts` and `checkpoints-stage-a.test.ts` count and fire the gifts, and `src/game/sync/gen.ts` uses the ids. With the ordering-data approach most of these keep passing; the tests that fire day gifts are rewritten for occasions.

## 9. Staged build plan

| Stage | What | Size |
|---|---|---|
| A | `occasions.ts` data: the five occasions, their lists, year length; a test that every item exists, none repeats across lists, and the 43 plus 3 achievements cover all 46 old items. | small (S) |
| B | `Deliveries`: occasion instances, the caught-up rule, the occasion id carried on pending and waiting entries and returned by `open()` (save field, tolerant load); retire (not delete) the day checkpoints, keep the achievement ones; rewrite the tests that fire day gifts and check the other 12 that import `CHECKPOINTS` and `sync/gen.ts`. | large (L) |
| C | Opening line: say the occasion's line before the OPENED lines (`collectDeliveries` in `game.ts`), one page; text pass for the six lines (issue 037). | small (S) |
| D | Docs: `decor.md` and `random-encounters.md` get a short "What issue N built" pointing here; `?days=48` check in the dev server. | small (S) |

Stages A and B can be one issue; C and D another. Each stage can merge to main on its own without breaking a game (until B lands, the day checkpoints still run). Stage B is the only one that changes what a player gets; ship it only with the lists from A.

## 10. Open decisions (also in the issue file, d1 to d6, in the order Marc should answer them)

1. **d1, the occasions.** Default: five (birthday, First Snow, Friend's Visit, Move-In Anniversary, First Warm Day). Alternative: four, or other names.
2. **d2, any real holiday by name?** Default: none.
3. **d3, game year length.** Default 48 game days (about 8 hours of play). Alternatives 36 or 60.
4. **d4, gifts per occasion.** Default: birthday 2 items, the others 1 (six a year). Alternatives: 3 and 2, or one each.
5. **d5, the three achievement gifts.** Default: keep as they are.
6. **d6, retire the day checkpoints for everyone.** Default: yes.

## 11. Not built, not decided

Occasion-specific art or a card (the note is a line of text only); occasions that react to what you did that year; changing the pool's rate (ENCOUNTERS), which is the other source and is left alone; a settings switch to turn occasions off.
