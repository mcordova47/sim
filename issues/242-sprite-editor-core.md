---
id: "242"
title: "Sprite editor, core (dev-only web tool)"
short: "Sprite editor core"
status: review
owner: marc + claude
depends_on: ["241", "265"]
summary: "A dev-only page to open, draw and save a .sprite on a grid with only the game's named colours."
kind: build
changelog: none
unverified:
  - "How drawing feels by hand (mouse, trackpad, pen): pointer-down to pointer-up was only driven by scripted mouse events in headless Chrome, never by Marc's hand, and touch or a pen was not tried at all."
  - "Only Chrome was used (headless, one machine); Safari and Firefox were not run."
  - "Zoom steps (1, 2, 4, 8, 12, 16, 24, 32), the keyboard keys (P E F I, + -, Cmd or Ctrl Z, Shift Z, S) and the 16x default were chosen without anyone using them; scripted presses worked."
needs:
  - who: marc
    kind: try
    why: "Draw a few pixels with `npm run tools -- sprite-editor` in this worktree and say how it feels (a copy of art/src is safest: it saves for real)."
    since: 2026-12-03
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
- 2026-12-03 (author): started. Plan: art/tools/sprite-editor/ holds a pure editor model (tested) and the page client; scripts/sprite-editor-serve.mjs is the standalone token-guarded 127.0.0.1 server (serves the page, bundles the client with esbuild in memory, saves through scripts/sprite-lib.mjs checks, re-renders public/sprites/<name>.png, never commits). The command is `npm run tools -- sprite-editor`, because `sprite` is already the stage 1 converter (issue 241).
- 2026-12-03 (author): built. Files: art/tools/sprite-editor/{model.ts,model.test.ts,client.ts,index.html} (pure Editor model on src/pixel; page; both live under art/tools, which neither the Vite root nor the build reads), scripts/sprite-editor-serve.mjs (+ .test.mjs; node server on 127.0.0.1, token header x-sprite-token, Host and Origin checks, esbuild bundles client.ts in memory, saves through the sprite-lib checks), scripts/tools.mjs (`sprite-editor`), scripts/check-dist.mjs and deploy.test.mjs (dist must hold no editor page or marker), tsconfig.json (type-checks art/tools/sprite-editor). No change to vite.config.ts, the game or any art. Command: `npm run tools -- sprite-editor` (add `--no-open`, `--root <dir>`); the criteria said `sprite`, but that name is the stage 1 converter (issue 241), so the editor is `sprite-editor`.
- 2026-12-03 (author): planner defaults chosen (minor, no question for Marc): (1) command name sprite-editor, above. (2) The server refuses to create over an existing file and to save over a missing one, so a typo cannot overwrite or silently create; new sprites go through New sprite. (3) Text claiming GENERATED is refused for any file. (4) Description = the first `#` line; other `#` lines are kept untouched; empty removes the first. (5) Eyedropper on a colour goes back to the pencil with it; on a transparent cell goes to Erase. (6) New sprite follows the same rules as a file: tile multiple of 16, `icon-` free, kebab-case. (7) The page saves only on the Save button (or Cmd/Ctrl S), warns before leaving unsaved work; PNG re-render is automatic on save and never committed. (8) The editing canvas draws 1 to 32 px per cell; a 1x actual-size preview sits beside it.
- 2026-12-03 (author): verified. Tests: model.test.ts (14) and sprite-editor-serve.test.mjs (13, on temp copies, never the real art/src; wrong token, outside-art/src names incl. symlink, foreign Origin and Host, bad body, GENERATED, bad sprite text, create over existing) plus one deploy test. Browser: headless Chrome on a copy of art/src (served with --root), real mouse events: opened bin, drew a stroke, filled, eyedropped (swatch picked, pencil re-selected), undo and redo, edited the description, Save wrote the .sprite and the PNG, New sprite made and saved zz-test-new, a bad name was refused in the status line, a GENERATED sprite showed the amber banner naming art/outfits.json with every tool and Save disabled and a click leaving the canvas unchanged. Screenshots at 1x, 8x and 16x zoom viewed: grid and palette (two rows of 11) render, 8 px tile lines are brighter, the 1x preview matches. Not checked: see unverified.
- 2026-12-03 (author): standard checks pass (npm test 5090 passed, build, check:dist, sprites leaves git clean, issues:check). Status review.
