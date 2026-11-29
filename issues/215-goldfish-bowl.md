---
id: "215"
title: "A goldfish swimming in a bowl (first living item)"
short: "Goldfish bowl"
status: review
owner: marc + claude
depends_on: ["213"]
summary: "A goldfish bowl you can own and place; the fish swims about on its own. The first item that is alive."
kind: build
changelog: "A goldfish bowl: a little fish that swims around by itself."
unverified:
  - "How the fish looks and feels in motion in a real browser at play speed (the author saw only still frames sampled from the game's own draw calls, at 5x, and ran no browser)."
  - "The fish at night under the real night wash and the lamp glow (the sample frames were composed from the draw calls without the time-of-day light)."
  - "The Examine card and the THINGS page entry for the bowl as drawn on screen (the data, the sprites and the layout functions are tested; the pages were not looked at)."
  - "Phone-sized narrow view (14 x 13 tiles): the desk corner is in the same place, not looked at."
  - "Reduced motion was tested by a stubbed setting, not by switching the real browser or system setting."
  - "No sound (out of scope, silent)."
needs:
  - who: marc
    kind: try
    why: "Place the goldfish bowl on the desk and watch the fish for a minute: does it read as alive, and is it too small?"
    since: 2026-11-29
decisions:
  - id: d1
    who: marc
    q: "How rare should the goldfish bowl be in the ad shop?"
    options:
      - "normal (a find, not a rare one)"
      - "easy (cheap and common, a first pet)"
      - "hard (a rare one)"
    recommendation: "normal (a find, not a rare one)"
    status: open
  - id: d2
    who: marc
    q: "Add a one-press tap on the glass (a tiny reaction, no points, nothing lost if never done)? It was left out: it needs a task on the desk beside Display and Examine."
    options:
      - "leave it out for now"
      - "add it as its own small issue"
    recommendation: "leave it out for now"
    status: open
---

## Goal
Stage 1 of the NPC idea (issue 213, docs/npcs-research.md; Marc's decisions d1 to d6 are answered in issues/213-npcs-research.md). Marc (2026-11-29): the first creature must move on its own (a still one reads as an object, like the candle); confined at first; a goldfish swimming in a bowl derisks the moving-on-its-own part without the in-the-way problem. Later stages (a cat between two spots, a roomba in the kitchen, maybe a guest) are separate issues.

## Acceptance criteria
- Read the research note first (decisions, the engine facts in section 2, saving and time in the derived-position notes, the art and reduced-motion sections), and how the candle's `glow.flicker` and other state-driven animations are drawn (docs/decor.md; docs/reduced-motion.md).
- A goldfish bowl is a decor item that fits a spot you choose with the existing slot system (pick where it lives: a furniture surface such as the desk corner, the nightstand, the bookshelf bowl-like cubby or the window sill; say what you chose and why, and that it fits an existing slot or needs a new one; keep it small, 16x16 palette sprites, the trinket size policy if it is a trinket), with the usual: name and deadpan note (within 80 characters, capitals), `from: A PACKAGE`, no gift day, pool and ladder placement with a suggested tier (the test fails until placed), shop lines by kind, close-up on the Examine card if the kind supports it, THINGS page entry.
- The fish moves on its own: it swims back and forth and up and down inside the bowl on a slow seeded wander (a function of game time so it needs nothing in the save; two or three frames for the tail wag and a turn; flips to face where it goes; a bubble now and then); the bowl and fish are separate draw layers so the fish stays inside the glass; it keeps moving at the hours the game is running, may drift to the bottom to rest at night. No needs: nothing to feed, no dying, no care; at most a one-press nicety to tap the glass (a tiny reaction, no points, nothing lost if never done) only if it is cheap and reads well: else leave it out and say so.
- Reduced motion (`liveReducedMotion()`): the fish holds still on one clear pose at a fixed spot; no bubbles drifting.
- Tests: the wander is deterministic from time and stays inside the bowl at every sampled time over a simulated day and week; the frames and facing; reduced-motion hold; owning, placing, saving and an old save loading; the ladder and pool; golden frames unchanged unless the item is on screen (say so).
- Look at it in the dev server (`?own=` the new id; place it) at 1x and 4x for a minute of game time and say what you saw (sample frames over time); a fresh reviewer too. Sound is out of scope (silent; no audio can be heard in an agent run). Docs: 'What issue 215 built' in docs/decor.md and a short pointer in docs/npcs-research.md. Standard checks pass.

## Progress log
- 2026-11-29 (planner): filed on main from Marc's go-ahead after the research (213) and started once the research note is on main.
- 2026-11-29 (agent): started. Read the 213 note and its answered decisions, docs/decor.md and docs/reduced-motion.md, `flickerAt`, the prop drawing in `Game.drawWorld`. Plan: the bowl is a `trinket` item for the existing desk trinket slot (so Display, Examine, swap, THINGS and the trinket size box all exist already); the fish is a second layer drawn over an empty-bowl sprite from a pure function of game time (`src/game/goldfish.ts`), nothing saved; the plain `item.sprite` is the bowl with a resting fish, so every still place (THINGS, swap list, ads, reduced motion) shows a fish.
- 2026-11-29 (claude): built and verified; status review. Slot chosen: the desk's existing trinket slot (`trinket-desk`), no new slot, because it is a trinket in size (10x8 box), so Display, Examine, the swap list, THINGS and the shop pool exist already; nightstand and shelf cubbies are not slots yet and the sill needs window art.
  - Files: `src/game/goldfish.ts` (new: `Swimmer`, `fishAt`, `frameRegion`), `src/game/decor-data.ts` (`DecorItem.swimmer`, `GOLDFISH_ITEMS`, `itemSprites`), `src/game/decor.ts` (`DecorLook.swimmer`), `src/game/game.ts` (the prop draw: empty bowl, fish layer, bubble; reduced motion draws the item's own still sprite), `src/game/encounter-ladder.ts` (normal, after the alebrijes), `art/src/trinket-goldfish-bowl.sprite`, `-bowl-empty`, `-fish` (sheet), `-bowl-close` (48x48) and their PNGs (`npm run sprites`), generator `art/options/goldfish/gen.mjs`, `src/game/decor-goldfish-215.test.ts` (17 tests), `src/game/examine-185.test.ts` (trinket count 23 to 24), `docs/decor.md` ('What issue 215 built'), `docs/text-review.md`. The docs/npcs-research.md pointer was skipped on the planner's instruction (the note is not on main yet).
  - Criteria: item data (name, note within 80, from A PACKAGE, no gift day, pool and ladder normal, shop lines by kind, close-up, THINGS entry) checked by tests; the fish wander checked over a simulated day (every 1/60 s) and week (every 0.5 s): every fish pixel on water, bubbles on water, at most one pixel per frame, turn frame only on a change of facing, lower at night (clock 22 to 7); reduced motion pose test and a Game render test; save keeps only `owned` and `placed` and an old save loads; golden frames unchanged (slot empty on a fresh game). Sample frames over time: 25 frames over 60 s of play (every 2.5 s) by day and by night, drawn from the real Game's draw calls: the fish crosses the bowl, turns, wags and a bubble rises; at night it stays low. Checks: `npm run build`, `npm test` (195 files, 4566 passed), `npm run issues:check -- --validate`.
  - Not built: the tap on the glass (open decision d2). Fish is 3x2 pixels in a 6x5 pixel patch of water (the trinket box caps the bowl at 10x8), so in the room it is a small orange glint; the close-up shows it large.
