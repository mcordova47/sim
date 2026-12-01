# Painting, paint by numbers and sculpting in the ART skill (design, issue 264)

Status: design for Marc to read and decide (2026-12-01). Nothing is built; `src/` and `art/` are untouched. The only new files are this note, `docs/painting-mockups/` (a throwaway script and the sample pictures) and the issue's own entries.

Written to stand alone (Marc sometimes works without Claude). Every claim about the game names the file it came from. The open decisions are in `issues/264-painting-sculpting-design.md` (`npm run issues`), one at a time, with a recommended default each; section 9 lists them in the order to ask.

Marc's ideas (docs/ideas.md, 'Painting as the interactive pixel art tool', 'Sculpting with the same tool', 2026-11-30 and 2026-12-01): painting is the pixel art tool (issues 233, 241 to 244) brought into the game as a later ART activity; sculpting makes trinket-like pieces with the same tool; PAINT BY NUMBERS is an earlier unlock; you paint LARGE and the game scales down; made pictures SYNC; and a keeping rule: frame or place the piece when it is finished, or it is let go, and a second one replaces the first.

## 1. The design in twelve lines

1. **One ART skill, three new tasks**, unlocked by level like botany's mist and cutting: PAINT BY NUMBERS at ART 3, PAINT at ART 4 (the level frames arrive), SCULPT at ART 5 (section 7). All four mediums add to the one ART count.
2. **One pixel canvas, written once as pure code** (a grid of palette indices, undo, fill, line, a packed encoding, the scale-down), used by the in-game activities and by the dev-only sprite editor (issue 242). It is stage 1 (section 8).
3. **Paint by numbers costs no bitmap.** The picture is the drawing generator's own bold 16 x 12 page, doubled to 32 x 24 and cut into numbered regions; what is saved is the seed and which colour you gave each number (about 60 bytes). It lives in the sketchbook like a drawing.
4. **Painting is a 48 x 36 page, sculpting a 48 x 48 page**, worked on with the arrow keys and E (a pen you put down and lift) or by tapping on a phone. The close-up card shows the full page at 3x.
5. **The game scales the page down by a vote, not by blur**: 16 x 12 for a frame, a trinket cell (art at most 10 x 8, foot on row 12) for a sculpture. A mean-colour reduction is mush and is rejected (mock-ups 04). 16 x 12 reads for broad scenes; 8 x 6 does not read and is only a colour chip (section 4).
6. **Keeping rule, with a gentle exit.** When you are done, a card asks FRAME IT (or PLACE IT), LET IT GO, or KEEP PAINTING. The first thing highlighted is KEEP PAINTING, so a stray key changes nothing. After either choice there is an UNDO until you leave the card. Nothing is ever required (section 6).
7. **One bitmap per frame or spot**, and one unfinished piece per medium on an easel so a closed tab loses nothing. Worst case: about 13 KB of text in the save (section 6.2).
8. **Bitmaps sync** (they are made in the game, not photographs). Packed 5 bits a pixel and written as base64: 1,440 characters a painting, 1,920 a sculpture, exact. The newer-played side's pieces win whole, never a union (section 6.3).
9. **A sculpture is an ephemeral item**, like a cutting (issue 236): three fixed ids, held only while placed, replaced when you place another on the same spot; its small sprite is drawn from the bitmap at run time (which needs a small new engine hook: the game only loads sprites from PNG files today).
10. **A shading help** button lights the top left of a sculpture and dithers the shadow side; undoable in one step (mock-up 07).
11. **No grades, no scarcity, no required step**: levels change what you can make, never points or a gate. Letting a piece go still counts as a finished session.
12. **Build first**: the pixel canvas (S, pure code), then the scale-down and the packed encoding (S), then paint by numbers (it needs no bitmap save), then painting, then sculpting (section 8).

## 2. What exists to build on (checked against the code)

**The pixel art pipeline (issues 233, 241).**
- `docs/pixel-art-tool-research.md`: the source format is a text grid of palette keys (`.` transparent); every sprite round-trips exactly; the plan is a dev-only web editor in stages (issues 242 core, 243 previews, 244 extras), all `todo`. Sections 1 and 5 are the facts used here.
- `scripts/sprite-lib.mjs` exports `colors` (the 22 colours as a map key to RGB), `parseSprite`, `rasterize`, `encodePng`, `TILE`, `TRANSPARENT`. `scripts/sprite-tool.mjs` (issue 241, done) exports `encodeIndexedPng({ width, height, rows })` (an 8-bit indexed PNG carrying the palette plus a transparent entry), `decodePng`, `serializeSprite`, `pixelsToRows` and a palette check. The mock-up script here uses `encodeIndexedPng` for every image.
- `art/palette.json`: 22 colours in order `1` ink, `2` night, `3` slate, `4` dusk, `5` mist, `6` paper, `7` walnut, `8` oak, `9` tan, `a` cream, `b` brick, `c` tangerine, `d` butter, `e` fern, `f` leaf, `g` teal, `h` denim, `i` sky, `j` plum, `k` blush, `l` putty, `m` taupe. `art/palette.gpl`, `palette.ase` and `palette-strip.png` are generated from it.
- Style rules that touch a made picture (docs/art-style.md): palette only, no semi-transparent pixels, a 1 px ink outline round objects, light from the top left, no readable text.

**The drawing plan (docs/drawing-design.md, issues 256, 258 to 263).**
- The generator `docs/drawing-mockups/drawing-gen.mjs` exports `draw(subject, seed, level, { w, h })`: a deterministic grid of palette keys at any size, drawn again (bolder) at a small size, not shrunk (section 4.4 there). The mock-up script here calls it directly.
- The ART skill (section 8): six levels, increments 0, 3, 5, 8, 12, 18; the level lines double as toast text; frames are a free unlock at ART level 4 (issue 263), the fridge at level 2 (issue 262). Section 8.1: one skill, mediums are tasks the levels unlock; the mark `{ s, k, l, n?, m? }` has a medium `m`; the save field is `works: { book, hung }`.
- Issues 259 (generator), 260 (ART skill and the Draw task at the desk), 261 (sketchbook look), 262 (fridge), 263 (frames) are all `todo`: **everything here that touches them is a dependency, not something that exists**.

**Skills and the unlock pattern.** `SKILLS` in `src/game/config.ts` (about line 1232) has one row per skill: `{ id, name, accrues: { kind: "tasks", ids }, levels, epoch? }`; a level is `{ id, more, name, line }`. Botany (`BOTANY_SKILL`, config.ts about line 1208) names its unlock levels in an `unlocks` table (`mist: 2`, `cutting: 4`, `repot: 6`) and a task carries `skill: { id, level }` (`Interactable.skill`, src/game/interactable.ts line 73): not offered, no prompt, until the level. A decor item can carry `needs: { skill, level, reason }` (decor-data.ts line 107). A new skill with no record starts at level 1 with the count at now (issue 253), so ART cannot start high. `levelUpToast` (src/game/achievements/toasts.ts) uses the level's `line`.

**The Examine card (issue 185).** `src/game/activities/examine.ts`: a 48 x 48 close-up named `<sprite>-close` at 3x (`CLOSE_SIZE`, `CLOSE_SCALE`; the field is 148 x 148), laid out by `examineLayout(view)` for 320 x 192 and for the phone view 224 x 208, closed by E, Escape or a tap; `closeUp(has, sprite)` falls back to the 16 x 16 sprite at 8x when no close-up exists. **Sprites are loaded only as PNG files by name** (`Sprites` in src/render/sprites.ts keeps a map of `HTMLImageElement`); there is no way to register a picture made at run time. That hook is new work (stage 3).

**The trinket policy (docs/trinket-display-design.md section 3).** A trinket is a 16 x 16 cell; the art lives in cols 3 to 12 and rows 5 to 12 (at most 10 wide by 8 tall, including the 1 px outline); **the lowest opaque row is 12**; a floor of 5 px on the longest side. A test reads every trinket and fails on a pixel outside the box.

**The ephemeral items of issue 236 (done).** `Decor.hold(itemId)` and the held list `cuttings` (decor.ts lines 27 to 29, 434, 668 to 681, 706 to 716): four fixed items with `ephemeral: true`, never in `owned`, held only while you have one; replacing one, or choosing NOTHING for its place, releases it; moving it between the two sill places does not. `src/game/sync/merge.ts` strips ephemeral ids from the union (line 120), and `cuttingsField` (line 183) takes the winner's list, like the equipped outfits; `worldText` (line 217) includes it. docs/window-sill-design.md sections 4 and 6 give the quiet-collecting reasoning (nothing lost that you own; a free copy that you replace).

**The sync document (docs/sync.md, config.ts `SYNC`).** `{ app: "life", format: 1, device, activeAt, progress, tracks }`. The merge: unions and maxima for the past; the **world group** (`world`, `decor.placed`, `deliveries`, `encounters`, and the cuttings and equipped outfits) comes whole from the side with the larger `(activeAt, device)`, where `activeAt` is the time of the last finished task or decor change. Limits: `SYNC.maxChars` is 256 KB for a pasted code or file (config.ts line 2062); the server body is capped at **128 KB** counted in bytes (docs/sync.md line 95); `SYNC.maxTracks` is 36 tracks of about 2 KB, so tracks alone are at most about 72 KB.

**Decor places that can hold a small piece.** `trinket-desk` (the desk's right corner, 16 x 16, kinds `trinket` and `instrument`, decor-data.ts line 196); the two window-sill places (issue 235, done); the nightstand and the bookshelf slots; the wall shelf of issue 169 is **`todo`, not built**, so nothing here relies on it. Wall art slots (`art-table`, `art-desk` 32 x 16; `art-bed` 48 x 16) take frames under issue 263.

**Key handling.** `E` is interact and `Escape` or `X` is cancel (src/input/controls.ts lines 10 and 11). An activity can set `mashesKeys` (the key-mashing quiet window after it ends, issue 212) and `holdsClock` (the apartment's clock stands still, as in the track editor) (src/game/activity.ts lines 128 to 140). Issue 257: a menu does not get the quiet window; a mashing activity does. Touch: an activity gives `tapTargets(screen)` (activity.ts line 164); **an activity's screen has no pointer drag or move handling** (the d-pad alone tracks a moving finger, `src/input/touch-ui.ts` lines 200 to 212; the only other touchmove listener is in src/main.ts line 143; docs/ideas.md line 37 records that a drag on a canvas needs new code). The track editor's touch layout (`src/render/track-editor-touch.ts`) is the precedent for a tappable grid.

## 3. The painting activity, in the game

### 3.1 What you do

Task **Paint** at the desk (the standing desk where drawing is, issue 260), offered from ART level 4 (`skill: { id: "art", level: 4 }`). It opens a full-screen activity, like the track editor: a page, a palette, a cursor.

- **Page**: 48 x 36 pixels (4 : 3, the shape of a frame; it reduces to 16 x 12 by exactly 3 and to 8 x 6 by exactly 6). It starts as `paper`. Erase paints paper back.
- **Keyboard**: arrows move the cursor one pixel (holding repeats). **E puts the pen down or lifts it**: pen down, every move paints the current colour; pen up, you move freely (a single dab is E, E: down, then up; the stage should try the feel, see section 12). **Z and C** step to the previous and next colour (not Q and W: W is also move-up, `KeyW` in `KEYS`, controls.ts line 4, and A, S and D are moves too). **Space** fills the same-coloured area under the cursor (one undo step). **U** undoes, **Y** redoes (64 steps, a step is a stroke). **Escape** (or X) leaves at once: the page stays on the easel, nothing is asked and nothing is lost (section 6.4). The choices to finish are a button on the page, DONE, not a key. Only E, Escape, X and the WASD and arrow moves were checked in the key map (controls.ts); the rest must be checked against every other hotkey (M mutes, Tab cycles tasks) before the stage ships.
- **Touch (phone view 224 x 208, and wide)**: the touch layer's own **d-pad moves the cursor and its E button is the pen** (the d-pad already tracks a held finger with pointer capture, `touch-ui.ts` lines 200 to 212, so this works with no new engine code); or tap a pixel to move the cursor there and place the current colour; tap a swatch to pick a colour; tap UNDO and DONE. **No drag on the page itself in the first build** (the page's tap targets are taps only; a pointer move on a canvas is not handled, docs/ideas.md line 37). A tap per pixel is slow, so a fill button matters more on a phone. Stage 5 must decide how the d-pad and the screen's own tap targets share the phone view; not designed here.
- **No pressure**: no timer, no count, no score shown. `holdsClock: true`, so the apartment's clock stands still while you paint (the track editor's rule). Points: the same flat amount the Draw task pays (issue 260), never depending on the picture.
- **Counts as a finished session** when you reach the finishing card with at least 24 pixels changed (so an empty page does not level you up; this is a guard, not a grade). Letting the piece go does not change that.

### 3.2 The page and the palette

A 48 x 36 page shown at 4x is 192 x 144 screen pixels. The palette is **12 colours at ART 4, 18 at ART 5, all 22 at ART 6** (a quiet reward, never a gate; the sets are data in `config.ts`):
- ART 4: ink, paper, dusk, mist, oak, brick, tangerine, butter, leaf, denim, sky, blush.
- ART 5 adds slate, tan, cream, fern, teal, plum.
- ART 6 adds night, walnut, putty, taupe.
(Sculpting at ART 5 has the 18, and all 22 from 6.) Colours that are not yet in your palette are not drawn greyed out and not shown at all: no 'locked' look.

### 3.3 Layouts

- **320 x 192 (wide)**: the page at 4x at (8, 24), 192 x 144, so it ends at y 168 and clears the HUD chips (the Examine card starts at y 22). The palette is a block of 4 columns of 14 px swatches at x 208; the tool buttons (pen state, FILL, UNDO, REDO, DONE) below it; a one-line hint row at y 172 to 190 (keys, for the keyboard; drawn as pictograms, no words, or the game's plain capitals, since hints are interface and not art).
- **224 x 208 (phone view)**: the page at 4x at (16, 20), 192 x 144; the palette under it as 11 columns by 2 rows of 16 px swatches (176 x 32, centred) at y 168; the tool buttons are the touch layer's own buttons below the view. Every swatch and button is a `tapTarget`.
- Both are laid out from the live view size, as `examineLayout` does. **Not tried in a browser** (see section 10).
- **Reduced motion**: nothing here moves except the cursor's blink. Under the setting the cursor is a steady outline, the finishing card appears at once (no fade) and a piece that is let go is dimmed at once. Nothing flashes (docs/reduced-motion.md).

### 3.4 Is it a mashing activity?

Yes, in the sense of issues 212 and 257: you press arrows and E hard for minutes, and the keys may still be down when the activity ends, so a dialog or the next task must not take a stray key. Set **`mashesKeys: true`** (the quiet window after it ends) and `strayKeys: true`. Escape backs out on purpose, so the game already lifts the gate for it (game.ts lines 797 to 799). The finishing card adds its own protection: it opens after the quiet window, ignores input for the same 0.5 s a dialog does (issue 257 d3, kept), and **starts on the safe button** (section 6.4).

### 3.5 Starting and leaving

Task **Paint** with an easel that has an unfinished page **resumes it** (no menu, nothing asked). To start again, the page has a plain CLEAR (undoable, like any step). The easel keeps one page for painting and one for sculpting (section 6.2), so closing the tab or walking away loses nothing.

## 4. Scale-down: the rule, and the mock-ups

### 4.1 The rule

A made piece exists at one large size (48 x 36 or 48 x 48) and the game derives the small versions from it by a pure, integer-only function (so it is the same on every device; no floating point, no `Math.sin`; the same promise as the generator's, drawing-design.md section 4.7):

1. **Vote, not average.** For each small pixel, take the block of large pixels it covers (the page is a whole multiple, so the blocks are exact: 3 x 3 for 16 x 12, 6 x 6 for 8 x 6). The most common colour wins; **an ink pixel counts 0.8** (so a one-pixel outline gives way to the fill beside it but a thick dark area still wins; a tunable in config); a tie goes to the darker colour.
2. **A clean-up pass**: a lone pixel whose four neighbours all share another colour takes that colour (removes salt and pepper).
3. **Empty stays empty** (sculptures): a block that is mostly transparent stays transparent, so the silhouette survives.
4. **A sculpture's trinket** (section 5.2) peels the outline first, reduces the fill, then **adds its own 1 px ink ring** round the silhouette, which is how the game's trinkets are drawn.

Why not average: averaging mixes colours, and the nearest palette colour to a mix is usually a third colour that was never in the picture (mock-up 04, left column: grey smears). The three rules compared are in `docs/painting-mockups/painting-mockups.mjs`: `mean`, `vote` and `outline` (the weighted vote).

### 4.2 What the mock-ups are

All in `docs/painting-mockups/`, made by `painting-mockups.mjs` (a throwaway; nothing imports it; run `node docs/painting-mockups/painting-mockups.mjs`, which also runs its checks: every picture palette-only, every reduction the right size, every trinket inside cols 3 to 12 and rows 5 to 12 with the foot on row 12). The large pictures are **procedural stand-ins** (shape tests and dither), not pictures made by hand in a tool, so a real player's wobblier dabs will reduce worse than these (section 10). No text anywhere; the numbers of picture 08 are tiny 3 x 5 pixel digits (interface).

| File | What it shows |
|---|---|
| `01-large-pictures-48x36-at-4x.png` | six large pictures: hills at dusk, still life (mug and pear), a boat, a night window, flowers, and the generator's cat |
| `02-large-and-their-small-versions-a.png`, `03-...-b.png` | each large picture (4x), its 16 x 12 (12x) and its 8 x 6 (24x), so all three are the same screen size |
| `03b-generated-drawings-scaled-down.png` | the generator's cat and house, drawn at 48 x 36, then reduced |
| `04-three-rules-16x12-mean-vote-outline.png`, `04b-...-8x6-...png` | per picture: the large one, then 16 x 12 (or 8 x 6) by the mean rule, the vote and the weighted vote |
| `05-in-the-game-scale-3x.png` | six 16 x 12 pictures in a wood frame and the 8 x 6 below, at 3x, the scale the game draws them |
| `06-sculptures-large-trinket-cell-and-on-a-shelf.png` | three 48 x 48 sculptures (owl, cat, a sprout in a pot), each one's trinket cell at 10x with the 10 x 8 art box, and the cell at 3x on a shelf |
| `07-shading-help-flat-then-lit-and-shadow.png` | the same three sculptures flat, then after the shading help |
| `08-paint-by-numbers-picture-page-own-colours-finished.png` | per generated subject: the numbered page, the finished picture in the player's own colours, and in the suggested colours |

![large pictures](painting-mockups/01-large-pictures-48x36-at-4x.png)
![large, 16x12 and 8x6](painting-mockups/02-large-and-their-small-versions-a.png)
![three rules](painting-mockups/04-three-rules-16x12-mean-vote-outline.png)

### 4.3 What I saw (the author; the reviewer's look is recorded separately in the issue file)

I viewed every image with the Read tool, at the sizes above.

- **The large pictures read as pictures** (picture 01): the sunset has sky bands, a sun and a tree; the still life is a teal mug and a green pear on a table (a first version of its window read as a currency sign and was redrawn); the boat, the night window with its crescent moon and lit windows, the flowers in a teal vase and the generated cat are all clear. They are cleaner than a player's will be.
- **16 x 12 reads for broad scenes.** The hills (bands, sun, tree), the boat (hull, sails, sun), the generated house and the night window (a roof line, a lit window and the moon as an L-shaped yellow block that you read as the moon only because you saw the large one) are recognisable. The flowers are colour blobs that read as a bunch only next to the large picture. Stray tan pixels sit in the corners of the generated cat and house (the generator's border, visible in picture 03b). The cat is a grey creature with pink ears and a tail; its face is gone. The still life's mug is a teal block and the pear a green one, readable only because you know what they are.
- **The mean rule does not read** (picture 04, first column): mud everywhere, a grey fog over the cat, the mug a blur. Rejected.
- **The plain vote keeps outlines; the weighted vote (ink 0.8) drops thin ones.** The vote keeps the boat's hull line and the mug's edge but makes the table heavy and dark; the weighted vote is paler and cleaner and loses the mug's outline. Neither is wrong. Recommended default: the weighted vote at 0.8, a config number to tune by eye.
- **8 x 6 does not read as the picture.** Only the sunset (bands and a sun) survives; the boat is a pale shape on blue, the flowers colour blobs, the night window a dark smear, the cat a grey block. As a fridge colour chip it is fine; **as "the same picture, smaller" it fails, and nobody should expect it to**. That is the reason the default keeps painted pieces to frames (section 6.1).
- **In the game's own scale** (picture 05) the 16 x 12 pictures in their frames read like small paintings: sunset, boat and flowers best.
- **Sculptures** (picture 06): the trinket cell of the owl is a brown creature with two eyes and two ears (you would say owl because you know); the cat is a grey lump with an ear (does not read as a cat); the sprout in its pot reads clearly (green leaves over an orange pot). On the shelf at 3x all three are plainly small made things; **the automatic small version works for a bold silhouette and fails for detail**. So the sculpting screen should show the live trinket cell beside the page, so you can see what the little one will be and adjust the silhouette, and a touch-up of the small version is worth a later stage (decision d10).
- **The shading help** (picture 07) lights the top left and darkens the lower right with a dithered band: the owl gains a lit crest and a dark belly side, the pot a rim and a dark side. It is **rough**: the cat's light band is jagged along the head, the sprout's leaves get a harsh yellow top because the colour ramp has no entry for leaf green, and the owl's white eye gets a grey patch. It is a good first pass, not a finished feature: it needs a per-colour ramp table (lighter and darker neighbour, as the drawing generator has) and a rule to leave inside details alone (a first version of that is in the script).
- **Paint by numbers** (picture 08): the numbered pages are readable (a digit in each region, dusk borders); the fish and the house finish as clear pictures; **the cat does not** (its greys merge with the background and its ears and eyes are lost). Chunky subjects (fish, house, sun, mug, lamp, plant) are the right pool; the cat and the face are not (section 5).

## 5. Paint by numbers (an earlier unlock)

### 5.1 Where the picture comes from

From the drawing generator (issue 259), in its **bold form**: `draw(subject, seed, level, { w: 16, h: 12 })` (the generator draws again at the small size, drawing-design.md section 4.4), each pixel doubled to a 32 x 24 page. Reasons: (a) regions are big enough to hold a digit and be painted; (b) the 16 x 12 twin of a numbered picture is **exact** (the bold page *is* a 16 x 12 picture), so a frame needs no reduction; (c) nothing new is stored: the picture is `{ s, k, l }` plus your colours.

### 5.2 Making the regions (pure, integer, deterministic)

1. Peel the ink: each ink pixel takes the most common non-ink colour of its eight neighbours (repeated up to four times), so outlines become fills.
2. Cut the colours to at most 9 (the digits 1 to 9): the rarest colour takes the nearest colour left, by squared RGB distance.
3. Regions are blocks of one colour joined side to side. A region of fewer than 6 pixels (3 in the first test) is merged into the neighbour it shares the longest border with, so the page has a handful of big regions (5 to 9 in the samples: a house 8, a cat 9, a fish 6).
4. Each region gets **one digit**, drawn on the screen layer at 1x (3 x 5 screen pixels) inside the one page pixel (a 6 x 6 cell at 6x) that is furthest from the region's edge. At 6x a 32 x 24 page is 192 x 144, the same room as the painting page.
5. The number of a colour is its position in the picture's own list (the first colour is 1). The page cells are paper with dusk borders between regions, and the regions are blank until you fill them.

### 5.3 How you fill them

A cursor, a palette of the picture's own colours (at most 9, numbered), pen down or fill: **the fill key (Space) fills the whole region under the cursor**, which is the natural move here (so a phone player taps a region and a swatch, two taps). Painting a region with the wrong colour is allowed: you simply colour it (it is yours, section 5.5). Undo as in painting.

### 5.4 What 'finished' means, with no grade

You press DONE at any time, or the game offers it when every region is filled. Unfilled regions stay paper. Nothing is scored; the page never says how many are filled or right. The session counts for ART as soon as you reach the finish card with at least one region filled.

### 5.5 Whose colours

**Yours.** Each number has a suggested colour (the generator's). You may change what a number means: pick another colour for number 3 and every region numbered 3 takes it (so a house can be a purple roof). Saved: the seed, the subject, the level and a short colour map (one palette key per number, at most 9 characters) and the set of regions you filled (a bitmask of at most 16 bits), so `{ s, k, l, m: 1, c: "hfd...", f: 4095 }` is about 60 bytes. A finished or half-finished picture is therefore **a mark in the sketchbook (medium `n`)**, hangs on the fridge (issue 262) and goes in a frame (issue 263) like any drawing, tosses like one, and **needs no keeping rule and no bitmap**: the keeping rule below is only for free painting and sculpting. A frame takes a paint-by-numbers picture whatever its level (you coloured it; nobody grades it). To be a valid number cut for a given generator version, regions must be a pure function of the mark, so the same generator freeze rule applies (drawing-design.md section 4.7).

### 5.6 Subjects

Only chunky ones: **fish, house, sun, mug, plant** at ART 3, and the lamp once the drawing plan unlocks it at ART 4 (the cat and the face are left out for this medium, picture 08). PAINT BY NUMBERS has a short menu of them, like Draw. Its pictures share the sketchbook's cap of twelve with drawings (drawing-design.md section 4.6); a hung one is kept regardless, as drawings are.

## 6. The keeping rule, the save and the sync (free painting and sculpting)

### 6.1 What is kept, and where

- **A painting is kept in a frame.** Frames are a free unlock at ART 4 (issue 263), a few designs, each an owned item. The piece is keyed to the **frame item id**, so moving the frame to another wall moves the painting with it and an unplaced frame still holds it. **This differs from the drawing plan**, which keys a hung drawing by place id (drawing-design.md section 7.3, issue 263); the two must be reconciled before issue 263 ships (recommended: key every kept thing by the frame item, which makes a frame a container; a frame of a different design is a different item, so a painting never moves between designs). A frame holds one thing: a drawing mark (issue 263), a paint-by-numbers mark or a painting. Framing a painting in a frame that holds something replaces it.
- **A sculpture is kept on a spot** (the desk corner, the two window sills): an ephemeral item, section 7.
- **The fridge does not take paintings** (default; decision d1). A painting's 8 x 6 version would be a colour chip (section 4.3) and each fridge place would cost another 1,440 characters. The fridge keeps taking drawings and paint-by-numbers marks, which are seeds. The 8 x 6 rule is designed and shown, so adding fridge places later is only a data and save change.

### 6.2 The encoding, exactly

A page is `w x h` palette indices, `0` for transparent (sculptures) and `1` to `22` for the colours: 23 symbols, so **5 bits a pixel** (4 bits cannot hold 23, but a piece that uses 16 colours or fewer would fit 4; not worth a second format).

| Piece | Pixels | Bits | Bytes | As base64 text |
|---|---|---|---|---|
| Painting 48 x 36 | 1,728 | 8,640 | **1,080** | **1,440 characters** (no padding, 1,080 is a multiple of 3) |
| Sculpture 48 x 48 | 2,304 | 11,520 | **1,440** | **1,920 characters** |
| Touch-up of the painting's 16 x 12 | 192 | 960 | 120 | 160 characters |
| Touch-up of the sculpture's 16 x 16 cell | 256 | 1,280 | 160 | 216 characters (with padding) |

A run-length coding was measured on the mock-ups (a run is a 5-bit colour and a 5-bit length of 1 to 32): the six painted pictures take 300 to 724 bytes and the sculptures 325 to 475, a third to a half of the packed size; **but a scribbled page can reach 1,728 runs, 2,160 bytes, more than the packed form**, so it needs a fallback flag. Recommended: fixed 5-bit packing in the first build (a worst case equal to the typical case, simple, easy to test); add run-length only if the save ever gets tight. **Hide-time sync**: docs/sync.md line 74 says the hide-sync uses `keepalive` with a 64 KB body limit and a larger save skips it (best effort). With 13 KB of pieces, a save with many tracks (about 90 KB at the worst) is over that line, so the hide-sync would be skipped for those saves and waits for the next trigger; a point to keep in mind next to the 128 KB margin. The save is JSON text; the sizes here are counted uncompressed (`code.ts` deflates a pasted save code; I did not check whether the server request or local storage is compressed, so these are the safe upper numbers).

**How many exist at most** (default: 3 frames, 3 sculpture spots, one easel page for each medium): 3 x 1,440 + 3 x 1,920 + 1,440 + 1,920 = **13,440 characters, about 13 KB**, plus at most six touch-ups of 160 to 216 characters (about 1 KB). Against the server's 128 KB body cap that is about 11 percent, and the tracks (at most about 72 KB) plus a normal save of a few KB plus this is about 90 KB, **inside the cap with 38 KB spare**. If the spots ever grow to ten, add 30 KB and the margin is thin; the stage that adds spots must add a test that builds a worst-case document and checks it stays under 100 KB.

### 6.3 The record and the sync merge

New optional save field, inside the `works` field the drawing plan names (drawing-design.md section 7.3, 8.1), read tolerantly (a bad length, a bad character, an unknown key, a bad size: dropped; capped; left out when empty, like `cuttings`):

```
works: {
  book: [...], hung: {...},                       // the drawing plan's (issues 259 to 263), with paint-by-numbers marks in `book`
  pieces: { "<frame item id>": { w, h, d, s? }, "sculpture-1": { w, h, d, s? } },   // d: the packed page, s: the player's touch-up of the small one
  easel: { paint?: { w, h, d }, sculpt?: { w, h, d } }                              // the unfinished pages
}
```

**Merge: the newer-played side's `pieces` and `easel` win whole, never a union** (as the equipped outfits and the cuttings: `cuttingsField` in merge.ts, and the world group). Two consequences, and a repair:
- **The easel and `activeAt`**: `activeAt` moves only on a finished task or a decor change (docs/sync.md line 50), so painting strokes alone never make a device the winner and an unfinished page could lose to a later-played device. Rule: **leaving the Paint or Sculpt activity (Escape, DONE or a closed card) counts as a real action and sets `activeAt`**, so a page you leave is the newest; a page being painted when the app is hidden is saved locally but only wins once you leave it. The remaining loss (a page painted on one device and not left before another plays on) is stated, not hidden.
- Repair: a piece whose frame item is not owned, or whose sculpture item is not held, is dropped (like a placed slot whose item is not owned).
- **The exposure to know about**: if device B plays offline after device A painted and framed something, and B never synced first, B's older world wins the next sync and A's new painting is gone. The same exposure exists today for decor placements. Two things soften it: devices sync on load and on change, so B normally sees A's painting before it plays; and `life.sync.backup.v1` keeps the one step before the last import (docs/sync.md line 66). An alternative that removes it, the newest piece per key by a stamp, is possible; it costs a timestamp per piece and does not fit sculptures (release is a deletion), so it is offered but not recommended (decision d6).
- `merge.ts` changes: strip ephemeral ids (already done), carry `pieces` and `easel` with the winner, add them to `worldText` and to `sync/gen.ts` (the generator of test saves), keep the merge associative and idempotent (tests over random saves, as for cuttings).
- **An older build** that does not know `works.pieces` ignores and drops it on its next save, and the next sync from a newer build can restore it if the other device still has it. Not a new kind of risk (docs/window-sill-design.md section 6 says the same for cuttings); the game ships as one web app.
- **Reset** clears `works` with everything else.

### 6.4 'Destroyed' in a quiet-collecting game

It is a choice, never a loss you did not choose, and never required. The rules:

1. **Nothing is ever forced.** You can always paint another; you can keep a page on the easel for ever; the sketchbook and everything generated are unaffected.
2. **The finishing card** (the Examine card's layout, with the page at 3x): the painting, and three buttons in the game's plain capitals: **KEEP PAINTING** (back to the page, nothing changes), **FRAME IT** and **LET IT GO**. **The highlight starts on KEEP PAINTING**, so a stray E changes nothing; the other two need a deliberate arrow and E. The card ignores input for the dialog's 0.5 s and the key quiet window (section 3.4).
3. **FRAME IT** shows your frames as small 16 x 12 pictures with what is in them. When a frame already holds something, the card says so in one plain line, **shows the old one beside the new one**, and nothing is replaced without you pressing E on that frame. With one frame it goes straight to it.
4. **LET IT GO** dims the page at once and says one line, in the game's deadpan: IT IS GONE. (wording for the Text review). **The page stays on the easel, saved, until you press OK**; only OK clears it. So a tab the phone discards while the card is open loses nothing.
5. **The undo moment.** After either choice the card keeps the picture on the screen with **TAKE IT BACK** (highlighted; E does it) and **OK** (Escape or an arrow then E). TAKE IT BACK puts the page back on the easel (after LET IT GO) or the old picture back in its frame (after FRAME IT). **No timer**: the choice is final when you press OK or walk away, not when a clock runs out (a countdown is pressure). If the tab closes on the card after LET IT GO, the page is still on the easel (nothing was cleared). After FRAME IT over an older piece, the old piece is held until OK in the same way (kept beside the new one in the save for that moment), so the card never makes a loss that only a closed tab can finalise. Escape on the card before any choice is KEEP PAINTING.
6. **No guilt.** No sound, no sad picture, no count of how many you let go, nothing on the skills page. Letting a piece go still counted as a finished session.

### 6.5 Old saves

`works` is optional and nothing in an old save changes. A save with no `pieces` loads as before. A build older than this ignores them (section 6.3). No version bump (every decor change so far).

## 7. Sculpting

### 7.1 The working page

**48 x 48**, transparent background, shown at 4x (192 x 192) beside a live preview of the trinket cell (section 7.2) at 6x (96 x 96): on the phone view the preview sits under the page. 48 x 48 is exactly the Examine close-up size, so the large piece **is** the close-up: no drawing of a second picture is needed. The palette is all of the painting set that your ART level has (18 at 5, 22 at 6) plus an eraser (transparent). Controls as in painting; a button OUTLINE adds a 1 px ink ring round the silhouette (undoable), since every trinket has one.

### 7.2 The trinket-size sprite, made automatically

`trinketFrom(large)` in the script (the rule is the one in section 4.1): (1) peel the outline, (2) crop to the piece's bounding box, (3) vote it into at most 8 x 6 (so that with the ring the art is at most 10 x 8), floor 3 x 3, (4) add the ring, (5) centre it in the 16 x 16 cell with **the lowest opaque row on row 12**. It satisfies the policy test for every non-empty piece (checked on the three samples, and by the reviewer on full-frame, hairline, ink-only and corner cases); **an empty page makes no trinket** (the script returns nothing; PLACE IT is not offered for a page with fewer than 24 pixels, the same guard as the session count), and a very small piece is scaled up to the floor. a floor of 5 px on the longest side is met because the ring adds 2. What it looks like is picture 06 and section 4.3: good for bold shapes, poor for detail. **The player may touch up the small version** (default, a later stage: a 16 x 16 page at 12x with the art box drawn, saved as `s`, 216 characters), and the live preview in the sculpting screen is the main help: you see what the little one will be while you shape it.

### 7.3 The shading help

An optional button, **LIGHT**: the top-left edge of the piece takes each colour's lighter neighbour, the bottom-right edge its darker neighbour, and the next band in is dithered (a checker) with the darker colour. It touches only fill pixels and leaves ink and inside details alone. One undo step. It needs a per-colour ramp table (`LIGHT` and `DARK` in drawing-gen.mjs are the starting point, with fills for the colours they lack). Mock-up 07 shows it is a rough first pass (section 4.3); the build stage tunes it by eye.

### 7.4 What a sculpture is as an item, and where it stands

- **Three fixed ephemeral decor items**, `sculpture-1` to `sculpture-3`, kind `trinket`, `ephemeral: true`, `how: "sculpt"`, with a plain `from` line; never in `owned`, held only while placed, exactly the cutting model of issue 236 (`Decor.hold`, the held list, release on replace or on NOTHING). Their sprite name is `made-sculpture-1` and so on, and the **bitmap lives in `works.pieces["sculpture-1"]`**. Three ids are the hard bound: at most three sculptures exist.
- **Where it stands**: any place that takes a trinket and has room for a 16 x 16 cell: **the desk corner (`trinket-desk`), the two window sills (issue 235)**, and later the wall shelf of issue 169 if it is built. Finishing a sculpture shows a PLACE IT list of those places with their occupants (small pictures), as the swap list does; a trinket there goes back to the inventory like any swap, **a sculpture there is replaced** (released: the older bitmap is dropped, and after the card the undo of section 6.4 can bring it back).
- **How it replaces the earlier one**: placing a new piece on the spot of `sculpture-1` releases `sculpture-1` and takes the first free id (or the same one). The bound of three ids holds because a fourth sculpture needs a spot, and a spot has one.
- **Examine for your own piece**: the existing card with the 48 x 48 page at 3x, the name YOUR SCULPTURE (or a name you give it, later), a `FROM:` line and a one-line note, all from the Text review. The card needs the run-time picture hook of stage 3 (`closeUp(has, sprite)` asks for `<sprite>-close`; a registered `made-sculpture-1-close` satisfies it without any change to the card's layout).
- **The engine hook** (stage 3): `Sprites` gets `register(name, canvasOrRows)` so `has(name)` and `draw(...)` work for a picture made at run time; the registry is filled from `works.pieces` on load and updated when a piece is kept or released. Today only PNG files load (section 2), so this is new, and it is also what shows a framed painting in its 16 x 12 window.

### 7.5 What is not covered

Wall sculptures, sculptures that are bigger than a trinket, animation, and naming a piece. The wall shelf (issue 169) is not built, so a sculpture does not depend on it.

## 8. Staged build plan

Sizes: S under a day, M a day or two, L several. Each stage is safe to merge alone and leaves `main` releasable (the half-finished multi-stage rule): stages 1 to 3 change no player-facing behaviour; stage 4 and later ship behind the ART level unlocks, so nothing appears before its dependencies exist.

| Stage | Title | Size | Depends on | What is playable after |
|---|---|---|---|---|
| 1 | The pixel canvas (pure code) | M | none | Nothing visible; a tested module the sprite editor (242) and the game share |
| 2 | Scale-down and packing | S | 1 | Nothing visible; the mock-up pictures become golden tests |
| 3 | Pictures made at run time (sprite hook and Examine) | M | 2 | Nothing visible in the game; a dev route shows a made piece in the Examine card |
| 4 | Paint by numbers | L | 1, 259, 260 | **ART 3: colour a numbered picture** |
| 5 | Painting and the keeping rule | L | 1, 2, 3, 263 | **ART 4: paint a page, frame it** |
| 6 | Sculpting | L | 5, 235 | **ART 5: sculpt a piece, put it on the desk or the sill** |
| 7 | Touch-ups and dragging (optional) | M | 5, 6 | Tidy the little version; drag to paint on a phone |

### 8.1 Stage 1, and how it is shared with the sprite editor

**Stage 1 is the in-game pixel canvas as pure code with tests.** It is the code issue 242 (dev-only sprite editor) also needs, so build it **in `src/pixel/`** (no DOM, no `node:fs`; plain TypeScript) and have the editor's page import it through the dev server (the music lab already imports from `src/`; check before the stage starts). Contents:

- `PixelGrid`: width, height, a `Uint8Array` of palette indices (0 transparent, 1 to 22), `get`, `set`, `fill` (flood, 4-way), `line`, `rect`, `clear`, `clone`, flip and shift (issue 244 needs them);
- `Palette`: the 22 keys and their order, built from `art/palette.json` at build time (one source: the editor, the game and the tests read the same file) and the per-level subsets as data;
- `History`: undo and redo of strokes as patches (cell, old, new), bounded at 64 steps, a stroke being one pen-down run or one fill;
- `sprite-text.ts` (the issue 242 split): parse and serialise the `.sprite` text, browser-safe, tested against `scripts/sprite-lib.mjs` over all the sprites in `art/src` (the test issue 241 already runs the other way), so the editor and the game share one reader;
- no rendering and no input: those belong to the editor page and to the game's activity.

**Order with 242**: the planner should build stage 1 first and let 242 consume it (add `depends_on: ["<stage 1>"]` to 242), or build 242 first and make stage 1 an extraction; the first is cheaper because the canvas is then tested before a UI sits on it. Say which in the issue.

### 8.2 Issues to file (ready to paste)

```
Title: The pixel canvas as pure code (stage 1 of docs/painting-sculpting-design.md)
Summary: A tested pixel grid with palette indices, fill, line, undo and redo and the .sprite text reader, shared by the sprite editor and the future painting activity.
Size: M
Depends on: none (issue 233 and 241 are done)
Notes: src/pixel/, no DOM and no node:fs; PixelGrid, Palette (from art/palette.json), History (64 strokes), sprite-text parse and serialise tested against scripts/sprite-lib.mjs over every sprite; issue 242 should consume it. No change to the game.
```

```
Title: Scale-down and the packed encoding for made pictures (stage 2)
Summary: The pure functions that reduce a 48 x 36 page to 16 x 12 (and 8 x 6) and a 48 x 48 piece to a trinket cell, and pack a page into 5-bit base64, with golden tests.
Size: S
Depends on: The pixel canvas as pure code
Notes: the weighted vote (ink 0.8), the lone-pixel clean-up, peel-outline-then-ring for sculptures, foot on row 12 inside cols 3 to 12 and rows 5 to 12 (a test as the trinket policy has); integers only; packing 1,440 and 1,920 characters; unpack rejects any other length and any other symbol; goldens from the samples in docs/painting-mockups/.
```

```
Title: Pictures made at run time: a sprite hook and the Examine card (stage 3)
Summary: Let the game draw a picture made while playing (a registered canvas) and show it in the Examine card, so a painting or sculpture can be shown without a PNG file.
Size: M
Depends on: Scale-down and the packed encoding
Notes: Sprites.register(name, ...) so has() and draw() work; the Examine card asks for <sprite>-close and a non-square page (48 x 36 at 3x); a dev-only route to try it; no save field yet; tests with the fake drawer.
```

```
Title: Paint by numbers (stage 4)
Summary: At ART level 3, colour a numbered picture made from the drawing generator; it is kept in the sketchbook as a seed and a colour map, so it costs no bitmap.
Size: L
Depends on: The pixel canvas as pure code; Drawing generator and the sketchbook store (259); ART skill and the Draw task (260)
Notes: regions from the generator's bold 16 x 12 page doubled (peel ink, cut to 9 colours, merge small regions), one digit a region, fill by region, change what a number means, DONE any time, no grade; subjects fish, house, sun, mug, plant (lamp at ART 4); a task `paint-by-numbers` counted by the art row; marks with medium n in works.book; level line reworded.
```

```
Title: Painting and the keeping rule (stage 5)
Summary: At ART level 4, paint a 48 x 36 page with the game's palette, then frame it, let it go (with a take-it-back) or keep painting; pieces sync.
Size: L
Depends on: The pixel canvas as pure code; Scale-down and the packed encoding; Pictures made at run time; Frames for drawings (263)
Notes: the activity (keyboard, touch taps, palette by level 12/18/22, undo, fill), the easel page, the finishing card (safe default, undo, no timer), works.pieces and works.easel with the newer-played merge, repair, tolerant read and sync/gen.ts, the frame window drawn from the page, mashesKeys and holdsClock, reduced motion, a worst-case size test under 100 KB.
```

```
Title: Sculpting (stage 6)
Summary: At ART level 5, sculpt a 48 x 48 piece that becomes a small sculpture on the desk or a window sill, replacing the earlier one there, with a shading help and a live preview.
Size: L
Depends on: Painting and the keeping rule; Window sill (235, done)
Notes: three ephemeral sculpture items on the issue 236 model; the trinket cell made by trinketFrom; the PLACE IT list; the LIGHT button with a colour ramp table; the live preview; Examine for your own piece; same finishing card.
```

```
Title: Touch-ups and dragging (stage 7, optional)
Summary: Tidy the small version of a made piece, and paint by dragging on a phone.
Size: M
Depends on: Painting and the keeping rule; Sculpting
Notes: a 16 x 12 or 16 x 16 touch-up page saved as s; pointer-move in the touch layer (docs/ideas.md line 37).
```

## 9. Open decisions, in the order to ask Marc

Recorded in the issue file with `npm run issues -- ask`, a recommended default each. One at a time:

1. **Where paintings are kept**: frames only (default), or frames and the fridge. (Section 6.1.)
2. **The finishing card**: starts on KEEP PAINTING; FRAME IT, LET IT GO; an undo with no timer (default), or a confirm question before letting go. (Section 6.4.)
3. **Unlock levels**: paint by numbers 3, painting 4, sculpting 5 (default); the drawing note had painting 4 and sculpting 6. (Section 10 of this note, below the table.)
4. **Page size**: painting 48 x 36 and sculpture 48 x 48 (default), or 32 x 24 and 32 x 32 (a bigger pixel, fewer bytes, a rougher reduction).
5. **Unfinished pages**: one easel page per medium, saved and synced (default), or lost when you leave.
6. **Sync merge**: the newer-played side's pieces win whole (default, as the issue asked), or the newest piece per key.
7. **Palette by level**: 12, then 18, then 22 colours (default), or all 22 at once.
8. **Paint by numbers**: a digit in each region and changing what a number means (default), or numbers shown only for the region under the cursor.
9. **Where sculptures stand**: the desk corner and the two sills now, the shelf later (default).
10. **Touch-up of the small version**: a later stage (default), now, or never.
11. **The shading help**: a LIGHT button in sculpting (default), or none.
12. **Build order**: pixel canvas, scale-down, run-time pictures, then paint by numbers, painting, sculpting (default).

**Ask Marc first**: number 1 (where a painting lives), then 2 (the card's wording and the undo: it is his rule), then 3 (levels). The rest have defaults that can stand.

## 10. Levels, lines and wording

The ART table (drawing-design.md section 8): increments 0, 3, 5, 8, 12, 18, so levels arrive after 3, 8, 16, 28 and 46 finished sessions of any medium. All four tasks join `accrues.ids` (`draw`, `paint-by-numbers`, `paint`, `sculpt`); a task carries `skill: { id: "art", level }`. A finished session counts whether or not you keep the piece.

| ART level | New here | The level's line (page footer and the toast) | Characters |
|---|---|---|---|
| 1 | draw (subjects) | unchanged (the drawing note's) | |
| 2 | the fridge | unchanged | |
| 3 | **PAINT BY NUMBERS** | NEAT LINES. PAINT BY NUMBERS IS OPEN. | 37 |
| 4 | **PAINT**, frames | FRAMES ARE OPEN. SO IS PAINTING. | 32 |
| 5 | **SCULPT** | SCULPTING IS OPEN. MIND THE LIGHT. | 34 |
| 6 | all 22 colours | unchanged | |

Why these levels: paint by numbers at 3 is the first step beyond drawing (about eight sessions, a few minutes); painting at 4 is where frames arrive, so a painting always has somewhere to go; sculpting at 5 is "knows where the light is" (the level name already says it) and is where the shading help makes sense. This moves the drawing note's proposal (sculpt at 6) one level earlier. Level 6 keeps its line and gains the full palette. The toast uses `levelUpToast`; **the lines are about 32 to 37 characters and I have not measured them against the toast width** (the drawing note had the same caveat; the limit is about 42). They replace the drawing note's lines for levels 3 to 5 in the same commit as the tasks (a text change, not a rule change, so no epoch bump, section 8.1 point 4 there). All wording goes through the Text review.

## 11. Quiet-collecting check

- **Nothing required**: every task is optional and unlocks by doing, a level adds things to make, never a gate on anything you need.
- **No scarcity**: at most three frames and three spots exist, but nothing shows what you lack and nothing is "full"; a spot simply holds one thing.
- **No grades**: the number of regions filled, the quality of a painting and the number of pieces let go are never shown, counted or rewarded; points do not depend on the picture.
- **'Destroyed'**: a choice, never forced, a safe default, an undo with no timer, no sad sound, and letting go still counts (section 6.4).
- **No readable text**: the mock-ups have none; the digits of paint by numbers are interface, not art; made pictures are the player's pixels (a player could paint letters; no check can stop it, and it is their picture; it is not in the repo).
- **Public repo**: no real brands, living artists or copyrighted characters in the mock-ups (owl, cat, a sprout in a pot, hills, a boat, a vase of flowers); no reference photos are used or named.
- **The generated drawings and their sketchbook of twelve are unaffected.**

## 12. What is unverified

- **Nothing was seen in the game or a browser.** All the layouts (320 x 192 and 224 x 208) are measured on paper from the Examine card's numbers, not tried.
- **The feel of the controls** (pen down and up with E, Z and C for colours, the cursor's key repeat, a fill on Space) was not tried; only E, Escape, X and the move keys were checked in the key map. The first stage that builds the activity must try the keys and decide.
- **Touch**: tap per pixel is slow and unproven; drag painting needs new engine code that does not exist.
- **The large pictures are procedural stand-ins**, cleaner than a person's. How real, wobbly dabs reduce is unknown and probably worse; a hand-painted sample from Marc would be the real test of section 4.
- **8 x 6 does not read** (seen); the fridge for paintings is therefore left out by default.
- **The toast width** for the three new lines was not measured.
- **Run time pictures**: that a registered canvas can be drawn through every path that draws sprites (`draw`, `drawScaled`, `drawFlat`, the draw order of props) is assumed from reading `Sprites` and `SpriteDrawer`, not tried. That a `trinket`-kind ephemeral item needs no engine change beyond issue 236's model is also assumed.
- **How often the progress group saves and how often sync sends it**: a 1.4 KB easel page changing on every stroke could mean many saves; the stage must save the easel on pause, on leaving and on a timer, not per pixel. Not checked in `ProgressStore`.
- **Sync sizes**: the 128 KB body cap is from docs/sync.md and the 256 KB `SYNC.maxChars` from config.ts; neither was run against a worst-case document.
- **Determinism**: the region cut and the reduction are integer-only by design, but the colour cut uses squared RGB distance and was checked only in Node, not on another browser.
- **Issues 259 to 263 and 169 are `todo`**: every plan here that rests on them is a dependency, not something that exists.
