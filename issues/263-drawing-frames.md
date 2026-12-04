---
id: "263"
title: "Frames for drawings, unlocked at ART level 4"
short: "Drawing frames"
status: todo
owner: marc + claude
depends_on: ["260"]
summary: "A frame item that arrives as a gift and holds a drawing you made at ART level 4 or later."
kind: build
changelog: "At ART level 4 you can frame a drawing."
---

## Goal
Part of the ART skill and drawing plan (docs/drawing-design.md, issues 256 and 258). Marc's answers (issue 256): d2 a calm draw-in (pick a subject, the page draws itself, a card shows it); d3 you draw at THE DESK (the note's draft said the dining table: use the desk, the standing desk where the typing and journal tasks are, and say where the player stands); d4 the fridge from ART level 2 for any drawing, frames for a drawing made at level 4 or later; d5 frames are a FREE UNLOCK at ART level 4 (not a gift or an encounter item: reaching level 4 gives you frame items); d6 no selling or giving for now; d7 the skill is ART (issue 258: drawing is the first medium; painting and sculpting may come later; one skill and one set of levels, later mediums as tasks its levels unlock). The skill starts at level 1 from the moment it ships and never counts old history (issue 253). Quiet collecting: nothing required, no scarcity, no grades.

## Scope (from section 10 of the note, adjusted for the answers above)
a `frame` item kind and two or three frame designs (20 x 16, 16 x 12 window), arrival through an occasion list or the encounter ladder, a wall-slot rule (a frame replaces a painting), the Frame a drawing task, the 16 x 12 render in the window, the THINGS entry, the placed-and-owned repair.

## Acceptance criteria
- Read docs/drawing-design.md first (the sections named in the scope) and the mock-ups in docs/drawing-mockups/. Tests as the note lists; the viewing requirement: look at everything you draw or change in the dev server at 1x and 4x, wide and narrow, and say plainly what you saw; a fresh reviewer too; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); no readable text; palette only; unverified items listed.

## Progress log
- 2026-11-30 (planner): filed on main from the drawing design (issues 256 and 258) after Marc's answers.
- 2026-12-01 (planner): from the painting and sculpting design (issue 264, docs/painting-sculpting-design.md): that note keys a framed painting by the FRAME ITEM id, while this issue and drawing-design section 7.3 key a hung drawing by place id; the painting note recommends keying by frame item. Settle this before building (check docs/painting-sculpting-design.md section on frames) so painting can reuse the frames.
- 2026-12-03 (planner): ART now has 10 levels (issue 264 d13); frames still arrive at ART level 4.
- 2026-12-04 (planner): from 262 (fridge, built, awaiting Marc): ART level 4 already has a line ("A SECOND PLACE ON THE FRIDGE.") in src/game/art-skill.ts, so extend that line rather than adding a second one (expect a trivial conflict). `hungCount` in the fridge code counts every saved place id: when frames land, add a one-line guard so a save holding only a frame place does not offer Look at fridge door.
- 2026-12-04 (planner): update from 262 after Marc's feedback: the fridge has ONE place and only an ART 2 line, so ART level 4 has no line: write your own. The fridge code's hungCount guard note above still stands (works.hung place ids can be reused for frames).
- 2026-12-04 (marc, after trying the branch; DO NOT MERGE as built, parked on branch issue/263-drawing-frames): the look is good and some of it stays, but Frame a drawing is hard to discover. New direction: (a) only PAINTINGS are framed; sketches go on the fridge or stay in the sketchbook. (b) offer framing right after a painting is done. (c) n blank frames you can fill, with an allocation screen: no frames = no option; one or more EMPTY frames = pick which to put the painting in; only FULL frames = pick which, and the painting in it is tossed. (d) framed paintings appear as art options when hanging things on a wall; empty frames cannot be hung. (e) a way to examine any framed painting from where it hangs (no examine for art without closeups). (f) a pause-menu screen: maybe repurpose Outfits into an "equip anything" place with Outfits and Frames as submenus. (g) separately: the menus are getting crowded and need a rethink. Needs a design pass (planner) before more building; touches 263, 269 (finishing card, keeping rule), the decor/wall options and the pause menu.
