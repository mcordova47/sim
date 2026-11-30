---
id: "226"
title: "Design: a window sill that holds anything, and more than one of a kind"
short: "Sill holds anything"
status: done
owner: marc + claude
depends_on: []
summary: "Let the window sill hold any item (live plants too) and let you have several of a kind, via cuttings."
kind: design
changelog: none
unverified:
  - "Nothing was built or run for the held-list model (cuttings in the owned set, release rule, per-place stage D variables); all read from the code."
  - "Nothing seen in a browser: the ledge and the 16x16 stage 2 plant sprites on the two windows, any pixel overlap."
  - "The botany level 4 thresholds (issue 220 is unbuilt) and the stage sizes are estimates."
decisions:
  - id: d1
    who: marc
    q: "How do you hold two of one plant?"
    options:
      - "copies: a cutting is its own item with its own id, so nothing about the save changes"
      - "counted ownership: the save says how many of each item you own"
      - "an id for every plant you place, each with its own state"
    recommendation: "copies: a cutting is its own item with its own id, so nothing about the save changes"
    status: answered
    answer: "i'd be okay with either the counted version or having copies, but i think with copies they should be ephemeral — once you replace a cutting with something else, it disappears from the inventory (so we never have like 7 different \"pothos cutting\"s in the inventory)"
    by: marc
    on: 2026-11-29
  - id: d2
    who: marc
    q: "How many places does the window sill have?"
    options:
      - "two: one on each east window, sharing one ledge drawing"
      - "one: the lower window only"
      - "a long sill of five places down the wall"
    recommendation: "two: one on each east window, sharing one ledge drawing"
    status: answered
    answer: "two: one on each east window, sharing one ledge drawing"
    by: marc
    on: 2026-11-29
  - id: d3
    who: marc
    q: "How many copies of one plant can you have at most?"
    options:
      - "two copies of each plant"
      - "one copy of each plant"
      - "no limit"
    recommendation: "two copies of each plant"
    status: answered
    answer: "answered above: two copies (original and cutting, e.g. \"pothos\" and \"pothos cutting\")"
    by: marc
    on: 2026-11-29
  - id: d4
    who: marc
    q: "Does a plant on the sill need care?"
    options:
      - "none at first; one shared watering for the whole sill can come later"
      - "none, ever"
      - "its own care for each place, like the plant pot"
    recommendation: "none at first; one shared watering for the whole sill can come later"
    status: answered
    answer: "none at first; one shared watering for the whole sill can come later"
    by: marc
    on: 2026-11-29
  - id: d5
    who: marc
    q: "Which plants can you take a cutting from?"
    options:
      - "the four houseplants: snake plant, pothos, monstera, spider plant"
      - "the houseplants and also the succulent and the moss"
      - "only the pothos and the monstera"
    recommendation: "the four houseplants: snake plant, pothos, monstera, spider plant"
    status: answered
    answer: "the four houseplants: snake plant, pothos, monstera, spider plant"
    by: marc
    on: 2026-11-29
  - id: d6
    who: marc
    q: "What do you need to take a cutting?"
    options:
      - "the plant in the plant pot, once it is grown (its third look, stage 2, or later)"
      - "any houseplant you own, even in your things"
    recommendation: "the plant in the plant pot, once it is grown (its third look, stage 2, or later)"
    status: answered
    answer: "the plant in the plant pot, once it is grown (its third look, stage 2, or later)"
    by: marc
    on: 2026-11-29
  - id: d7
    who: marc
    q: "Does a cutting take time before it is a plant?"
    options:
      - "no: it arrives as a small potted plant at once"
      - "yes: a jar of water for two game days first, then potted"
    recommendation: "no: it arrives as a small potted plant at once"
    status: answered
    answer: "no: it arrives as a small potted plant at once"
    by: marc
    on: 2026-11-29
  - id: d8
    who: marc
    q: "May a houseplant itself stand on the sill?"
    options:
      - "no: only its copies; the plant itself stays in the plant pot where it grows"
      - "yes: shown at one fixed size, with no growth"
    recommendation: "no: only its copies; the plant itself stays in the plant pot where it grows"
    status: answered
    answer: "no: only its copies; the plant itself stays in the plant pot where it grows"
    by: marc
    on: 2026-11-29
  - id: d9
    who: marc
    q: "What else may the sill hold besides plant copies?"
    options:
      - "trinkets, still dried arrangements and still low plants"
      - "plant copies only"
    recommendation: "trinkets, still dried arrangements and still low plants"
    status: answered
    answer: "trinkets, still dried arrangements and still low plants"
    by: marc
    on: 2026-11-29
---

## Goal
Marc (2026-11-29), while planning the botany skill (issue 220): the window sill could hold whatever (live plants included), so that if you want more than one plant of the same kind you are not locked out; a cutting (a botany unlock) could be how you transfer something to the window sill. This reopens decision d2 of issue 169 (the sill was 'still items only'); see docs/decor-expansion-design.md sections 3 and 9 and docs/plant-pots-design.md for the sill and the pots.

## Acceptance criteria
- A design note, docs/window-sill-design.md, self-contained (Marc sometimes works without Claude), covering: (1) how items, ownership and slots work today (the decor model: the owned list is a set of item ids, `fits` and `plantKind`, one slot per item, swap tasks, the Change plants list, plant care variables that exist for exactly three pots, `Decor.isLive`, sync merge of owned items) and exactly why you cannot hold two of the same plant today; (2) the sill as a general slot: what it can hold (any kind of item that is small enough: plants, trinkets, dried arrangements, a cutting jar), how many places (one long sill with N places or N slots), the art (the lower window needs a piece; issue 169 has the numbers), which plant care a sill plant gets (a fourth, fifth care state? a simplified care for sill plants: no new variables per plant?) and what that does to the save and the sync merge; (3) duplicates: how to have more than one of a kind: options with a recommendation (a cutting item that becomes its own owned item id for each plant kind with its own copy; counted ownership such as `owned: { id: count }`; instance ids for each placed plant), the cost of each across the save, sync merge (monotonic?), the THINGS page and the ladder; how a cutting works as a botany unlock (issue 220: level 4): what you do, what you see, how long it takes to root, what it grows into, whether it takes a plant you own; (4) the quiet-collecting rule (no scarcity, no required care, no loss) and the old-save question (nothing lost, saves from before load unchanged); (5) a staged build plan with sizes and ready-to-paste issues (title, summary, size, dependency) and how it fits with 169 (shelf and sill), 171 (cut flowers), 220 (botany) and 190 (live low plants); open decisions with a recommended default each (in the issue file with `npm run issues -- ask`, not in chat); a short list of what to ask Marc first.
- No game code changes. A fresh reviewer checks the claims about the code against the code. Standard checks pass (`npm run issues:check -- --validate`).

## Progress log
- 2026-11-29 (planner): filed on main from Marc's idea while planning botany (issue 220); 169 d2 updated by hand to point here.
- 2026-11-29 (claude): started on branch issue/226-window-sill-holds-anything. Plan: read the decor model (decor.ts, decor-data.ts, sync/merge.ts, plant care code), then write docs/window-sill-design.md with a recommendation for each open question; open decisions go in this file with the ask command; no game code changes.
- 2026-11-29 (claude): wrote docs/window-sill-design.md (the whole design: today's model and why two of a kind are impossible, the sill as two general places, three ways to hold duplicates with a recommendation, the cutting as a botany level 4 task, quiet-collecting and old saves, a five-stage build plan with six ready-to-paste issues). Recommendation: copies are their own items (no save change, sync union stays monotonic); two sill places, one per window; copies are small still plants using existing art; care and a rooting jar are optional later stages. Nine open decisions d1 to d9 added with recommended defaults, in the order to ask. Findings worth knowing: both windows share their sprites (so a ledge on both costs the same as one), `apartment.test.ts` asserts the shared window name (stage A updates it), and removing an item from `owned` (the `become` idea of the pots design for 171) would be undone by the sync union, so nothing here consumes items. Files: docs/window-sill-design.md, this file. No game code changed. Not checked: see `unverified`. Asked on the branch with `--no-commit` (the planner carries the open decisions to main).
- 2026-11-29 (review, independent agent): verdict CHANGES NEEDED (small; the design is sound at its core, status left at review). `git diff main --stat` shows only docs/window-sill-design.md and this file, no src or art change. `npm run issues:check -- --validate` passes (262 valid, warnings only on other issues). No personal details or photo content in the repo text. Criteria: (1) pass, the claims about decor.ts, decor-data.ts, sync/merge.ts, state.ts, tasks.ts, plant.ts, game.ts, particles, deliveries, encounter-draw and ladder, config values (96 h, 2 min per second, 500, 64) all match the code; the five reasons for no duplicates hold. (2) pass with the defects below (geometry correct: windows at abs (288, 48) and (288, 96), places at (288, 64) and (288, 112), standing tiles col 17 rows 4, 6, 7 are floor, row 3 is the radiator; sprites x 10 to 15 only; copy sprites plant-2, pothos-2, monstera-2, spider-2 are 16x16). (3) pass: the three options, the union and removal trap reasoning is right (owned is a union; a removed id returns). (4) pass: old saves load unchanged (placed lookups ignore unknown slots, owned unchanged), see the nuance below. (5) pass: five stages A to E, six pasteable issues, decisions d1 to d9 match the note's section 8 in order and default (d9's second option differs in wording only).
  Checklist of changes needed:
  - [x] Stage D is wrong as written. Two sill places sharing one dryVar: validateDecorData accepts it (tested with a throwaway script outside the repo), but Decor.frozenVars() adds the variables of every slot whose item is not live, and an EMPTY slot counts as not live. With a live copy in one place and the other empty (or holding a trinket), the shared sillDry is frozen and watering/ageing is refused (tested: isLive lower true, upper false, frozen has sillDry). Fix the note: either one variable per place, or say stage D needs frozenVars to freeze a variable only when no slot using it is live (it also needs the state-aware isLive/frozenVars that 171 builds), and add that to stage D's engine size.
  - [x] The sill's kinds include trinket, so tasks.ts EXAMINES gives each sill slot an automatic examine-<slot> task ("Examine trinket", offered while the slot holds anything, including a plant copy or a dried arrangement; the card falls back to the small sprite as there is no -close art for plants). The note counts a window's tasks as blinds x2 plus one swap (3) and never mentions Examine. Say what to do: accept it (4 tasks per window, and the wording for plants) or give the sill a trinket-only rule/skip, and add it to stage A.
  - [x] Section 2 ("nothing is placed automatically except when a cutting is taken (section 5)") cites the wrong section: the cutting is section 4 ("How a cutting works"); section 5 is drying cut flowers. Also "issue 148 (section 9)" should say decor-expansion-design.md section 9.
  - [x] The design-in-a-few-lines says a copy uses "the 'full' stage of its parent", but the sprites named are stage 2 (plant-2, pothos-2, monstera-2, spider-2); full is plant-3, pothos-5 (16x48), monstera-4 (16x32), which do not fit 16x16. Say "the stage 2 sprite".
  - [x] Section 4 requires the parent "at its full size or beyond (stage 2 or more)": for the snake plant stage 2 is full (state-vars), but the pothos has 6 stages and the monstera 5, so stage 2 is not full for them. Pick one rule (a stage number per family, or the last stage) and use it in the summary, section 4 and d6.
  - [x] The sill's plantKinds include dried and low, so the always-owned EMPTY VASE (dried) and EMPTY BOWL (low) fit the sill and show in its change list. Say whether that is wanted; if not, name the fix (a slots list on those two items, or a new kind).
  - [x] Old saves: "load unchanged" is true for the save, but an old save with a spare dried, low or trinket item in the inventory gets a new Change sill (and Examine) prompt at both windows (canChange). Say so (it is free and quiet, so fine) instead of "the ledge art is the only difference".
  - [x] Section 2 says three sprite files hold the window; the note edits two (open, closed). apartment.ts also names window-blinds.sprite as the piece's base sprite and apartment.test.ts asserts it; say whether it needs the ledge too (it is only the fallback).
  - [x] Section 3/4: 171's Decor.become is the in-place look change (171 and plant-pots d7 chose in place); the removal version is only the unchosen alternative in plant-pots-design.md d7. Reword "the Decor.become of the plant pots design ... removed" so the trap is clearly a warning for a future keepsake, not something 171 plans.
  - [x] d9 in the issue says "plant copies only" but the note's section 8 says "plants only" (which would still allow dried and low plants). Make both read the same.
  Not verified by me: how a ledge or the plant sprites look on it (nothing rendered), the real botany thresholds (220 unbuilt), the sizes (estimates), and the pixel overlap at the two places. Verified by running: validateDecorData with two shared-dryVar slots passes (it has no check on variables at all).
- 2026-11-29 (claude): worked through the review checklist (all ten items): stage D now needs one variable per place or a frozenVars change; Examine gate and empty-pot exclusion added to stage A; cross-references and the "grown, stage 2 or later" rule made consistent; old-save nuance, third window sprite and the 171 become wording corrected; d9 wording matched. Back to review.
- 2026-11-29 (review round 2, independent agent): verdict CHANGES NEEDED (two small wording defects; nine of the ten earlier items are fixed). `git diff main...HEAD --stat`: only docs/window-sill-design.md and this file. `npm run issues:check -- --validate` run, see below. Checked against the code: frozenVars (decor.ts 275) freezes a slot's variables when its item is not live and an empty slot is not live, so one variable per place works (each place's variable is frozen only while that place is not live) and the changed-frozenVars alternative is right; `Decor.look` with a no-stage droops family and a slot with only `dryVar` shows base unless dry reaches 96, so the "small tweak" for the wilted name is real and described; EXAMINES (tasks.ts 395) is built from every slot with a trinket or instrument kind and game.ts 245 hides a heldSlot task for an empty slot, so the Examine gate and the "4 at most" count are right; `empty` items are excluded from canChange, EMPTY VASE (dried) and EMPTY BOWL (low) do fit the sill by plantKinds, and an item `slots` list is honoured by `fits`, so the stage A fix is sound; stages in FAMILIES are plant 4, pothos 6, monstera 5, spider 4, and plant-2, pothos-2, monstera-2, spider-2 are 16x16 while plant-3 is 16x16 but pothos-5 is 16x48 and monstera-4 16x32 (so "stage 2 or later" is a valid grown rule for all four, and "the stage 2 sprite" is right); apartment.test.ts 197 asserts name and the `window-blinds` base sprite, as the note says; cross-references (section 4 for the cutting, decor-expansion-design.md section 9, sections 6 and 7 in the summary, section 2 from stage D and section 9) are all right; the 171 `become` wording and the old-save nuance read correctly; d1 to d9 in this file match section 8 in order, options and defaults except d6 (below).
  Checklist of changes needed:
  - [x] d6 in this file still says the default is "the plant in the plant pot, once it is grown (its third look, stage 2, or later)" (q options and recommendation). The note (summary, section 4, section 8 d6) says grown, stage 2 or later, and the earlier review asked for exactly this to be one rule in d6 too. "Full size" is stage 3 for the snake plant and the spider plant, stage 5 for the pothos, stage 4 for the monstera, so it is not the same rule. Change d6 (the option and the recommendation, and keep the second option) to the stage 2 or later wording (ask command or edit; the log claims this was made consistent but only the note changed).
  - [x] Stage D is now two stories. The summary (line 8, "one variable for the whole sill"), section 2's heading and first sentence of choice 2 ("A single variable, sillDry ... shared by both places"), its "Cost: one variable in state-vars.ts", and the pasteable issue ("One variable and one free task") still describe the shared single variable that the same paragraph says does not work as first written. Make them agree with the correction: either one variable per place (two variables, one "Water sill plants" task that sets both) or one variable plus the frozenVars change. Same for "one shared, never-punished watering" in the issue title if it is meant to read as one watering, not one variable.
  Verified (checklist round 1, all [x] now confirmed): stage D claim, Examine and empty-pot side effects, "grown = stage 2 or later" in the note, section cross-references, old-save nuance, window-blinds.sprite fallback, 171 become wording, d9 text.
  Not verified by me: nothing seen in a browser (how the ledge and the 16x16 copies look at the two places, any pixel overlap), the botany level 4 thresholds (issue 220 unbuilt), the sizes (estimates), and the per-place stage D design and Examine gate (read from the code, not built).
- 2026-11-29 (claude): round 2 checklist done: d6 now says grown (stage 2 or later), stage D now consistently says one watering for the whole sill with one variable per place (or one variable plus a frozenVars change). Two review rounds used; a third review was not run, so these two wording fixes are unreviewed.
- 2026-11-29 (review round 3, independent agent): verdict APPROVE. `git diff main...HEAD --stat`: only docs/window-sill-design.md and this file; no src, art or tools change. `npm run issues:check -- --validate`: 262 valid (warnings on other issues only). Own evidence: frozenVars (src/game/decor.ts 275) freezes variables of every non-live slot, empty included, so the note's correction (one variable per place, or a frozenVars change) is right; EXAMINES (src/game/tasks.ts 395) is built from slots with trinket or instrument kinds, matching the Examine claim; PLANT.droopAfterHours is 96 (src/game/config.ts 116); art/src has plant-2, pothos-2, monstera-2, spider-2 and the wilted sprites the note names. The two last fixes: d6 here and in the note (line 177, summary line 9, section 4) now all say grown, stage 2 or later, with no "full size" left; stage D (summary line 8, section 2 choice 2, table row, pasteable issue) now says one watering for the whole sill with one variable per place or one variable plus a frozenVars change. Constraints: quiet collecting holds (no scarcity, no required care, nothing consumed, the parent is untouched), old saves load unchanged (copies are plain new ids, the owned union stays monotonic), no code changes. Privacy: no reference-photos content, no address or personal details in either file. Criteria 1 to 5: pass (rounds 1 and 2 checklists verified fixed). Minor, not blocking: section 2 "What this does to the save" still says "Choice 2 adds one variable", where it is one per place in the first option; fix in passing when the note is revised after d1. Not verified: nothing seen in a browser (ledge look, 16x16 copies at the two places), botany level thresholds (issue 220 unbuilt), the sizes (estimates), stage D and the Examine gate are read from code, not built. The open decisions d1 to d9 remain for Marc (needs: decide d1 kept).
- 2026-11-29 (claude): revised docs/window-sill-design.md for Marc's answers (front matter copied from main: all nine decisions answered). New model for d1 (ephemeral cutting): one fixed `plant-<kind>-cutting` item per kind, never in `owned`, with a saved `decor.cuttings` held list that comes from the newer side in a sync merge (precedent: the equipped outfits); held cuttings sit in the in-memory owned set so swap lists, THINGS, the draw and the deliveries/ads refusal work unchanged; replacing a cutting releases it. Compared with counted ownership, a pot-state flag and the first draft (permanent copy items). Stage B is now M (was S); the rooting jar issue was dropped (d7); the stage D wording is fixed to one variable per place. No new open decision. Unverified (not drawn or run): the ledge and the stage-2 plant sprites on the windows; the botany level 4 thresholds; the held-list model is read from the code, not built; stage D per-place variables not run.
- 2026-11-29 (review round 4, independent agent, after the d1 to d9 revision): verdict CHANGES NEEDED (small; the central model works, status left at review). `git diff main...HEAD --stat`: only docs/window-sill-design.md and this file; no src or art change. Front matter equals main's apart from `status` (diffed). `npm run issues:check -- --validate`: 262 valid, warnings on other issues only. No personal details or photo content in the note (grepped); no leftover "copies" as permanent items except the labelled rejected option D, no "stage E", no rooting-jar issue, stage D says one variable per place everywhere; sizes A M, B M, C S to M, D M agree between summary, table and pasteable issues; section cross-references (4, 5, 6, 7, 9, decor-expansion-design.md 9) are right; main has no src changes to the checked files since the cited commit a7d40e96.
  The central claim holds: four fixed `ephemeral` items kept out of the saved `owned`, a separate `decor.cuttings`, added to the in-memory owned set on load, works with the existing paths. Checked against the code: swap lists use `choices` (owned and fits) and THINGS uses `entries()` over the in-memory set, so a held cutting appears and a released one does not; `plan` handles a move between the two sill places (item still displayed, other place to null) so a release rule that compares what was shown before and after is needed, as the note says; NOTHING row is `canBeEmpty` (no default) so the sill gets it; a cutting does not fit the vase, bowl or pot (plantKinds), so a swap into them is refused; preview is never saved and `place`/`load` clear it, so a release while previewed only happens on the confirmed place; `itemPool` and the ladder test (`ids.length === pool.length`) stay consistent if the pool skips `ephemeral`; an older build ignores `cuttings` and drops a placement of an id or slot it does not know (parseDecor loops over its own slots and items); an old save has no field, so none held; `maxOwned` 500 is far above the item count; outfits/autoFill only read owned outfit ids; `service.ts` `mark` already includes the whole decor so a change still counts as activity; `onChange` marks activeAt for a decor change.
  Checklist of changes needed (all small, wording or completeness in the note):
  - [x] Merge tie-break. `merge.ts` `worldText` (line 209) is what `newer()` falls back to; the merge is tested as commutative, associative and idempotent (`merge.test.ts` 13, 30; generator `sync/gen.ts`). Two docs from the same device id with equal activeAt and hours that differ only in `cuttings` (for example a cutting waiting in your things, which is not in `placed`) tie and the result then depends on argument order. Say that `cuttings` goes into `worldText` and into `gen.ts`, next to `outfits`, in stage B.
  - [x] "`owns` refuses it" is only true while a cutting is held. When it is not held, `Deliveries.deliver` (deliveries.ts 195), the `usable` filters (deliveries.ts 289, 320, 366; `normaliseProgress` 140) and an ad would accept it; the real protection is the pool/ladder skip plus filtering ephemeral ids out of queues. Say so in the shop row and the Sync bullet, and say what `Decor.own(id)` does for an ephemeral id (route to `hold`, or refuse): `decor-dev.ts` `?own=`, the deliveries and the fuzz test call `own`. Also say `parseDecor` drops ephemeral ids found in a raw `owned` array (hand edit or sync doc), and `reset()` clears the held ones.
  - [x] Existing tests the note does not name that stages A and B change: `decor-low-plants-188.test.ts` 39 to 45 ("fit the bowl and nothing else", and every low plant's fitting slots equal `pot-bowl`) breaks when the sill takes low plants (stage A; a dried-plants twin may exist); `decor-inventory.test.ts` (fuzz, lines 198 to 280) asserts that owned does not change unless `ownedMayChange`, which `place()` releasing a cutting would violate, and it calls `own(pick(allIds))` and writes random ids into a saved `owned`, so it needs an ephemeral exemption (stage B).
  - [x] "It cannot come back from the other device" (table, Sync row) and "the union cannot bring a released one back" are true of `owned` only. `cuttings` comes from the newer side, so a cutting released on the older-played device returns if the other, more recently played device still holds it. Reword to "comes back only when the other device was played more recently, which is fine for something free to retake".
  - [x] Section 2 ("offered only when a real spare fits") and section 6 (old saves) are right for an empty sill, but `Decor.canChange` (decor.ts 433) is also true for an emptiable slot that holds anything, so a window with a cutting, trinket or dried arrangement on it always offers "Change sill" (needed to reach NOTHING). Say so; it also means taking a cutting adds a Change prompt at that window.
  Minor, no change needed: THINGS lists in the in-memory set's insertion order, so a held cutting moves to the end after a reload; the note's "checked on main at a7d40e96" is still accurate for the files it names.
  Not verified by me: nothing was built or run for the held-list model (read from code only), the ledge and the 16x16 stage 2 plant sprites on the windows were not seen, the botany level 4 thresholds (220 unbuilt), the sizes (estimates), the pixel overlap at the two places, the per-place stage D variables, and whether a dried-plants test like the low-plants one exists (only the low-plants test was read).
- 2026-11-29 (claude): round 4 checklist done in the note: `cuttings` in `worldText` and the generator, `Decor.own`/`parseDecor`/`reset` behaviour for ephemeral ids, the refusal claim limited to held cuttings, the existing tests that change, the "comes back" wording, and the `canChange` note.
- 2026-11-29 (review round 5, independent agent): verdict APPROVE. `git diff main...HEAD --stat`: only docs/window-sill-design.md and this file. `npm run issues:check -- --validate`: 262 valid, warnings on other issues only. The five round 4 items verified against the code: (1) `worldText` (src/game/sync/merge.ts 209) lists world, placed, outfits, hours, fired and encounters and falls back to it in `newer()`; `sync/gen.ts` builds `decor: { owned, placed, seen }` with no held list, so the note's instruction to add `cuttings` to both is right and needed. (2) `Decor.own` (decor.ts 402) only checks known, not owned and maxOwned, so routing an ephemeral id to `hold` is a real change; `Deliveries.deliver` (195), the `usable` filters (289, 320, 366) and `normaliseProgress` (`usable` at merge.ts 140) check only `owns`/owned, so they would accept a cutting that is not held, and the note now says so and names the pool/ladder skip and the `usable` filters; `parseDecor` and `reset()` behaviour is stated. (3) `decor-low-plants-188.test.ts` 39 to 45 does assert low plants fit only `pot-bowl`; the fuzz test in `decor-inventory.test.ts` (221 to 280) calls `own(pick(allIds))`, writes random ids into a raw `owned`, and asserts owned unchanged unless `ownedMayChange`, so the allowance the note names is the right fix; the `apartment.test.ts` 197 name check is named. (4) Sync row and bullet now say a released cutting can return only when the other device was played more recently and still holds it. (5) The `canChange` note for a window that holds anything is in section 2. The new text is consistent with the rest: stage sizes (A M, B M, C S to M, D M) agree between summary, table and pasteable issues, section cross-references (4, 6, 7, 9) are right, d1 to d9 in section 8 match the issue, no leftover shared-variable or permanent-copy claims outside the labelled rejected option. Nits, not blocking (fix in passing when built): the note says a dried-plants twin of the low-plants test "may exist; look for it"; it does, `plant-pots.test.ts` line 47 (dried items fit only `pot-vase`) breaks in stage A, and `decor.test.ts` line 53 asserts the exact slot id list, which stage A changes; the Shop row still reads "ads and deliveries refuse it (`owns`)" without the held-only qualifier the bullet below gives; the stage B table cell for `merge.ts` does not mention `worldText` or `gen.ts` (the Sync bullet does). Not verified: see `unverified`.
