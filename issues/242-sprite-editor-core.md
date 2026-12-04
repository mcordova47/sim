---
id: "242"
title: "Sprite editor, core (dev-only web tool)"
short: "Sprite editor core"
status: todo
owner: marc + claude
depends_on: ["241", "265"]
summary: "A dev-only page to open, draw and save a .sprite on a grid with only the game's named colours."
kind: build
changelog: none
---

## Goal
Stage 2 of the pixel art tool plan (issue 233).

## Acceptance criteria
- A dev-only page (`npm run tools -- sprite`): open a .sprite from art/src, draw on a grid with only the 22 named colours (pencil, erase, fill, eyedropper), undo and redo, zoom, new sprite, save back to the .sprite text (keeping and letting you edit the description comment line), and on save re-render the PNG in public/sprites without committing. A browser-safe parse and serialise module split out of `scripts/sprite-lib.mjs`; a standalone token-guarded 127.0.0.1 node server in the style of `issues-serve.mjs` does the saving (no change to `vite.config.ts`); GENERATED sprites open read-only with a pointer to art/outfits.json; pointer events so a tablet mostly works later.
- Tests for the pure module and the server's refusals (wrong token, a path outside art/src); look at it in a browser and say what you saw (nobody can drive Marc's feel: list the by-feel checks as unverified with the exact command).
- Read docs/pixel-art-tool-research.md first. Tests as the note lists; look at anything you draw or change in the dev server at 1x and 8x and say what you saw; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; quiet collecting (no penalty, no dead end, nothing required); unverified items listed.

## Progress log
- 2026-11-29 (planner): filed on main from the pixel art tool research (issue 233).
- 2026-12-03 (planner): issue 265 is merged: src/pixel/ already has the browser-safe .sprite parse and serialise, PixelGrid (fill, line, rect, flip, shift), Palette and History (64 strokes). Use them; do not write a second reader. The "split out of scripts/sprite-lib.mjs" criterion is met by 265, so build the page and the server on top of it.
