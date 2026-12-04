---
id: "262"
title: "Drawings on the fridge"
short: "Fridge drawings"
status: todo
owner: marc + claude
depends_on: ["260"]
summary: "Hang up to three drawings on the fridge door from ART level 2, and look closely at the door."
kind: build
changelog: "You can hang your drawings on the fridge."
---

## Goal
Part of the ART skill and drawing plan (docs/drawing-design.md, issues 256 and 258). Marc's answers (issue 256): d2 a calm draw-in (pick a subject, the page draws itself, a card shows it); d3 you draw at THE DESK (the note's draft said the dining table: use the desk, the standing desk where the typing and journal tasks are, and say where the player stands); d4 the fridge from ART level 2 for any drawing, frames for a drawing made at level 4 or later; d5 frames are a FREE UNLOCK at ART level 4 (not a gift or an encounter item: reaching level 4 gives you frame items); d6 no selling or giving for now; d7 the skill is ART (issue 258: drawing is the first medium; painting and sculpting may come later; one skill and one set of levels, later mediums as tasks its levels unlock). The skill starts at level 1 from the moment it ships and never counts old history (issue 253). Quiet collecting: nothing required, no scarcity, no grades.

## Scope (from section 10 of the note, adjusted for the answers above)
the fridge door papers and magnets painted over the fridge sprite (8 x 6, section 6.1), the Hang a drawing swap-style task, the Look at fridge door close-up (2x), places 1 at level 2, 2 at level 4, 3 at level 6, the `works.hung` field and its sync (world group).

## Acceptance criteria
- Read docs/drawing-design.md first (the sections named in the scope) and the mock-ups in docs/drawing-mockups/. Tests as the note lists; the viewing requirement: look at everything you draw or change in the dev server at 1x and 4x, wide and narrow, and say plainly what you saw; a fresh reviewer too; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); no readable text; palette only; unverified items listed.

## Progress log
- 2026-11-30 (planner): filed on main from the drawing design (issues 256 and 258) after Marc's answers.
- 2026-12-04 (marc, after trying the branch): (1) with one place the card is confusing (left/right do nothing, nothing says there is one place); (2) no reason for more places at higher levels: ONE place per fridge for now (different fridges may have different counts later, like furniture/trinkets); level 4 and 6 get no fridge line; (3) a sketch is REMOVED from the sketchbook when hung (taking it down puts it back); (4) the HANG/TAKE DOWN boxes here and the TOSS box on the sketchbook are confusing on desktop (no highlight, no key): show them on touch only, or put the key beside them. Planner default: touch only; the text already names the keys.
- 2026-12-04 (marc): likes it; wants fridge chrome around the Hang a drawing / Look at fridge door cards (as the sketchbook has its spiral cover), to add to the illusion.
- 2026-12-04 (marc): the hung drawing sits in the middle of the fridge door strip, which looks like it would block the doors opening; nudge it to the side (screenshot: freezer/fridge door seam in the middle).
- 2026-12-04 (marc, trying the chrome): handle on the left and hinges on the right read well, but the big grey rectangle in the middle is unclear (what is it?). Planner default: remove it; the paper hangs straight on the cream enamel door face.
