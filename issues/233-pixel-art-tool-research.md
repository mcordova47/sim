---
id: "233"
title: "Research: a pixel art tool that keeps to the game's palette"
short: "Pixel art tool research"
status: review
owner: marc + claude
depends_on: []
summary: "Look into whether and how Marc could draw pixel art with the right palette, sizes and file format, in a tool of our own or an existing one."
kind: research
changelog: none
unverified:
  - "No editor was installed or run; palette lock, touch support and the web builds are from project pages only."
  - "Aseprite palette formats beyond .gpl, and LibreSprite and Piskel palette formats, were not confirmed against official docs."
  - "The feel of a canvas tool in a browser; no tool code was written."
needs:
  - who: marc
    kind: decide
    why: "Seven open decisions on the pixel art tool; the first is whether you already have an editor you like and what you draw on."
    since: 2026-11-29
decisions:
  - id: d1
    who: marc
    q: "Do you already own or like a pixel editor, and what will you draw on (laptop with mouse, trackpad, tablet with pencil)?"
    options:
      - "laptop, no preferred editor"
      - "I have an editor I like (say which)"
      - "tablet with pencil"
    recommendation: "laptop, no preferred editor"
    status: open
  - id: d2
    who: marc
    q: "Which route should we take?"
    options:
      - "converter first, then the web tool in stages (a)"
      - "converter plus an existing editor only (c)"
      - "web tool only"
    recommendation: "converter first, then the web tool in stages (a)"
    status: open
  - id: d3
    who: marc
    q: "Where should the web tool's save server live?"
    options:
      - "a standalone node server, like the issue pages (no build config change)"
      - "a dev-only plugin in vite.config.ts"
    recommendation: "a standalone node server, like the issue pages (no build config change)"
    status: open
  - id: d4
    who: marc
    q: "Should the tool let you edit the description comment line and keep it on save?"
    options:
      - "yes"
      - "no"
    recommendation: "yes"
    status: open
  - id: d5
    who: marc
    q: "Generated outfit sprites (they carry a GENERATED header): open read-only in the tool?"
    options:
      - "read-only, showing that art/outfits.json is the place to change them"
      - "editable"
    recommendation: "read-only, showing that art/outfits.json is the place to change them"
    status: open
  - id: d6
    who: marc
    q: "Does drawing on a phone or tablet matter now?"
    options:
      - "no, keep pointer events so it mostly works later"
      - "yes, make it a stage"
    recommendation: "no, keep pointer events so it mostly works later"
    status: open
  - id: d7
    who: marc
    q: "On save, should the tool re-render the PNG in public/sprites itself (never committing)?"
    options:
      - "yes"
      - "no, I run npm run sprites"
    recommendation: "yes"
    status: open
---

## Goal
Marc (2026-11-29): have a research agent look into the feasibility of a tool for him to create pixel art with the right colour palette, and so on. Today sprites are text files in art/src/*.sprite rendered by `npm run sprites` to public/sprites/*.png with the palette in art/palette.json (docs/art-style.md), and options pages (`npm run tools -- options`, scripts/options.mjs) are how Marc compares candidates; agents write the sprite text. Marc would like to draw himself.

## Acceptance criteria
- A feasibility note, docs/pixel-art-tool-research.md, self-contained (Marc sometimes works without Claude), covering: (1) the current pipeline in detail (the .sprite text format, the palette names and their colours, the 16x16, trinket, close-up (48x48) and other sizes, the art directory layout, how tools render them, the contact sheet, the 'no readable text in sprites' rule, how animation frames are named), with file references; (2) what Marc needs from a tool (draw on a grid at a chosen size, a palette limited to the game's named colours, undo and redo, zoom, preview at 1x and 3x and 8x beside other sprites and on the real room background, onion-skin of a second frame, import and export of the existing .sprite text so work round-trips with the repo, new sprite from a template, flip and shift, copy and paste, a way to try a sprite in the game via the dev server); (3) options with costs and a recommendation: (a) a small web tool in this repo (dev-only, like `npm run tools -- options`: vanilla TypeScript and canvas, opening and saving .sprite files through a tiny local dev server endpoint), staged; (b) an existing open-source or free pixel editor with a palette file and a converter between its format and .sprite (name candidate tools, their formats, licences, and how a palette is loaded and enforced; check what is real, do not invent tools; search the web); (c) a hybrid: edit in an existing editor, a script converts and validates (palette-lock check, size check, text check), the options page previews; compare on effort, how well the palette is enforced, round-trip fidelity, Marc's workflow (he is a PureScript and Elm developer, rusty in TypeScript, works in VS Code, sometimes without Claude), maintenance, and whether a phone or tablet matters; (4) a prototype is welcome only in the scratchpad or as a throwaway script (for example a converter between .sprite and PNG with a palette check run over every existing sprite, reporting how many round-trip exactly); (5) a staged build plan with sizes and ready-to-paste issues (title, summary, size, dependency), open decisions with a recommended default each (in the issue file with `npm run issues -- ask`, not in chat), and what to ask Marc first.
- No repo changes besides the note and the issue. A fresh reviewer checks claims about the code and that recommended external tools exist as described (a quick web check). Standard checks pass (`npm run issues:check -- --validate`).

## Progress log
- 2026-11-29 (planner): filed on main from Marc's request and started.
- 2026-11-29 (agent): started in worktree ~/Dev/repos/mcordova47/sim-worktrees/233-pixel-art-tool-research. Plan: read the pipeline, write a throwaway .sprite/PNG converter and palette checker in the scratchpad and run it over every sprite, verify candidate editors on the web, then write docs/pixel-art-tool-research.md with the options, a staged plan and open decisions.
- 2026-11-29 (agent): wrote docs/pixel-art-tool-research.md (pipeline, needs, options a/b/c with verified editors, measurements, staged plan with five paste-ready issues) and recorded seven open decisions here. Throwaway converter in the scratchpad: all 512 sprites round-trip exactly through RGBA and indexed PNG, 512 of 512 committed PNGs match their source, 509 have a comment header that a PNG route would lose, off-palette and semi-transparent pixels are caught with positions. Web checks (project pages fetched 2026-11-29): Pixelorama (MIT), Piskel (Apache-2.0), LibreSprite (GPL-2.0), Aseprite (EULA, source for personal compile, 19.99 USD binary), Lospec editor (unmaintained, desktop only). `npm run issues -- ask` also regenerated the PLAN.md table; I reverted that, since the planner owns it. Not checked: see unverified. Recommendation: converter first, then the in-repo web tool in stages.
