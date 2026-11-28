# Gifts by occasion (design note, issue 208)

Status: design only, no code changed. Marc (2026-11-28): the gifts arrive too quickly. He wants them very rare and tied to occasions: the two solstices, the two equinoxes and the player's birthday (day zero), in a game year of 365 game days, about five gifts a year. **Random encounters stay exactly as they are and remain the main way items arrive.** Open decisions are in `issues/208-gifts-by-occasion.md` (d1 and d3 are answered; d2 and d4 to d6 are open, each with a recommended default). This note builds on the defaults and says what changes if an answer differs.

This note is self-contained. Related reading: `docs/decor.md` ("What stage 3a built", the checkpoints), `docs/random-encounters.md` (sections 3 and 16), `src/game/delivery-checkpoints.ts`, `src/game/deliveries.ts`, `src/game/encounter-ladder.ts`.

## 1. Where things stand (measured from the code)

**How gifts work today.** `CHECKPOINTS` in `src/game/delivery-checkpoints.ts` is a list of milestones. Each names an item and a trigger: a game day (`stat: "days"`, `atLeast: N`) or an achievement. The first time the number is reached, `Deliveries.check` (`deliveries.ts`) marks the milestone fired in the save and queues the item to arrive `delayHours` (always 2) game hours later; a package appears at the door ("A PACKAGE HAS ARRIVED."), and opening it (E) adds the item and says "OPENED: NAME". An item you already own gives nothing, and the milestone still counts as fired.

**Game time, measured.**
- The clock runs `CLOCK.minutesPerSecond` = 2 game minutes per real second (`config.ts`), so **one game day (24 game hours) is 12 real minutes** of play. A game hour is 30 seconds.
- Sleeping skips game hours: you wake at least `SLEEP_WAKE.atLeast` = 7 hours later and never before 06:30, and the sleep sequence itself takes `fall 2 + asleep 5 + wake 2` = 9 real seconds. A day with a normal night's sleep is about 17 awake hours, **about 9 real minutes**. The delivery clock counts the skipped hours too (`State.onClockSkip` calls `deliveries.advance`). So a game day is **9 to 12 real minutes**, depending on how much you sleep.
- The delivery clock is a running total of game hours, `hours`, saved with the game. The checkpoint "day" is `hours / 24` (`achievements/feature.ts`, the `check` call). A fresh game has `hours = 0` and the clock starts at 08:00 (`state-vars.ts`), so **day N is reached 24 x N game hours after the game began, not at midnight**. Day 0 is the first morning.
- A day gift arrives 2 game hours (one real minute) after its day is reached.
- There is no calendar and no year in the game today. A "game year" is new, and only exists as a number of game days.

**How fast gifts arrive today.** 46 gift checkpoints (not the roughly 100 the issue estimated; the list in section 4 is complete): 43 day gifts on days 1 to 108 and 3 achievement gifts. Days 1 to 16 are every 2 or 3 days; the rest every 3 days; the last on day 108. That is about **one gift every 20 to 30 real minutes**, and all 46 are done by day 108 (about 18 real hours).

**The encounter pool, which does not change.** The ad encounters (`ENCOUNTERS` in `config.ts`, docs/random-encounters.md sections 4 and 16) roll after a completed doomscroll or Answer emails: 22 percent per completion, a 3-game-hour cooldown (90 real seconds), at most 2 a day, and none before game day 2 (`firstDay`). An ad sells one of the next 5 items along the ladder (`encounter-ladder.ts`, `LADDER`) that you do not own, or a repeat of something you own; buying can fail (1 in 10 for easy items, 1 in 5 normal, 2 in 5 hard). All 46 gift items are in `LADDER` (checked against every item the checkpoints name), plus many items that never had a checkpoint (other rugs, famous paintings, the newer alebrijes, low plants, furniture). The window slides by what you **own**, not by game day, so it does not depend on the gift schedule: take gifts away and the ladder simply yields those items to the ads.

## 2. The proposal in one paragraph

A **game year is 365 game days** (Marc, d3). The occasions are the player's **birthday on day zero** (and 365, 730 ...) and the four sky days, the **spring equinox, summer solstice, autumn equinox and winter solstice**, about 91 days apart. Each brings **one item** (d4's default; five a year). A year is therefore **roughly 55 to 73 hours of real play** (365 days x 9 to 12 minutes; call it 60-plus hours), and the gaps between occasions are about **14 to 18 hours of play**. That is **very rare on purpose**: after the birthday box at the start, the next gift comes about 12 to 16 hours into the game, and only five turn up in a whole year. Today's 46 gifts arrive in 18 hours. **Random encounters are untouched** and are how nearly every item arrives; the occasions are a small, quiet present on top, something you may notice once or twice and treasure. Each occasion has a themed list and gives the first item on it that you do not own. All 43 non-achievement gift items go on a list, so none is dropped.

## 3. The occasions (decisions d1, d3, d4)

Names are the plain astronomical ones (not tied to any religion, nation or brand), plus the birthday. No real holiday is named unless Marc picks one (d2, default none). A game year is counted from the start of the game.

**Placement.** Day zero is the player's birthday, so the birthday is fixed. The four sky days run on the sun's schedule, which the birthday does not move; I place them on an evenly spaced year: **spring equinox day 80, summer solstice day 171, autumn equinox day 262, winter solstice day 353**, then the next birthday on day 365. The gaps are 91, 91, 91 and 92 days, then 12 days from the winter solstice to the birthday. *Reason:* the equinoxes and solstices are a quarter year apart (about 91.25 days), and day 80 is where the spring equinox falls (about 20 March) if day zero were 1 January, so the year reads like a real one without any calendar being shown. Day zero sits about 12 days after midwinter. Nothing in the game says what season it is: these are names for moments, not weather (the room has no weather).

| # | Occasion | Day in the year | First time | Gift (d4 default) | Theme |
|---|----------|-----------------|------------|-------------------|-------|
| 1 | **Birthday** | 0 | day 0, the first morning | 1 item | personal: Marc's own prints, trinkets and instruments |
| 2 | **Spring equinox** | 80 | about 12 to 16 hours of play | 1 item | plants and flowers |
| 3 | **Summer solstice** | 171 | about 26 to 34 hours | 1 item | light clothes |
| 4 | **Autumn equinox** | 262 | about 39 to 52 hours | 1 item | harvest-ish and warm: cardigans, coffee gear |
| 5 | **Winter solstice** | 353 | about 53 to 70 hours | 1 item | lamps and warm things |

Real-time figures are the day number times 9 to 12 minutes. Birthdays repeat on days 365, 730 and so on; the others every 365 days after their first day (day 445 for the next spring equinox).

**How long the lists last at one item a year:** Birthday 15 items (15 years), spring equinox 7, summer solstice 6, autumn equinox 9, winter solstice 6. The lists will not run out in any real playthrough (a year is 60-plus hours), and that is fine: the occasions are an occasional kindness and the pool is the real source. When a list is empty (you own everything on it, for example from ads), that occasion gives nothing, quietly, and does not retry.

If d4 is answered "the birthday two items": the birthday gives two, six a year, and the day-zero box has two items (the Robin print and the concert poster).

## 4. How the 46 existing checkpoints map

Rule (d6's default): **every day-based checkpoint is retired** (stops firing; its `gift-day-N` id stays in saves, see section 8), and its item moves onto an occasion list. Each list is read in the order shown, "the first one you do not own". **All of the items stay reachable through the encounter pool**, which is unchanged (checked: every item below is in `LADDER`). So the answer to "which stay as gifts, which move to the pool, which become browse-only" is: a few stay as rare occasion gifts (in practice the first item or two of each list), the rest reach you through the pool, and **nothing becomes browse-only, nothing is removed, and nothing you own is lost**. The three achievement gifts stay as they are (d5's default).

| Old checkpoint id | Old trigger | Item | New home (order in the list) |
|---|---|---|---|
| gift-day-1 | day 1 | art-robin | Birthday 1 (the day-zero gift) |
| gift-day-3 | day 3 | art-concert-poster | Birthday 2 |
| gift-day-5 | day 5 | lamp-warm | Winter solstice 1 |
| gift-green-thumb | achievement plant-3 | plant-dried | stays an achievement gift (d5) |
| gift-day-8 | day 8 | art-snow-wagon | Birthday 3 |
| gift-day-10 | day 10 | lamp-stool-lamp | Winter solstice 3 |
| gift-desk-job | achievement desk-all | art-serenity-now | stays an achievement gift (d5) |
| gift-day-13 | day 13 | art-canoes | Birthday 4 |
| gift-record-keeper | achievement records-all | lamp-candle | stays an achievement gift (d5) |
| gift-day-16 | day 16 | art-great-wave | Birthday 15 |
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
| gift-day-51 | day 51 | outfit-casual-hoodie | Autumn equinox 3 |
| gift-day-54 | day 54 | outfit-casual-denim-jacket | Summer solstice 3 |
| gift-day-57 | day 57 | outfit-out-jacket-scarf | Autumn equinox 5 |
| gift-day-60 | day 60 | outfit-out-button-up | Summer solstice 4 |
| gift-day-63 | day 63 | outfit-out-blazer | Summer solstice 5 |
| gift-day-66 | day 66 | outfit-out-peacoat | Winter solstice 5 |
| gift-day-69 | day 69 | outfit-pajamas-striped | Winter solstice 4 |
| gift-day-72 | day 72 | outfit-pajamas-robe | Winter solstice 6 |
| gift-day-75 | day 75 | rug-striped | Summer solstice 6 |
| gift-day-78 | day 78 | rug-bed-field | Spring equinox 7 |
| gift-day-81 | day 81 | trinket-alebrije | Birthday 5 |
| gift-day-84 | day 84 | trinket-telescope | Birthday 7 |
| gift-day-87 | day 87 | trinket-finger-skateboard | Birthday 9 |
| gift-day-90 | day 90 | trinket-goose-egg | Birthday 8 |
| gift-day-93 | day 93 | trinket-worry-doll | Birthday 6 |
| gift-day-96 | day 96 | trinket-raccoon-can | Birthday 10 |
| gift-day-99 | day 99 | instrument-harmonica | Birthday 11 |
| gift-day-102 | day 102 | instrument-kalimba | Birthday 12 |
| gift-day-105 | day 105 | instrument-jaw-harp | Birthday 13 |
| gift-day-108 | day 108 | trinket-alebrije-cat | Birthday 14 |
| gift-day-85 | day 85 | coffee-french-press | Autumn equinox 2 |
| gift-day-88 | day 88 | coffee-drip-machine | Autumn equinox 4 |
| gift-day-91 | day 91 | coffee-pod-machine | Autumn equinox 6 |
| gift-day-94 | day 94 | coffee-percolator | Autumn equinox 7 |
| gift-day-97 | day 97 | coffee-moka-pot | Autumn equinox 8 |
| gift-day-100 | day 100 | coffee-briki | Autumn equinox 9 |

That is all 46 lines of `CHECKPOINTS` (10 first-ten, 6 plants, 12 outfits, 2 rugs, 10 trinkets and instruments, 6 coffee gear). The five lists the table reads (the order of each list is the order of its positions):

- **Birthday (15), personal:** art-robin, art-concert-poster, art-snow-wagon, art-canoes, trinket-alebrije, trinket-worry-doll, trinket-telescope, trinket-goose-egg, trinket-finger-skateboard, trinket-raccoon-can, instrument-harmonica, instrument-kalimba, instrument-jaw-harp, trinket-alebrije-cat, art-great-wave. (Marc's own prints first, then small things someone who knows you might give.)
- **Spring equinox (7), plants and flowers:** plant-pothos, plant-spider, plant-monstera, plant-lavender, plant-pampas, plant-eucalyptus, rug-bed-field (the green bed rug).
- **Summer solstice (6), light clothes:** outfit-casual, outfit-out, outfit-casual-denim-jacket, outfit-out-button-up, outfit-out-blazer, rug-striped.
- **Autumn equinox (9), harvest-ish and warm:** outfit-casual-cardigan, coffee-french-press, outfit-casual-hoodie, coffee-drip-machine, outfit-out-jacket-scarf, coffee-pod-machine, coffee-percolator, coffee-moka-pot, coffee-briki.
- **Winter solstice (6), lamps and warm things:** lamp-warm, outfit-pajamas, lamp-stool-lamp, outfit-pajamas-striped, outfit-out-peacoat, outfit-pajamas-robe.

15 + 7 + 6 + 9 + 6 = 43, plus the 3 achievement gifts = 46. (The candle, the third lamp, is the Record Keeper's achievement gift, so winter's list has no candle.) New items can be appended to a list; there is no cap.

Items that never had a checkpoint (the other eight rugs, famous paintings, the thirteen newer alebrijes, low plants, furniture) stay pool-only, exactly as before.

## 5. The early game: enough to be nice?

With gifts this rare, a fresh game's first hours rest on three things. I checked each against the code and **propose no change; nothing needs building for it.**

- **The starting set.** The room ships furnished: the starting items are owned from the first run (`decor-data.ts`, "the starting set", with the plants, paintings and the empty pots), so the first minutes look like the apartment does today.
- **The birthday box on day zero.** The Robin print (Marc's own) arrives about a minute in. It covers the first two game days (about 24 real minutes), when no encounter can happen yet (`ENCOUNTERS.firstDay` = 2).
- **The encounters, from game day 2.** They follow what you do (a doomscroll or Answer emails): 22 percent per eligible completion, at most 2 a game day, a 90-second cooldown. The upper bound is about 10 offers per real hour; the real rate is lower (the 22 percent roll, repeats once you own things, failed buys). The window is the next 5 items you lack along the ladder, and the ladder starts with the same paintings, lamps and plant the first gifts were (`art-robin`, the poster, the warm lamp, dried flowers, the snow wagon), with the easy ones failing only 1 time in 10. Because the window slides by what you own, **dropping the early day gifts leaves no hole**: the ads fill it.

What to watch in play, not build now: the first sky day is 12 to 16 hours away, so a player who never does the two tasks that trigger encounters (doomscroll, Answer emails) sees almost nothing arrive for a long time. That is consistent with "very rare", but may be too quiet for that player. If Marc finds it so after trying it, the cheap lever is a birthday of two items (d4), not a change to the encounters.

## 6. What the player sees

**Day zero, a fresh game, the birthday.** At the first check (the achievements tick, a few seconds in) the birthday of year 0 is reached (`hours >= 0`), fires, and queues its item for 2 game hours later (one real minute). Nothing is announced at the start, so the first minute is a normal first minute. About a minute in, the usual line appears:

```
A PACKAGE HAS ARRIVED.
```

The box sits by the front door (as every package does today). Opening it (E) shows one new line first, then the usual one:

```
IT IS YOUR BIRTHDAY. NOBODY MADE A BIG DEAL OF IT.
THERE WAS A BOX, THOUGH.
OPENED: ROBIN PRINT
```

(Wording is a draft for the text pass, issue 037, in the game's deadpan voice; all caps like every dialog line. With d4's alternative the box has two items and two OPENED lines.) The next birthday, on day 365, says `IT IS YOUR BIRTHDAY AGAIN. THERE IS A BOX.` and gives the next item of the Birthday list you do not own.

**A sky day, the spring equinox (day 80).** A package arrives a minute after the day starts, with no warning and no counter. Opening it:

```
THE DAY AND THE NIGHT CAME OUT EVEN. SOMEONE SENT A PLANT.
OPENED: POTHOS
```

Drafts for the other three: summer solstice `THE LONGEST DAY. SOMEONE SENT SOMETHING LIGHT.`; autumn equinox `THE DAYS ARE GETTING SHORTER. SOMEONE SENT SOMETHING WARM.`; winter solstice `THE LONGEST NIGHT. SOMEONE SENT A LIGHT.` The box is a package like any other: it waits at the door until opened and never expires; if the player is standing on the box's tile it waits (`canArrive`), as today.

Between occasions the pool works from game day 2 on, exactly as it does now.

## 7. How it respects quiet collecting

- **No scarcity, no pressure, no grade.** An occasion is a present, not a goal; nothing is done to earn it, and nothing counts or shows items or occasions.
- **Nothing missable forever.** An occasion fires when its game day is reached; the clock only moves forward, and a skipped day is still reached. An absent player finds the package waiting. An item an occasion would give that the player already has (for example bought from an ad) is skipped and the next on the list is given, so nothing is wasted.
- **No calendar nagging.** No date, year, season name, "next occasion" or countdown appears anywhere (HUD, list, hint or menu). The only trace is one sentence when the box is opened. A player may never learn there is a year.
- **Not a reason to wait.** An ad can sell any of these items at any time, so no one has to wait for an occasion to get something.
- **No loss.** Nothing is taken, replaced or reset by an occasion.

## 8. Existing saves

- **Items already owned stay owned.** The decor store is untouched.
- **Checkpoints already fired stay fired.** The save's `fired` list keeps every old `gift-day-*` id; retired checkpoints are no longer in the list, so their ids just sit unused. Nothing reads or removes them.
- **Old checkpoints not yet reached** (for example a save at day 30 that never reached day 33): with d6's default they are retired, and their items are on occasion lists and in the ladder instead. The player loses nothing: every item is still reachable through the pool, which keeps working as it does now. If d6 is answered "no" (keep the old days running for saves that already started), a save's old unfired checkpoints keep firing as today, so those players see both sources for a while; an item an old checkpoint delivers is skipped by the occasion lists as owned or queued. That costs a flag on the save ("started under the old schedule") and a longer tail, which is why retiring is the default.
- **A save already past some occasions** (say day 83, `hours = 1992`): the occasion ids are new, so without a rule every occasion since day 0 would fire at once. The rule: only the **latest reached** occasion that has not fired is delivered; every earlier reached one is marked fired without giving anything (a "caught up" pass). So at the first check after the update this save gets one box right away (the spring equinox of day 80), never a pile, then the normal rhythm. A save at day 40 gets the birthday box right away, then nothing until day 80.
- **The queue and `canArrive`** are unchanged. A save made mid-delivery keeps its pending and waiting items (`parseDeliveries`).
- **The new occasion ids** are of the form `occasion-<name>-<year>` (for example `occasion-birthday-0`, `occasion-spring-equinox-0`). At five a year, the 200-id cap on the `fired` list (`DELIVERIES.maxFired`; 46 old ids already in a save) will not be reached for over 30 game years, which is well over 1000 hours of play.
- **A player who resets progress** (from the achievements list) starts at year 0 with the birthday box, like a fresh game.
- **Dev:** `?days=N` skips N game days: `?days=80` shows the spring equinox box, `?days=365` the second birthday.

## 9. Data model and what to change (for the build)

One new, small data file (for example `src/game/occasions.ts`) next to `delivery-checkpoints.ts`, kept as data so Marc can edit it with no engine change:

```ts
export const YEAR_DAYS = 365;
export const OCCASIONS = [
  { id: "birthday", day: 0, count: 1, line: "IT IS YOUR BIRTHDAY. NOBODY MADE A BIG DEAL OF IT.", items: ["art-robin", ...] },
  { id: "spring-equinox", day: 80, count: 1, line: "...", items: ["plant-pothos", ...] },
  ...
];
```

`Deliveries.check` (or a sibling, `checkOccasions`) computes `year = floor(days / YEAR_DAYS)` and `dayInYear = days % YEAR_DAYS`, finds the latest reached occasion instance `occasion-<id>-<year>` not fired, marks all earlier unfired instances fired, and for the latest delivers its first `count` unowned items (using the same `deliver`, so an owned or queued item is skipped and a full queue retries later as today). The opening line needs one new thing: a package that came from an occasion carries a line to say first. Today a waiting package is only a list of item ids (`waitingIds: string[]`), `onArrive` and `open()` return ids only, and `parseDeliveries` drops any field it does not know, so the line would be lost before `collectDeliveries` (`game.ts`) could say it. The build therefore stores the occasion id next to the item on both the pending and the waiting entry (an optional `occasion` field in `DeliverySave`, read tolerantly: a save without it loads as before), and `open()` returns it so `collectDeliveries` can say the occasion's line once, before the OPENED lines. The line's text is looked up from `OCCASIONS` by id, so it is not saved.

`Milestone` and `check` stay (the achievement gifts still use them). **The 46 day checkpoints are not deleted: the list stays as ordering data** (the ladder's comment says it starts from it, and many tests read it), but the day entries are marked retired and no longer fired (a `retired: true` flag that `check` skips, or move them to a `GIFT_ORDER` export; the build picks one). Fallout to size honestly: 14 test files import `CHECKPOINTS` (among them `decor-worn.test.ts` and `encounter-ladder.test.ts`, which read the day order, and `encounter-draw.test.ts`, which asserts at least 34 checkpoints and no repeated item), `deliveries.test.ts` and `checkpoints-stage-a.test.ts` count and fire the gifts, and `src/game/sync/gen.ts` uses the ids. With the ordering-data approach most of these keep passing; the tests that fire day gifts are rewritten for occasions. The docs `decor.md` (stage 3a) and `random-encounters.md` (sections 2 and 3, which describe the gift trickle) get a short pointer here.

## 10. Staged build plan

| Stage | What | Size |
|---|---|---|
| A | `occasions.ts` data: the five occasions, their lists, year length; a test that every item exists, none repeats across lists, and the 43 plus 3 achievements cover all 46 old items. | small (S) |
| B | `Deliveries`: occasion instances, the caught-up rule, the occasion id carried on pending and waiting entries and returned by `open()` (save field, tolerant load); retire (not delete) the day checkpoints, keep the achievement ones; rewrite the tests that fire day gifts and check the other 12 that import `CHECKPOINTS` and `sync/gen.ts`. | large (L) |
| C | Opening line: say the occasion's line before the OPENED lines (`collectDeliveries` in `game.ts`), one page; text pass for the five lines (issue 037). | small (S) |
| D | Docs pointers; check `?days=80` and `?days=365` in the dev server. | small (S) |

Stages A and B can be one issue; C and D another. Each stage can merge to main without breaking a game (until B lands, the day checkpoints still run). Stage B is the only one that changes what a player gets.

## 11. Open decisions (in the issue file, in the order Marc should answer them)

d1 (the occasions: the two solstices, the two equinoxes and the birthday) and d3 (365 days) are answered. Still open:

1. **d2, any real holiday by name?** Default: no, only the birthday and the four sky days.
2. **d4, gifts per occasion.** Default: one item each (five a year). Alternative: the birthday two items (six a year, a fuller day zero).
3. **d5, the three achievement gifts.** Default: keep as they are (the only ones tied to what you did).
4. **d6, retire the day checkpoints for everyone.** Default: yes.

## 12. Not built, not decided

Occasion-specific art or a card (a line of text only); occasions that react to what you did that year; changing the pool's rate (`ENCOUNTERS`), which is left exactly as it is; a settings switch to turn occasions off.
