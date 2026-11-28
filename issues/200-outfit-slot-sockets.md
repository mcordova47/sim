---
id: "200"
title: "Build the round sockets on the OUTFITS page"
short: "Outfit sockets"
status: todo
owner: marc + claude
depends_on: ["199"]
summary: "A small round socket beside each outfit slot: an empty ring, or an orb in the equipped outfit's main colour; ticks when worn."
kind: build
changelog: "The OUTFITS page shows a small socket for each slot, filled with the colour of the outfit in it."
needs: [{who: marc, kind: try, why: "Look at the round sockets on the OUTFITS page (dark colours: peacoat, jacket): cd ~/Dev/repos/mcordova47/sim-worktrees/200-outfit-sockets && npm run dev, open with ?own=outfit-casual-hoodie,outfit-casual-cardigan,outfit-pajamas-striped,outfit-pajamas-robe,outfit-out-peacoat,outfit-out-jacket-scarf, press L then F (add &touch=1 for touch)", since: 2026-11-28}]
---

## Goal
Build idea A of `docs/outfit-slot-visuals-design.md` (issue 199, merged), following Marc's answers (d1 to d3, 2026-11-28: the round socket on the page as it is, the main colour as a `main` field, dark colours keep their true colour and the ring and glint carry 'filled'; his words: 'something like your rec would work'). The OUTFITS page (issue 181) gets a 9x9 socket beside each slot name: a dark empty ring when the slot is empty, an orb in the equipped outfit's main colour when it has one, and a butter ring with four small ticks when it is the slot you are wearing (a shape as well as a colour; the word WORN stays). No art files: the socket is drawn with `fillRect` calls from the design's mask. Nothing about keys, taps or equipping changes.

## Acceptance criteria
- `main` (a palette colour name) on each `OutfitDef` line in `src/game/outfits.ts` (14 outfits today and every future one: the type requires it), with the values from the design's section 4 (EVERYDAY CLOTHES denim, CASUAL CLOTHES fern, GOING OUT CLOTHES brick, PAJAMAS teal, CARDIGAN AND TEE fern, GREY HOODIE putty, DENIM JACKET AND TEE denim, JACKET AND SCARF dusk, BUTTON-UP SHIRT sky, BLAZER AND TEE taupe, PEACOAT slate, STRIPED PAJAMAS sky, BATHROBE paper, BATH TOWEL sky) and the new test the design describes (reads `art/outfits.json`: a `main` that is not a palette name fails; a generated outfit's `main` must equal its `torso.outer` colour unless the outfit lists a reason; for the hand-drawn outfits compare with the idle-down sprite's dominant torso colour with an explicit exception list with reasons; every `OUTFITS` entry has a `main`).
- `outfits-draw.ts`: `socket(ctx, x, y, state, color, cursor)` per the design (the 9x9 mask, the lighter ring and glint for dark colours, the worn ticks), one call per slot; on the phone layout the text x moves by 14 when the socket is drawn and names that no longer fit are truncated the way the design says (GOING OUT CLOTHES loses a letter when worn; DENIM JACKET AND TEE already does: say what you did); `OutfitsSlotView` gains `main?: string` filled in `feature.ts`' `outfitsView()`; no count, grade or number text; nothing animates.
- Tests: in `outfits-page.test.ts` the existing layout tests stay true and new ones check a filled slot draws a filled socket in the outfit's `main`, an empty slot an empty socket, the worn slot has the ticks, no number text is drawn, both layouts keep the names inside the box; reduced motion is not involved. Look at the page in the running game on desktop and phone sizes (dev server, `?own=` several outfit ids; press L then F) at 1x and 8x and say what you saw, including the dark colours (the peacoat, the jacket) and the colour-blind readability of the worn mark; the reviewer must too.
- A short paragraph in docs/decor.md ('What issue 200 built'); standard checks: `npm test`, `npx tsc --noEmit`, `npm run build`, `npm run check:dist`, `npm run issues:check -- --validate`, `npm run sprites` leaves git clean; golden frames for a fresh game unchanged.

## Progress log
- 2026-11-28 (planner): filed on main from the merged design (issue 199); not started.
