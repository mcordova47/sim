# A window sill that holds anything, and more than one of a kind (design, issue 226)

Status: design for Marc to confirm (2026-11-29). Nothing is built; `src/` and `art/` are untouched. This note is meant to be read on its own (no Claude needed). It reopens decision d2 of issue 169 (the sill was "still items only", Marc changed it by hand on 2026-11-29) and it is the design the cutting of the botany skill (issue 220, level 4) waits on. It follows [decor.md](decor.md), [decor-expansion-design.md](decor-expansion-design.md) (sections 3 and 9), [plant-pots-design.md](plant-pots-design.md) and [sync.md](sync.md). Every claim about the code was checked against the code on `main` at commit a7d40e96; section 9 lists what was and was not checked.

## The design in a few lines
- **The sill is a general place, not a plant slot.** Two places, one on the lower half of each east window (`sill-window-lower` at abs (288, 112) and `sill-window-upper` at abs (288, 64), 16x16 each). A place takes any still thing that is 16x16: trinkets, the dried and low plants (still), and the new plant copies below. It has no care variables of its own at first (nothing to water, nothing to forget).
- **More than one of a kind comes from copies, and a copy is its own item.** Taking a cutting from a houseplant you have in the plant pot gives you a new item, "POTHOS CUTTING", with its own id (`plant-pothos-copy-1`, and a `-copy-2`). Everything that already works for items (the owned list, the sync union, the THINGS page, the swap lists, saves) keeps working unchanged, because to the game it is simply one more item. This is the cheapest of the three ways to hold duplicates (section 4) by a wide margin and it needs no change to the save format.
- **A copy is a small still plant, drawn with art that already exists** (the parent's third look, stage 2: `plant-2`, `pothos-2`, `monstera-2`, `spider-2`, all 16x16; the later stages are bigger or are the flowering or overhanging looks and do not fit a 16x16 place), so the first build needs no new plant art. Optional later steps give the sill a shared, never-punished water (one watering for the whole sill) and a rooting jar that takes a game day or two.
- **Cutting is a botany level 4 task** at the cube bookshelf. It needs the parent plant in the plant pot to be grown (at its third look, stage 2, or later). Nothing is used up and nothing is lost: the parent stays as it was.
- **Quiet collecting holds**: no scarcity, nothing required, nothing lost, an empty sill is calm, saves from before load unchanged (section 6).
- **Build in small releasable stages** (section 7): the sill places (M), the copies as data (S), the cutting task (S to M, after the botany skill, issue 220), then two optional ones (shared sill water, M; rooting jar, M). Issue 169 keeps the wall shelf; the sill half of 169 moves here.

## 1. How items, ownership and slots work today (the facts)

All of this is in `src/game/decor.ts` and `src/game/decor-data.ts` unless another file is named.

**Items.** An item (`DecorItem`) is one row of the table `DECOR_DATA.items`: an `id` that starts with its kind (`plant-snake`, `validateDecorData` enforces it), a `name`, a `kind` (`art`, `plant`, `lamp`, `trinket`, `furniture`, ...), a `sprite` and a size `w` x `h`, and optionally a `family` (sprites chosen by the plant's state), a `plantKind`, `empty`, `slots`, `how`/`from` (where it came from), `note` and `taskName`. An id the game does not know is kept in a save and ignored.

**Ownership is a set of ids.** `Decor` holds `owned` as a `Set<string>` and saves it as an array of ids (`DecorSave.owned`). `Decor.own(id)` returns false when the id is already in the set. There is no count anywhere. `DECOR.maxOwned` is 500 and `maxIdLength` 64 (`config.ts`).

**Slots and one item per place.** A slot (`DecorSlot`) is a place with an `area` (a 16x16 rectangle in the room), the `kinds` it takes, optionally `plantKinds`, `default`, `object` (the map piece where you change it), `via` (changed from another slot's task, which must be on the same object) and, for a growing plant, three variable names `stageVar`, `dryVar`, `growthVar`. `placed` maps slot id to item id and holds only slots that differ from their default. An item is **shown in one place at a time**: `displayedAt(id)` returns the one slot that shows it, `inventory()` is what you own and no slot shows, and `plan` swaps two slots when an item is moved from one to the other (issue 073).

**What fits.** `fits(slot, item)` is true when the item's kind is in the slot's kinds, the sprite size equals the slot's size, the item's `slots` list (if any) names the slot, and, for a plant item in a slot that has `plantKinds`, the item's `plantKind` is one of them. `PlantKind` is `house | dried | low` (`decor-data.ts`); issue 182 added it. Today: the plant pot (`plant-shelf`) takes `house`, the vase (`pot-vase`) `dried`, the bowl (`pot-bowl`) `low`. There is no rule that keeps a live plant out of a slot without variables.

**Swapping.** One swap task per object that names a slot (`swap-<slot id>`, generated in `tasks.ts`); it is offered only when there is a real spare (`Decor.canChange`; items marked `empty` do not count as spares). The three bookshelf pots share one list, "Change plants" (activity `pot-slots`), because the vase and the bowl name `via: "plant-shelf"`. A live plant put over a live plant starts small (`activities/swap-decor.ts`, `pot-slots.ts`: the slot's three variables go to 0).

**Plant care exists for exactly one pot, by name.** `plantStage`, `plantGrowth` and `plantDry` are declared in `state-vars.ts` and are read by name in: `state.ts` (`tick` adds the hours to `plantDry`), `tasks.ts` (`nap` adds `NAP.hours` and `sleep` adds the skipped hours to `plantDry`; the three care tasks have `liveSlot: "plant-shelf"`), `plant.ts` (`DROOPING`, `THIRSTY`, `WATER_EFFECTS`, `settlePlant`), `game.ts` (when `plantGrowth` changes it settles `decor.growth("plant-shelf")`) and `particles/feature.ts`. What is already general is the store: `Decor.look`, `growth(slot)`, `isLive(slot)` and `frozenVars()` all work per slot from the slot's `stageVar`, `dryVar` and `growthVar`. So a second live place needs a clock, tasks and a settle, which is the L piece in the plant pots design. `Decor.look` for a slot **without** variables shows an item of a family at stage 0 for ever (`stageVar` missing reads as 0): a live plant put on a varless slot would sit as a sprout, not drooping and not growing.

**`Decor.isLive(slot)`** is true when the item in the slot has a family that has stages or droops. `frozenVars()` collects the variables of every slot that holds something not live, and `ApartmentState` refuses to raise a frozen variable (`state.frozen`), which is how a dried arrangement in the plant pot paused the snake plant before issue 182.

**The Change plants list and the THINGS page.** THINGS (`achievements/inventory-draw.ts`, fed by `Decor.entries()`) lists one cell per owned item, with no counts and no totals, in the order you got them, and silhouettes for things an ad showed you and you did not take (`seen`). It pages (`thingsPages`) when there are more cells than fit. The pots list shows one row per pot.

**The pool and the ladder.** `itemPool` (`encounter-draw.ts`) is every item that is not `how: "start"`, not a TEST item and not `empty`, of a kind the ads sell. The ladder (`encounter-ladder.ts`) lists every sellable item; a test fails until a new one is in it. Deliveries refuse an owned id (`Deliveries.deliver` returns false for one you own), so a package is always new.

**Saves and sync.** `parseDecor` seeds `owned` with every slot default and every `how: "start"` item, keeps unknown ids, keeps a placement only when the slot exists, the item is known, fits, is owned and is not already shown by an earlier slot (`used`), and moves an item that no longer fits a slot to a sibling pot (`via`) that takes it (issue 182). The sync merge (`src/game/sync/merge.ts`): `owned` is the **union** of both sides, capped; `placed`, `outfits` and the whole apartment (`world`, which holds the state variables such as `plantDry`) come from the side that was played more recently; the delivery queues lose anything the union now owns; `seen` is a union minus what is owned. So everything that is a set of ids only grows, which is what makes the merge safe, and everything that depends on time or position travels whole with the newer side.

### Exactly why you cannot hold two of the same plant today
1. **The id is the thing.** Ownership is a set of ids, so "two pothos" cannot be written down: the second `plant-pothos` is the same set member.
2. **Every way of getting an item refuses an id you own**: `Decor.own` returns false; `Deliveries.deliver` returns false; the encounter ads treat an owned item as a repeat (`has(itemId)` in `ItemPool`).
3. **An item is shown in one place.** `displayedAt` returns one slot. Even if you owned two, `plan` and `parseDecor` (`used`) would treat a second placement of the id as moving it.
4. **Plant state belongs to the slot, not the item.** The stage, growth and dryness of the plant in the pot are the pot's three variables, so a plant that moved would keep no age of its own.
5. **The plant pot holds one plant and the sill does not exist yet.** The other houseplants sit in the inventory while one grows. That is the "locked out" Marc described.

## 2. The sill as a general slot

### What the room gives
The east wall has two windows, both 16x32 (`apartment.ts`: `w` at col 18 rows 3 to 4, abs (288, 48); `W` at col 18 rows 6 to 7, abs (288, 96)), both drawn **edge-on**: in `art/src/window-blinds-open.sprite` and `-closed.sprite` only x 10 to 15 is glass and x 0 to 9 is transparent, so the wall shows. Both windows use the same `WINDOW_BLINDS` definition (same two sprites, same tasks, one `blinds` variable). The blinds slats sit in the top half; the lower half is plain glass, which is where a sill goes. You can face the upper window from col 17, row 4 (col 17, row 3 is the radiator) and the lower one from col 17, rows 6 and 7; neither touches a floor tile or a task spot. This was measured in issue 148 (`decor-expansion-design.md`, section 9) and the trinket design (`trinket-display-design.md`): an item on the glass floats on the wall without a ledge; a drawn ledge about 12x2 fixes that.

### How many places: recommended two, one per window
| Option | Places | Art | Notes |
|---|---|---|---|
| One (issue 169 as filed) | the lower window only, abs (288, 112) | a ledge on the lower window only, so the two windows need their own sprites (4 window sprites instead of 2) | Smallest room change, but it costs more art than two places because the windows share their sprites today. |
| **Two (recommended)** | lower (288, 112) and upper (288, 64) | one ledge baked into the two shared window sprites (open and closed), so both windows get it | The cheapest art and the least code: two data rows. Each window has its own swap task. |
| One long sill | five cells down the wall (rows 3 to 7), including the wall between the windows | a ledge piece over the wall tile and the two windows | A long sill is more of a room change and the one swap list would be five rows (the pots list shows two rows per pot on the phone view; five rows would probably not fit 224 x 208; not tried). Not recommended; `via` also needs one object, and the windows are two. |

Two places also fit the copies: parent in the pot plus a copy on each window is three of one kind, which is as far as this needs to go.

### What a place takes
`kinds: ["plant", "trinket"]`, 16x16, and `plantKinds: ["dried", "low", "window"]`. So it takes: the still dried arrangements (they also fit the vase), the still low plants (they also fit the bowl), trinkets, and the **copies** (a new plant kind `window`, section 4). It does **not** take the four houseplants themselves (snake, pothos, monstera, spider) or instruments, for these reasons:
- A houseplant's look comes from the pot's variables. On a sill without them it would be a sprout for ever (section 1), and the plant is a single item, so it cannot be in two places anyway. Cuttings are exactly how a houseplant gets onto the sill.
- Instruments are bigger than 16x16 art and not small.
- This keeps the rule the plant pots design already has: a live plant fits only a place that has plant variables.

That is the `fits` change (`plantKinds` already exists; `PlantKind` gets one more word, `window`). Whether an original houseplant may also stand on the sill, shown at a fixed size, is decision d8 (default no).

**An empty place** draws nothing and starts empty (a slot without a default, issue 151), so a fresh game looks the same except for the ledge. Which of the old items is on the sill is the player's choice; nothing is placed automatically except when a cutting is taken (section 4).

**Where you change it.** (Stage A also has to settle two side effects of the sill taking trinkets and plants: `tasks.ts` `EXAMINES` makes an "Examine trinket" task for every slot with a `trinket` kind, offered on the tile that holds the slot, so each sill place would get one even when it holds a plant copy or a dried arrangement; the recommendation is to offer it only when the place holds a trinket, a small gate. And the always-owned EMPTY VASE and EMPTY BOWL fit the sill through `plantKinds` `dried` and `low`, so they would appear in its change list; recommended: keep them out of the sill with `slots` lists on those two items so a sill never offers an empty pot.) Each window gets its own piece name (`UPPER WINDOW`, `LOWER WINDOW` in the room's legend; today both are "window and blinds", and `apartment.test.ts` asserts that name for both, so stage A updates that test) because `swapProblems` finds a piece by name. Each piece's `tasks` list gets its own swap task (`swap-sill-window-lower`, "Change sill"; no "the"), offered only when a real spare fits. This reuses the plain swap list (`swap-decor`), not the pots list; a window's change list is one row. The two windows share their `WINDOW_BLINDS` data, so each needs its own copy of the definition with its own name and tasks. Where does it appear: at the lower window the blinds tasks plus one swap plus the Examine (4 at most); the same at the upper.

### Which plant care a sill plant gets
Three choices, cheapest first:
1. **None (recommended first).** Copies are still items. No variable, no task, no droop. This costs nothing in the save and in `sync/merge.ts`, because there is no new state. They are the same as the dried arrangements: pretty, never asking.
2. **One shared sill clock (optional, stage D).** One watering for the whole sill: a variable per place (`sillDry`, and `sillDryUpper`, see below; game hours since the sill was last watered), with one free task "Water sill plants". Past `PLANT.droopAfterHours` (96 game hours, four game days, about 48 real minutes at `CLOCK.minutesPerSecond` 2) the copies show their wilted look; one watering and they are fine; nothing is ever lost and no growth is counted. Cost: one variable per place in `state-vars.ts` (or one variable plus a `frozenVars` change) and the same hand-written hour-adding lines as `plantDry` (`state.ts` `tick`, the `nap` effect and the `sleep` effect in `tasks.ts`); better, the generic `ages: true` clock the plant pots design proposed, which advances every such variable by the elapsed hours and is also what cut flowers (171) and the bowl's mist (190) need. A copy's wilted look reuses `plant-wilted`, `pothos-wilted`, `monstera-wilted` and `spider-wilted`, which exist (art/src), so no new art; a small tweak lets a no-stage family name its wilted sprite (today the name is `<family>-wilted` by rule, `Decor.look`). **Not one shared variable as first written:** `validateDecorData` does accept two slots naming the same `dryVar` (tested with a throwaway script), but `Decor.frozenVars()` treats every slot whose item is not live as frozen, and an empty place or a still item counts, so a variable shared by both places would be frozen whenever either place was empty or held a still item. So stage D needs either one variable per place (`sillDry` for the lower, `sillDryUpper` for the upper; each copy ages only while on its own place, and a watering sets both) or a change to `frozenVars` so that a variable is frozen only when no slot that uses it is live. Either is S to M and is part of stage D's size. The state variable goes with the newer side in a sync merge, like `plantDry`.
3. **Full care per place (not recommended).** Each place gets its own stage, growth and dry variables, its own three tasks, its own settle and particles: the L piece. A second watering loop is more care, and care is what the quiet rule keeps optional. Skip.

**What this does to the save and the sync merge.** Choice 1 changes nothing. Choice 2 adds one variable with an initial value; an old save loads it at that value (`state-vars.ts` initial), exactly as `vaseAge` was planned to. The merge needs no code: variables travel in `world` with the newer side. The new slots add nothing to a fresh save (`placed` holds only slots that differ from their default, and these have none, so an empty sill is absent from `placed`).

## 3. What 169, 171, 190 and 220 already say about it (so this note agrees with them)
- **169** (shelf and sill) built the sill as "still items only"; d2 now points here. The wall shelf (three trinket places above the bookshelf) is independent and stays in 169; the sill half is replaced by stage A below.
- **171** (cut flowers) puts cut flowers in the vase and needs a per-slot clock and `Decor.become` (an item changes look in place). It must be built before this note's optional stages D and E; and it can use the sill as its place to dry flowers, see section 5.
- **190** (live low plants) says live low plants fit the bowl only and the sill takes still ones (d10 of 179). That stays: while the bowl's low plants are still (today) they fit both; when 190 makes them live they leave the sill (an item no longer fit goes to the inventory with the existing rule, nothing is lost; if wanted, a rule can move it to a sibling place). The copies are unaffected by this.
- **220** (botany): d4 gives misting at level 2, a cutting at level 4, repotting at level 6, never required; d1 says every unlocked action has a visible effect. The levels count waterings: the table in docs/skills-research.md has thresholds of roughly 4, 10, 20, 35 and 55 for something done as often as the guitar, and 220's d5 says six levels, 0, 4, 6, 10, 15, 20 more sessions, so level 4 is reached after about 20 waterings. Check the real thresholds when 220 builds. 220 itself says do not build duplicates or the general sill there.

## 4. Duplicates: how to have more than one of a kind

### The three options
| | A. Copies are their own items (**recommended**) | B. Counted ownership: `owned: { id: count }` | C. Instance ids for each placed plant |
|---|---|---|---|
| Idea | a cutting makes `plant-pothos-copy-1` (then `-copy-2`), a normal item in the table | the same item id owned several times | every owned thing has its own id (`pothos#17`) and its own state |
| The save | unchanged: `owned` is still an array of ids, `placed` still slot to id | the shape of `owned` changes (an old build reading it would see junk and fall back to defaults); or an additive `copies: {id: n}` field next to the array | `owned` becomes a list of records; every reader changes; old arrays need a migration |
| Sync merge | unchanged and monotonic: the union of ids; both devices making `copy-1` give one `copy-1`, both making `copy-1` and `copy-2` give both | needs a max per id; monotonic; but merging `placed` by id cannot say which copy sits where | merging two lists of instances needs identities that two devices can agree on (they can not, without a shared clock); not safe |
| `displayedAt`, `plan`, swap lists, `parseDecor` | unchanged | all rewritten to count and to pick a copy (`displayedAt` returns one slot; `used` in `parseDecor` assumes one) | all rewritten |
| THINGS page | one cell per copy (two cells, the same picture): no counts, as the rules say | needs a count or a repeated cell; "no totals" has to be re-read | one cell each |
| Plant state | still the slot's variables; a copy is still, so none | same | per instance: the biggest change, and the real reason it is L |
| Ladder, pool, deliveries | copies are excluded from the pool by a tag (one filter) and `how: "cutting"` | owned stops meaning "do not offer": the pool and deliveries would have to learn counts | all of it |
| Cost | S to M | L | XL |

Recommendation: **A.** It reuses every rule that exists and cannot break an old or a merged save. Its limit is a fixed number of copies per plant, which is exactly the cap you would want anyway (decision d3, default two copies of each plant). The ids are declared in the data table, so the tables stay the thing that says what exists. Its one oddity is that the THINGS page shows a copy as its own cell (POTHOS CUTTING), which is also the honest picture: you have two small pothos.

How an A item is written (for the build): `{ id: "plant-pothos-copy-1", name: "POTHOS CUTTING", kind: "plant", plantKind: "window", sprite: "pothos-2", taskName: "pothos cutting", w: 16, h: 16, how: "cutting", from: "YOUR OWN CUTTING", note: "..." , tags: ["cutting"] }`, one for each of the cuttable plants and each copy number, generated by a small helper in `decor-data.ts` from the parent's id. The pool, the ladder test and the THINGS "from" text each need one line to know about `how: "cutting"` (`FROM_BY_HOW` is a typed record of the allowed values). The copy's sprite is the parent's full-size art, existing art: `plant-2`, `pothos-2`, `monstera-2`, `spider-2`, all 16x16 (checked in `art/src`); how they look standing on a window ledge has not been looked at (section 9).

**One merge trap to know about (for 171 as well).** `owned` is a union that only grows. An item that is removed from `owned` when another replaces it (the keepsake alternative in d7 of `plant-pots-design.md`, where a bunch that dries is replaced by a separate item and "the fresh item is no longer owned"; the in-place `Decor.become` that issue 171 plans, where the item only changes look, is not affected) would **come back** after a sync merge, because the other device still has it in its union. So do not make a cutting, a jar or anything else a thing that is consumed. Everything here only adds items. If 171 ever builds the keepsake version with removal, it needs a tombstone or must keep the old item owned.

### How a cutting works as a botany unlock (issue 220, level 4)
**What you do.** A free task at the cube bookshelf, "Take a cutting" (no "the"; it follows the item's `taskName`, like the other plant tasks: "Take a pothos cutting"), offered when all hold: your botany level is 4 or more; the plant pot holds a live houseplant grown, meaning at stage 2 or later (every houseplant has a stage 2: the snake plant has stages 0 to 3, the pothos 0 to 5, the monstera 0 to 4, the spider plant 0 to 3; `Decor.look` and `growth` already expose the stage); and a copy of that plant is not yet owned or one is still free (copies are capped, decision d3). It takes a moment (about as long as watering) and plays a short line in the game's plain voice. It does not use up anything: the plant stays as it was, its stage and dryness untouched. Points are small and the usual diminishing returns apply, as for any task; the skill never gates a task.
**What you see.** A line when you do it ("YOU TAKE A CUTTING. IT GOES ON THE SILL." in the game's capitals and plain voice, text pass later), then the copy is on the sill: it is placed at the first free sill place, so the window visibly changes. If both places are taken it goes to the inventory and the line says it is in your things. It never replaces something you put on the sill.
**How long it takes to root.** Recommended first build: it does not; the copy arrives as a small potted plant at once. Waiting is optional texture, not a rule (decision d7). The optional stage E gives it a jar: the cutting stands in a jar of water for two game days (about 24 real minutes) and then looks potted. That needs the per-slot clock, so it must follow 171, and the jar has to be a second look of the same item or a second item; because owned never shrinks (the trap above), it would be a look of the item, driven by a clock on the sill, not a replacement.
**What it grows into.** Nothing: a copy does not grow (no stage variable, no growth). Under the optional shared water it can droop and recover. This is on purpose: growth is the plant pot's story, and a copy is a keepsake of it.
**Does it take a plant you own?** It takes the plant you are showing in the plant pot once it is grown (stage 2 or later). You cannot cut a plant sitting in the inventory, which keeps the verb tied to something visible. Swap the plant you want to copy into the pot, wait until it is grown, cut, and swap back; growth is not lost on the way (a live plant swapped for a live plant starts small, as today, so the cutting from it is something to do before swapping it out). Decision d6 asks whether any owned houseplant may be cut. Which plants are cuttable: the four houseplants (decision d5).

## 5. A good home for drying cut flowers (a suggestion for 220 and 171)
220 says drying cut flowers is something botany unlocks and that the idea (docs/ideas.md, "Drying flowers as an active choice") is that cut flowers sit somewhere and drying them is a choice that takes some time; then you collect them and put them in the vase. The window sill is a natural place for them to sit: it has light, it is small, it needs the same clock the optional sill water uses, and it is the place that now holds "anything". Not decided here; 171 and 220 should say. A level between 2 and 4 (say level 3) would fit the 220 ladder, but that is 220's choice, and it waits for 171.

## 6. The quiet-collecting rule and old saves
- **No scarcity.** Copies are capped (default two) but nothing counts or shows what you lack; the task simply stops appearing when the copies are all owned, with no message. No price, no timer that costs you, nothing required: the sill can stay empty for ever, and the cutting is something the botany skill makes possible, never something it asks.
- **No required care.** The first build has no care at all. The optional water only changes a look and never costs anything, and a droop is never a loss (as the plant pot's).
- **No loss.** Nothing is consumed or broken. The parent stays whole. A copy leaves the sill only when you put it away, and goes to the inventory. Copies are never sold or given again (the pool skips them).
- **Old saves lose nothing and load unchanged.** The two new slots have no default so they are empty in an old save and absent from `placed`; `owned` is unchanged; the ledge art is the only difference on a fresh game. One more quiet difference: a save that already owns a spare dried arrangement, low plant or trinket gets "Change sill" at both windows (it is offered only when there is a real spare, as every swap is), the same as when any other spare arrives. No version bump (as for every decor change so far). A save with a dried or low item still in the vase or the bowl stays there; moving it to the sill is a choice.
- **A newer save in an older build.** Unknown ids stay in `owned` (kept but ignored, `parseDecor`); a placement in a slot the older build lacks is not kept, so the copies would sit in the inventory of the old build and the placement is lost until the newer build writes it again. The copies themselves are never lost. This is the existing tolerance rule, not a new one.
- **When 190 makes low plants live** and they leave the sill: an old save with a low plant on the sill is read by the existing rule (an item that no longer fits goes to the inventory; nothing is lost); 190 should say so. This is the one place two parts of the plan touch an old save.
- **Golden frames.** The two ledges change the pixels of the room, so all main-room and sleep frames re-record on purpose in stage A (the bowl in issue 182 did the same). Empty places draw nothing, so no other change is expected; stage A should check it with a pixel comparison, as 182 did.

## 7. Staged build plan and issues to file

Sizes: S under a day, M a few days, L a week or more including art. Each stage is releasable on its own. Stage A needs a mockup first that Marc looks at (as issue 169 d1 did for the shelf): the sill ledge on a fresh game.

| Stage | What | Engine | Art | Size | After it, the game | Depends on |
|---|---|---|---|---|---|---|
| A. Sill places | `sill-window-lower` and `sill-window-upper` slots (no default), their props on the two windows, the window pieces renamed and each with its own swap task, the Examine gate and the empty-pot exclusion above, `plantKinds` takes the new kind `window`, tests and the `apartment.test.ts` name check, golden re-record, docs/decor.md section | S | 2 window sprites edited (a ledge, open and closed); the piece's base sprite `window-blinds.sprite`, which `apartment.test.ts` asserts, is a third to keep in step | M | a place for dried arrangements, low plants and trinkets on both windows | none (the trinket kind is built: issue 167) |
| B. Plant copies as items | `window` plant kind; the generator for `plant-<x>-copy-<n>` items; `how: "cutting"` with its FROM line; the pool and ladder skip `tag: "cutting"`; THINGS and the Change list work unchanged; `?own=` for trying | S | none (reuses `plant-2`, `pothos-2`, `monstera-2`, `spider-2`) | S | nothing visible until stage C unless `?own=`; releasable but quiet | A |
| C. Take a cutting | the task at the cube bookshelf (visible only with the botany level and a grown parent (stage 2 or later)), the line, placing the copy on a free sill place, text into docs/text-review.md | S | none | S to M | cuttings, the botany unlock of level 4 | B and 220 (the skill and its levels) |
| D. Sill water (optional) | `sillDry` (one variable per place, or a `frozenVars` change; see section 2), `ages` clock (or the three hand-written lines), "Water sill plants", the wilted look for copies | S to M | none (wilted sprites exist) | M | the sill's plants droop gently and one watering revives them | A, B; uses 171's clock if it is there first |
| E. Rooting jar (optional) | a jar look then a potted look driven by a sill clock | M | 1 to 4 jar sprites | M | a cutting stands in water first | C, and the clock (171) |

**Order against the others:** 171 (cut flowers) and the shared clock first if the clock is wanted; 190 (live low plants) is independent of this and keeps the bowl as the only live low place; 169 keeps only the wall shelf; 220's cutting task is built as this plan's stage C after 220's skill exists. **Files likely to conflict with other branches:** `decor-data.ts` (slots, items, `PlantKind`), `apartment.ts` and `apartment.test.ts` (the window pieces, `MAIN_PROPS`), `tasks.ts` (`SWAP_PROMPT_SLOT`), `art/src/window-blinds-*.sprite`, `docs/decor.md`.

### Issues to file (ready to paste)
```
Title: Window sill: two places for still things on the east windows
Summary: Two sill places (one per window, with a ledge) that take trinkets, dried arrangements, still low plants and later plant copies.
Size: M. Depends on: none. Replaces the sill half of issue 169 (169 keeps the wall shelf).
Notes: stage A of docs/window-sill-design.md. Mockup for Marc first (the ledge on a fresh game).

Title: Plant copies: a cutting is its own item (window kind)
Summary: A new plant kind and a few copy items per houseplant, so you can own and show two of the same plant; nothing new to draw.
Size: S. Depends on: the window sill places.
Notes: stage B. Copies are excluded from shops and the ladder and cannot be sold or lost.

Title: Take a cutting from a grown houseplant (botany level 4)
Summary: At the cube bookshelf, a free task copies the plant in the pot onto the sill; the parent is untouched.
Size: S to M. Depends on: plant copies, and the botany skill (issue 220).
Notes: stage C. Replaces the cutting part of 220; 220 keeps misting and repotting.

Title: Sill water: one shared, never-punished watering for the sill's plants (optional)
Summary: One free task waters the whole sill and a variable per place makes the sill's plant copies droop after four game days and recover when watered.
Size: M. Depends on: plant copies; best after the shared clock of cut flowers (171).
Notes: stage D.

Title: Cuttings root in a jar first (optional)
Summary: A new cutting stands in a jar of water for two game days and then looks potted.
Size: M. Depends on: take a cutting, and the shared clock (171).
Notes: stage E.

Title: A per-slot care clock (ages: true) shared by cut flowers, the bowl and the sill (optional, only if 171, 190 or sill water are wanted)
Summary: Generalise the hour-adding of the plant pot's dryness so any variable can age, for cut flowers, the bowl's mist and the sill's water.
Size: S to M. Depends on: none.
Notes: section 5 of docs/plant-pots-design.md; three consumers.
```

## 8. Open decisions (also asked in the issue file, one at a time, each with a recommended default)
Ask in this order; the issue file has each with its options:
1. **d1. How do you hold two of one plant?** (A) copies as their own items (default); (B) counted ownership; (C) an id for every plant.
2. **d2. How many sill places?** Two, one per window (default); one (the lower); a long sill.
3. **d3. How many copies of each plant at most?** Two (default); one; no limit.
4. **d4. Does a sill plant need care?** None at first, and an optional shared water later (default); never; per plant care.
5. **d5. Which plants can be cut?** The four houseplants (default); also the succulent and the moss; only the pothos and monstera.
6. **d6. What do you need to cut?** The plant in the pot once it is grown, stage 2 or later (default); any plant you own.
7. **d7. Does a cutting take time?** No, it arrives potted (default); a jar for two game days first.
8. **d8. May a houseplant stand on the sill itself?** No, only its copies (default); yes, shown at a fixed size.
9. **d9. What else may the sill hold?** Trinkets and dried and low plants (default); plant copies only.

The first one decides most of the rest; if Marc picks B or C, stages B and C change size (L or XL) and this note should be revised before filing.

## 9. What was and was not checked
**Checked against the code and the art** (by reading; `npm run issues:check -- --validate` is run before the commit): `decor.ts` (`owned`, `own`, `fits`, `plan`, `displayedAt`, `canChange`, `look`, `isLive`, `frozenVars`, `parseDecor`, `swapProblems`, `entries`), `decor-data.ts` (`DecorSlot`, `DecorItem`, `PlantKind`, `FAMILIES`, the slot rows, the plant items), `sync/merge.ts` (union of `owned`; winner's `placed` and `world`), `state.ts` `tick`, `tasks.ts` (the plant tasks, `nap`, `sleep`, the swap task generator), `plant.ts`, `game.ts` settle, `particles/feature.ts` names, `encounter-draw.ts` `itemPool`, `encounter-ladder.ts`, `deliveries.ts` (`owns` checks), `inventory-draw.ts`, `apartment.ts` (the map, the two windows, `WINDOW_BLINDS`), `apartment.test.ts` line 197, the two window sprites and the stage sprites in `art/src`, `config.ts` (`PLANT`, `CLOCK`, `DECOR`), and the earlier design notes.
**Not checked:**
- Nothing ran in a browser and no mockup was drawn. How a ledge looks on the two windows, and how `plant-2`, `pothos-2`, `monstera-2` and `spider-2` look standing on it, have not been seen.
- The botany skill (issue 220) is not built, so level 4 is a calculation from its decisions and the skills research, not from code.
- The sizes are estimates. The upper window's place at abs (288, 64) was derived from the map and the sprite size, and the standing place at col 17, row 4, from the map; no pixel check was made that nothing overlaps it.
- Two slots naming the same `dryVar` were tested with a throwaway script (the data check accepts them), but the shared-variable version of stage D does not work because of `frozenVars` (section 2); the per-place version was not built or run.
- The reference photos were not used and nothing from them is described here.
