---
id: "266"
title: "Scale-down and the packed encoding for made pictures"
short: "Scale-down and packing"
status: todo
owner: marc + claude
depends_on: ["265"]
summary: "The pure functions that reduce a 48x36 page to 16x12 (and 8x6), a 48x48 piece to a trinket cell, and pack a page into 5-bit base64, with golden tests."
kind: build
changelog: none
---

## Goal
Part of the painting and sculpting plan (issue 264, docs/painting-sculpting-design.md). Marc's answers on 264 (all in the issue file, read them first): ART has 10 levels (issue 264 d13, paired looks in 260 d5); paint by numbers unlocks at ART level 6, painting at 8 (the frames from 263 arrive at 4), sculpting at 10; a free painting is kept in a frame only (d1); the finishing card starts on KEEP PAINTING, then FRAME IT or LET IT GO, then TAKE IT BACK until you leave, no timer (d2); painting page 48x36 and sculpture page 48x48 (d4); one easel page per medium, saved and synced (d5); the newer-played side wins whole (d6); colours 12 at the painting's first level, 18 two levels later, all 22 at the next unlock level (d7, levels shifted by d13: confirm the exact levels in the issue); paint by numbers shows a digit per region and you may change what a number means (d8); sculptures stand on the desk corner and the two window sills at first (d9); no touch-ups for now (d10); sculpting has a LIGHT button as one undo step (d11). Quiet collecting: nothing required, no scarcity, no grades; pieces sync like the save (memory: player-made content syncs). A new skill feature starts from now and never counts old history.

## Scope
Stage 2. The weighted vote (ink 0.8), the lone-pixel clean-up, peel-outline-then-ring for sculptures, foot on row 12 inside cols 3 to 12 and rows 5 to 12 (a test as the trinket policy has); integers only; packing 1,440 and 1,920 characters; unpack rejects any other length and any other symbol; goldens from the samples in docs/painting-mockups/.

## Acceptance criteria
- Read docs/painting-sculpting-design.md first (the stage named in the title and section 8.1 and 8.2) and the mock-ups in docs/painting-mockups/. Tests as the note lists. For anything the player sees, look at it in the dev server at 1x and 4x, wide and narrow, and say plainly what you saw; a fresh reviewer too. Standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); no readable text; palette only; unverified items listed.

## Progress log
- 2026-12-03 (planner): filed on main from the painting and sculpting design (issue 264) after Marc's answers.
