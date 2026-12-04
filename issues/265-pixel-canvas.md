---
id: "265"
title: "The pixel canvas as pure code"
short: "Pixel canvas"
status: review
owner: marc + claude
depends_on: []
summary: "A tested pixel grid with palette indices, fill, line, undo and redo and the .sprite text reader, shared by the sprite editor and painting."
kind: build
changelog: none
unverified:
  - "Nothing was drawn on screen: this stage has no rendering. The dev server was checked with a throwaway page in headless Chrome (src/pixel imported, a sprite fetched, parsed and serialised back identically), then the page was deleted."
  - "Only one JavaScript engine (Node and Chrome on one machine) was used; the code is plain integer arithmetic, so other browsers are expected to agree but were not run."
  - "The tier colour lists are the design's section 3.2 lists; which ART level each tier belongs to is left to the stage that wires the game (levels were shifted by issue 264 d13)."
---

## Goal
Part of the painting and sculpting plan (issue 264, docs/painting-sculpting-design.md). Marc's answers on 264 (all in the issue file, read them first): ART has 10 levels (issue 264 d13, paired looks in 260 d5); paint by numbers unlocks at ART level 6, painting at 8 (the frames from 263 arrive at 4), sculpting at 10; a free painting is kept in a frame only (d1); the finishing card starts on KEEP PAINTING, then FRAME IT or LET IT GO, then TAKE IT BACK until you leave, no timer (d2); painting page 48x36 and sculpture page 48x48 (d4); one easel page per medium, saved and synced (d5); the newer-played side wins whole (d6); colours 12 at the painting's first level, 18 two levels later, all 22 at the next unlock level (d7, levels shifted by d13: confirm the exact levels in the issue); paint by numbers shows a digit per region and you may change what a number means (d8); sculptures stand on the desk corner and the two window sills at first (d9); no touch-ups for now (d10); sculpting has a LIGHT button as one undo step (d11). Quiet collecting: nothing required, no scarcity, no grades; pieces sync like the save (memory: player-made content syncs). A new skill feature starts from now and never counts old history.

## Scope
Stage 1. src/pixel/, no DOM and no node:fs; PixelGrid, Palette (from art/palette.json), History (64 strokes), sprite-text parse and serialise tested against scripts/sprite-lib.mjs over every sprite. Issue 242 (sprite editor) should consume it: add 265 to its depends_on. Check the dev server can import src/pixel before starting. No change to the game.

## Acceptance criteria
- Read docs/painting-sculpting-design.md first (the stage named in the title and section 8.1 and 8.2) and the mock-ups in docs/painting-mockups/. Tests as the note lists. For anything the player sees, look at it in the dev server at 1x and 4x, wide and narrow, and say plainly what you saw; a fresh reviewer too. Standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); no readable text; palette only; unverified items listed.

## Progress log
- 2026-12-03 (planner): filed on main from the painting and sculpting design (issue 264) after Marc's answers.
- 2026-12-03 (claude): started in worktree ~/Dev/repos/mcordova47/sim-worktrees/265-pixel-canvas. Plan: src/pixel/ with palette.ts, grid.ts, history.ts, sprite-text.ts, index.ts and pixel.test.ts; no change to the game.
- 2026-12-03 (claude): built and tested. Files: src/pixel/{palette,grid,history,sprite-text,index}.ts and pixel.test.ts only (plus this file).
  - Dev server check (asked for first): vite serves src/pixel/*.ts and imports art/palette.json (as /art/palette.json?import) with no config change, exactly as the music and drawing labs import from src/. Confirmed in headless Chrome with a temporary root page: 22 keys, art/src/bed-made.sprite fetched at /art/src/, parsed (80x96, no errors) and serialised back byte for byte. The page was removed. For issue 242: art/src files are fetchable from the dev server at /art/src/<name>.sprite, but saving needs its own node server as 242 plans.
  - Planner defaults (minor, no decision filed): (1) Palette index is the file order, 1 to 22 (key `1` is index 1, `m` is 22); 0 is transparent. (2) Tiers 12, 18 and 22 colours are data in palette.ts from design section 3.2, named tiers not ART levels because 264 d13 shifted levels. (3) `set`, `line`, `rect`, `fill`, `clear`, `flip*`, `shift` return the changed cells as patches (`{ i, old, new }`), so History needs no diffing and an out-of-range or same-colour call returns nothing. (4) `rect` is an outline unless `filled`. (5) `shift` drops what falls off by default and wraps on request. (6) A line longer than 100000 cells is refused, so a runaway coordinate cannot hang the page. (7) History: `begin`, `record`, `end` for a pen-down run; `stroke(fn)` for one-shot operations (fill, clear, flip); a cell crossed twice in a stroke keeps its first old and last new value; a stroke that changes nothing is not kept; a new stroke clears redo. (8) parseSprite keeps sprite-lib's exact error messages and rules (name, tile multiple, icon- sizes) so the editor shows the same problems; it also returns the `#` comment lines and a grid (unknown keys read as transparent). (9) Comment lines are written back at the top, before the size line; all 573 files in art/src already have that shape, so every one round trips byte for byte. A file with a comment in the middle would have it moved up (not present today).
  - Tests: 28 in src/pixel/pixel.test.ts: palette against sprite-lib's colours and palette.json; grid edge cases (out of range, 4-way fill with diagonal gap, 300x300 fill without stack overflow, lines both ways and clipped, rect corners and clipping, clear/clone, flips, shifts with wrap, patches undo flips and shifts); history (64 bound with the 16 oldest dropped, redo cleared, merged cells, empty strokes, undo mid-stroke); sprite text compared with scripts/sprite-lib.mjs over every sprite in art/src (same errors, size and rows), parse then serialise equal to the file and to sprite-tool's serializeSprite, and bad-input cases; a scan that the module imports no node module and uses no DOM.
  - Not checked: see unverified. No change to the game, the build output or any art; changelog none.
