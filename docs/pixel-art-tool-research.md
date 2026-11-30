# Drawing pixel art yourself: feasibility note (issue 233)

Written 2026-11-29. Self-contained: you can read it without Claude. Question: could Marc draw sprites himself, with the game's palette, sizes and file format enforced, in a tool of our own or an existing one?

## Headline

Yes, and it is cheap, because the pipeline is already a plain-text grid with a 22-colour palette and every one of the 512 sprites converts to a PNG and back without losing a pixel (measured, section 4). Recommendation:

1. **Stage 1 first, whatever else you decide: a small converter and checker script** (`.sprite` to indexed PNG with the game's palette, PNG back to `.sprite`, palette-lock and size check). Size S. On its own it makes an existing editor usable (option b/c), and the later web tool reuses it.
2. **Then build option (a), a small dev-only web tool in this repo**, in stages (core drawing, then previews, then niceties). Reason: the three things you listed that no general editor does are exactly the ones that matter here: only the 22 named colours can be picked (enforced by construction, not by a check afterwards), the preview sits beside other sprites and on the real room, and the file you save is the repo's own `.sprite` text, comments and all. An existing editor gives you a better brush feel on day one; ours gives you the right rules on day one.
3. Keep the hybrid (c) as the fallback and as the answer for tablet or "I already own an editor": it costs only stage 1.

First thing to ask Marc: whether he already owns or likes a pixel editor, and what device he will draw on. Both are recorded as open decisions in issue 233.

## 1. The current pipeline

### Source format
- One text file per sprite in `art/src/*.sprite` (512 files today). See [docs/art-style.md](art-style.md), "Source format".
- Lines starting with `#` are comments. The first non-comment line is `size: WxH`, then exactly H rows of exactly W characters. Each character is a palette key (below) or `.` for transparent. Nothing else is allowed.
- 509 of the 512 files start with a comment line that says what the sprite is and which issue drew it, so comments carry real information and must survive any editor round trip.
- Parsing and validation: `parseSprite` in [scripts/sprite-lib.mjs](../scripts/sprite-lib.mjs). It rejects: a name that is not lowercase kebab-case, a first line that is not `size: WxH`, a size that is not a multiple of the 16 px tile (except names starting `icon-`, which may be any size), a wrong row count or row width, and any character not in the palette. It also hosts `rasterize` and `encodePng`, a dependency-free PNG encoder (node `zlib`).

### The palette
[art/palette.json](../art/palette.json) is the single source of truth (`tile: 16`, `transparent: "."`). 22 colours, keyed by one character:

| Key | Name | Hex | Key | Name | Hex |
|-----|------|-----|-----|------|-----|
| 1 | ink | #1a1a2e | b | brick | #d64550 |
| 2 | night | #2b2d42 | c | tangerine | #f08a4b |
| 3 | slate | #3b3e5c | d | butter | #f7d154 |
| 4 | dusk | #6b6f94 | e | fern | #2f6b4f |
| 5 | mist | #a9adc9 | f | leaf | #5fae6b |
| 6 | paper | #edf2f4 | g | teal | #3a9ca6 |
| 7 | walnut | #4a2c2a | h | denim | #4a78c2 |
| 8 | oak | #7a4a35 | i | sky | #9fd3f0 |
| 9 | tan | #b5835a | j | plum | #7b5ea7 |
| a | cream | #e8c9a0 | k | blush | #f2a7c0 |
| l | putty | #cdc7b9 | m | taupe | #a29b8c |

Style rules that touch the tool (from art-style.md): 1 px outline in ink around objects; no anti-aliasing and no semi-transparent pixels (every pixel is a palette colour or fully transparent); light from the top left; one lighter and one darker tone per material; flat shading, no dithering; do not use `8` or `9` (hair colours) as the main colour of a clothing top.

### Sizes (counted over all 512 sprites)
Everything is a multiple of 16 px except UI icons. Count by size: 16x16 305; 16x32 53; 48x48 24; 32x32 19; 96x32 16; 32x48 14; 32x16 12; 64x32 10; 7x7 9; 48x16 8; 16x64 7; 48x32 6; 320x192 6; 80x96 5; 128x64 5; 112x48 5; 16x48 4; 9x9 1 (the 10 `icon-*` sprites are the 7x7 and 9x9 ones); 96x16 1; 32x64 1; 320x288 1.
- **16x16** is the base tile, also the player, outfits (12 files each) and the small trinket, e.g. `trinket-alebrije-cat`.
- **Trinket close-up, 48x48**: the same trinket drawn bigger, named `<trinket>-close` (`trinket-alebrije-cat-close`); the small one is its simplified version.
- Tall and wide furniture: 16x32, 32x48, 96x32 and so on (a sofa, desk, bookshelf), the bed is 80x96, the doing poses (`player-sleep-bed`) are as big as the furniture they sit on. Full-screen pictures (`view-*`) are 320x192 and 320x288.

### Layout and rendering
- `art/src/` holds sources. `art/palette.json`, `art/outfits.json` (data for generated outfit sprites), `art/options/` (candidate sprites for comparison, see below) and `art/tools/pixel-looks.html` (a standalone palette-preview page) sit beside it. Candidates in `art/options/<group>/` use the same `.sprite` format but are never read by the game.
- `npm run sprites` = `scripts/outfits.mjs` (writes generated outfit `.sprite` files into `art/src`, each starting with a `GENERATED` comment) then [scripts/sprites.mjs](../scripts/sprites.mjs): validates every file, writes nothing if any has an error, renders each to `public/sprites/<name>.png` (the `public/sprites` PNGs are committed), and writes the **contact sheet** `art/contact-sheet.png` (4x upscale on a checkerboard; gitignored; `-- --sheet=prefix,prefix` limits it to names starting with those prefixes).
- The game loads sprites by name from `public/sprites` ([src/render/sprites.ts](../src/render/sprites.ts)); a missing file draws a red labelled box.
- **Options page**: `npm run tools -- options` runs [scripts/options.mjs](../scripts/options.mjs), which reads `art/options/options.json` and builds one self-contained `dist-options/index.html` (images inlined, no server) showing each candidate at 8x and 1x plus in a scene at 3x next to the current art (the wardrobe row for outfits, the floor for bags and rugs). `scripts/room-compose.mjs` composes the real main room and bath for rug options. `npm run tools` lists every tool; others are `pixel` (palette looks page), `walk` (walk-cycle sheet), `room` (room mockup).
- Other dev-only precedents: the music lab (`music-lab.html` at the repo root, served by the dev server and never part of the build, [docs/music-lab.md](music-lab.md)) and the token-guarded local server behind the issue pages ([scripts/issues-serve.mjs](../scripts/issues-serve.mjs): 127.0.0.1 only, a per-run token for writes, never pushes). The dev server config in [vite.config.ts](../vite.config.ts) already carries one dev-only plugin (the sync fake) guarded by `npm run check:dist`.

### Rules that affect a drawing tool
- **No readable text in sprites** ([docs/contributing.md](contributing.md), "Rules worth knowing"). Nothing in the code checks this; it is a human review rule (pictures of posters and the like use bars and loose impressions). A tool cannot enforce it, only make it easy to see at 1x.
- No real artists' or recent people's names in comments either (comments are in the repo; the repo is public).
- **Animation frames** have no frame concept in the file format, only names: a second frame of a two-frame rhythm is `<name>-b` (`coffee-moka-pot-b`, `microwave-lit-b`); a growing state is `<name>-<n>` (`dishes-0..3`, `plant-0..3`); characters are `<character>-<state>-<direction>[-<frame>]` (`player-walk-down-1`, `-2`, with left generated as a mirror of right). So "onion-skin of a second frame" means: pick another sprite by name of the same size and show it faint.
- **Generated sprites** (outfits, poses from `art/outfits.json`) begin with a `GENERATED` comment and are rewritten by `npm run sprites`; hand edits to them are lost. The tool should treat them as read-only.

## 2. What Marc needs from a tool

Must have (a stage 1 to 3 tool delivers these):
- Draw on a grid at a chosen size (any `WxH` in tile multiples, plus icon sizes), with the pixel grid visible and zoom.
- Palette limited to the 22 named colours plus transparent; names shown on hover. No other colour can be placed.
- Undo and redo.
- Open and save the existing `.sprite` text, comments included, so work round-trips with the repo and the diff in git stays small.
- New sprite from a template (blank at a size; a copy of a similar sprite; the standard 16x16 outlined blank).
- Preview at 1x, 3x and 8x, beside other sprites (pick any by name) and on the real room background.
- Onion skin of a second sprite (the `-b` or `-1` frame) at low opacity.

Nice to have:
- Flip, shift (move the whole drawing by a pixel), copy, paste and move a selection.
- Fill, line, rectangle, eyedropper, mirror drawing.
- "Try in the game": save, re-render `public/sprites/<name>.png`, open the dev server so the real game shows it.
- A hint about the rules (an unknown size; a pixel off-palette cannot happen; a `GENERATED` sprite is read-only).
- Works on a tablet with a pencil (see the comparison).

## 3. Options

### Existing editors that I verified
How verified: fetched each project page or docs page on 2026-11-29 and quoted only what it states. Where a page was silent I say so; I did not install or run any of them.

| Tool | What it is | Licence | Palettes and formats (as documented) |
|------|------------|---------|--------------------------------------|
| [Pixelorama](https://github.com/Orama-Interactive/Pixelorama) | Open-source pixel art editor made with Godot; Windows, Linux, macOS and a web build | MIT | The manual ([pixelorama.org](https://pixelorama.org/user_manual/palettes)) lists palette import of its own `.json`, GIMP `.gpl`, `.pal`, and palettes read from an image (PNG and others). Exports PNG, animated PNG, spritesheets, GIF. The manual does not say drawing can be locked to the palette (I could not confirm it). |
| [Piskel](https://github.com/piskelapp/piskel) | Browser sprite editor (the piskelapp.com editor); offline builds exist per its README | Apache-2.0 | Palette features and export formats are not documented on the README; I did not confirm them. |
| [LibreSprite](https://github.com/LibreSprite/LibreSprite) | Fork of the last GPLv2 Aseprite; Linux, macOS, Windows, Android | GPL-2.0 | README says "Ready to use palettes, or make your own"; it links a SCRIPTING.md. I could not confirm the palette file formats. |
| [Aseprite](https://github.com/aseprite/aseprite) | The widely used pixel editor with Lua scripting and a command-line export; Indexed colour mode with palettes up to 256 colours (README) | Source and binaries under Aseprite's own EULA, not open source since August 2016; the FAQ ([aseprite.org/faq](https://www.aseprite.org/faq/)) says you may compile it for personal use, may not redistribute compiled builds, and the 1.x binary starts at a US$19.99 pledge | A community reply confirms `.gpl` loads via the palette menu ([forum thread](https://community.aseprite.org/t/installing-new-palettes/14310)); third-party pages also mention `.pal`, `.hex`, `.act`, which I did not confirm against official docs. |
| [Lospec Pixel Editor](https://lospec.com/pixel-editor) | Free browser pixel editor, desktop browsers only; palettes from the Lospec palette list | Its page says the code is on GitHub under GPL-3 (per the reviewer) | The page says it is "no longer being developed", has no mobile support, and does not say how palettes are enforced. Not recommended as a base. |

Also relevant, not a tool but a format: the GIMP palette `.gpl` is a plain text format (the GIMP developer docs describe it) that all of the above can load, so one generated `art/palette.gpl` file would feed any of them. Not verified: whether any of them can refuse off-palette pixels; the usual way (Indexed mode, in Aseprite's README) is not documented for the others here.

### (a) A small web tool in this repo
Dev-only, like the music lab and the options page. One HTML page under `art/tools/` (or at the repo root like `music-lab.html`) and a small TypeScript or plain module; vanilla canvas, no framework. Saving needs a tiny local endpoint: either a standalone node server in the style of `issues-serve.mjs` (127.0.0.1, run token, only names matching the sprite regex, only inside `art/src`) or a dev-only plugin in `vite.config.ts` (precedent: the sync fake; but it touches the build config and `check:dist` must be kept happy). I recommend the standalone server: no change to the build.
- Needed refactor: `parseSprite` and the palette live in `scripts/sprite-lib.mjs`, which imports `node:fs`; the browser needs a pure module (parse, validate, serialise, no fs). Small, and it makes the current code better tested.
- Effort: core editor M, previews M, selection and extras S to M. Roughly 600 to 900 lines in total; agents write it, Marc reviews and can read it (TypeScript at the level of a canvas and an array of strings, no generics needed).

### (b) An existing editor with a converter
Draw in Pixelorama or Aseprite using a palette file (`art/palette.gpl`, generated from `palette.json`), export PNG, run a script that converts to `.sprite`. Needs the same converter as stage 1, plus an export step per sprite, and the comment header must be kept by writing into the existing file.

### (c) Hybrid
Edit in an existing editor; a script converts both ways and validates (palette lock, size, no semi-transparency); the options page and contact sheet remain the preview. This is (b) plus the `npm run tools -- options` preview, which exists today. Cost: stage 1 only (S).

### Comparison

| | (a) web tool | (b) editor + converter | (c) hybrid with validation |
|---|---|---|---|
| Effort | M+M+S, 3 stages | S (the converter) | S, same converter plus a check command |
| Palette enforcement | By construction: only 22 swatches exist | None while drawing unless the editor's indexed mode is used (not verified for these tools); caught after by the checker, with the pixel position (tested, section 4) | Same as (b); the check is a command you must remember to run, unless it is added to `npm run sprites` (it already fails on an unknown colour, but only on `.sprite` text, so an off-palette pixel would be caught at import) |
| Round-trip fidelity | Exact: it reads and writes the `.sprite` text, comments included | Pixels exact (512 of 512 in my test); comments are lost unless the import writes into an existing file and keeps its `#` lines; new sprites need a comment added | Same as (b) |
| Preview beside other sprites and on the room | Built in (stage 3) | The options page and contact sheet, after export; not live | Same as (b) |
| Onion skin, brush feel, tools | Basic at first, you only get what we build | Best: real layers, onion skin, animation, selection from day one | Same as (b) |
| Marc's workflow (PureScript and Elm developer, rusty TypeScript, VS Code, sometimes without Claude) | One command opens a page; everything in one place; the code to maintain is TypeScript that he must trust or ask Claude to change | A familiar app plus one script call; works fully without Claude; the converter is a single node file | Same as (b) |
| Maintenance | Ours: new sizes or palette changes flow from `palette.json` automatically; bugs are ours | The converter is small; the editor is someone else's (and Aseprite is paid; the others are free) | Same |
| Phone or tablet | A pointer-events canvas can work with touch and a pencil, but saving goes to a local server, so it only works on the same machine or network; not a stage 1 goal | Pixelorama has a web build and Piskel runs in a browser, but touch and saving back to the repo are not verified | Same as (b) |

Recommendation again: (a), but start with the converter so the fallback is in hand and the tool is not a big-bang. If Marc already has an editor he likes, the stage 1 converter alone may be enough for a long while; stage 2 and 3 then become optional.

## 4. Prototype and measurements

Throwaway scripts (not in the repo): `convert.mjs` and `neg.mjs` in the agent's scratchpad (temporary, not kept; about 130 lines, easy to rewrite from the description below). It reuses `parseSprite` and `encodePng` from the repo, adds a small PNG decoder (8-bit grey, RGB, palette and RGBA), turns pixels back into palette keys by exact hex match, writes an indexed PNG with the 22 colours as its palette plus a transparent entry, and reports.

Run over all 512 files in `art/src` on 2026-11-29:
- 512 of 512 parse with no errors.
- 512 of 512 round-trip exactly through the game's own RGBA PNG (`.sprite` to PNG to `.sprite`): same size, same keys.
- 512 of 512 round-trip exactly through an **indexed** PNG (the palette in the file, which is what an editor's indexed mode produces).
- 512 of 512 committed `public/sprites/*.png` decode to exactly the pixels of their `.sprite` source.
- 512 of 512 are exactly "size line, rows" once comments are dropped (no trailing spaces, no stray lines), so a serialiser that writes the canonical form produces no diff other than the comments.
- 509 of 512 have a comment header that a PNG route would lose; this is the one fidelity cost, solved by writing into the existing file and keeping its `#` lines.
- Negative test: starting from `bin.png`, one colour channel off by one and one pixel at alpha 128 are both reported with position (`bin (6,5) #3a3e5c`, `bin (7,7) alpha 128`). So a palette-lock check after the fact is reliable; it is also what you need for an editor that does not enforce the palette.
- Every palette key is used somewhere (all 22, from blush with 2,041 pixels to paper with 135,623), so none can be dropped from a swatch list.

Not tested: a real editor loading the `.gpl` and drawing; no editor was installed or run.

## 5. Staged build plan

Sizes: S is under half a day of agent work, M is about a day, L is several days. Each stage ships on its own and leaves `main` releasable (all dev-only).

| Stage | Title | Size | Depends on |
|-------|-------|------|------------|
| 1 | Sprite converter and checker: `.sprite` to indexed PNG and back, off-palette and size check, `art/palette.gpl` | S | none |
| 2 | Sprite editor, core: pure parse/serialise module, local save server, grid, 22-colour palette, pencil, erase, fill, eyedropper, undo and redo, zoom, open, save, new sprite | M | 1 (shares the module) |
| 3 | Sprite editor previews: 1x, 3x and 8x beside other sprites, on the real room, onion skin of another sprite | M | 2 |
| 4 | Sprite editor extras: flip, shift, selection copy and paste, templates, `GENERATED` read-only, try in the game | S | 2 (3 for the room preview) |
| 5 | Sprite editor on a tablet (only if Marc wants it) | S to M | 2, an open decision |

### Ready-to-paste issues

**Issue A**
- Title: Sprite converter and checker (.sprite to indexed PNG and back)
- Summary: A script that turns a .sprite into an indexed PNG carrying the game's 22 colours, turns an edited PNG back into a .sprite that keeps the old comment lines, and reports every off-palette, semi-transparent or wrong-size pixel with its position; plus a generated palette file for editors.
- Size: S. Depends on: nothing.
- Notes: reuse `scripts/sprite-lib.mjs`; the throwaway (see section 4) round-tripped all 512 sprites exactly. Add a test over every sprite. Never touch generated outfit sprites.

**Issue B**
- Title: Sprite editor, core (dev-only web tool)
- Summary: A dev-only page to open, draw and save a .sprite on a grid with only the game's named colours, with undo, redo and zoom; a small local server writes `art/src`.
- Size: M. Depends on: A.
- Notes: split a browser-safe parse and serialise module out of `sprite-lib.mjs`; token-guarded 127.0.0.1 server in the style of `issues-serve.mjs`; no change to `vite.config.ts`; `npm run tools -- sprite`.

**Issue C**
- Title: Sprite editor previews and onion skin
- Summary: Show the sprite at 1x, 3x and 8x beside other sprites and on the real room, and a faint second sprite (the `-b` or numbered frame) over the one being drawn.
- Size: M. Depends on: B.

**Issue D**
- Title: Sprite editor extras and try in the game
- Summary: Flip, shift, select, copy and paste, new sprite from a template, `GENERATED` sprites opened read-only, and a button that saves, re-renders `public/sprites` and opens the dev game to see the sprite in place.
- Size: S. Depends on: B.

**Issue E (only if wanted)**
- Title: Sprite editor on a tablet
- Summary: Touch and pencil drawing, a larger palette and an undo button within reach; decide where the server runs first.
- Size: S to M. Depends on: B.

### Open decisions (recorded in issue 233 with a recommended default)
- d1: Do you already own or like a pixel editor, and what do you draw on (laptop with mouse, trackpad, tablet)? Default: laptop, no preferred editor.
- d2: Which route? Default: stage 1 converter first, then the web tool (a) in stages.
- d3: Where does the tool's server live? Default: a standalone node server, not a plugin in `vite.config.ts`.
- d4: Should the tool let you edit a comment line (the description) and keep it on save? Default: yes.
- d5: Generated outfit sprites: read-only, with the way to change them (`art/outfits.json`) shown? Default: yes.
- d6: Does a phone or tablet matter now? Default: no; keep pointer events so it mostly works later.
- d7: On save, should the tool re-render the PNG in `public/sprites` itself? Default: yes (never commits).

## 6. What this note did not verify
- No editor was installed or run; palette lock-in, touch support and the web builds are from project pages only. Palette file format lists for Aseprite beyond `.gpl`, for LibreSprite and for Piskel were not confirmed.
- Whether Lospec's editor is still hosted.
- Nothing about the feel of a canvas tool in a browser; no tool code was written for the repo.
- The text-in-sprites rule has no automatic check and I did not invent one; a glyph-matching heuristic against `scripts/pixel-font.mjs` is possible but would give false alarms on small pictures.
