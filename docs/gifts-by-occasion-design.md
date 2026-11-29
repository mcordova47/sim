# Gifts by occasion (design note, issue 208)

Status: design only, no code changed. Marc (2026-11-28): the gifts arrive too quickly. He wants far fewer: **one gift about once a month** (12 in a 365-day game year, one about every 30 game days), with day zero the player's birthday, the two solstices and the two equinoxes among the twelve, and the birthday month April. **Random encounters stay exactly as they are and remain the main way items arrive.** All eight decisions (d1 to d8) are answered in `issues/208-gifts-by-occasion.md` on main; this note records them (section 12).

This note is self-contained. Related reading: `docs/decor.md` ("What stage 3a built", the checkpoints), `docs/random-encounters.md` (sections 3 and 16), `src/game/delivery-checkpoints.ts`, `src/game/deliveries.ts`, `src/game/encounter-ladder.ts`.

## 1. Where things stand (measured from the code)

**How gifts work today.** `CHECKPOINTS` in `src/game/delivery-checkpoints.ts` is a list of milestones. Each names an item and a trigger: a game day (`stat: "days"`, `atLeast: N`) or an achievement. The first time the number is reached, `Deliveries.check` (`deliveries.ts`) marks the milestone fired in the save and queues the item to arrive `delayHours` (always 2) game hours later; a package appears at the door ("A PACKAGE HAS ARRIVED."), and opening it (E) adds the item and says "OPENED: NAME". An item you already own gives nothing, and the milestone still counts as fired.

**Game time, measured.**
- The clock runs `CLOCK.minutesPerSecond` = 2 game minutes per real second (`config.ts`), so **one game day (24 game hours) is 12 real minutes** of play. A game hour is 30 seconds.
- Sleeping skips game hours: you wake at least `SLEEP_WAKE.atLeast` = 7 hours later and never before 06:30, and the sleep sequence itself takes `fall 2 + asleep 5 + wake 2` = 9 real seconds. A day with a normal night's sleep is about 17 awake hours, **about 9 real minutes**. The delivery clock counts the skipped hours too (`State.onClockSkip` calls `deliveries.advance`). So a game day is **9 to 12 real minutes**, depending on how much you sleep.
- The delivery clock is a running total of game hours, `hours`, saved with the game. The checkpoint "day" is `hours / 24` (`achievements/feature.ts`, the `check` call). A fresh game has `hours = 0` and the clock starts at 08:00 (`state-vars.ts`), so **day N is reached 24 x N game hours after the game began, not at midnight**. Day 0 is the first morning.
- A day gift arrives 2 game hours (one real minute) after its day is reached.
- There is no calendar and no year in the game today. A "game year" is new, and only exists as a number of game days.

**How fast gifts arrive today.** 46 gift checkpoints (not the roughly 100 the issue estimated; the list in section 5 is complete): 43 day gifts on days 1 to 108 and 3 achievement gifts. Days 1 to 16 are every 2 or 3 days; the rest every 3 days; the last on day 108. That is about **one gift every 20 to 30 real minutes**, and all 46 are done by day 108 (about 18 real hours).

**The encounter pool, which does not change.** The ad encounters (`ENCOUNTERS` in `config.ts`, docs/random-encounters.md sections 4 and 16) roll after a completed doomscroll or Answer emails: 22 percent per completion, a 3-game-hour cooldown (90 real seconds), at most 2 a day, and none before game day 2 (`firstDay`). An ad sells one of the next 5 items along the ladder (`encounter-ladder.ts`, `LADDER`) that you do not own, or a repeat of something you own; buying can fail (1 in 10 for easy items, 1 in 5 normal, 2 in 5 hard). All 46 gift items are in `LADDER` (checked against every item the checkpoints name), plus many items that never had a checkpoint (other rugs, famous paintings, the newer alebrijes, low plants, furniture). The window slides by what you **own**, not by game day, so it does not depend on the gift schedule: take gifts away and the ladder simply yields those items to the ads.

## 2. The proposal in one paragraph

A **game year is 365 game days** laid out like a real year of twelve months (no leap day), and **day zero is the player's birthday, 13 April**. Each month has one gift: April's is the birthday, the four months that hold a sky day (March, June, September, December) give the gift on the equinox or solstice, and the other seven months each give a plain box on the 20th. That is **12 gifts a year, one about every 30 game days, which at 9 to 12 real minutes a game day is one every 4.5 to 6 hours of play** (a gap can be 3.6 to 7.4 hours because the sky days and the birthday fix some dates), and a **year is roughly 55 to 73 hours of play**. Today's 46 gifts arrive in 18 hours. **Random encounters are untouched** and are how most items arrive; the monthly gift is a quiet present on top. Each occasion has a themed list (the seven plain boxes share one) and gives the first item on it that you do not own. All 43 non-achievement gift items are on a list, so none is dropped. **The calendar is design scaffolding only: no month, date or year is ever shown in the game** (section 8).

## 3. The year as a calendar (decisions d1, d3, d7, d8)

Day numbers count from the first morning (day 0 = 13 April). Real months, 365 days, February has 28. The sky days are on their usual dates (about 20 March, 21 June, 22 September, 21 December). The seven plain boxes fall on the 20th of their month. *Why the 20th for the plain boxes:* it makes every gap between neighbours 28 to 37 days, except the last (24 days, from the spring equinox to the next birthday).

"Real time" is the day number times 9 to 12 minutes (the first time you reach it, a year-1 hour count).

| Month | Day | Date | Occasion | Its list | Gap from the last | Real time of play |
|---|---|---|---|---|---|---|
| April | 0 | 13 Apr | **Birthday** | Birthday |  | the first minute |
| May | 37 | 20 May | plain box 1 | Monthly box | 37 | 5.5 to 7.4 h |
| June | 69 | 21 Jun | **Summer solstice** | Summer solstice | 32 | 10.3 to 13.8 h |
| July | 98 | 20 Jul | plain box 2 | Monthly box | 29 | 14.7 to 19.6 h |
| August | 129 | 20 Aug | plain box 3 | Monthly box | 31 | 19.4 to 25.8 h |
| September | 162 | 22 Sep | **Autumn equinox** | Autumn equinox | 33 | 24.3 to 32.4 h |
| October | 190 | 20 Oct | plain box 4 | Monthly box | 28 | 28.5 to 38 h |
| November | 221 | 20 Nov | plain box 5 | Monthly box | 31 | 33.1 to 44.2 h |
| December | 252 | 21 Dec | **Winter solstice** | Winter solstice | 31 | 37.8 to 50.4 h |
| January | 282 | 20 Jan | plain box 6 | Monthly box | 30 | 42.3 to 56.4 h |
| February | 313 | 20 Feb | plain box 7 | Monthly box | 31 | 47 to 62.6 h |
| March | 341 | 20 Mar | **Spring equinox** | Spring equinox | 28 | 51.1 to 68.2 h |
| (next April) | 365 | 13 Apr | Birthday again | Birthday | 24 | 54.8 to 73 h |

(I checked the day numbers with a date calculation: 13 April of one year to 13 April of the next, with no leap day, is 365 days.) Year 2 repeats the same days plus 365 (the next spring equinox is day 706). The first gift after the birthday arrives a good five and a half to seven and a half hours in, and the first five gifts come in the first 19 to 26 hours.

**The seven plain boxes (decision d7, answered by Marc).** Each plain box reads as a package **from someone generic**: a relation, never a name, and never a remark about the player's family (the game does not know who the player has). The five senders are **mom, brother, sister, a friend and a partner**, and the sender changes from box to box in a **fixed order**: the plain boxes of the whole game are counted 0, 1, 2, ... (box 1 to 7 of year 0 are 0 to 6, box 1 of year 1 is 7, and so on) and box number n is from sender `n mod 5` in the order mom, brother, sister, friend, partner. So year 0 runs mom, brother, sister, friend, partner, mom, brother; year 1 picks up at sister, and the senders shift each year, so no box is tied to a month. Nothing says a month, and the line is the sender and nothing else. Reason: it is quiet and plain, carries no calendar into the world, and gives the boxes a little warmth without a story to follow.

**Other year lengths** are not an option now (d3 is 365). If the birthday date (d8) changes, only the day numbers shift; the lists and the 20th-of-the-month rule stay.

## 4. How many gifts, and the lists

Each occasion gives **one item** (d4, answered; 12 a year). Each list is read in order, "the first item you do not own". (d4 chose one item each; the alternative, the birthday two items, was not taken.)

How long the lists last at one item per occasion (the plain boxes share one list and use it seven times a year): Birthday 8 items (8 years), Spring equinox 7, Summer solstice 6, Autumn equinox 3, Winter solstice 6, Monthly box 13 (a bit under 2 years). When a list is empty (you own everything on it, for example from ads), that occasion gives nothing, quietly, and does not retry. The autumn list is the shortest because there are only three harvest-ish things to give; items added later join a list (there is no cap), and the occasion is calm to leave empty.

## 5. How the 46 existing checkpoints map

Rule (d6): **every day-based checkpoint is retired** (stops firing; its `gift-day-N` id stays in saves, see section 9), and its item moves onto an occasion list. **All the items stay reachable through the encounter pool**, which is unchanged (checked: every item below is in `LADDER`). So the answer to "which stay as gifts, which move to the pool" is: **43 of the old day gifts become occasion gifts (on a list, reached in order, one per occasion), and in practice the lists are long enough that most of those 43 are met through the pool first**; the three achievement gifts stay as they are (d5); nothing becomes browse-only, nothing is removed, and nothing you own is lost. The items that never had a checkpoint (the other eight rugs, famous paintings, the thirteen newer alebrijes, low plants, furniture) stay pool-only, as before.

| Old checkpoint id | Old trigger | Item | New home (position in its list) |
|---|---|---|---|
| gift-day-1 | day 1 | art-robin | Birthday 1 |
| gift-day-3 | day 3 | art-concert-poster | Birthday 2 |
| gift-day-5 | day 5 | lamp-warm | Winter solstice 1 |
| gift-green-thumb | achievement plant-3 | plant-dried | stays an achievement gift (d5) |
| gift-day-8 | day 8 | art-snow-wagon | Birthday 3 |
| gift-day-10 | day 10 | lamp-stool-lamp | Winter solstice 3 |
| gift-desk-job | achievement desk-all | art-serenity-now | stays an achievement gift (d5) |
| gift-day-13 | day 13 | art-canoes | Birthday 4 |
| gift-record-keeper | achievement records-all | lamp-candle | stays an achievement gift (d5) |
| gift-day-16 | day 16 | art-great-wave | Birthday 8 |
| gift-day-21 | day 21 | plant-pothos | Spring equinox 1 |
| gift-day-24 | day 24 | plant-pampas | Spring equinox 5 |
| gift-day-27 | day 27 | plant-monstera | Spring equinox 3 |
| gift-day-30 | day 30 | plant-lavender | Spring equinox 4 |
| gift-day-33 | day 33 | plant-spider | Spring equinox 2 |
| gift-day-36 | day 36 | plant-eucalyptus | Spring equinox 6 |
| gift-day-39 | day 39 | outfit-casual | Summer solstice 1 |
| gift-day-42 | day 42 | outfit-out | Summer solstice 2 |
| gift-day-45 | day 45 | outfit-pajamas | Winter solstice 2 |
| gift-day-48 | day 48 | outfit-casual-cardigan | Autumn equinox 1 |
| gift-day-51 | day 51 | outfit-casual-hoodie | Autumn equinox 2 |
| gift-day-54 | day 54 | outfit-casual-denim-jacket | Summer solstice 3 |
| gift-day-57 | day 57 | outfit-out-jacket-scarf | Autumn equinox 3 |
| gift-day-60 | day 60 | outfit-out-button-up | Summer solstice 4 |
| gift-day-63 | day 63 | outfit-out-blazer | Summer solstice 5 |
| gift-day-66 | day 66 | outfit-out-peacoat | Winter solstice 5 |
| gift-day-69 | day 69 | outfit-pajamas-striped | Winter solstice 4 |
| gift-day-72 | day 72 | outfit-pajamas-robe | Winter solstice 6 |
| gift-day-81 | day 81 | trinket-alebrije | Birthday 5 |
| gift-day-84 | day 84 | trinket-telescope | Monthly box 2 |
| gift-day-87 | day 87 | trinket-finger-skateboard | Monthly box 5 |
| gift-day-90 | day 90 | trinket-goose-egg | Monthly box 8 |
| gift-day-93 | day 93 | trinket-worry-doll | Birthday 6 |
| gift-day-96 | day 96 | trinket-raccoon-can | Monthly box 11 |
| gift-day-99 | day 99 | instrument-harmonica | Monthly box 3 |
| gift-day-102 | day 102 | instrument-kalimba | Monthly box 6 |
| gift-day-105 | day 105 | instrument-jaw-harp | Monthly box 9 |
| gift-day-108 | day 108 | trinket-alebrije-cat | Birthday 7 |
| gift-day-75 | day 75 | rug-striped | Summer solstice 6 |
| gift-day-78 | day 78 | rug-bed-field | Spring equinox 7 |
| gift-day-85 | day 85 | coffee-french-press | Monthly box 1 |
| gift-day-88 | day 88 | coffee-drip-machine | Monthly box 4 |
| gift-day-91 | day 91 | coffee-pod-machine | Monthly box 7 |
| gift-day-94 | day 94 | coffee-percolator | Monthly box 10 |
| gift-day-97 | day 97 | coffee-moka-pot | Monthly box 12 |
| gift-day-100 | day 100 | coffee-briki | Monthly box 13 |

That is all 46 lines of `CHECKPOINTS` (10 first-ten, 6 plants, 12 outfits, 2 rugs, 10 trinkets and instruments, 6 coffee gear). The six lists the table reads (positions are the order in each list):

- **Birthday (8), personal: Marc's own prints and small things someone who knows you might give:** art-robin, art-concert-poster, art-snow-wagon, art-canoes, trinket-alebrije, trinket-worry-doll, trinket-alebrije-cat, art-great-wave.
- **Monthly box (13), everyday: coffee gear, small instruments and trinkets, shared by the seven plain boxes (each gives the next one you do not own):** coffee-french-press, trinket-telescope, instrument-harmonica, coffee-drip-machine, trinket-finger-skateboard, instrument-kalimba, coffee-pod-machine, trinket-goose-egg, instrument-jaw-harp, coffee-percolator, trinket-raccoon-can, coffee-moka-pot, coffee-briki.
- **Spring equinox (7), plants and flowers:** plant-pothos, plant-spider, plant-monstera, plant-lavender, plant-pampas, plant-eucalyptus, rug-bed-field.
- **Summer solstice (6), light clothes:** outfit-casual, outfit-out, outfit-casual-denim-jacket, outfit-out-button-up, outfit-out-blazer, rug-striped.
- **Autumn equinox (3), harvest-ish and warm: cardigans, hoodie, scarf jacket:** outfit-casual-cardigan, outfit-casual-hoodie, outfit-out-jacket-scarf.
- **Winter solstice (6), lamps and warm things:** lamp-warm, outfit-pajamas, lamp-stool-lamp, outfit-pajamas-striped, outfit-out-peacoat, outfit-pajamas-robe.

8 + 13 + 7 + 6 + 3 + 6 = 43, plus the 3 achievement gifts = 46. (The candle, the third lamp, is the Record Keeper's achievement gift, so the winter list has no candle.)

## 6. The early game: enough to be nice?

A fresh game's first hours rest on the starting set, the day-zero box, the first few occasions and the encounters. I checked each against the code and **propose no change; nothing needs building for it.**

- **The starting set.** The room ships furnished: the starting items are owned from the first run (`decor-data.ts`, "the starting set", with the plants, paintings and the empty pots), so the first minutes look like the apartment does today.
- **The birthday box on day zero.** The Robin print (Marc's own) arrives about a minute in. It covers the first two game days (about 18 to 24 real minutes), when no encounter can happen yet (`ENCOUNTERS.firstDay` = 2).
- **The encounters, from game day 2.** They follow what you do (a doomscroll or Answer emails): 22 percent per eligible completion, at most 2 a game day, a 90-second cooldown. The upper bound is about 10 to 13 offers per real hour; the real rate is lower (the 22 percent roll, repeats once you own things, failed buys). The window is the next 5 items you lack along the ladder, and the ladder starts with the same paintings, lamps and plant the first gifts were (`art-robin`, the poster, the warm lamp, dried flowers, the snow wagon), with the easy ones failing only 1 time in 10. Because the window slides by what you own, **dropping the early day gifts leaves no hole**: the ads fill it.
- **The gifts in the first day or so of play:** the birthday box, then a plain box at 5.5 to 7.4 hours (the French press, an easy and welcome thing), then the summer solstice at 10.4 to 13.8 hours, and so on, plus the three achievement gifts when you earn them. That is a steady, unhurried trickle, not an empty stretch.

What to watch in play, not build now: a player who never does the two tasks that trigger encounters (doomscroll, Answer emails) sees only the monthly gift for a long time. That is consistent with "once a month". If Marc finds it too quiet after trying it, the cheap lever is a second item on the birthday (a change to d4), not a change to the encounters.

## 7. What the player sees

**Day zero, the birthday.** At the first check (the achievements tick, a few seconds in) the birthday of year 0 is reached (`hours >= 0`), fires, and queues its item for 2 game hours later (one real minute). Nothing is announced at the start. About a minute in, the usual line appears:

```
A PACKAGE HAS ARRIVED.
```

The box sits by the front door (as every package does today). Opening it (E) shows one new line first, then the usual one:

```
IT IS YOUR BIRTHDAY. NOBODY MADE A BIG DEAL OF IT.
THERE WAS A BOX, THOUGH.
OPENED: ROBIN PRINT
```

(Wording is a draft for the text pass, issue 037, in the game's deadpan voice; all caps like every dialog line.) The next birthday, on day 365, says `IT IS YOUR BIRTHDAY AGAIN. THERE IS A BOX.` and gives the next Birthday item you do not own.

**A plain box, May (day 37).** A package arrives a minute after the day starts. Opening it (the first plain box of the game is from mom in the fixed order):

```
A PACKAGE FROM YOUR MOM.
OPENED: FRENCH PRESS
```

The other senders read `A PACKAGE FROM YOUR BROTHER.`, `A PACKAGE FROM YOUR SISTER.`, `A PACKAGE FROM A FRIEND.` and `A PACKAGE FROM YOUR PARTNER.` (drafts for the text pass). The line says nothing more: no comment on the gift or the sender, so it fits any player.

**A sky day, the summer solstice (day 69).**

```
THE LONGEST DAY. SOMEONE SENT SOMETHING LIGHT.
OPENED: CASUAL OUTFIT
```

The other three, as drafts: spring equinox `THE DAY AND THE NIGHT CAME OUT EVEN. SOMEONE SENT A PLANT.`; autumn equinox `THE DAYS ARE GETTING SHORTER. SOMEONE SENT SOMETHING WARM.`; winter solstice `THE LONGEST NIGHT. SOMEONE SENT A LIGHT.` Every box is a package like any other: it waits at the door until opened and never expires; if the player is standing on the box's tile it waits (`canArrive`), as today.

Between occasions the pool works from game day 2 on, exactly as it does now.

## 8. How it respects quiet collecting

- **No scarcity, no pressure, no grade.** An occasion is a present, not a goal; nothing is done to earn it, and nothing counts or shows items or occasions.
- **Nothing missable forever.** An occasion fires when its game day is reached; the clock only moves forward, and a skipped day is still reached. An absent player finds the package waiting. An item an occasion would give that the player already has (for example bought from an ad) is skipped and the next on the list is given, so nothing is wasted.
- **No calendar nagging.** The calendar of section 3 lives only in this note and in the data file. **No month, date, year, season name, "next occasion" or countdown is ever shown** (HUD, list, hint or menu). The only trace is one sentence when a box is opened, and the plain boxes name only a sender, never a month. A player may never learn there is a year. **The one exception (issue 211, Marc's answer): the pause screen's header says `DAY n`**, the plain game day counted from day zero (the same `floor(hours / 24)` of the delivery clock that picks the occasion), read-only, with no date, year, countdown or "days until". It sits after the count in the list's header (the first page of the pause menu, which every other page returns to), on the keyboard and touch layouts alike, and is drawn from the clock, so nothing new is saved.
- **Not a reason to wait.** An ad can sell any of these items at any time, so no one has to wait for an occasion to get something.
- **No loss.** Nothing is taken, replaced or reset by an occasion.

## 9. Existing saves

- **Items already owned stay owned.** The decor store is untouched.
- **Checkpoints already fired stay fired.** The save's `fired` list keeps every old `gift-day-*` id; retired checkpoints are no longer in the list, so their ids just sit unused. Nothing reads or removes them.
- **Old checkpoints not yet reached** (for example a save at day 30 that never reached day 33): with d6's default they are retired, and their items are on occasion lists and in the ladder instead. The player loses nothing: every item is still reachable through the pool, which keeps working as it does now. If d6 is answered "no" (keep the old days running for saves that already started), a save's old unfired checkpoints keep firing as today, so those players see both sources for a while; an item an old checkpoint delivers is skipped by the occasion lists as owned or queued. That costs a flag on the save ("started under the old schedule") and a longer tail, which is why retiring is the default.
- **A save already past some occasions** (say day 83, `hours = 1992`): the occasion ids are new, so without a rule every occasion since day 0 would fire at once. The rule: only the **latest reached** occasion that has not fired is delivered; every earlier reached one is marked fired without giving anything (a "caught up" pass). So at the first check after the update a day-83 save gets one box right away (the summer solstice of day 69), never a pile, then the normal rhythm. A save at day 40 gets the May plain box (day 37) right away.
- **The queue and `canArrive`** are unchanged. A save made mid-delivery keeps its pending and waiting items (`parseDeliveries`).
- **The new occasion ids** are of the form `occasion-<name>-<year>` (for example `occasion-birthday-0`, `occasion-box-1-0`, `occasion-summer-solstice-0`). At twelve a year, the 200-id cap on the `fired` list (`DELIVERIES.maxFired`; 46 old ids already in a save) lasts (200 - 46) / 12, about 12.8 game years, roughly 700 to 940 hours of play. When it is full the check stops quietly (`check` breaks at the cap), so a very long game would simply stop getting occasion gifts. That is far away, but a build can prune ids of years long past (a past year's ids can never fire again) at no cost: stage B should do it.
- **A player who resets progress** (from the achievements list) starts at year 0 with the birthday box, like a fresh game.
- **Dev:** `?days=N` skips N game days: `?days=37` shows the first plain box, `?days=69` the summer solstice, `?days=365` the second birthday.

## 10. Data model and what to change (for the build)

One new, small data file (for example `src/game/occasions.ts`) next to `delivery-checkpoints.ts`, kept as data so Marc can edit it with no engine change:

```ts
export const YEAR_DAYS = 365;
export const OCCASIONS = [
  { id: "birthday", day: 0, count: 1, list: "birthday", line: "IT IS YOUR BIRTHDAY. NOBODY MADE A BIG DEAL OF IT." },
  { id: "box-1", day: 37, count: 1, list: "monthly", sender: true },  // line is "A PACKAGE FROM <sender>.", sender chosen by the running box count
  { id: "summer-solstice", day: 69, count: 1, list: "summer", line: "THE LONGEST DAY. SOMEONE SENT SOMETHING LIGHT." },
  // ... days 98, 129, 162, 190, 221, 252, 282, 313, 341 as in the table of section 3
];
export const LISTS = { birthday: ["art-robin", ...], monthly: ["coffee-french-press", ...], ... };
```

`Deliveries.check` (or a sibling, `checkOccasions`) computes `year = floor(days / YEAR_DAYS)` and `dayInYear = days % YEAR_DAYS`, finds the latest reached occasion instance `occasion-<id>-<year>` not fired, marks all earlier unfired instances fired, and for the latest delivers its first `count` unowned items from its list (using the same `deliver`, so an owned or queued item is skipped and a full queue retries later as today). The opening line needs one new thing: a package that came from an occasion carries a line to say first. Today a waiting package is only a list of item ids (`waitingIds: string[]`), `onArrive` and `open()` return ids only, and `parseDeliveries` drops any field it does not know, so the line would be lost before `collectDeliveries` (`game.ts`) could say it. The build therefore stores the occasion id next to the item on both the pending and the waiting entry (an optional `occasion` field in `DeliverySave`, read tolerantly: a save without it loads as before), and `open()` returns it so `collectDeliveries` can say the occasion's line once, before the OPENED lines. The line's text is looked up from `OCCASIONS` by id, so it is not saved.

`Milestone` and `check` stay (the achievement gifts still use them). **The 46 day checkpoints are not deleted: the list stays as ordering data** (the ladder's comment says it starts from it, and many tests read it), but the day entries are marked retired and no longer fired (a `retired: true` flag that `check` skips, or move them to a `GIFT_ORDER` export; the build picks one). Fallout to size honestly: 14 test files import `CHECKPOINTS` (among them `decor-worn.test.ts` and `encounter-ladder.test.ts`, which read the day order, and `encounter-draw.test.ts`, which asserts at least 34 checkpoints and no repeated item), `deliveries.test.ts` and `checkpoints-stage-a.test.ts` count and fire the gifts, and `src/game/sync/gen.ts` uses the ids. With the ordering-data approach most of these keep passing; the tests that fire day gifts are rewritten for occasions. The docs `decor.md` (stage 3a) and `random-encounters.md` (sections 2 and 3, which describe the gift trickle) get a short pointer here.

## 11. Staged build plan

| Stage | What | Size |
|---|---|---|
| A | `occasions.ts` data: the twelve occasions, the six lists, year length; a test that every item exists, none repeats across lists, the 43 plus 3 achievements cover all 46 old items, and the day numbers match the calendar (13 April to 13 April is 365 days). | small (S) |
| B | `Deliveries`: occasion instances, the caught-up rule, pruning of past years' ids, the occasion id carried on pending and waiting entries and returned by `open()` (save field, tolerant load); retire (not delete) the day checkpoints, keep the achievement ones; rewrite the tests that fire day gifts and check the other 12 that import `CHECKPOINTS` and `sync/gen.ts`. | large (L) |
| C | Opening line: say the occasion's line before the OPENED lines (`collectDeliveries` in `game.ts`), one page; text pass for the lines (issue 037). | small (S) |
| D | Docs pointers; check `?days=37`, `?days=69` and `?days=365` in the dev server. | small (S) |

Stages A and B can be one issue; C and D another. Each stage can merge to main without breaking a game (until B lands, the day checkpoints still run). Stage B is the only one that changes what a player gets.

## 12. Decisions (all answered on main)

- **d1:** gifts about once a month (12 in a 365-day year); the birthday and the two solstices and two equinoxes are among them; random encounters unchanged. **d2:** no real holiday by name. **d3:** 365 game days.
- **d4:** one item each, twelve a year.
- **d5:** keep the three achievement gifts as they are.
- **d6:** retire the day checkpoints for everyone (see main's issue file for its status; the note assumes yes, which is the recommended default).
- **d7:** the seven plain boxes read as a package from a generic relation (mom, brother, sister, a friend, a partner), the sender changing in a fixed order (section 3).
- **d8:** day zero is 13 April.

## 13. Not built, not decided

Occasion-specific art or a card (a line of text only); occasions that react to what you did that year; changing the pool's rate (`ENCOUNTERS`), which is left exactly as it is; a settings switch to turn occasions off; showing the date anywhere.
