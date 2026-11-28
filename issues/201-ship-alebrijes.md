---
id: "201"
title: "Ship nine new alebrijes as trinkets"
short: "Ship alebrijes"
status: todo
owner: marc + claude
depends_on: ["198"]
summary: "Turn Marc's final alebrije picks into trinket items: polished close-ups, small in-room sprites, names, notes and pool entries."
kind: build
changelog: "Nine new painted alebrije creatures can turn up as trinkets, each with its own close-up."
---

## Goal
Marc (2026-11-28) picked the final set from the alebrije drafts (issue 198, merged): 18C (the dog, play bow), 17B (the peacock with its fan open), 12C (the goat with a fish tail), 11B (the bat-dragon facing you, wings spread), 8E (the butterfly-lion walking with its wings up together), 5C (the rabbit with antlers and huge leaf ears), 5D (the leaping rabbit, WITH AN ALTERED DESIGN: a different alebrije from 5C because it is not clear 5C has antlers: make this one a clear antlered rabbit, a jackalope-like creature, with antlers that read at a glance and its own pattern and colours), 4B (the frog-turtle from above) and 1D (the rooster-lizard walking with its head turned back). With the owl and the cat these make eleven alebrije trinkets. The polished close-ups are in `art/options/alebrije/p*.sprite` (made by `gen-polished.mjs`); 8E and 5D exist only as rough drafts there (d08e, d05d) and need polishing; 12C still reads as a sheep to the reviewer; 8A-style weaknesses (a small lion) apply to 8E; 11B's belly is busy and its stars small; 1D is a little muddy from the zigzag plus belly stripes.

## Acceptance criteria
- Nine new items `trinket-alebrije-<name>` (for example `-dog`, `-peacock`, `-goat`, `-bat-dragon`, `-lion`, `-rabbit-leaf`, `-rabbit-antler`, `-frog-turtle`, `-rooster-lizard`) for the trinket slot (`trinket-desk` and any other trinket place that exists), each with: a final 48x48 close-up `<sprite>-close` (polished as in the options page: two or three tones per colour, light from the upper left, clean outline, patterns that follow the body; fix the noted weaknesses: 12C must read as a goat with horns, beard and a clearly visible fish tail, not a sheep; 8E a bigger lion with petal wings; 11B a calmer belly and larger stars; 1D cleaner pattern; the new antlered rabbit 5D with antlers that read), a small in-room sprite (the trinket size policy of issue 173: art inside a centred box of at most 10x8 with the foot on cell row 12; a simplified version of the close-up with the silhouette feature that makes it recognisable: the peacock's fan, the antlers, the bat wings, the fish tail, the shell), a plain name (ALEBRIJE DOG, ALEBRIJE PEACOCK, ... check the font can draw them), a deadpan note in capitals within 80 characters (Marc writes his own favourites later: use these as drafts, in the voice of the existing notes: 'IT LOOKS LIKE IT'S UP TO SOME MISCHIEF.'), `from: A PACKAGE`, and an item word for 'Examine ...' (the existing alebrijes are 'alebrije owl' and 'alebrije cat': use the creature: 'alebrije dog'; at most 17 characters: check the Examine prompt width on the narrow view).
- They join the item pool (kind trinket; the Odds and Ends Shop) and the ladder (`src/game/encounter-ladder.ts`: the test fails until placed; put them after the existing trinkets with tiers you suggest (the peacock and the bat-dragon hard)); no gift days; the Examine card shows each close-up (issue 185); the swap list and THINGS cells show the small sprite; the options page group states: set the polished group to 'decided' with a picked line naming the nine and keep all drafts reachable inside the fold.
- Reference photos: you may look read-only at `reference-photos/` in the main checkout (`~/Dev/repos/mcordova47/sim/reference-photos/`, the trinket photos including the peacock) for the peacock and to ground patterns; never copy, trace, name a file from or describe a photo in the repo or the report.
- Tests: every trinket has a close-up at exactly 48x48 and a small sprite inside the box with the foot on row 12 (the existing tests in `decor-trinkets.test.ts` and `examine-185.test.ts`), the ladder, names and notes fit the Examine card on both views (the longest note at 224x208), the THINGS page with the new items; golden frames for a fresh game unchanged. Look at every close-up on the card at 1x and 3x on both views and every small sprite on the desk at 1x and 8x in the running game (`?own=` the new ids) and say what you saw; the reviewer must too.
- docs/decor.md 'What issue 201 built'; strings into docs/text-review.md (names and notes unmarked); standard checks: `npm test`, `npx tsc --noEmit`, `npm run build`, `npm run check:dist`, `npm run issues:check -- --validate`, `npm run sprites` leaves git clean.

## Progress log
- 2026-11-28 (planner): filed on main from Marc's final picks and started.
