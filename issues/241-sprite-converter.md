---
id: "241"
title: "Sprite converter and checker (.sprite to indexed PNG and back)"
short: "Sprite converter"
status: todo
owner: marc + claude
depends_on: []
summary: "A script that checks a sprite against the game's palette and size and converts it to an indexed PNG and back."
kind: build
changelog: none
decisions:
  - id: d1
    who: marc
    q: "Where does the converter put the PNG you edit, and should it be scaled up?"
    options:
      - "art/edit/<name>.png at real size (as built); zoom in your editor"
      - "a scaled-up copy so it opens big (needs scaling back)"
      - "a folder you name"
    recommendation: "art/edit/<name>.png at real size (as built); zoom in your editor"
    status: answered
    answer: "art/edit/<name>.png at real size (as built); zoom in your editor"
    by: planner
    on: 2026-11-29
needs: [{who: marc, kind: try, why: "Try drawing a sprite in Affinity: cd ~/Dev/repos/mcordova47/sim-worktrees/241-sprite-converter && npm run tools -- sprite palette && open ~/Dev/repos/mcordova47/sim-worktrees/241-sprite-converter/art (Affinity: Swatches panel menu, Import Palette, pick palette.ase; if it fails eyedrop from palette-strip.png); then npm run tools -- sprite to-png bin && open ~/Dev/repos/mcordova47/sim-worktrees/241-sprite-converter/art/edit/bin.png, draw with a hard 1px pencil, then npm run tools -- sprite check art/edit/bin.png && npm run tools -- sprite from-png art/edit/bin.png && npm run sprites; new sprite: from-png art/edit/x.png new-name --new", since: 2026-11-30}]
---

## Goal
Stage 1 of the pixel art tool plan (issue 233; Marc's answers d1 to d7: a laptop, no preferred editor; converter first then the web tool in stages; a standalone node server later; keep the description comment line; generated outfit sprites read-only; phone not now; re-render public/sprites on save, never committing).

## Acceptance criteria
- A script (`npm run tools -- sprite` or the name the note suggests) that turns a .sprite into an indexed PNG carrying the game's 22 colours, turns an edited PNG back into a .sprite that keeps the old comment lines (write into the existing file, keep its `#` lines), and reports every off-palette, semi-transparent or wrong-size pixel with its position; generates `art/palette.gpl` for editors that load palette files; reuses `scripts/sprite-lib.mjs`; never touches generated outfit sprites (files with a GENERATED header).
- A test over every sprite in art/src proving the round trip is exact (the throwaway prototype round-tripped all 512). Docs: a short how-to in docs/art-style.md so Marc can use any editor with the palette.
- Read docs/pixel-art-tool-research.md first. Tests as the note lists; look at anything you draw or change in the dev server at 1x and 8x and say what you saw; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; quiet collecting (no penalty, no dead end, nothing required); unverified items listed.

## Progress log
- 2026-11-29 (planner): filed on main from the pixel art tool research (issue 233).
