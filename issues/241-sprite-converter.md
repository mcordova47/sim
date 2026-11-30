---
id: "241"
title: "Sprite converter and checker (.sprite to indexed PNG and back)"
short: "Sprite converter"
status: review
owner: marc + claude
depends_on: []
summary: "A script that checks a sprite against the game's palette and size and converts it to an indexed PNG and back."
kind: build
changelog: none
unverified:
  - "No image editor (Affinity or other) was run; the indexed PNG and art/palette.gpl were only read back by our own decoder and the macOS file command."
  - "Whether Affinity imports the .gpl palette in the version Marc has; the doc gives the PNG's built-in palette as the fallback."
decisions:
  - id: d1
    who: marc
    q: "Where should to-png put the PNG, and should it be scaled up for editors?"
    options:
      - "art/edit/<name>.png (gitignored), real size, editors zoom (as built)"
      - "a scaled copy (for example 16x) so it opens big"
      - "a folder you name"
    recommendation: "art/edit/<name>.png at real size; a scaled-up PNG would need scaling back and is no safer than zooming"
    status: open
needs: [{who: marc, kind: try, why: "Make a PNG from a real sprite, open it and the palette file in Affinity, change a pixel, write it back: see the commands in the hand-back or docs/art-style.md (Drawing a sprite in an image editor); then answer d1 in the issues tool", since: 2026-11-29}]
---

## Goal
Stage 1 of the pixel art tool plan (issue 233; Marc's answers d1 to d7: a laptop, no preferred editor; converter first then the web tool in stages; a standalone node server later; keep the description comment line; generated outfit sprites read-only; phone not now; re-render public/sprites on save, never committing).

## Acceptance criteria
- A script (`npm run tools -- sprite` or the name the note suggests) that turns a .sprite into an indexed PNG carrying the game's 22 colours, turns an edited PNG back into a .sprite that keeps the old comment lines (write into the existing file, keep its `#` lines), and reports every off-palette, semi-transparent or wrong-size pixel with its position; generates `art/palette.gpl` for editors that load palette files; reuses `scripts/sprite-lib.mjs`; never touches generated outfit sprites (files with a GENERATED header).
- A test over every sprite in art/src proving the round trip is exact (the throwaway prototype round-tripped all 512). Docs: a short how-to in docs/art-style.md so Marc can use any editor with the palette.
- Read docs/pixel-art-tool-research.md first. Tests as the note lists; look at anything you draw or change in the dev server at 1x and 8x and say what you saw; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; quiet collecting (no penalty, no dead end, nothing required); unverified items listed.

## Progress log
- 2026-11-29 (planner): filed on main from the pixel art tool research (issue 233).
- 2026-11-29 (claude): started. Plan: scripts/sprite-tool.mjs (PNG decode, indexed PNG encode, check, to-png, from-png, palette) wired into `npm run tools -- sprite`, reusing sprite-lib.mjs (three small exports added: TILE, TRANSPARENT, colors, paletteData); tests over every sprite; docs how-to.
- 2026-11-29 (claude): built. Files: scripts/sprite-tool.mjs, scripts/sprite-tool.test.mjs, scripts/sprite-lib.mjs (exports only), scripts/tools.mjs (sprite entry), art/palette.gpl (generated, committed), .gitignore (art/edit/), docs/art-style.md (how-to). No sprite changed; `npm run sprites` leaves git clean. Commands: `sprite check <name|png|all>`, `to-png <name> [out]`, `from-png <png> [name]`, `palette [--check]`. Written into the existing file keeping leading `#` lines; GENERATED files refused (detected by the same header mark outfits.mjs uses; 185 of 522 now). Note art/src has 522 sprites now (the research counted 512). Tests: all 522 round-trip exactly through indexed and RGBA PNG with comments kept, are canonical, pass the checker, committed PNGs equal the indexed round trip's pixels; negative cases report positions; gpl matches palette.json. Run on bin: to-png, programmatic edit (corner pixel to brick) and from-png gave a one-line diff with the comment kept; an off-by-one colour and an alpha-128 pixel were reported as `col 6, row 5: off-palette #3a3e5c (nearest: slate #3b3e5c)` and `col 7, row 7: semi-transparent (alpha 128...)` and nothing was written; a generated outfit sprite was refused. The demo edit was reverted. Checks: npm test, npm run build, npm run sprites (git clean), check:dist, issues:check --validate. Not checked: any real editor (see unverified). Nothing is drawn in the game, so no 1x/8x look applies.
