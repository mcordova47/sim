---
id: "210"
title: "Wrapped presents for the birthday and sky-day packages"
short: "Wrapped presents"
status: review
owner: marc + claude
depends_on: ["209"]
summary: "The birthday and the four solstice and equinox boxes arrive as wrapped presents; plain packages stay cardboard."
kind: build
unverified:
  - "How the presents look in a real browser at the game's scale; they were viewed composed onto the real floor at 1x and 4x, not in the running game."
needs:
  - who: marc
    kind: try
    why: "Look at the five presents by the door and say if any colour or the shape feels off."
    since: 2026-11-29
changelog: "Birthday, solstice and equinox gifts now arrive as wrapped presents with a ribbon."
---

## Goal
Marc (2026-11-29), after trying issue 209: the packages that come for the birthday and the solstices (and, by the same rule, the equinoxes) should look like wrapped presents rather than the cardboard delivery box. The seven plain monthly packages from a mom, brother, sister, friend or partner keep the cardboard box.

## Acceptance criteria
- Find how the waiting package is drawn today (the delivery box sprite near the door: `delivery-box.sprite` and where `Deliveries` and `game.ts` draw it; open/opened states if any) and which occasion it belongs to (the occasion id travels on the waiting entry since issue 209).
- New palette-only sprites for a wrapped present at the same size and footprint as the cardboard box, in a spread of wrapping: say birthday gets one look and the four sky days one look each (or a shared look with a different ribbon colour; pick what reads well and say why): paper in a flat colour with a ribbon and bow, no readable text, nothing gendered, one clear silhouette difference from the cardboard box at 1x. Draw each in all states the box has (waiting; any opened or empty state).
- The game draws the present for the birthday and the four sky occasions and the cardboard box for the plain ones, including for a box that arrives from a save made before this change and for the dev `?days=N` shortcut. Tests pin which occasion draws which sprite; golden frames stay unchanged unless a box is on screen (say so).
- Look at each present at 1x and 8x, on the real floor by the door, next to the cardboard box, and say what reads; a fresh reviewer too. Docs: a short 'What issue 210 built' in docs/decor.md. Standard checks pass.

## Progress log
- 2026-11-29 (planner): filed on main from Marc's request after trying 209 and started.
- 2026-11-29 (claude): built. Found: the box is the `x` legend piece in `apartment.ts` (variants bag, box on the derived `parcel`), one waiting state, no opened state. Added derived state var `giftLook` (0 to 5) set in `Game.syncParcel` from `Deliveries.waitingLook`, which maps the saved occasion of the waiting items through `wrapLook`/`WRAP_LOOKS` (`occasions.ts`). Five sprites `art/src/present-*.sprite` (one look per occasion, so each season reads on its own; palette only, bow above the lid for a different silhouette). Viewed the contact sheet and the room composed with each present on the door tile at 1x and 4x: all read as presents next to the cardboard box; autumn (tangerine on wood floor) has the least contrast but its ink outline and green ribbon carry it. Golden frames unchanged (no box on screen). Files: apartment.ts, deliveries.ts, game.ts, occasions.ts, state-vars.ts, wrapped-presents.test.ts, five sprites and PNGs, docs/decor.md. Checks: `npm test` (192 files pass), `npm run build`. Not checked: the running game in a browser. Open decision (default taken): when a present and a plain box wait together, one tile shows the present (recommended; the alternative is the cardboard box).
