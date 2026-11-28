---
id: "199"
title: "Outfit slots with a materia-like look on the OUTFITS page"
short: "Slot visuals"
status: done
owner: marc + claude
depends_on: ["181"]
summary: "Ideas and mockups for a visual slot in each outfit category: an empty look, and the equipped item's main colour when filled."
kind: design
unverified:
  - "Nothing ran in a browser: the mockups are soft-canvas renders of the real page code; how the sockets feel at real pixel size on a monitor or a phone is unchecked."
  - "The 224 x 208 layout never shows in the running game today (the pause view is 320 x 192), so it was only rendered and looked at."
  - "Colour-blind safety is by simulation and by counting shape differences, not with a person."
  - "Marc's classic equipment screenshot was no longer on disk, so the ideas follow his description only."
decisions:
  - id: d1
    who: marc
    q: "Which direction should the slot visuals take?"
    options:
      - "keep the OUTFITS page as it is and add a small round socket beside each slot name: a dark empty ring when the slot is empty, a filled orb in the equipped outfit's main colour when it has one"
      - "a socket per slot plus a row of small orbs on the right-hand list, one per owned outfit that fits, in each outfit's main colour"
      - "a bigger redesign of the page around the sockets"
    recommendation: "keep the OUTFITS page as it is and add a small round socket beside each slot name: a dark empty ring when the slot is empty, a filled orb in the equipped outfit's main colour when it has one"
    status: answered
    answer: "keep the OUTFITS page as it is and add a small round socket beside each slot name: a dark empty ring when the slot is empty, a filled orb in the equipped outfit's main colour when it has one"
    by: marc
    on: 2026-11-28
  - id: d2
    who: marc
    q: "Where does an outfit's main colour live (the colour its socket shows)?"
    options:
      - "a `main` palette name on each OutfitDef line in outfits.ts, with a test that checks it against art/outfits.json and the sprite"
      - "a field in art/outfits.json that the game reads"
      - "derived from the sprite's torso colours at run time (wrong for 3 of the 14 outfits today)"
    recommendation: "a `main` palette name on each OutfitDef line in outfits.ts, with a test that checks it against art/outfits.json and the sprite"
    status: answered
    answer: "a `main` palette name on each OutfitDef line in outfits.ts, with a test that checks it against art/outfits.json and the sprite"
    by: marc
    on: 2026-11-28
  - id: d3
    who: marc
    q: "The peacoat's main colour (slate) and the jacket's (dusk) are dark and look close to an empty socket. What should the socket do?"
    options:
      - "keep the true colour; the lighter ring and the glint say 'filled'"
      - "let an outfit's `main` be a lighter colour than its torso where the torso is too dark"
    recommendation: "keep the true colour; the lighter ring and the glint say 'filled'"
    status: answered
    answer: "keep the true colour; the lighter ring and the glint say 'filled'"
    by: marc
    on: 2026-11-28
---

## Goal
Marc (2026-11-28): ideas for something along the lines of the materia slots of the classic role-playing game's equipment screen, for the OUTFITS page (issue 181): it could be exactly how it is now, with some kind of visual slot in each category that has an empty look and then the primary colour of whatever outfit is equipped. (A separate idea, furniture with different numbers of slots, is parked in docs/ideas.md.)

## Acceptance criteria
A DESIGN issue: `docs/outfit-slot-visuals-design.md` with mockups rendered with the game's own font, palette and sprites at 320x192 and 224x208 (look at them yourself): at least four different visual ideas for the slot (a round socket, a gem that fills with the outfit's main colour, a small swatch strip, a linked pair of sockets for slots that fit more than one style, a ring that glows when it is the slot you are wearing, and your own ideas), each shown for the four slots in the states empty, filled, filled and worn, and with the cursor on it; how the 'main colour' of an outfit is chosen (a field in `art/outfits.json`, or derived from the sprite's torso colours: say which is better and how to keep it correct for the generated outfits (issue 158) and the three hand-drawn ones), a palette check (the socket colours come from `art/palette.json`), how it reads at 1x on both views and for colour-blind players (shape as well as colour: the worn marker must not rely on colour alone), how it fits the existing layout and keys of the page (nothing about equipping changes), what it would cost to build (art: none or a few tiny sprites; code: the OUTFITS page drawing; tests) and a recommendation; the quiet-collecting rules (no outfit is better, no count or grade shown). Questions beyond d1 go in this file as `decisions` with a recommended default. No code and no art in the game.

## Progress log
- 2026-11-28 (planner): filed on main from Marc's idea and started.
- 2026-11-28 (claude): started. Plan: render the real OUTFITS page with five slot-visual ideas in four states each at both sizes, choose how a main colour is found, check palette, 1x readability, colour-blind safety and layout fit, and write docs/outfit-slot-visuals-design.md. No code or art in the game.
- 2026-11-28 (claude): done, in review. Added docs/outfit-slot-visuals-design.md, docs/outfit-slot-visuals-mockups/ (render.ts and 23 PNGs; the script draws the real `drawOutfits` and checks the baseline is pixel-identical and every pixel is a palette colour) and d2, d3 here. Ideas: A round socket, B gem, C swatch strip, D linked pair, E edge tab, and A with orbs in the list. Recommendation: A on the page as it is (d1's first option), main colour as a `main` field on OutfitDef with a test (derived-from-sprite is wrong for CARDIGAN AND TEE, DENIM JACKET AND TEE and BLAZER AND TEE). Findings: D cannot work (a slot holds one outfit, so its second half is never filled); E vanishes for dark colours; the peacoat's slate reads close to empty, so the ring and glint carry 'filled'; on the phone view the socket pushes names over 14 px (two names lose a letter when worn). d1 left open for Marc. Not checked: anything in a browser or on a phone, the 224 x 208 layout in the running game, colour-blindness with a person.
- 2026-11-28 (reviewer): Review, verdict APPROVE (design deliverable; d1 stays open for Marc). Checked independently: `git diff main...HEAD` touches only this file, the design doc and docs/outfit-slot-visuals-mockups/ (no code, no art). Re-ran render.ts from a clean copy of HEAD: baseline 0 differing bytes at both sizes, palette check passes, all 23 PNGs byte-identical to the committed ones. Recounted the dominant torso colour of all 14 idle-down sprites: matches the doc (cardigan paper 20 vs fern 12, denim jacket 20 vs 16, blazer 20 vs 16, flannel 23 vs 18, stripes 25 vs 21, towel 22 vs 10). Contrast figures match the script output (slate 1.00, fern 1.64, denim 2.34, brick 2.38, dusk 2.13, teal 3.20, taupe 3.75, putty 6.14, sky 6.43, paper 9.17; mist/slate 4.68, butter/slate 7.00). 22 palette colours confirmed. Recomputed phone text widths with the real textWidth/fitLabel: GOING OUT CLOTHES 101, DENIM JACKET AND TEE 119; with a 14 px shift GOING OUT CLOTHES and DENIM JACKET AND TEE lose a letter when worn; C (25) cuts STRIPED PAJAMAS; claims hold. Looked at a-orb-states, all-ideas-1x and a-orb-page-phone PNGs: empty, filled, worn and cursor are shown for all four slots at both sizes for A; five ideas plus A-with-list-orbs (at least four); no count, grade or 'better' outfit; no other game named (the only reference is Marc's own 'materia' wording in the issue title and docs/ideas.md); d2 and d3 have recommended defaults; d1 has a recommendation but is not answered. `npm run issues:check -- --validate`: 234 files valid.
  Small errors in the doc (none changes a conclusion; fix when convenient): (1) section 4 says 9 generated outfits; art/outfits.json has 10 generated (the towel too) plus 3 hand-drawn; (2) section 4 says all 14 outfit items have color dusk in decor-data.ts; the towel is mist (13 dusk); (3) section 7 says the name room drops from 111 to 97 px; the real figures are 112 to 98; (4) section 7 says the longest slot name ends at 64; it ends at 63 (GOING OUT, 53 px from x + 10).
  Not verified (recorded in `unverified:`): nothing was seen in a browser or on a phone; the 224 x 208 layout is not shown in the running game; colour-blind safety is by simulation only; the inspiration screenshot was not available. The 1x look of the sockets was judged from the PNGs only. Needs: Marc to answer d1 (merge can go ahead; PLAN.md table to be updated by the planner).
