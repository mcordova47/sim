---
id: "269"
title: "Painting and the keeping rule"
short: "Painting"
status: todo
owner: marc + claude
depends_on: ["265", "266", "267", "263", "268"]
summary: "At ART level 8, paint a 48x36 page with the game's palette, then frame it, let it go (with a take-it-back) or keep painting; pieces sync."
kind: build
changelog: "At ART level 8 you can paint a picture and frame it."
---

## Goal
Part of the painting and sculpting plan (issue 264, docs/painting-sculpting-design.md). Marc's answers on 264 (all in the issue file, read them first): ART has 10 levels (issue 264 d13, paired looks in 260 d5); paint by numbers unlocks at ART level 6, painting at 8 (the frames from 263 arrive at 4), sculpting at 10; a free painting is kept in a frame only (d1); the finishing card starts on KEEP PAINTING, then FRAME IT or LET IT GO, then TAKE IT BACK until you leave, no timer (d2); painting page 48x36 and sculpture page 48x48 (d4); one easel page per medium, saved and synced (d5); the newer-played side wins whole (d6); colours 12 at the painting's first level, 18 two levels later, all 22 at the next unlock level (d7, levels shifted by d13: confirm the exact levels in the issue); paint by numbers shows a digit per region and you may change what a number means (d8); sculptures stand on the desk corner and the two window sills at first (d9); no touch-ups for now (d10); sculpting has a LIGHT button as one undo step (d11). Quiet collecting: nothing required, no scarcity, no grades; pieces sync like the save (memory: player-made content syncs). A new skill feature starts from now and never counts old history.

## Scope
Stage 5. The activity (keyboard, touch taps, palette by level, undo, fill), the easel page, the finishing card (safe default, undo, no timer), works.pieces and works.easel with the newer-played merge, repair, tolerant read and sync/gen.ts, the frame window drawn from the page, mashesKeys and holdsClock, reduced motion, a worst-case size test under 100 KB. Add the activeAt rule (leaving the activity sets activeAt, design section 6.3; update docs/sync.md) and the 64 KB hide-sync limit. Settle first whether a framed painting is keyed by the frame item id (the note's recommendation) or by place id as drawings are in 263.

## Acceptance criteria
- Read docs/painting-sculpting-design.md first (the stage named in the title and section 8.1 and 8.2) and the mock-ups in docs/painting-mockups/. Tests as the note lists. For anything the player sees, look at it in the dev server at 1x and 4x, wide and narrow, and say plainly what you saw; a fresh reviewer too. Standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); no readable text; palette only; unverified items listed.

## Progress log
- 2026-12-03 (planner): filed on main from the painting and sculpting design (issue 264) after Marc's answers.
- 2026-12-04 (planner, Marc's new levels): paint by numbers is ART 4 (268), painting and the first frame ART 7 (269), sculpting ART 10 (270), where earlier text says 6, 8 and 10. Sculptures: ONE spot for now (storage, issue 274). Frames are designed in issue 273 (paintings only), which replaces the finishing card's frame choices in 269.
