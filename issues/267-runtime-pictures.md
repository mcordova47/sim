---
id: "267"
title: "Pictures made at run time: a sprite hook and the Examine card"
short: "Run-time pictures"
status: review
owner: marc + claude
depends_on: ["266"]
summary: "Let the game draw a picture made while playing (a registered canvas) and show it in the Examine card, so a painting or sculpture needs no PNG file."
kind: build
unverified:
  - "Looked only at the painting at 4x in headless Chrome (wide and the top of narrow); the sculpture, 1x and a real phone were not looked at by me."
  - "Whether the night bands above and below a 48 x 36 page in the square field look right is for the painting stage to judge."
changelog: none
---

## Goal
Part of the painting and sculpting plan (issue 264, docs/painting-sculpting-design.md). Marc's answers on 264 (all in the issue file, read them first): ART has 10 levels (issue 264 d13, paired looks in 260 d5); paint by numbers unlocks at ART level 6, painting at 8 (the frames from 263 arrive at 4), sculpting at 10; a free painting is kept in a frame only (d1); the finishing card starts on KEEP PAINTING, then FRAME IT or LET IT GO, then TAKE IT BACK until you leave, no timer (d2); painting page 48x36 and sculpture page 48x48 (d4); one easel page per medium, saved and synced (d5); the newer-played side wins whole (d6); colours 12 at the painting's first level, 18 two levels later, all 22 at the next unlock level (d7, levels shifted by d13: confirm the exact levels in the issue); paint by numbers shows a digit per region and you may change what a number means (d8); sculptures stand on the desk corner and the two window sills at first (d9); no touch-ups for now (d10); sculpting has a LIGHT button as one undo step (d11). Quiet collecting: nothing required, no scarcity, no grades; pieces sync like the save (memory: player-made content syncs). A new skill feature starts from now and never counts old history.

## Scope
Stage 3. Sprites.register(name, ...) so has() and draw() work; the Examine card asks for <sprite>-close and a non-square page (48x36 at 3x); a dev-only route to try it; no save field yet; tests with the fake drawer.

## Acceptance criteria
- Read docs/painting-sculpting-design.md first (the stage named in the title and section 8.1 and 8.2) and the mock-ups in docs/painting-mockups/. Tests as the note lists. For anything the player sees, look at it in the dev server at 1x and 4x, wide and narrow, and say plainly what you saw; a fresh reviewer too. Standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); no readable text; palette only; unverified items listed.

## Progress log
- 2026-12-03 (planner): filed on main from the painting and sculpting design (issue 264) after Marc's answers.
- 2026-12-04 (claude): started; plan: Sprites.register/unregister/sizeOf, pure toRgba, Examine card takes a non-square <sprite>-close, dev picture lab.
- 2026-12-04 (claude): done, in review. Added src/pixel/rgba.ts (toRgba, pure); Sprites.register(name, grid)/unregister/sizeOf in src/render/sprites.ts (a canvas stands in for a loaded image, so has/draw/drawRegion/drawFlat/drawScaled all work; `sizeOf` is an optional SpriteDrawer method); closeUp(has, sprite, sizeOf?) now returns {name, w, h, scale} (48x36 page draws at 3x = 144x108, centred in the square field; a size over 48 or no sizeOf falls back to 48x48; 185's two closeUp expectations were updated from `size` to `w`/`h`); dev page picture-lab.html + src/lab/picture-lab.ts (`npm run tools -- picture-lab`) shows a sample painting or sculpture through the real ExamineActivity, wide and narrow; check-dist now fails if the lab ships. No save field, no gameplay change; nothing in the game registers a picture yet. Tests: src/render/sprites-register.test.ts (toRgba, register with fake DOM, non-square closeUp, card draws 144x108 with the fake drawer). npm test 5267 pass, build ok, check:dist ok, npm run sprites leaves git clean, issues:check valid. Looked at the lab in headless Chrome at 4x: the painting shows centred in the card, wide and narrow, with night bands above and below inside the field. No text in sprites; palette only (lab colours come from palette.json).
