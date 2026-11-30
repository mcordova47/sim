---
id: "244"
title: "Sprite editor extras and try in the game"
short: "Sprite editor extras"
status: todo
owner: marc + claude
depends_on: ["242"]
summary: "Flip, shift, selection copy and paste, templates, and a button to see the sprite in the dev game."
kind: build
changelog: none
---

## Goal
Stage 4 of the pixel art tool plan (issue 233).

## Acceptance criteria
- Flip, shift, select, copy and paste, new sprite from a template, and a button that saves, re-renders `public/sprites` and opens the dev game to see the sprite in place; tests for the pure parts; look at it and say what you saw.
- Read docs/pixel-art-tool-research.md first. Tests as the note lists; look at anything you draw or change in the dev server at 1x and 8x and say what you saw; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; quiet collecting (no penalty, no dead end, nothing required); unverified items listed.

## Progress log
- 2026-11-29 (planner): filed on main from the pixel art tool research (issue 233).
