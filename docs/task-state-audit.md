# Task state audit: which tasks are connected to state, and which should be (issue 227)

*Written 2026-11-29. A research note; no game code was changed. Everything here was read from the code on `main` at that date, and the table in section 2 was produced by a throwaway script that loads the real task list (`TASKS` in `src/game/tasks.ts`) and the real apartment (`src/game/apartment.ts`), so every task id is in it.*

**The short version.** The game has 65 tasks (plus one stand-in task for ad encounters that is never in a room). 36 are connected to state in a way the player can see or that gates them, 20 touch only the ribbon numbers (energy, mood, battery) or a cycle nothing draws, and 9 touch no state at all. Six of those nine are stateless on purpose. Three should not be: **Take out trash** (`take-trash`), **Clean desk** (`tidy-desk`) and **Refill humidifier** (`humidifier`). One more, **Charge your phone** (`charge-phone`), is gated by a timer when a state already exists that could gate it. The first thing to build is the garbage, because it needs no new engine ideas and no existing task changes meaning (section 3.1).

## 1. How a task relates to state today

### The pieces
State is a short list of named numbers (`STATE_VARS` in `src/game/state-vars.ts`): `dishes` 0 to 9, `bedMade` 0 or 1, `boxes` 0, 1 or 2, `blinds`, `plate`, `takeout`, `takeoutOrdered`, `mug`, the plant's `plantStage`, `plantGrowth` and `plantDry`, `battery`, `energy`, `mood`, `clock`, `recordSort`, `artPiece`, and a few the game fills in by itself (`parcel`, `takeoutBag`, `giftLook`, `guitarOut`, `outfit`). Each has `initial`, `min`, `max` and a plain `meaning`. A save written before a variable existed starts it at its `initial` value (`docs/state.md`, the battery lines).

A task connects to those numbers in four ways, all data in `tasks.ts` (`STATE_RULES`), never engine code:
- **`requires`**: conditions that must hold for the task to start. Each has a `reason` shown (in the pixel font's capitals) when it is not met, for example `NO DIRTY DISHES`. A task that cannot start is not in the choice cycle at its object (Tab cycles what can start), or is shown greyed with the reason if nothing can.
- **`effects`**: changes made when the task finishes (`set` or `add`, clamped to `min` and `max`).
- **`pointsBonus`**: extra points per unit of a variable (Do dishes pays 10 more per dirty dish).
- **`cooldown`**: seconds of real time before the same task can start again (`DEFAULT_TASK_COOLDOWN` is 10, `src/game/config.ts`). Since issue 071 a task that already gates itself by state has `cooldown: 0` (`STATE_GATED`) so the state alone says when it can be done again; `src/game/cooldowns.test.ts` lists which tasks are which.

What the player sees comes from **variants** on a map object (`apartment.ts`; "first variant whose `when` holds wins", `appearance.ts`), from **props** with a `when` (the mug on the table, `mug` 0), from a conditional solid (`blockedWhen`, the package at the door), from the ribbon, and from the **decor store** (`game.decor`, `src/game/decor.ts`): which painting, plant or outfit is where. The decor store is not state variables; it is a list of item ids, and swap tasks change it. The pause pages show decor (THINGS, key I) and skills (K), not state variables.

Time enters in two ways. `State.tick` moves `clock`, `energy`, `mood`, `plantDry` and `battery` as game time passes (a game hour is 30 real seconds; `CLOCK.minutesPerSecond` is 2), and these are written into `tick` by name, not as data. The delivery queue (`src/game/deliveries.ts`) keeps its own hours and the game copies it into `parcel`, `takeoutBag`, `giftLook` and `takeoutOrdered` each frame, so those never disagree with a save (`syncParcel`, `syncTakeout` in `src/game/game.ts`).

Two more things look like state but are not variables: **outfit occasions** (`OUTFIT_OCCASIONS` in `config.ts`: finishing `sleep` puts you in the PAJAMAS slot, finishing `shower` in the ROBE slot, by writing the decor store), and **skills** (`src/game/skills.ts`, shown on the SKILLS page).

### A good example: cook, eat, dishes
This is the loop issues 065, 153, 206 and 216 built, and it is the pattern to copy.

| Step | Requires (and the plain reason when refused) | Changes | What you see |
|---|---|---|---|
| Cook dinner (stove) | `dishes` at most 8 (NO CLEAN PLATES), `takeout` 0 (TAKEOUT IS WAITING), `plate` 0 (FOOD ALREADY ON THE TABLE) | `dishes` +2, `plate` set to 1, energy +5, mood +4 | A plate appears on the dining table (`table-plate`) |
| Reheat leftovers (table) | the same three | `dishes` +1, `plate` 1, energy +8, mood +2 | The same plate |
| Eat dinner (table) | `plate` 1 (NO FOOD ON THE TABLE), `takeout` 0 | `plate` 0, `dishes` +2 (capped at 9), energy +15, mood +6 | The plate leaves; the sink in the kitchen looks fuller (`dishes-1`, `-2`, `-3` at 1, 2, 3 or more) |
| Do dishes (sink) | `dishes` at least 1 (NO DIRTY DISHES) | `dishes` 0, mood -2; pays 10 more per dish | The sink goes empty (`dishes-0`) |

Why it works: every step reads a variable something draws, every refusal gives a plain reason, a refused task simply is not offered (so the table shows only what you can do), and the cooldown is not needed because state says when it can happen again. There is no dead end: with no plate, Cook and Reheat are offered; with a plate, Eat; with nine dirty dishes the sink is always open. Two fixes show how the pattern can slip. Issue 206: Eat dinner used to be offered with nothing on the table, and Cook could put a second plate beside the first. Issue 216: Eat dinner required a clean plate even though the plate was already on the table, so with many dirty dishes a meal sat there uneatable until you washed up; the rule for eating now asks only for food, because eating consumes something already made. The lesson for new work: a task must require what it uses, not what making it needed.

The coffee mug (`mug`: make needs 0, drink needs 1, a mug prop on the table follows it), the blinds, the bed, the boxes and takeout work the same way.

### A bad example: Take out trash
In `tasks.ts`, `take-trash` is `{ duration: 4, points: 50 }` with the effect `mood +2` and no `requires`. The kitchen's bin (`N` in `KITCHEN`, `apartment.ts`) has the sprite `bin` and no variants. So: you stand at the bin, a 4 second wait plays, you get points and a little mood, and the bin looks exactly as it did. Ten real seconds later (the default cooldown; `docs/tasks.md` lists it among the tasks where "nothing stops spamming") you can do it again, forever. Nothing fills the bin, so there was never anything to take out. The only thing that discourages repeating it is the points halving for a repeat within 90 seconds (`SCORING.repeatDecay`). That is the opposite of Do dishes, where the sink tells you why and when.

## 2. Every task

How to read it. **Requires** and **Changes** are the real data (a variable name is a state variable; `>=` and `<=` are the inclusive `min` and `max`). **Cooldown** is in real seconds; `0` means state gates it or it is a menu. **Verdict**: *stateful* (it reads or sets a variable that something draws or that gates another task, or it changes the decor store), *partly* (only ribbon numbers, a cycle nothing draws, or a read with nothing changed), *by design* (stateless on purpose), *should be stateful*. The tasks listed under "by design" are by design because the note below says why. The 16 swap tasks and `examine-trinket-desk` are made from the decor slots (`DECOR_SLOTS` in `decor-data.ts`), so they are in the table with the rest.

| Task id | Name | Where | Requires | Changes | What the player sees change | Cooldown | Verdict |
|---|---|---|---|---|---|---|---|
| `make-bed` | Make bed | main: bed | bedMade <= 0 | bedMade=1, mood+3 | Bed sprite: unmade (brick) to made (leaf) | 0 | stateful |
| `charge-phone` | Charge your phone | main: nightstand | none | battery=100 | Phone battery in the ribbon fills (a bolt flashes); the charger prop does not change | 60 | partly (the cooldown stands in for a state it already has; see 3.2) |
| `order-takeout` | Order takeout | main: nightstand | takeoutOrdered <= 0; takeout <= 0 | takeoutOrdered=1 | Door tile shows a takeout bag about 2 game hours later | 0 | stateful |
| `open-blinds` | Open blinds | main: east windows | blinds <= 0 | blinds=1, mood+5 | Both east windows draw open blinds | 0 | stateful |
| `close-blinds` | Close blinds | main: east windows | blinds >= 1 | blinds=0, mood-5 | Both east windows draw closed blinds | 0 | stateful |
| `water-plant-droop` | Water drooping plant | main: bookshelf | plantDry >= 96 | plantGrowth+1, plantDry=0, mood+4 | Plant on the shelf stops drooping, may grow a stage | 0 | stateful |
| `water-plant` | Water plant | main: bookshelf | plantDry >= 6 | plantGrowth+1, plantDry=0, mood+3 | Plant may grow a stage; soil is watered | 0 | stateful |
| `check-plant` | Check plant | main: bookshelf | none | none | A line of text only; it is offered only when the plant is not thirsty | 60 | stateful (reads state, changes none) |
| `sort-records` | Alphabetize records | main: bookshelf | recordSort=0 | recordSort+1 | Nothing: `recordSort` is read by no sprite | 45 | partly (a real cycle that nothing draws) |
| `sort-records-year` | Arrange records by year | main: bookshelf | recordSort=1 | recordSort+1 | Nothing (see above) | 45 | partly |
| `sort-records-fav` | Rank records by favorites | main: bookshelf | recordSort=2 | recordSort+1 | Nothing (see above) | 45 | partly |
| `sort-records-color` | Arrange records by color | main: bookshelf | recordSort=3 | recordSort+1 | Nothing (see above) | 45 | partly |
| `work` | Answer emails | main: standing desk | energy >= 10 | energy-15, mood-5 | Energy and mood in the ribbon; the typing game; may trigger an ad | 30 | partly (ribbon only; fine) |
| `tidy-desk` | Clean desk | main: standing desk | none | none | Nothing. Points only | 90 | should be stateful (3.3) |
| `journal` | Write in journal | main: standing desk | none | mood+6 | Mood; points grow with the mood you already have | 10 (default) | partly (fine) |
| `record-play` | Choose a record | main: record stand | none | mood+5 | The music changes; mood only for a different record | 0 | partly (the record is sound state, not a variable; fine) |
| `make-track` | Make a track | main: standing desk | none | none | The track editor; a saved track joins the record menu | 0 | by design: a creative tool, its state is the saved tracks |
| `study-spanish` | Study Spanish | main: standing desk | none | none | The flashcards app; pays per card inside it | 0 | by design: Marc named it |
| `coffee` | Make pour-over coffee | main: dining table | dishes <= 8; mug <= 0 | dishes+1, mug=1, energy+2, mood+2 | Mug prop leaves the table (carried), dishes +1 | 0 | stateful |
| `coffee-stove` | Make stovetop coffee | kitchen: stove | dishes <= 8; mug <= 0 | dishes+1, mug=1, energy+2, mood+2 | Same as pour-over, started at the stove | 0 | stateful |
| `drink-coffee` | Drink coffee | main: dining table | mug >= 1 | mug=0, energy+8, mood+4 | Mug prop returns to the table, energy +8 | 0 | stateful |
| `reheat` | Reheat leftovers | main: dining table | dishes <= 8; takeout <= 0; plate <= 0 | dishes+1, plate=1, energy+8, mood+2 | Plate appears on the table, dishes +1 | 10 (default) | stateful |
| `eat-dinner` | Eat dinner | main: dining table | takeout <= 0; plate >= 1 | dishes+2, plate=0, energy+15, mood+6 | Plate leaves the table, dishes +2 (the sink fills) | 10 (default) | stateful |
| `doomscroll` | Doomscroll | main: sofa and bed | none | mood-8, battery-6 | Battery -6, mood -8; may trigger an ad | 10 (default) | partly (ribbon only; fine) |
| `work-sofa` | Code from couch | main: sofa | energy >= 10 | energy-15, mood-5 | Energy and mood in the ribbon | 30 | partly (fine) |
| `nap` | Take a nap | main: sofa | energy <= 75 | energy+25, clock+1, plantDry+1, mood+3 | Light moves one hour on, energy up; the bed is left alone | 60 | partly (fine) |
| `admire-art` | Admire art | main: sofa | none | mood+8, artPiece+1 | A full-screen zoom on a different painting each time | 60 | partly (fine: Marc named it) |
| `work-bed` | Work in bed | main: bed | energy >= 10 | energy-15, mood-5 | Energy and mood in the ribbon | 30 | partly (fine) |
| `guitar` | Play three chords | main: guitar | none | mood+10 | Guitar leaves its stand while played; mood; skill level (skills.ts) shapes the game | 10 (default) | partly (fine) |
| `fridge-stare` | Stare into fridge | kitchen: fridge | none | none | Nothing. Points only | 10 (default) | by design: a gag; the fridge has no contents to read (leave, section 5) |
| `humidifier` | Refill humidifier | kitchen: fridge | none | none | Nothing. The humidifier on the fridge top never changes | 10 (default) | should be stateful (3.4) |
| `take-trash` | Take out trash | kitchen: bin | none | mood+2 | Mood +2 and points. The bin looks the same | 10 (default) | should be stateful (3.1, the worked example) |
| `recycle-boxes` | Take out recycling | kitchen: boxes | boxes <= 1; boxes <= 0 | boxes=2, mood+3 | Boxes gone, mood +3 | 0 | stateful |
| `cook` | Cook dinner | kitchen: stove | dishes <= 8; takeout <= 0; plate <= 0 | dishes+2, plate=1, energy+5, mood+4 | Plate on the table, dishes +2 | 10 (default) | stateful |
| `eat-takeout` | Eat takeout | main: dining table | takeout >= 1 | takeout=0, plate=0, boxes=1, energy+15, mood+5 | Takeout and plate leave the table, a box stack appears in the kitchen | 0 | stateful |
| `dishes` | Do dishes | kitchen: sink | dishes >= 1 | dishes=0, mood-2 | Sink sprite goes to empty; points grow per dish | 45 | stateful |
| `flatten-boxes` | Flatten boxes | kitchen: boxes | boxes=1 | boxes=0 | Box stack becomes flat sheets | 0 | stateful |
| `brush-teeth` | Brush teeth | bath: vanity | none | mood+2 | Mood +2 | 10 (default) | by design: a small ritual; making it a need would be a chore (leave, section 5) |
| `sit` | Take a moment | bath: toilet | none | mood+2 | Mood +2 | 10 (default) | by design: a moment of nothing is the point (leave, section 5) |
| `shower` | Take a shower | bath: tub | none | mood+6 | The shower scene; afterwards you wear what is in the ROBE slot, the bath towel unless you chose another (an outfit occasion, `OUTFIT_OCCASIONS`) | 10 (default) | partly (changes your clothes through the decor store, not a variable) |
| `collect-delivery` | Open package | main: door tile | none | none | Opens the box at the door: the door tile clears, items join your things, `boxes`=1, a waiting takeout goes onto the table | 0 | stateful |
| `sleep` | Go to sleep | main: bed | any of (energy <= 60 or clock >= 22 or clock <= 5) | energy=100, bedMade=0, clock wake, plantDry +skipped, mood+10 | Light jumps 7 or more hours, bed becomes unmade, plants dry, you put on the PAJAMAS slot (an outfit occasion) | 60 | stateful |
| `mirror-tired` | Look in mirror | bath: vanity | energy <= 25 | none | A two-line dialog when energy is low | 60 | partly (reads state, changes none; fine) |
| `mirror-morning` | Look in mirror | bath: vanity | clock >= 5 <= 12 | none | A two-line dialog that depends on the hour or your energy | 60 | partly (reads state, changes none; fine) |
| `mirror-day` | Look in mirror | bath: vanity | clock >= 12 <= 21 | none | A two-line dialog that depends on the hour or your energy | 60 | partly (reads state, changes none; fine) |
| `mirror-night` | Look in mirror | bath: vanity | any of (clock >= 21 or clock <= 5) | none | A two-line dialog that depends on the hour or your energy | 60 | partly (reads state, changes none; fine) |
| `examine-trinket-desk` | Examine trinket | main: standing desk | none | none | Opens a close-up card of the trinket on the desk; offered only while one is there | 0 | stateful (decor store) |
| `swap-art-table` | Change painting | main: dining table | none | none | Swaps painting over the table in the room | 0 | stateful (decor store, not a variable; pays nothing by design) |
| `swap-art-desk` | Change painting | main: standing desk | none | none | Swaps painting over the desk in the room | 0 | stateful (decor store, not a variable; pays nothing by design) |
| `swap-art-bed` | Change painting | main: nightstand | none | none | Swaps painting over the bed in the room | 0 | stateful (decor store, not a variable; pays nothing by design) |
| `swap-plant-shelf` | Change plants | main: bookshelf | none | none | Swaps the shelf pots (vase, bowl, plant) in the room | 0 | stateful (decor store, not a variable; pays nothing by design) |
| `swap-lamp-sofa` | Change lamp | main: lamp table | none | none | Swaps the lamp in the room | 0 | stateful (decor store, not a variable; pays nothing by design) |
| `swap-rug-floor` | Change rug | main: sofa | none | none | Swaps the floor rug in the room | 0 | stateful (decor store, not a variable; pays nothing by design) |
| `swap-rug-bed` | Change bed rug | main: bed | none | none | Swaps the bed rug in the room | 0 | stateful (decor store, not a variable; pays nothing by design) |
| `swap-trinket-desk` | Display trinket | main: standing desk | none | none | Swaps the trinket on the desk in the room | 0 | stateful (decor store, not a variable; pays nothing by design) |
| `swap-worn` | Change clothes | main: bookshelf | none | none | Swaps what you wear in the room | 0 | stateful (decor store, not a variable; pays nothing by design) |
| `swap-furniture-record-stand` | Change record stand | main: record stand | none | none | Swaps the record stand in the room | 0 | stateful (decor store, not a variable; pays nothing by design) |
| `swap-furniture-nightstand` | Change nightstand | main: nightstand | none | none | Swaps the nightstand in the room | 0 | stateful (decor store, not a variable; pays nothing by design) |
| `swap-furniture-desk` | Change desk | main: standing desk | none | none | Swaps the desk in the room | 0 | stateful (decor store, not a variable; pays nothing by design) |
| `swap-furniture-sofa` | Change sofa | main: sofa | none | none | Swaps the sofa in the room | 0 | stateful (decor store, not a variable; pays nothing by design) |
| `swap-furniture-bookshelf` | Change bookshelf | main: bookshelf | none | none | Swaps the bookshelf in the room | 0 | stateful (decor store, not a variable; pays nothing by design) |
| `swap-coffee-table` | Change coffee gear | main: dining table | none | none | Swaps the coffee gear on the table in the room | 0 | stateful (decor store, not a variable; pays nothing by design) |
| `swap-coffee-stove` | Change coffee gear | kitchen: stove | none | none | Swaps the coffee gear on the stove in the room | 0 | stateful (decor store, not a variable; pays nothing by design) |
| `side-project-game` | Work on side project | main: standing desk | energy >= 10 | mood+4, energy-5 | A cutscene of a small room on a small screen; energy -5, mood +4 | 90 | partly (ribbon only; fine) |
| `contemplate` | Contemplate | main: sofa | none | none | A dialog of thoughts | 30 | by design: Marc's abstract task |

Counts, from the table: 65 tasks. **Stateful 36**: 19 with variables (`make-bed`, `open-blinds`, `close-blinds`, `water-plant-droop`, `water-plant`, `check-plant`, `coffee`, `coffee-stove`, `drink-coffee`, `reheat`, `cook`, `eat-dinner`, `order-takeout`, `eat-takeout`, `dishes`, `flatten-boxes`, `recycle-boxes`, `collect-delivery`, `sleep`) and 17 through the decor store (16 swap tasks and `examine-trinket-desk`). **Partly 20**: `sort-records` (4), `charge-phone`, `doomscroll`, `work`, `work-sofa`, `work-bed`, `side-project-game`, `nap`, `journal`, `guitar`, `record-play`, `admire-art`, `shower`, and the four `mirror-*`. **Stateless 9**: by design `make-track`, `study-spanish`, `contemplate`, `fridge-stare`, `brush-teeth`, `sit`; should be stateful `take-trash`, `tidy-desk`, `humidifier`.

Notes on the table:
- **Where**: all 65 are placed in a room by `apartment.ts` (checked: every task id appears on exactly one object, and no object names a task that does not exist). `doomscroll` is at both the sofa and the bed; it is one task.
- **The four `mirror-*` tasks** are one thing to the player: one prompt, "Look in mirror", and only the first that can start is offered (`exclusive: "mirror"`). They read `energy` and `clock` and change nothing. All four have the same points (15) and cooldown (60).
- **Good hours** are a time-of-day reading, not state, and are left out of the table. `tidy-desk` has 8 to 11; `take-trash` has 18 to 22.
- **The encounters**: the ad encounters are not in `TASKS`. After a completed `doomscroll` or `work` the game may start a stand-in task (`ENCOUNTER_TASK` in `game.ts`, `encounter: true`) that pays nothing and takes nothing. It reads mood to set how strong the ad is (`src/game/encounters.ts`) and saves its own small record. It is not a candidate: it is by design a random interruption, and its rule is that it never takes anything from the player.
- **Things that are connected to state but are not tasks**: the lamp's glow follows the clock through the lighting (the lamp has no switch), and the goldfish (issue 215) is a pure function of game time with no needs.

Why each "by design" is by design:
- `make-track`, `study-spanish`: tools with their own saved content (tracks, flashcards). Marc named Spanish as fine.
- `contemplate`: an abstract task; the whole point is that it changes nothing.
- `fridge-stare`: a gag ("nothing new has appeared since the last check", `docs/ideas.md`). The fridge has no contents in the game to read.
- `brush-teeth`, `sit`: small rituals; making them needs would turn them into chores, which the quiet-collecting rule rules out.

## 3. Proposals for the tasks that should not be stateless

The rules every proposal follows (Marc's, from the issue and `PLAN.md`): nothing is a chore; a full or dirty state is a small nudge and never a penalty; no needs bar that punishes; a refusal gives a plain reason like the existing ones; no dead ends (there is always something to do that moves it on, and starting values leave everything reachable). New wording is capitals the pixel font can draw. A new variable is saved with no extra code (`AchievementsFeature` writes every variable into `world.vars`; the loader keeps names the game knows), and an older save without it starts at `initial`.

### 3.1 Take out trash: the worked example (size M)

**State.** A new variable `trash`, 0 to 2: 0 an empty bin, 1 some, 2 full.
```ts
{ id: "trash", initial: 1, min: 0, max: 2, meaning: "How full the kitchen bin is: 0 empty, 1 some (the default look), 2 full. Cooking and eating takeout fill it, taking out the trash empties it." }
```
`initial: 1` is today's look, so the kitchen looks the same on a fresh game, an old save loads as it was, and the first Take out trash still works (so the "Kitchen Regular" achievement, which needs it once, and "Completionist" stay reachable). The golden frames (`src/game/golden/`) record only the main room and the sleep sequence, so kitchen art cannot disturb them.

**What the player sees.** The bin (`N` in `KITCHEN`) gets variants, first match wins: `bin-full` when `trash` is at least 2 (the bag bulges over the rim, the lid lifted), `bin` at 1 (today's picture, unchanged), `bin-empty` otherwise (a fresh liner, no bulge). Two new 16 by 16 sprites, both copies of `art/src/bin.sprite` with a few rows changed, as `docs/learn/05-state-and-sprites.md` describes. Optional later: a `trash-bag` held item while the task runs (the existing `held` mechanism, `poses.ts`).

**What it requires and changes, in the existing vocabulary.**
- `take-trash`: `requires: [{ var: "trash", min: 1, reason: "THE BIN IS EMPTY" }]`, `effects: [{ var: "trash", set: 0 }, { var: "mood", add: 2 }]`, `...STATE_GATED` (cooldown 0), and `pointsBonus: { var: "trash", perUnit: 10 }` on top of the 50 so a full bin pays more, like the sink.
- `cook`: add `{ var: "trash", add: 1 }`.
- `eat-takeout`: add `{ var: "trash", add: 1 }` (the containers and napkins). Marc named *ordering*; the box only arrives about two game hours later and there is nothing to throw out until it is eaten, so the fill goes on the eating. Say if you want it at ordering instead.
- Nothing else changes. Both fills clamp at 2, so cooking with a full bin is never refused and says nothing.

**How trash fits with the boxes.** They are two different flows that already look right together. `boxes` is cardboard: a stack when a package is opened or takeout is eaten (`collect-delivery`, `eat-takeout` set it to 1), flattened by Flatten boxes, taken out by Take out recycling (there is no recycling bin, it goes out from the boxes). `trash` is the bin by the boxes: food waste and containers from cooking and takeout. Eating takeout touches both, which is true to life: a box for the recycling and a bag for the bin. Neither flow reads the other, so neither can block the other.

**Quiet-collecting check.** A full bin is only a picture; no task requires an empty bin, no mood or energy drains, no text nags, no popup. The only refusal is Take out trash at an empty bin, in the same plain style as `NO DIRTY DISHES`. There is no dead end: cooking and takeout can always fill it, and an empty bin only means one task is hidden. The prompt appears greyed with its reason when nothing else is at the bin, like the others. A save with no `trash` starts at 1.

**Time.** Not filled by time in this proposal (decision d2 in the issue file). That is the fix to Marc's complaint: today the bin is "ready again" because 10 real seconds passed; now it is ready because you made some trash.

**Tests and docs the build must touch** (so the reviewer has a list): `src/game/cooldowns.test.ts` (move `take-trash` from the kept time cooldowns, where it is listed with `DEFAULT_TASK_COOLDOWN`, to the state-gated list), a rules test for the three tasks (a new `src/game/trash.test.ts` in the style of `blinds-and-plate.test.ts`), `docs/tasks.md` (the cooldown table row and the mood table), `docs/state.md` ("Variables added later"), `docs/text-review.md` (a new `take-trash` row for the reason), and the `art/src` sprites plus the generated PNGs (`npm run sprites`). `docs/learn/05-state-and-sprites.md` already walks through a 0 or 1 `trash` variable as a learning exercise; see decision d1.

### 3.2 Charge your phone (size S)

**Today.** `charge-phone` sets `battery` to 100 with a 60 second timer; nothing reads the battery, so the timer is standing in for a state that already exists (`docs/tasks.md`: "nothing in the state stops repeats, so it keeps one").

**Proposal.** Gate it on the battery: `requires: [{ var: "battery", max: 80, reason: "PHONE IS CHARGED" }]` and `...STATE_GATED`. The threshold lives in `BATTERY` in `config.ts` (`chargeBelow: 80`, to tune). The battery already falls an hour at a time (1 per game hour, 6 per Doomscroll, `config.ts`), so the charger becomes available about when it matters: after a few Doomscrolls or most of a game day (it starts at 40, so it is offered at once on a fresh game). The ribbon already shows the level, so the player sees why. No new art is needed.

**Quiet check.** A low battery still does nothing to you (nothing reads it); a charged phone only hides one task. No penalty, no dead end. A dead phone refusing tasks stays a postponed idea and this does not start it.

### 3.3 Clean desk (size M)

**Today.** `tidy-desk` has no requires and no effects, a 90 second cooldown to stop farming, and the gag "It was a pile. It is now several smaller piles." (`docs/ideas.md`).

**Proposal.** A variable `deskPile` 0 to 2. Writing in the journal and opening a package each add 1 (loose pages, packing slips); Clean desk requires 1 or more (`THE DESK IS TIDY`), sets 0, and its cooldown goes to 0 (`STATE_GATED`). The desk shows it with two props with a `when`, exactly how the mug prop works (`apartment.ts`, `MAIN_PROPS`, `when: [{ var: "mug", max: 0 }]`): a small paper pile at 1, a larger one at 2 (two new small sprites). The pile sits on the desk's left half, away from the trinket slot (`trinket-desk` at x 44, y 1). The gag line can stay if it is ever shown.

**Risk to settle in the build:** the desk is a furniture slot with several alternative desks (`furniture-desk` in `decor-data.ts`), so the pile must sit well on each desk top; check them all. This is why it is M and comes after the garbage. **Quiet check:** the pile starts at 0, so Clean desk (needed once for "Desk Job") is hidden until you journal or open a package; it stays reachable. A pile is only a picture; no task needs the desk clean; the one refusal is plain.

### 3.4 Refill humidifier (size M, optional)

**Today.** `humidifier` has no requires or effects; the humidifier on top of the fridge in the art never changes.

**Proposal.** A variable `humidifier` (water) 0 to 3 that falls with game time (about 1 per game day) and is set to 3 by the task, which requires 2 or less (`THE TANK IS FULL`). This is the one proposal that needs an engine idea: `State.tick` knows `plantDry` and `battery` by name (`src/game/state.ts`), so a third time-driven variable should first become data (a `perHour` on the variable's definition) rather than a third hard-coded line; the first stage of the build is that small change, with `plantDry` and `battery` moved onto it and their tests unchanged. The tank level shows as a small prop on the fridge top (3 looks) or a light; an empty tank only dims the picture and changes nothing else.

Recommended: do this last and only if Marc wants it (decision d6); the other three give most of the value.

### What else was considered
`sort-records` (4 tasks, a real cycle `recordSort` that nothing draws), `doomscroll`, the `work` tasks, `nap`, `journal`, `guitar`, `record-play`, `admire-art`, the mirrors and `shower`: they touch the ribbon, the clock, a cycle, the decor store or sound, which is state the player already sees, so they are left (section 5). Possible *new* tasks that would add state (a lamp switch, a laundry basket, a window to open, mail) are not part of this audit, which is about the tasks that exist.

## 4. Staged build issues (ready to paste)

Sizes are rough: S under a day of work, M a day or two with art, L more. Order is by value and risk.

1. **Garbage: a bin that fills and empties.** Summary: "The bin fills when you cook or eat takeout and Take out trash needs something in it; the bin shows empty, some or full." Size M. Depends on: none. (Section 3.1; if decision d1 picks the learn exercise, split into 1a the 0 or 1 version as learn module 5 and 1b the third look and takeout.)
2. **Charge your phone follows the battery.** Summary: "Charge your phone is offered when the battery is low, not on a timer; the cooldown goes." Size S. Depends on: none (section 3.2).
3. **Clean desk: a pile that builds.** Summary: "The desk collects a small pile when you journal or open a package; Clean desk clears it and needs one." Size M. Depends on: none, but after 1 so the pattern is proved (section 3.3).
4. **Time-driven variables as data, then the humidifier tank.** Summary: "Let a state variable fall by game time from its definition, then give the fridge humidifier a water level." Size M. Depends on: none (section 3.4). Optional.

Nothing here depends on the window sill (issue 226) or touches the decor slots, except the desk piles' check against the desk variants (issue 3).

## 5. Leave alone, and why

- **`make-track`, `study-spanish`, `contemplate`, `admire-art`, `side-project-game`**: the tasks Marc named as fine, plus the creative and abstract ones. Their state, where they have any, is elsewhere (saved tracks, flashcards, the picture you zoom on).
- **`fridge-stare`**: a gag with nothing in the fridge to read; making it read food would invent a pantry model for one joke.
- **`brush-teeth`, `sit`**: rituals; tying them to a need is a chore.
- **`shower`**: already changes your clothes through an outfit occasion and has a full scene (issue 177).
- **`work`, `work-sofa`, `work-bed`, `doomscroll`, `nap`, `journal`, `guitar`, `record-play`**: they act on energy, mood, the battery, the clock and sound. That is state, drawn in the ribbon and the light.
- **The four `sort-records` tasks**: a real cycle with no picture. A shelf that looks different for each order is four sprites of a shelf full of records for a small gain; if it is ever wanted it is an art issue, not a state issue.
- **The four `mirror-*` tasks**: they read the hour and your energy; there is nothing to change.
- **All swap tasks and `examine-trinket-desk`**: they already change the room through the decor store and pay nothing on purpose.
- **The ad encounters** (see section 2 notes).

## 6. Open decisions

Marc answers these one at a time. They are recorded in `issues/227-task-state-audit.md` (the `decisions` list), each with a recommended default, in the order to ask:

- **d1.** Garbage as learn module 5 (Marc builds the 0 or 1 version on `learn/full-bin`) or as a normal build issue? Recommended: a normal build issue for the full version, and update module 5 afterwards to point at the real result.
- **d2.** Should the bin also fill with the passing of time? Recommended: no, only what you do fills it.
- **d3.** Should a fuller bin pay more points (10 per level, like the sink)? Recommended: yes.
- **d4.** Gate Charge your phone on the battery (offered at 80 or less)? Recommended: yes.
- **d5.** Build the desk pile (issue 3)? Recommended: yes, after the garbage.
- **d6.** Build the humidifier tank (issue 4)? Recommended: not yet; it needs the engine change first.

## 7. How this was checked

The table was generated from the real data (`TASKS` and `APARTMENT`) with a throwaway script outside the repo, and the verdicts and the "what the player sees" column were written by reading `tasks.ts`, `apartment.ts`, `state-vars.ts`, `decor-data.ts`, `game.ts` (`syncParcel`, `collectDeliveries`, `OUTFIT_OCCASIONS`) and the issue 206 and 216 changes. Not done: nothing was played in a browser; the sprite sketches in 3.1 and 3.3 are descriptions, not drawn art.
