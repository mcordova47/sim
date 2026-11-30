---
id: "233"
title: "Research: a pixel art tool that keeps to the game's palette"
short: "Pixel art tool research"
status: todo
owner: marc + claude
depends_on: []
summary: "Look into whether and how Marc could draw pixel art with the right palette, sizes and file format, in a tool of our own or an existing one."
kind: research
changelog: none
---

## Goal
Marc (2026-11-29): have a research agent look into the feasibility of a tool for him to create pixel art with the right colour palette, and so on. Today sprites are text files in art/src/*.sprite rendered by `npm run sprites` to public/sprites/*.png with the palette in art/palette.json (docs/art-style.md), and options pages (`npm run tools -- options`, scripts/options.mjs) are how Marc compares candidates; agents write the sprite text. Marc would like to draw himself.

## Acceptance criteria
- A feasibility note, docs/pixel-art-tool-research.md, self-contained (Marc sometimes works without Claude), covering: (1) the current pipeline in detail (the .sprite text format, the palette names and their colours, the 16x16, trinket, close-up (48x48) and other sizes, the art directory layout, how tools render them, the contact sheet, the 'no readable text in sprites' rule, how animation frames are named), with file references; (2) what Marc needs from a tool (draw on a grid at a chosen size, a palette limited to the game's named colours, undo and redo, zoom, preview at 1x and 3x and 8x beside other sprites and on the real room background, onion-skin of a second frame, import and export of the existing .sprite text so work round-trips with the repo, new sprite from a template, flip and shift, copy and paste, a way to try a sprite in the game via the dev server); (3) options with costs and a recommendation: (a) a small web tool in this repo (dev-only, like `npm run tools -- options`: vanilla TypeScript and canvas, opening and saving .sprite files through a tiny local dev server endpoint), staged; (b) an existing open-source or free pixel editor with a palette file and a converter between its format and .sprite (name candidate tools, their formats, licences, and how a palette is loaded and enforced; check what is real, do not invent tools; search the web); (c) a hybrid: edit in an existing editor, a script converts and validates (palette-lock check, size check, text check), the options page previews; compare on effort, how well the palette is enforced, round-trip fidelity, Marc's workflow (he is a PureScript and Elm developer, rusty in TypeScript, works in VS Code, sometimes without Claude), maintenance, and whether a phone or tablet matters; (4) a prototype is welcome only in the scratchpad or as a throwaway script (for example a converter between .sprite and PNG with a palette check run over every existing sprite, reporting how many round-trip exactly); (5) a staged build plan with sizes and ready-to-paste issues (title, summary, size, dependency), open decisions with a recommended default each (in the issue file with `npm run issues -- ask`, not in chat), and what to ask Marc first.
- No repo changes besides the note and the issue. A fresh reviewer checks claims about the code and that recommended external tools exist as described (a quick web check). Standard checks pass (`npm run issues:check -- --validate`).

## Progress log
- 2026-11-29 (planner): filed on main from Marc's request and started.
