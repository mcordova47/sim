# NPCs: items that do their own thing (research note, issue 213)

Status: research and a recommendation. Stage 1 (the goldfish bowl, issue 215) is built on a branch awaiting Marc's look; see docs/decor.md 'What issue 215 built' once merged. Nothing else is built. Marc's idea (docs/ideas.md, 2026-11-07): you can acquire items that are alive, like a roomba or a dog. They do their own thing through the day. The worry is that they are in the way; the first thought was an option to move them. This note says what the engine has, what "NPC" could mean here, the hard problems with a recommendation each, a number from a throwaway simulation on the real apartment, and a staged build plan. Open decisions are in the issue file (`issues/213-npcs-research.md`), one at a time, each with a recommended default. It is written so it can be read without Claude.

**Rules this note keeps:** the repo is public, so creatures are generic (no brands, no real people's pets, no living artists); the quiet-collecting rule (no needs, no dying, no guilt, nothing required: a presence, not a chore); no game code is changed by this issue.

## 1. The headline

1. **The main room is one lane, so a wandering creature that blocks you will be in the way most of the day.** Measured on the real map: of the 45 tiles you can walk on in the main room, 21 are tiles where a creature standing still cuts the room in two, and 38 are tiles you stand on to use something. A creature that wanders freely and is solid is on one of those cut tiles between half and two thirds of the day and, in the simulation, leaves you stuck for about 283 of a 720 second (12 minute) day. The kitchen is roomy (25 of 40 tiles are spare, none cut the room) and copes with a plain solid wanderer. So the answer is not "add a Move option" first; it is "make the creature never be a wall".
2. **Recommended rule: the creature is never solid. Walking into it swaps places (it scoots aside), and it only rests or sleeps on tiles chosen for that.** In the simulation, swap places gave zero stalls in all three rooms, at a cost of 8 to 13 swaps per simulated day. A Move option is then a nicety (choose where its resting place is), not a fix.
3. **Marc's answer (2026-11-29): the first creature must move on its own** (a candle already animates, so a still creature reads as an object), confined at first. **Build the goldfish bowl first:** a living decor item whose movement is confined inside the glass. Its position is a pure function of game time, so it saves nothing new, loads with no catch-up, and nothing can be in the way. The decor system already gives it owning, placing, the THINGS page, saving, syncing and the item pool (Examine needs its filter widened, see stage 1). **Then a cat or bunny moving between two spots** (on the sofa or the bed, or in a cage) with swap places, **then the roomba in the kitchen.** A sleeping cat is not a stage: napping is just one of the things a moving creature does.
4. **Resting positions can be a pure function of game time, so there is almost nothing to save.** The clock only runs while the game is open and playing (it stops closed, paused, in a dialog or the Examine card), and the game already has a deterministic wobble keyed on game hours (the candle). If the creature's schedule is "at game hour H it is at spot S, doing X", saved data is just "which creature is where it lives", loading needs no catch-up, the sync merge needs no new rule, and tests are plain numbers.

## 2. What the engine has today (with files)

All paths are under `src/game/` unless they start with `src/` or `docs/`.

**The grid and how the player moves.**
- `config.ts`: `TILE = 16`; the picture is 20 x 12 tiles on desktop and 14 x 13 on a phone (`DESKTOP_VIEW`, `NARROW_VIEW`); `WALK.stepTime = 0.16` s per tile and `WALK.turnTime = 0.08` s; the loop steps at 60 a second (`TIMESTEP`).
- `grid.ts`: `Grid` is a flat array of blocked/open tiles built from the level's solid rectangles (`setSolids` marks every tile a solid touches). `isBlocked(col, row)` is true outside the room. `Game` rebuilds it with `setSolids` when state changes a conditional solid (`game.ts`, `stateChanged`; the `blockedWhen` field in `world.ts`). It knows nothing about anything that moves.
- `player.ts`: the player is tile to tile. Pressing a direction you are not facing turns first (`turnTime`), holding steps. `startStep` asks only `grid.isBlocked`; a blocked step reports a `bumpedThisUpdate` event once. `arrivedThisUpdate` reports each arrival. `facing` is one of four directions (`direction.ts`, `DELTA`). `stepsTaken` parity picks the walk foot. `stepTimeScale` slows steps when tired. `placeAt` puts the player on a tile with nothing sliding. There is no diagonal movement.
- `game.ts` `update`: the order each frame is the clock tick (`tickClock`, skipped when paused or when an activity holds the clock), the interaction update, then `player.update`, then step and bump events, then doors (`enterDoor`). `game.ts` `routeTo` is an existing breadth-first search over the room's open tiles that avoids doorway tiles; it is used for tap-to-walk on touch. So the game already has a pathfinder; it is about 25 lines and walks a 20-ish tile room in no time.

**How furniture and decor block tiles; how you use things.**
- `level.ts`: a `Level` has `size`, `solids`, `interactables`, `doors`, `pieces` (furniture, with `tiles` and `bounds`), `props` (things on a piece), `floorProps` (things on the floor such as the rug, blocking nothing), `spawn`. `validateLevel` checks the start and doors are open.
- `tilemap.ts` builds levels from the text maps in `apartment.ts` (`MAIN_MAP`, `KITCHEN_MAP`, `BATH_MAP`). A letter is a piece; a piece's tiles are solid. The main room is 19 x 10 tiles; the kitchen 13 x 10; the bath 9 x 6.
- `interactable.ts` and `interaction.ts`: a task's `zones` are the tiles of its object (which are solid), so you use a thing by standing on a free tile next to it and facing it. `interaction.ts` line ~180 finds the tasks whose zones overlap `player.target` (the tile in front, null while walking). Zones are fixed data. Anything alive that you could pet would need a zone that moves with it (see section 4.9).

**Rooms and doors.** `Level.doors` are walkable tiles in the wall; stepping on one calls `Game.enterDoor` -> `loadLevel(room, arrive...)`, which swaps `level` and `grid`, sets the interactables and places the player. Only the current room exists as a running thing; the other rooms are data in `Game.rooms` (`apartment.ts`: `APARTMENT.rooms`). Main <-> kitchen is a two-tile passage in the main west wall; kitchen <-> bath is one door.

**The clock and the day.**
- `config.ts` `CLOCK.minutesPerSecond = 2`: a game hour is 30 seconds of play, a day 12 minutes. The state variable `clock` (`state-vars.ts`, hours since midnight, wraps) starts at 8. `Game.tickClock` runs only when the game is not paused, no dialog or activity is holding the clock, and it also advances `Deliveries.hours` (`deliveries.ts`), the saved running total of game hours.
- Sleeping and napping skip hours with `State.onClockSkip` (`sleep.ts` is the timeline of the sleep scene: fall, asleep, wake, with a `breath` whole-pixel rise). `time-of-day/hours.ts` has `HourWindow` and `inWindow`/`inAnyWindow` (windows that may run past midnight), already used for tasks' good hours. `config.ts` has `MIRROR` (morning from 5, day from 12, night from 21) and `CLOCK.lateFrom = 22`. `time-of-day/` draws the light (night wash, lamp glows).
- **Nothing runs while the game is closed.** Time away does not exist as game time; there is no wall-clock catch-up (the only wall-clock value saved is `activeAt` for the sync merge).
- Precedent for deterministic life: `decor-data.ts` `flickerAt(flicker, hours)` is the candle's wobble as a pure function of game hours and a seed.

**Drawing, layers and sprites.**
- `game.ts` `drawWorld` (around lines 1040 to 1120) builds a list of `drawables` (`bottom` y plus a draw function) for each piece, prop and appearance, adds the player last, sorts by `bottom` (the sort is stable, so on a tie the player is in front) and draws. Floor props are drawn before the sort (`drawFloorProps`). `Game.addLayer` adds extra things with `update`, `drawWorld`, `drawHud` hooks (used by achievements, time of day).
- `drawPlayer` in `game.ts` picks the frame from `src/render/player-sprite.ts` `playerFrame(facing, stepping, stepsTaken, has)`: `<prefix>-idle-<dir>` standing, `<prefix>-walk-<dir>-1/-2` stepping, the foot alternating each step; a missing left frame is the right one mirrored (`flip`). 16 x 16 sprites, loaded by filename from `public/sprites/*.png` (built from `art/src/*.sprite`, palette in `art/palette.json`, rules in `docs/art-style.md`); a missing sprite draws a coloured rectangle (`room-painter.ts`). The sprite loader will draw a decor item from its sprite name with no code.
- The whole-pixel sleep "breath" (`sleep.ts` `breathOffset`) and the candle are the only things that animate by themselves today; both are tiny and keyed on time.

**How items are acquired, owned, saved and merged.**
- `decor-data.ts`: `DecorItem` (id starting with its kind, name, `kind`, sprite, size, optional `glow`, `note`, `from`, `how`, tags) and `DecorSlot` (a place in a room with an `area` rect, the `kinds` it takes, a `default`). Kinds today: art, plant, lamp, prop, rug, instrument, plugin, pantry, trinket, coffee, outfit, furniture. Stay-in-place creatures already exist as trinkets (the alebrije figures; see `decor-alebrijes-201.test.ts`).
- `decor.ts`: the `Decor` store (`owned` ids, `placed` slot -> item). An item is shown in one place; owned and not shown is the inventory; swapping trades. Saved as an optional `decor` field of the progress save (`achievements/progress.ts`; no version bump; tolerant readers cut a bad save down, `parseDecor`). Old saves that lack a new field read as before.
- Sync (`sync/merge.ts`, `docs/sync.md`): `owned` is a union across devices; the world part (`world`, `placed`, `hours`, `fired`, `encounters`) is kept whole from the more recently played side. So anything derived from `placed` and `hours` merges for free.
- Getting items: the random ad encounters (`encounters.ts`, `encounter-draw.ts`) draw from the item pool, ordered by the `LADDER` in `encounter-ladder.ts` (a list of ids with a tier: easy, normal or hard, which sets the chance the buy fails); a test requires every real item to be in the ladder. Deliveries (`deliveries.ts`) bring a package after some game hours; gifts and occasions use the same pipe (`occasions.ts`).
- The THINGS page (`achievements/inventory-draw.ts`, button or `I` on the pause screen): a read-only grid of what you own, one sprite each, with the item's name, `from` and `note` in a box; it shows no counts or progress by design. The Examine card (`activities/examine.ts`, task per slot built in `tasks.ts` `EXAMINES`): a quiet card with a 48 x 48 close-up named `<sprite>-close` drawn at 3x, the name, where it came from and the note; it pays nothing, stores nothing and stops the clock.

**Other things an NPC must respect.** The pause screen, dialogs and activities stop or hold the clock (`Game.paused`, `holdsClock`); the sleep scene draws over the room (`sleepScene`); `render/` and `time-of-day/` assume one player; `reduced-motion.ts` (`reducedMotionAsked`, `liveReducedMotion`) reads the browser setting (`docs/reduced-motion.md`); `sound/` is the audio engine with a muted setting. The golden frame test (`main-room-frames.golden.test.ts`) records the main room's drawing calls: a creature that only draws when owned changes nothing there.

## 3. What an NPC could mean here

Two kinds, and the split is the single most useful idea in this note.

- **Confined, moving** (a prop that is alive: the goldfish bowl, a bunny in a cage): lives in a decor slot and moves on its own inside it (swimming, hopping), its place a pure function of game time. No tile pathing, never in the way. A creature of this kind is just a decor item with a moving sprite.
- **Roams** (crosses tiles): needs an occupancy rule, pathing, a schedule, walk frames, a position to save or derive, and answers to every hard problem below.

| Candidate | One line | Kind | Notes |
|---|---|---|---|
| Goldfish bowl | swims back and forth and in circles inside the glass; maybe a bubble | moves, but confined to the bowl (a few frames, position derived from game time) | **stage 1**: a living thing with no way to be in the way; a bowl slot on the bookshelf or table |
| Cat | naps in a sunny spot, stretches, sometimes crosses the room, sits at the window in the afternoon | roams (stage 2: between two spots on the sofa or bed; later the room) | small, sleeps part of the day; moving between two spots needs no pathing |
| Dog | follows you a few tiles behind, naps by the bed | roams (follows) | follow mode is the hardest to keep out of the way; do after wander |
| Roomba (a small round cleaning robot) | wanders, bumps, docks to charge at a corner | roams | round, no facing: 1 sprite plus a 2-frame blink; its cleaning could tidy the floor props (later) |
| Robot (a tiny helper) | rolls between a few waypoints | roams | roomba with eyes; same art cost |
| Bird | sits at the window, hops, sometimes absent | stays put (2 frames) or window-only | never on the floor; lives on the sill |
| Plant that moves | turns toward the light through the day | stays put (swap frames by hour) | the snake plant could do this with its existing slot |
| Hovering lamp | drifts up and down a pixel, glows at night | stays put (bob) | pairs with the existing glow system |
| Toy train | runs a loop on a rug-sized track | roams on rails | fixed waypoints; never meets the player if the track is off the lane |
| A guest (a friend who visits) | arrives, sits on the sofa, has coffee, leaves | arrive-and-leave movement; a future idea | see section 4.15 |
| Very small gremlin | peeks from behind furniture, rarely, then leaves | appears and vanishes | rare and brief; "present" is an event, not a path |

A good first set, in Marc's order: goldfish bowl (stage 1, moves inside the glass), a cat or a bunny moving between two spots (stage 2), the roomba in the kitchen (stage 3 and its cleaning, stage 5). A bunny in a cage is the same idea as the goldfish with hops instead of swimming. Every roaming kind has a home room and a home spot.

## 4. The hard problems, each with options and a recommendation

### 4.1 Not being in the way (the main one)

**What I measured.** A throwaway script outside the repo (`npc-sim.ts` in the session scratchpad; not committed) loads the real `APARTMENT` rooms, builds the real `Grid` from each room's solids (conditional solids such as the package box are treated as open), and keeps the tiles reachable from the spawn. For every room it finds: the tiles a player stands on to use any task (free tiles beside a zone tile), and the tiles that **cut** the room (removing one disconnects the walkable part). Then it runs 40 simulated 12-minute days per policy with a player who keeps choosing a random task, walking there by shortest path, doing it for 4 to 12 seconds, and a creature that takes a step every 0.4 s and pauses 2 to 12 s between walks. A "stall" is a moment when the player has no route to where they want to go because the creature is in a gap, or the only free standing tile is the creature's.

| Room | Walkable tiles | Tiles a player stands on for a task | Tiles that cut the room if a still creature sits there | Tiles left if a creature avoids both |
|---|---|---|---|---|
| Main (19 x 10) | 45 | 38 | 21 | 3 |
| Kitchen (13 x 10) | 40 | 15 | 0 | 25 |
| Bath (9 x 6) | 12 | 8 | 2 | 4 |

Results per simulated day (average of 40 days; a day is 720 s):

| Policy | Main: stalls (seconds stuck) | Kitchen: stalls (seconds) | Bath: stalls (seconds) | Swaps a day (main / kitchen / bath) |
|---|---|---|---|---|
| Free wander, solid, no avoidance | 7.7 (283 s) | 0.8 (16 s) | 3.2 (88 s) | none |
| **Swap places when you walk into it** | **0 (0 s)** | **0 (0 s)** | **0 (0 s)** | 12.7 / 8.5 / 12.8 |
| Only walks on tiles that are neither a standing tile nor a cut tile | 0 (0 s), but it has nowhere to go: 3 tiles, so it never moves | 0 (0 s) | 0 (0 s) | none |
| Solid, but moves off the lane when you come within 5 tiles | 6.8 (275 s) | 0.8 (33 s) | 2.2 (168 s) | none |
| Rest at night and a siesta, avoiding reserved tiles | 0 (0 s), only because it never moves in main (it rests on its one spot all day) | 0 (0 s) | 0 (0 s) | none |

What the numbers say, and what they do not: they say a solid free wanderer is only tolerable in the kitchen; "avoid the player's route" helps little in the main room because the lane is the route; "avoid reserved tiles" works only where there is room (kitchen). They do **not** say how a real player behaves (random task choice at an even rate, 4 to 12 s per task, a cat that steps at 2.5 tiles a second); they treat conditional solids as open; the task list is the 47 task names with a standing tile in the main room, not weighted by how often they are used. Treat them as sizes of effect, not predictions.

**Options.**
- **A. Solid, and a Move option** (Marc's first idea): the player picks the creature up or nudges it. Simple to build, but in the main room it means you are blocked about a third of the time before you act, and each block costs a menu. Against the quiet idea: it makes the creature a chore.
- **B. Never solid, draws under you** (walk through it): zero blocking, trivial. Odd for a dog, fine for a roomba or a toy on the floor.
- **C. Swap places, or scoot** (recommended): the creature is solid for pathing and drawing but, if you walk into it, it takes the tile you left (or the nearest free tile that is not on your route) over the step; you lose no time. It is the usual follower behaviour in handheld role-playing games. The creature is not in the `Grid`, so the swap needs the creature's tile added to the blocked check in `Player.startStep` (or a separate occupancy check); that check can report the bump the player already raises (`bumpedThisUpdate`), and the creature then moves.
- **D. Keep out of reserved tiles** (stand tiles, cut tiles): needs room; in the main room only 3 tiles are left, so alone it cannot work there, but it is a good *courtesy rule* in rooms that have space and a good rule for **rest spots**.
- **E. Yield when you approach**: needs the creature to read your intent; the sim shows it helps little where it matters.

**Recommendation: C everywhere, plus D for where it chooses to rest (a creature never sleeps on a standing tile or a cut tile), plus a Move option later only if C turns out not enough.** When the creature is on a standing tile you want, walking up to it swaps places and you can use the thing; no stall, no wait. A creature on a tile you want to *use* (a zone that is on the floor, such as the package spot at the door) never rests there (data: its rest spots are chosen away from zones).

**What if the creature is on the task's tile?** Zones are the object's tiles, which are solid, so a creature can never be on a zone, only on the standing tile beside it. With C you step into it and it scoots. With any solid rule (A, D) the task offers its prompt only when you can reach a standing tile.

**Move option, restated.** With C the Move option stops being about blocking. A small version is still nice: a way to choose where its resting place is (the spot where it naps: its "home"), picked from the free home spots in the room, as the decor swap list picks items. Recommended for stage 2, optional.

### 4.2 Movement and pathfinding on the grid

- **Random wander** (pick a nearby tile and walk, pause, repeat): enough for a cat or roomba. **Waypoints** (a list of spots in data, visited in schedule order): best for a creature with places it likes (sofa, window, bed) and for the toy train. **A\*** on a 20-ish tile room: unneeded; breadth-first (the `routeTo` already in `game.ts`) finds the shortest path in a room of 45 tiles in microseconds. My simulation runs a breadth-first search on every step; a whole simulated day of five policies each takes a fraction of a second.
- **Recommendation:** waypoints with a seeded random pick among a creature's allowed spots, walked by breadth-first (reuse `routeTo`, taking the occupancy of the player and other creatures into account). Cost: about 80 lines for a `Creature` that steps tile to tile with the same slide as `Player` (a small shared "step" helper, or copy of `Player`'s step logic, 40 lines). It steps slower than the player (a cat 0.30 to 0.45 s a tile, a roomba 0.25 s), and it never uses doors in stage 2.

### 4.3 The daily schedule against the clock

A game day is 12 minutes, so a game hour is 30 s. A schedule is data: a list of `{ window: HourWindow, do: "sleep" | "nap" | "wander" | "sit" | "play", spot?: id }` for each creature, using the existing `HourWindow` (`time-of-day/hours.ts`). A cat: sleep 22 to 7 on its home spot; wander 7 to 11; sit at the window 11 to 14 if it has one; nap 14 to 16; wander 16 to 22. A roomba: charges 22 to 8 on its dock, runs 9 to 11 and 17 to 19. The schedule gives windows only; inside a window it is the wander rule. While the player is asleep (`sleepScene`) the creature is asleep too (draw its sleeping frame), which is free because it is already night.
**Recommendation:** schedule as data in the creature's table (`creature-data.ts`, like `decor-data.ts`), validated at load (windows valid, spots in the room, rest spots not on standing or cut tiles).

### 4.4 Multiple rooms

Options: stays in one room; or has a home room and visits others by schedule; or follows you through doors. Only the current room is simulated (`Game.level`), so the cheapest model is **derived location**: the schedule says which room and spot at each hour, and when you enter a room the creatures scheduled there are placed at their scheduled spot (or, if the schedule changed in the last few seconds, walk in from the door tile). Nothing needs to run in rooms you are not in. **Recommendation:** home room only in stages 1 to 3; room changes by schedule in a later stage; following through doors never (the bath has only 4 spare tiles, so a follower there would be in the way).

### 4.5 Time away

The game does not run when the tab is closed, and game time does not advance, so there is nothing to catch up. Two real cases: (1) you load the game: place each creature where its schedule puts it at the saved hour (no walking, no animation, no popup); (2) you sleep or nap: hours skip, so its position is the schedule's position for the new hour when you wake. A quiet way to say where it is: the **Examine card and the THINGS entry** can show one deadpan line from its state ("ASLEEP ON THE RUG", "AT THE WINDOW"), and that is all; no "while you were away" message (it would imply something was missed). **Recommendation:** derived position, no catch-up, a state line on the card.

### 4.6 Art

The player has idle and two walk frames in four directions (12 frames per outfit, `render/player-sprite.ts`), with the left frames mirrored from the right when missing. Options for a creature, all 16 x 16:
- **Cheapest that still reads:** a 2-frame walk and an idle, side view only, mirrored for left, used for up and down too (a cat walking away looks fine from the side at this size): **idle, walk 1, walk 2, asleep, = 4 sprites**, plus one 48 x 48 close-up for the Examine card. Add `sit` and `stretch` later (2 more).
- **Better:** idle and walk in all four directions (12) plus asleep (13). More than a dog needs.
- **Round creatures (roomba):** no facing: idle, run 1, run 2, docked = 4 sprites; it can rotate by flipping only.
- **Confined (goldfish, bunny in a cage):** a few frames (swim or hop, left and right mirrored) plus the close-up, drawn in the slot like any decor item.
**Recommendation:** the 4-sprite side-view set for walkers, a few frames for a confined creature. The sprite files are named by data, so the creature works with colored placeholders until the art exists (the game already draws a rectangle for a missing sprite). Drawing order: a creature adds a `drawable` with `bottom = y + 16` to the list, just as the player does (`game.ts` `drawWorld`), so it sorts with furniture and the player correctly.

### 4.7 Sound (not heard in agent runs)

I cannot listen, so this is a proposal for Marc to judge by ear. **Silent by default.** At most: a very soft two-note chirp when you pet it (one press), and for the roomba a low, short whir while it runs and you are in the room, both on the existing audio engine (`sound/engine.ts`) and under the existing mute setting, never louder than the quietest existing effect (`sound/loudness.test.ts` is the check to follow). Nothing plays when the creature is simply walking about. If any is annoying it is cut, not tuned.

### 4.8 Saving, merging, older saves

- **Derived position needs no saved position.** What is saved: the creature is an ordinary decor item (owned list), and `placed` records its home spot, both already saved and merged (`owned` union, `placed` kept with the winning world). Anything extra (its name, the last time you petted it) is optional and tolerant of being missing.
- **Older saves** have none of it: no creature, the game is as before. A new optional field in the `decor` save follows the existing pattern (`seen`, `outfits`): left out when empty, a tolerant reader, no version bump.
- **Seed:** the creature's wander seed can be its item id plus the game hour, so the same hour is the same place on every device, and the merge cannot disagree.
- **A save placing the creature in a room whose layout later changes:** the home spot is validated on load (`checkLevel` already validates slots); an invalid spot falls back to the item's default.

### 4.9 Petting and other interaction

Petting is an Interactable with a moving zone: a task generated for the creature each step whose `zones` is the creature's current tile (`Interaction.setItems` already takes a list; a creature could add one entry updated as it moves, or the zone check could ask a creature for its tile). **One press**: a tiny pose or heart-free sound-less response (the creature looks up, a two-frame wiggle), **no points, no mood change, no cooldown, always ends quietly**, the same as the swap list and Examine (`completed: false, quiet: true`). It is a nicety: it pays nothing so nothing is lost by never doing it. Never a need: nothing gets worse if you do not.

### 4.10 Performance

Trivial. A room is under 200 tiles; a creature steps a few times a second; one breadth-first search per walk (not per frame) is 45 to 200 tile visits. Drawing one 16 x 16 sprite per creature is nothing next to the room. Up to a handful of creatures is safe; the rule is "no creature does work in a room you are not in".

### 4.11 Tests (deterministic)

Because a resting position is a pure function of (creature, game hour, room, seed) (wandering inside a window is seeded, so it is repeatable in a test but not a function of the hour alone), tests are plain: for hours 0 to 24 in steps, the position is a free tile that is neither a standing nor a cut tile if it is resting; walking from spot A to B in a seeded run always finds a path and never enters the player's tile; the schedule windows cover 24 hours with no gap; a validator rejects a rest spot on a standing tile. A seeded test can also run the simulation of this note on the real rooms and assert "stalls = 0" with swap places on, as a guard against a later layout change. The game's `random` is injectable (`Game` option `random`), so tests already control it.

### 4.12 The quiet-collecting rule

No hunger, no cleaning up after it, no health, no leaving, no dying, no guilt. It is never required for anything; owning it does not change scoring, the combo or mood unless Marc later wants that. It is never "sad" or "waiting". Items in `LADDER` with an easy tier still have the existing impulse-buy odds, which are not a need. The state line on the card is the only text; it never scolds.

### 4.13 Reduced motion

The setting asks for less large, fast or looping motion. A creature walking one tile at a time is small and local, so it is fine, but a never-ending loop on a confined creature such as the goldfish is exactly what `docs/reduced-motion.md` flagged for the candle. **Recommendation:** under the setting (read live with `liveReducedMotion`), confined creatures show one still frame, walkers move only between rest spots at the schedule's change of hours (they do not wander continuously) and show still frames when resting; no motion is ever required to understand it.

### 4.14 Accessibility

Readable at 1x: a creature is 16 x 16 and a different silhouette from the player (round for a roomba, four-legged and long for a cat) against the same palette. The THINGS page lists it like any item (sprite, name, `from`, note); Examine opens the 48 x 48 close-up and a state line. Nothing important is only seen: where it is and what it is doing are in text on the card. Colour is never the only signal.

### 4.15 A guest (future idea, not planned)

A friend who visits for a while, sits on the sofa and has coffee, ties to the friend occasion of issues 208 and 209. It is a different kind of NPC from the creatures: it is not owned, it comes and goes. It would need: (1) **arrive and leave**, entering by the front door and walking in by the same pathing and swap-places rule, then walking out, with the visit a short window of game hours that a trigger starts (the occasion) and that ends by itself; (2) **a place to sit**, a seat spot on the sofa that the player's own sitting does not clash with (a second seat, or the player may swap) and a sitting frame; (3) **more art**, a person's walk frames in four directions plus sit and a cup (the player's 12-frame set is the model), not a 4-sprite creature set; (4) **no real people**: a generic friend, never a likeness; (5) saving only "visit in progress, until hour H" or nothing (a visit that ends when you close the game is fine: quiet, nothing owed). It is much bigger than stage 2 to 3 and should wait until the creatures show how a mover feels.

## 5. Recommended build plan, staged (sizes are rough, in agent-work days)

| Stage | What | Size | Why it is separate |
|---|---|---|---|
| 1 | **The goldfish bowl: a living decor item that moves inside its glass** (Marc's answer: it must move). A decor item in a bowl slot (kind `trinket` or a new kind) with a few frames, its swim position a pure function of game time (like `flickerAt`), a close-up, a note, an easy-tier ladder entry; reduced-motion still frame. Owning, placing, THINGS, saving and sync exist; Examine needs the `EXAMINES` filter in `tasks.ts` (trinket and instrument kinds only) widened to the creature's kind. | S to M (0.5 to 1; art: 3 or 4 sprites + close-up) | A living thing that moves on its own, with zero in-the-way risk and nothing saved; tests the feel of motion before any pathing. |
| 2 | **A cat or bunny moving between two spots, with swap places.** `creature.ts` (position, the same slide as the player, a seeded pick between two or a few spots, rest on chosen spots only), the swap rule in `Player.startStep`'s blocked check, drawing in `drawWorld`, petting, a creature table in data, the 4-sprite side set. Start with two spots on the sofa or bed (no pathing at all), then more spots. | M (1 to 2; art: 4 sprites + close-up) | The first time anything can be in the way, so it ships with the rule that it never is. |
| 3 | **The roomba in the kitchen, and schedules.** Round sprite set, a dock, wandering the kitchen (no cut tiles) with breadth-first pathing (`routeTo`), `HourWindow` schedule data, sleeping frame and sleeping with you, derived position on load and after sleeping. | M to L (2 to 3; art: 4 sprites) | Pure data and a pure function; easy to test. |
| 4 | **The roomba's cleaning.** The cleaning (tidying a floor prop or clearing the "pile" appearances that already exist), its soft whir. | S to M (1) | Gives it something it does that the player can see; no needs. |
| 5 (later, only if wanted) | **A follower (dog), rooms by schedule, a guest (section 4.15).** | L | The hardest in-the-way case. |

Each stage leaves `main` releasable (nothing appears until the item is owned) and the golden frame test passes unchanged.

## 6. Open decisions and what to ask Marc first

All six are answered in the issue file (Marc, 2026-11-29; d3 to d6 took the recommended defaults). In the order they were asked:
1. **What does "not in the way" mean?** Answered: swap places.
2. **Which creature first?** Answered: it must move on its own, confined at first; the goldfish bowl first, then a cat or bunny between two spots, then the roomba in the kitchen.
3. **Where may a creature walk?** Answered: its home room only, the kitchen first.
4. **How do you get one?** Answered: the ad and gift ladder.
5. **Petting:** Answered: a one-press, no-reward nicety.
6. **Sound:** Answered: silent except a soft chirp on petting (still by ear, Marc's to judge when built).

## 7. Unverified

- Everything about how it feels (how fast a creature should step, whether a swap feels good, how often it moves) needs the game running in a browser; nothing here was played.
- The simulation is a model: random tasks at an even rate, a player who never waits on purpose, a fixed 4 to 12 s per task, conditional solids treated as open. It sizes the problem; it does not predict play.
- Sound is proposed, not heard.
- The art cost is an estimate from the player's frame set; no creature sprite was drawn.
