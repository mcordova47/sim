---
id: "199"
title: "Outfit slots with a materia-like look on the OUTFITS page"
short: "Slot visuals"
status: review
owner: marc + claude
depends_on: ["181"]
summary: "Ideas and mockups for a visual slot in each outfit category: an empty look, and the equipped item's main colour when filled."
kind: design
unverified:
  - "Nothing ran in a browser: the mockups are soft-canvas renders of the real page code; how the sockets feel at real pixel size on a monitor or a phone is unchecked."
  - "The 224 x 208 layout never shows in the running game today (the pause view is 320 x 192), so it was only rendered and looked at."
  - "Colour-blind safety is by simulation and by counting shape differences, not with a person."
  - "Marc's classic equipment screenshot was no longer on disk, so the ideas follow his description only."
needs:
  - who: marc
    kind: decide
    why: "Pick a direction for the slot visuals (d1; d2 and d3 follow)."
    since: 2026-11-28
decisions:
  - id: d1
    who: marc
    q: "Which direction should the slot visuals take?"
    options:
      - "keep the OUTFITS page as it is and add a small round socket beside each slot name: a dark empty ring when the slot is empty, a filled orb in the equipped outfit's main colour when it has one"
      - "a socket per slot plus a row of small orbs on the right-hand list, one per owned outfit that fits, in each outfit's main colour"
      - "a bigger redesign of the page around the sockets"
    recommendation: "keep the OUTFITS page as it is and add a small round socket beside each slot name: a dark empty ring when the slot is empty, a filled orb in the equipped outfit's main colour when it has one"
    status: open
  - id: d2
    who: marc
    q: "Where does an outfit's main colour live (the colour its socket shows)?"
    options:
      - "a `main` palette name on each OutfitDef line in outfits.ts, with a test that checks it against art/outfits.json and the sprite"
      - "a field in art/outfits.json that the game reads"
      - "derived from the sprite's torso colours at run time (wrong for 3 of the 14 outfits today)"
    recommendation: "a `main` palette name on each OutfitDef line in outfits.ts, with a test that checks it against art/outfits.json and the sprite"
    status: open
  - id: d3
    who: marc
    q: "The peacoat's main colour (slate) and the jacket's (dusk) are dark and look close to an empty socket. What should the socket do?"
    options:
      - "keep the true colour; the lighter ring and the glint say 'filled'"
      - "let an outfit's `main` be a lighter colour than its torso where the torso is too dark"
    recommendation: "keep the true colour; the lighter ring and the glint say 'filled'"
    status: open
---

## Goal
Marc (2026-11-28): ideas for something along the lines of the materia slots of the classic role-playing game's equipment screen, for the OUTFITS page (issue 181): it could be exactly how it is now, with some kind of visual slot in each category that has an empty look and then the primary colour of whatever outfit is equipped. (A separate idea, furniture with different numbers of slots, is parked in docs/ideas.md.)

## Acceptance criteria
A DESIGN issue: `docs/outfit-slot-visuals-design.md` with mockups rendered with the game's own font, palette and sprites at 320x192 and 224x208 (look at them yourself): at least four different visual ideas for the slot (a round socket, a gem that fills with the outfit's main colour, a small swatch strip, a linked pair of sockets for slots that fit more than one style, a ring that glows when it is the slot you are wearing, and your own ideas), each shown for the four slots in the states empty, filled, filled and worn, and with the cursor on it; how the 'main colour' of an outfit is chosen (a field in `art/outfits.json`, or derived from the sprite's torso colours: say which is better and how to keep it correct for the generated outfits (issue 158) and the three hand-drawn ones), a palette check (the socket colours come from `art/palette.json`), how it reads at 1x on both views and for colour-blind players (shape as well as colour: the worn marker must not rely on colour alone), how it fits the existing layout and keys of the page (nothing about equipping changes), what it would cost to build (art: none or a few tiny sprites; code: the OUTFITS page drawing; tests) and a recommendation; the quiet-collecting rules (no outfit is better, no count or grade shown). Questions beyond d1 go in this file as `decisions` with a recommended default. No code and no art in the game.

## Progress log
- 2026-11-28 (planner): filed on main from Marc's idea and started.
- 2026-11-28 (claude): started. Plan: render the real OUTFITS page with five slot-visual ideas in four states each at both sizes, choose how a main colour is found, check palette, 1x readability, colour-blind safety and layout fit, and write docs/outfit-slot-visuals-design.md. No code or art in the game.
- 2026-11-28 (claude): done, in review. Added docs/outfit-slot-visuals-design.md, docs/outfit-slot-visuals-mockups/ (render.ts and 23 PNGs; the script draws the real `drawOutfits` and checks the baseline is pixel-identical and every pixel is a palette colour) and d2, d3 here. Ideas: A round socket, B gem, C swatch strip, D linked pair, E edge tab, and A with orbs in the list. Recommendation: A on the page as it is (d1's first option), main colour as a `main` field on OutfitDef with a test (derived-from-sprite is wrong for CARDIGAN AND TEE, DENIM JACKET AND TEE and BLAZER AND TEE). Findings: D cannot work (a slot holds one outfit, so its second half is never filled); E vanishes for dark colours; the peacoat's slate reads close to empty, so the ring and glint carry 'filled'; on the phone view the socket pushes names over 14 px (two names lose a letter when worn). d1 left open for Marc. Not checked: anything in a browser or on a phone, the 224 x 208 layout in the running game, colour-blindness with a person.
