---
id: "215"
title: "A goldfish swimming in a bowl (first living item)"
short: "Goldfish bowl"
status: todo
owner: marc + claude
depends_on: ["213"]
summary: "A goldfish bowl you can own and place; the fish swims about on its own. The first item that is alive."
kind: build
changelog: "A goldfish bowl: a little fish that swims around by itself."
decisions:
  - id: d1
    who: marc
    q: "How easy should the goldfish bowl be to find in the ad shop?"
    options:
      - "normal"
      - "easy"
      - "hard"
    recommendation: "normal"
    status: answered
    answer: "normal"
    by: planner
    on: 2026-11-29
  - id: d2
    who: marc
    q: "Add a one-press tap on the glass (a tiny reaction, no points)?"
    options:
      - "leave it out; add later as its own small issue if wanted"
      - "add it now"
    recommendation: "leave it out; add later as its own small issue if wanted"
    status: answered
    answer: "leave it out; add later as its own small issue if wanted"
    by: planner
    on: 2026-11-29
needs: [{who: marc, kind: try, why: "Watch the fish for a minute: cd ~/Dev/repos/mcordova47/sim-worktrees/215-goldfish-bowl && npm run dev, open ?own=trinket-goldfish-bowl, walk to the desk (col 9 row 3 facing up), Tab to Display trinket and E, watch the right corner; Tab to Examine for the close-up; after clock 22 it settles low", since: 2026-11-29}]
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
