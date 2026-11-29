# Tasks that vary (issue 035)

Where the original task list is in `src/game/tasks.ts`; this lists what issue 035 added or changed. An object offers the tasks that can start right now (see "Choosing a task" below). Tasks that exclude each other through `requires` therefore alternate by themselves, and State does the alternating.

## Alternating, by state
| State | Tasks | How it alternates |
|---|---|---|
| `blinds` (0 closed, 1 open) | Open blinds, Close blinds | each requires the other state; both east windows (issue 065) follow `blinds` and offer the task that applies, so either one changes both |
| `plate` (0 none, 1 on the table) | Reheat leftovers, Cook dinner (set it), Eat dinner (clears it) | an alternation since issue 206: Reheat and Cook are refused with FOOD ALREADY ON THE TABLE while it is 1, and Eat dinner is refused with NO FOOD ON THE TABLE while it is 0 and never needs a clean plate since issue 216 (eating clears it, so the cycle is cook or reheat, then eat). Sleeping does not clear it. The table draws `table-plate` at 1, `table` (bare wood) at 0 |
| `takeout` (0 none, 1 on the table), `takeoutOrdered` (derived) | Order takeout, Eat takeout; Reheat, Cook and Eat dinner wait while `takeout` is 1 | issue 153. Ordering (nightstand) sets `takeoutOrdered`, which the game turns into a meal in the delivery queue (about 2 game hours, `DELIVERIES.mealDelayHours`) and then keeps in step with it (1 from the order until the box is opened). Order takeout is refused with THE TAKEOUT IS ON ITS WAY, or TAKEOUT IS WAITING while one is on the table. Opening the box puts the meal and the plate on the table (`takeout` 1, `plate` 1; a plate already there keeps the meal in the box); Eat takeout clears both and sets `boxes` to 1. Cook, Reheat and Eat dinner are refused with TAKEOUT IS WAITING |
| `mug` (0 empty, 1 full) | Make pour-over coffee (or stovetop, issue 168), Drink coffee | making needs an empty mug, drinking a full one |
| `recordSort` (0 to 3, wraps) | Alphabetize, Arrange by year, Rank by favorites, Arrange by color | automatic: each ordering needs its turn, finishing moves it on; after color it is alphabetical again. No menu |

## What you type
| Task | Where | Lines |
|---|---|---|
| Answer emails (`work`) | desk | email lines |
| Code from couch (`work-sofa`) | sofa | code lines |
| Work in bed (`work-bed`) | bed | a mix |

Lists: `src/game/typing-text.ts`.

## New
- **Clean desk** (`tidy-desk`, desk): points only; changes nothing; cooldown 90 s.
- **Order takeout** (`order-takeout`, nightstand beside Charge your phone; issue 153): 8 points, 3 seconds, no cooldown (the state gates it). The meal arrives at the door box in about 2 game hours with the line THE TAKEOUT HAS ARRIVED. **Eat takeout** (`eat-takeout`, dining table): 40 points, 5 seconds, +15 energy, +5 mood, no dishes, no cold timer, no money; it sets `boxes` to 1, so there is a container to flatten and recycle. Ordering plus eating pays about 48, cooking plus eating about 150: the lazy path with no extra reward.
- **Charge your phone** (`charge-phone`, nightstand, with the phone-on-charger prop `phone-charger`; issue 088): sets the state variable `battery` (0 to 100, shown in the ribbon as a phone and a bar) to 100; 8 points, 3 seconds, 60 s cooldown (nothing in the state stops repeats, so it keeps one). The battery now drains (1 point per game hour, half that asleep, 6 per completed Doomscroll; issue 094), but no task reads it or is refused by it. The ribbon draws a four-segment battery and a small bolt over it for 4 seconds after the level rises; it is brick under 20. Phone tasks that care about a flat phone are a postponed idea.
- **Take a nap** (`nap`, sofa): needs energy under `NAP.below`; adds `NAP.energy` and an hour; leaves the bed alone. A 5 second smaller version of the sleep sequence (`docs/sleep.md`): a gentler dark, a breath, a z, no lullaby, no snore, the record plays on.
- **Go to sleep** (`sleep`, bed; issue 078): a 9 second sequence (`docs/sleep.md`), not a plain wait. When it finishes the clock moves on to the **wake hour**: at least 7 hours later and never before 06:30 (`SLEEP_WAKE`: `clock` has `wake: { atLeast: 7, notBefore: 6.5 }`). A 22:00 bedtime wakes at 06:30 (8.5 hours), a 02:00 one at 09:00 (7 hours), a sleep at 14:00 at 21:00 (7 hours). Plant dryness, the deliveries and every listener get the real hours (`plantDry` has `addSkipped: true`: it adds however many hours the `clock` effect moved). Energy goes to 100, the bed is unmade, mood +10. Escape applies none of it.
- **Admire art** (`admire-art`, sofa): a scene that shows a full-screen picture of the south gallery wall (`view-gallery-wall`), then pushes in on one of the ten pieces (2x, 4x, 8x, scaled from the same picture, so the last is big square pixels) with a serious line at each level, and takes it away. A different piece each time, in the order of `src/game/art-pieces.ts` (the `artPiece` state variable, which wraps); that file holds all the text. Nobody walks; the map is unchanged.

## Notes
- The blinds use `window-blinds-open` and `window-blinds-closed`, on both east windows. The plain `window` sprite was deleted in issue 101.
- The coffee mug on the table (issue 065) is a prop (`mug-table`, 8x6 inside a 16x16 cell) drawn only while `mug` is 0: making coffee takes it off the table (the player carries the held-mug overlay) and drinking puts it back.
- The dinner plate (issue 065): the `plate` state variable, saved like the others; an old save without it starts at 0.
- `view-gallery-wall` is a labelled placeholder (320x192) until an art issue draws it from Marc's photos.

## Side projects (issue 051)
Side projects are data: `SIDE_PROJECTS` in `src/game/side-projects.ts`, each with its own points, cooldown, mood and energy change, good hours, picture and lines; `sideProjectTask` turns an entry into a task. To add one, add an entry and its id to the standing desk's tasks in `apartment.ts`. The desk offers every task that can start, so Work on side project is a choice beside Answer emails (issue 039).

Only one is written: **Work on side project** (`side-project-game`, desk). A cutscene that shows `view-side-project` (a lower-res picture of this game's own main room, with the small player at the desk, inside a monitor frame), three quiet lines, and puts the picture away. 45 points, 90 s cooldown, mood +4, energy -5, needs energy 10, best 20:00 to midnight. The wording is a draft for the text pass (037).

`view-side-project` is the real game rendered once at 320x192 in a browser, shrunk 2x by averaging 2x2 blocks and snapped to the palette (160x96), then set in the frame. To refresh it after the art changes, render a frame of the game with the player at the desk, redo the shrink and compose into `art/src/view-side-project.sprite`.

## Mirror (issue 041)
On the bath vanity, ahead of Brush teeth. **Look in mirror** is four tasks with the same prompt, each a short two-line dialog (`dialog-data.ts`, `MIRROR_*`); the vanity offers the first that can start:

| Task | When | Thresholds (`MIRROR`, config.ts) |
|---|---|---|
| `mirror-tired` | energy is low, any hour | energy at or below `tiredBelow` |
| `mirror-morning` | clock from `morningFrom` to `dayFrom` | 5 to 12 |
| `mirror-day` | `dayFrom` to `nightFrom` | 12 to 21 |
| `mirror-night` | from `nightFrom` to `morningFrom`, past midnight | 21 to 5 |

15 points, no state change, 60 s cooldown each. After one, the vanity falls through to Brush teeth. No mood change yet; mirror lines can use mood now that 038 has landed. Wording is a draft for the text pass (037).

## Good hours (issues 009d, 055)
A task can list `goodHours` (in `GOOD_HOURS` in `tasks.ts`): the times of day that suit it, such as coffee in the morning or dinner in the evening. Finishing it inside one multiplies its points by `TIME_OF_DAY.bonusMultiplier` (1.5).

The small yellow clock icon (`icon-good-hour`, 9x9) means "this pays extra now". It shows after the verb in the task prompt while the task can start at a good hour, and beside `X1.5` in the award popup when the bonus paid. The achievements list (L) has a one-line legend for it. If the sprite is missing, the prompt says `GOOD HOUR` and the popup says `GOOD HOUR X1.5` in words, as before.

## Mood (issue 038)
`mood` runs 0 to 100 and starts at 60. It is a nudge, never a lock: no task requires it. Every 1 game hour it moves `MOOD.driftPerHour` (3) toward `MOOD.rest` (50) and never past it, so it cannot stay at either end. Tuning is in `config.ts` (`MOOD`); the changes are in `tasks.ts`.

| Raises mood | |
|---|---|
| Take a nap +3, Go to sleep +10 | rest |
| Play three chords +10 | music (also pays +0.3 points per mood point) |
| Eat dinner +6, Eat takeout +5, Cook dinner +4, Drink coffee +4, Make coffee +2, Reheat +2 | food |
| Open blinds +5 (Close blinds -5 takes it back, so toggling is a wash) | light |
| Admire art +8, Flip the record +5 (only for a different record, at most once per 10 game minutes; no cooldown) | art and music |
| Write in journal +6 (pays +0.2 per mood point), Take a shower +6 | small rituals |
| Water plant +3, Make bed +3, Brush teeth +2, Take out trash +2, Take a moment +2 | |

| Lowers mood | |
|---|---|
| Doomscroll -8 | |
| Work (emails, couch, bed) -5 each | |
| Do dishes -2 | |

Low mood: crossing below `MOOD.lowBelow` (25) shows a "SIGH..." popup over the player. A slumped walk or different idle line is left for later. Mood changes go through `stateChanged` like any variable.

## Choosing a task (issue 039)
No per-object setting. An object offers the tasks that **can start right now** (off cooldown, requirements met), in the order they are listed on the object.
- Exactly one can start: nothing changes. `[E]` starts it.
- Two or more: the prompt shows the first, with `<1/3>` after the verb, and the player cycles. **Tab** (or **Q**) goes forward, **Shift+Tab** (or **Shift+Q**) backward, wrapping. `E` starts the shown task. Tab's browser focus move is prevented.
- Tasks that exclude each other through `requires` (blinds, make and drink coffee, the record sorts, make the bed and sleep) are never available together, so they stay automatic. The desk, the sofa, the bed, the dining table, the fridge, the bath vanity and the bookshelf become choices when several apply.
- None can start: the first task on the object is shown, greyed, with its reason or cooldown, as before. Unavailable tasks are not in the cycle.
- **Selection memory:** only a pick the player made is remembered, and only while they keep facing that object. It resets to the first available when they walk away, face another object, or change rooms. Finishing a task keeps the pick if it is still available; if it went on cooldown, or lost a requirement, the first available is shown. With one task left there is nothing to pick.
- The good-hour icon and the "why not" messages follow the shown task. The sound feature's record-stand check follows it too.
- The key is read from the pressed-key list (`Controls.keys`, with Shift from `keysDown`) inside `InteractionSystem.update`. It does nothing while a task runs (and not the frame one ends, so a Tab typed in the typing game cannot cycle), while a dialog is open, or while input is locked: all of those hand the system `NO_INPUT` or return before the check.
- Code: `InteractionSystem.choices` (the offered tasks when two or more), `nearby` (the shown one), `choiceIndex`; the prompt count is drawn by `drawPrompt` in `src/render/world-ui.ts`. Tests: `src/game/task-choice.test.ts`, `src/render/choice-prompt.test.ts`.

## Flatten boxes and opening packages (issue 066)
The boxes in the kitchen are the state variable `boxes`: 1 is the stack, 0 is flat, 2 is gone (issue 070; the 066 numbers keep their meaning, 2 is new). Flatten boxes (45 points, no cooldown since issue 071) is only offered with a stack, says `NO BOXES TO FLATTEN` otherwise, and sets it to 0. Opening a package at the front door (`collect-delivery`) sets it back to 1, so there is always something to flatten after a delivery. Several waiting packages give the same single stack. Take out recycling (`recycle-boxes`, 55 points) is done from the boxes themselves (issue 071; there is no recycling bin in the apartment, only the garbage bin, so the kitchen has none and its old tile is plain floor). It takes flat boxes out and sets 2. At the boxes a stack offers Flatten boxes, flat boxes offer Take out recycling, and gone boxes offer neither (the prompt shows Flatten greyed with `NO BOXES TO FLATTEN`), so the two never overlap and there is no choice to make. The recycling is hidden unless the boxes are flat (issue 070); the reasons `FLATTEN THE BOXES FIRST` and `NO BOXES TO TAKE OUT` stay on the task as a safety net. Take out trash is only at the trash bin, always available, and no longer shares an `exclusive` name with anything. Sprites: `boxes` (the stack), `boxes-flat` and `boxes-gone` (empty floor, nothing drawn), all 16x16 (issue 072: the pantry is its own piece, `pantry`, 16x32).

## Variants of one task (`exclusive`)
Tasks that are variants of one thing share an `exclusive` name on the task (the four mirror tasks use `"mirror"`). When more than one could start, only the first is offered, so the choice cycle never lists the same thing twice. Order in the task list decides which wins (worn out beats the hour).

## Cooldowns (issue 071)
A time cooldown is only there where nothing else stops you doing a task again at once. A task that already gates itself by state (the bed unmade, the blinds in the other position, a mug waiting) has `cooldown: 0` and the state message is the only thing that refuses it. Otherwise sleeping would make the bed wait on a cooldown from the last time it was made. Points and the repeat penalty (doing the same task quickly pays less) are unchanged; only the blocking went. A task that sets no cooldown gets `DEFAULT_TASK_COOLDOWN` (10 s). In code `STATE_GATED` in `tasks.ts` is the zero; `src/game/cooldowns.test.ts` checks each row.

| Task | Gate | Cooldown | Why |
|---|---|---|---|
| `make-bed` | `bedMade` is 0 (sleeping unmakes it) | 0 | state gate; was 30 |
| `open-blinds` | `blinds` is 0 | 0 | state gate; was 15 |
| `close-blinds` | `blinds` is 1 | 0 | state gate; was 15 |
| `coffee` | `mug` is 0, and clean plates | 0 | needs an empty mug, so it alternates with drinking; named for the apparatus on the table (issue 168) |
| `coffee-stove` | the same as `coffee`, and a pot on the stove | 0 | the stove's coffee, hidden while the stove is empty; named for the pot |
| `drink-coffee` | `mug` is 1 | 0 | state gate |
| `flatten-boxes` | `boxes` is 1 | 0 | state gate; a package puts the stack back |
| `recycle-boxes` | `boxes` is 0 (hidden otherwise) | 0 | state gate |
| `water-plant-droop` | `plantDry` at the droop line | 0 | watering resets `plantDry` |
| `water-plant` | `plantDry` at the thirsty line | 0 | watering resets `plantDry` |
| `collect-delivery` | a package is waiting | 0 | already 0 |
| `record-play`, `make-track`, `study-spanish`, `swap-*` | menus and editors | 0 | already 0 (they pay once, inside the activity) |
| `check-plant` | the soil is damp | 60 | the state does not stop repeated checking |
| `dishes` | `dishes` is 1 or more | 45 | the pile is refilled by cooking and eating; this keeps it from being farmed |
| `sort-records` (and year, fav, color) | each waits its turn, then the cycle wraps | 45 | the cycle never ends, so it can be repeated |
| `work`, `work-sofa`, `work-bed` | energy at least 10 | 30 | tiring but not blocked for long |
| `tidy-desk` | none | 90 | a gag; keeps it from being farmed |
| `order-takeout`, `eat-takeout` | one on its way / none on the table; a meal on the table | 0 | state-gated (issue 153), no cooldown |
| `charge-phone` | none (it can always be done; it only sets the battery to 100) | 60 | nothing in the state stops repeating it |
| `sleep` | tired or late at night | 60 | after sleeping the late hours can still allow it |
| `nap` | energy under `NAP.below` | 60 | a nap leaves you still under the line |
| `admire-art` | none | 60 | repeatable |
| `mirror-*` | the hour or being worn out | 60 | the hour still holds for a while |
| `contemplate` | none | 30 | repeatable |
| `side-project-game` | energy at least 10 | 90 | repeatable |
| `reheat`, `cook` | clean plates (at most 8 dirty); plus the `plate` rule above (issue 206) | 10 (default) | the plates only limit how many in a row; nothing else stops repeats |
| `eat-dinner` | food on the table, no takeout waiting; no clean-plate rule since issue 216 (the plate is already out; eating still adds 2 dirty dishes, which the variable clamps at 9) | 10 (default) | the `plate` alternation stops repeats |
| `take-trash`, `doomscroll`, `guitar`, `journal`, `fridge-stare`, `humidifier`, `brush-teeth`, `sit`, `shower` | none | 10 (default) | nothing stops spamming |

## What issue 177 built: the in-room shower scene

The shower (`shower`, 6 s, 70 points, mood +6, unchanged) now plays in the bath itself, no close-up (design: [shower-scene-design.md](shower-scene-design.md); Marc's answers d1 to d11 in issue 165). Three stages:

- **The pose.** `POSES["shower-tub"]` (`poses.ts`, `clothed: false`, on the `tub` piece at x 6, y 16, 16 x 48) with the sprite `player-shower-tub`: the head over a heap of soap bubbles from the chin down. The 48 px height puts its bottom edge on the tub's, so the stable draw sort puts it in front. The plain player is not drawn during the task; missing art falls back to the plain player. After the task the player stands on the tile they pressed E on, facing east, away from the tub (`TURN_AWAY_AFTER` in `config.ts`, applied on completion in `Game`; Escape does not turn them). The scene never writes `worn`: the robe comes from the shower occasion of issue 175.
- **The effects.** `TASK_PHASES` (`config.ts`) gives the task phases as fractions of its duration (`in` 0 to 1.0 s, `water` 1.0 to 4.6 s, `off` 4.6 to 6.0 s) and `Game.taskPhase` reads them (the sleep sequence keeps its own phase). `PARTICLES.taskEmitters.shower` makes four kinds from the existing pool: `showerDrop` (falls from the tap), `showerSteam`, `showerFog` and `foamBubble`; `PARTICLES.finish.shower` pops a burst of bubbles when the task completes. Reduced motion (`Game.reducedMotionAsked`, read live): an emitter's `motion` is `"moves"` (stopped) or `"still"` (only then); the steam and fog become a fixed set, the bubbles and the pop are not made, the drops stay.
- **The sound.** A `shower` bus (made when first used) and a looped noise voice with `hold` in the synth, and `ShowerSound` (`sound/shower-sound.ts`): a hiss while the phase is `water`, faded in over 0.25 s, a click (`showerClick`) when the water stops by itself, the hiss out in 0.12 s and no click for Escape. Music and a playing record are left alone; mute (the master gain) is never touched. The two noise layers are gain 0.03 and 0.025 (the design's 0.05 and 0.04 were cut to be safe; the snore's noise layer is 0.04 but low-passed at 300 Hz, so a white-noise hiss is much louder for the same gain). **Nobody has heard it:** tune `SHOWER_SOUND` in `config.ts` by ear.

Strings: none (no text in this scene). Tests: `src/game/shower.test.ts`.

**Mist over the tub (issue 177 follow-up, Marc's d1 answer).** The bubble-covered player looked odd before the water and after it stopped, so a dithered mist hides them (`PARTICLES.mist`, `particles/mist.ts`, drawn by the particles feature after the particles). It is a 4 x 4 ordered dither in paper and mist over an ellipse on the tub, not particles, so it uses none of the pool's budget (the whole shower peaks at 31 live particles of 200). Its density follows the task's progress: 1 on the first frame (the pose is covered before it can pop in), 0.12 by the time the water starts, 0.12 until it stops, then building to 1 at the end; after the task ends (a finish or Escape) it clears in 0.8 s while the pop burst goes off. Normal motion: the pattern drifts 3 px a second sideways and 2 up. Reduced motion: the same density, the pattern holds still. Only the shower has one; nothing in the sleep or other scenes changes.

