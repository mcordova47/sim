---
id: "233"
title: "Research: a pixel art tool that keeps to the game's palette"
short: "Pixel art tool research"
status: todo
owner: marc + claude
depends_on: []
summary: "Look into drawing pixel art with the game's palette, sizes and file format, in a tool of our own or an existing one."
kind: research
changelog: none
decisions:
  - id: d1
    who: marc
    q: "Do you already own or like a pixel editor, and what will you draw on (laptop with mouse, trackpad, tablet with pencil)?"
    options:
      - "laptop, no preferred editor"
      - "I have an editor I like (say which)"
      - "tablet with pencil"
    recommendation: "laptop, no preferred editor"
    status: answered
    answer: "laptop, no preferred editor, fairly familiar with affinity for other image editing, but this would be much simpler, obviously"
    by: marc
    on: 2026-11-29
  - id: d2
    who: marc
    q: "Which route should we take?"
    options:
      - "converter first, then the web tool in stages (a)"
      - "converter plus an existing editor only (c)"
      - "web tool only"
    recommendation: "converter first, then the web tool in stages (a)"
    status: answered
    answer: "converter first, then the web tool in stages (a)"
    by: marc
    on: 2026-11-29
  - id: d3
    who: marc
    q: "Where should the web tool's save server live?"
    options:
      - "a standalone node server, like the issue pages (no build config change)"
      - "a dev-only plugin in vite.config.ts"
    recommendation: "a standalone node server, like the issue pages (no build config change)"
    status: answered
    answer: "a standalone node server, like the issue pages (no build config change)"
    by: marc
    on: 2026-11-29
  - id: d4
    who: marc
    q: "Should the tool let you edit the description comment line and keep it on save?"
    options:
      - "yes"
      - "no"
    recommendation: "yes"
    status: answered
    answer: "yes"
    by: marc
    on: 2026-11-29
  - id: d5
    who: marc
    q: "Generated outfit sprites (they carry a GENERATED header): open read-only in the tool?"
    options:
      - "read-only, showing that art/outfits.json is the place to change them"
      - "editable"
    recommendation: "read-only, showing that art/outfits.json is the place to change them"
    status: answered
    answer: "read-only, showing that art/outfits.json is the place to change them"
    by: marc
    on: 2026-11-29
  - id: d6
    who: marc
    q: "Does drawing on a phone or tablet matter now?"
    options:
      - "no, keep pointer events so it mostly works later"
      - "yes, make it a stage"
    recommendation: "no, keep pointer events so it mostly works later"
    status: answered
    answer: "no, keep pointer events so it mostly works later"
    by: marc
    on: 2026-11-29
  - id: d7
    who: marc
    q: "On save, should the tool re-render the PNG in public/sprites itself (never committing)?"
    options:
      - "yes"
      - "no, I run npm run sprites"
    recommendation: "yes"
    status: answered
    answer: "yes"
    by: marc
    on: 2026-11-29
---

## Goal
Marc (2026-11-29): have a research agent look into the feasibility of a tool for him to create pixel art with the right colour palette, and so on. Today sprites are text files in art/src/*.sprite rendered by `npm run sprites` to public/sprites/*.png with the palette in art/palette.json (docs/art-style.md), and options pages (`npm run tools -- options`, scripts/options.mjs) are how Marc compares candidates; agents write the sprite text. Marc would like to draw himself.

## Acceptance criteria
- A feasibility note, docs/pixel-art-tool-research.md, self-contained (Marc sometimes works without Claude), covering: (1) the current pipeline in detail (the .sprite text format, the palette names and their colours, the 16x16, trinket, close-up (48x48) and other sizes, the art directory layout, how tools render them, the contact sheet, the 'no readable text in sprites' rule, how animation frames are named), with file references; (2) what Marc needs from a tool (draw on a grid at a chosen size, a palette limited to the game's named colours, undo and redo, zoom, preview at 1x and 3x and 8x beside other sprites and on the real room background, onion-skin of a second frame, import and export of the existing .sprite text so work round-trips with the repo, new sprite from a template, flip and shift, copy and paste, a way to try a sprite in the game via the dev server); (3) options with costs and a recommendation: (a) a small web tool in this repo (dev-only, like `npm run tools -- options`: vanilla TypeScript and canvas, opening and saving .sprite files through a tiny local dev server endpoint), staged; (b) an existing open-source or free pixel editor with a palette file and a converter between its format and .sprite (name candidate tools, their formats, licences, and how a palette is loaded and enforced; check what is real, do not invent tools; search the web); (c) a hybrid: edit in an existing editor, a script converts and validates (palette-lock check, size check, text check), the options page previews; compare on effort, how well the palette is enforced, round-trip fidelity, Marc's workflow (he is a PureScript and Elm developer, rusty in TypeScript, works in VS Code, sometimes without Claude), maintenance, and whether a phone or tablet matters; (4) a prototype is welcome only in the scratchpad or as a throwaway script (for example a converter between .sprite and PNG with a palette check run over every existing sprite, reporting how many round-trip exactly); (5) a staged build plan with sizes and ready-to-paste issues (title, summary, size, dependency), open decisions with a recommended default each (in the issue file with `npm run issues -- ask`, not in chat), and what to ask Marc first.
- No repo changes besides the note and the issue. A fresh reviewer checks claims about the code and that recommended external tools exist as described (a quick web check). Standard checks pass (`npm run issues:check -- --validate`).

## Progress log
- 2026-11-29 (planner): filed on main from Marc's request and started.
