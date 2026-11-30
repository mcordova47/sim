---
id: "243"
title: "Sprite editor previews and onion skin"
short: "Sprite editor previews"
status: todo
owner: marc + claude
depends_on: ["242"]
summary: "Show the sprite at 1x, 3x and 8x beside other sprites and on the real room, with a faint second frame over it."
kind: build
changelog: none
---

## Goal
Stage 3 of the pixel art tool plan (issue 233).

## Acceptance criteria
- Previews at 1x, 3x and 8x beside other sprites (choose which: by name) and on the real room background; onion skin of a second sprite (the `-b` or numbered frame) over the one being drawn; tests for the pure parts; look at it and say what you saw.
- Read docs/pixel-art-tool-research.md first. Tests as the note lists; look at anything you draw or change in the dev server at 1x and 8x and say what you saw; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; quiet collecting (no penalty, no dead end, nothing required); unverified items listed.

## Progress log
- 2026-11-29 (planner): filed on main from the pixel art tool research (issue 233).
