# Drawing: a task, a skill, and drawings you can keep (design, issue 256)

Status: design for Marc to read and decide (2026-11-30). Nothing is built; `src/` and `art/` are untouched. The only new files are this note and `docs/drawing-mockups/` (a throwaway generator and the sample pictures).

Written to stand alone (Marc sometimes works without Claude). Every claim about the game names the file it came from. The open decisions are in `issues/256-drawing-design.md` (`npm run issues`), one at a time, with a recommended default each; section 12 lists them in the order to ask.

Marc's idea (2026-11-30): drawing as a thing to do and a skill. After each time you do it you see the final drawing, and they improve over time. Depending on skill you could put them on the fridge or frame them. Selling is a question to explore, not a requirement.

## 1. The design in twelve lines

1. **DRAWING is a skill** with six levels, a row in `SKILLS` like the guitar and botany. It starts at level 1 the moment it ships and never counts old history (issue 253).
2. **Draw is a calm task at the dining table**: you choose what to draw (a short list), the page draws itself for about six seconds, then a card shows the finished drawing. No score, no timing, nothing to get wrong.
3. **A drawing is three small numbers**, not a picture: a seed, a subject and the skill level at the time. The same three numbers always make the same drawing, so the save holds about 36 bytes a drawing and it syncs like anything else.
4. **Skill changes how it looks**: level 1 is a one-pen scribble that wanders off the page; level 6 has colour, light, a ground, a sky and a border. Early drawings are meant to be charmingly bad (section 5 and the pictures).
5. **The sketchbook keeps the last 12.** Older ones fall out without a word; one you hung up stays. You can toss one.
6. **The fridge takes any drawing from level 2** (even the first ones). **A frame takes a drawing you made at level 4 or later.** Which one hangs where is chosen in a swap-style list.
7. **Frames are things that arrive** (a gift, like the other decor), not a menu option. The fridge needs nothing to arrive.
8. **Nothing is sold.** The game has no money to sell for (points are only earned, never spent). Giving a drawing away is the one idea that fits, and it can wait.
9. **No new pause page.** The pause screen is crowded (issue 180 removed the photo page for room); the sketchbook is a look at the table, like Examine.
10. **Everything is palette-only**: the 22 colours of `art/palette.json`, no text anywhere.
11. **Three sizes of the same drawing**: 32 x 24 the page, 16 x 12 in a frame, 8 x 6 on the fridge door. The small ones are drawn again from the same numbers at that size, not shrunk (section 5.4).
12. **Build first: the generator as pure code with tests (stage A), then the skill and the Draw task (stage B).** After B the idea is playable and complete without the fridge or frames (section 10).

## 2. What exists to build on (checked against the code)

**Skills.** `SKILLS` (src/game/config.ts, line 1232) is a table of rows `{ id, name, accrues: { kind: "tasks", ids }, levels, epoch? }`; today the guitar (epoch 0, `legacyFrom` for its old counts) and botany (`epoch: 1`). A level is `{ id, more, name, line }`: `more` is how many further finished sessions the level asks for after the previous one (the first is 0), `name` and `line` are the plain words the skills page and the level-up toast show. The count is the sum of `stats.taskCounts` for the listed task ids, so nothing new needs counting. Progress is saved as `{ level, base, epoch? }` per skill (src/game/skills.ts: `settleSkill`, `settleSkills`, `mergeRecords`); a record from an older epoch is thrown away and the skill starts fresh. **A new skill row with no `legacyFrom` and no record starts at level 1 with the base at the count now** (skills.ts, the `else` branch of `settleSkill`; issue 253). So DRAWING needs no migration and cannot start high.
- **The skills page** (issue 219, src/game/achievements/skills-draw.ts): lists each skill you have started with `n/6` and the level's line. A skill appears after its first finished session.
- **The level-up toast** (issue 254, `levelUpToast` in src/game/achievements/toasts.ts line 96): title is the skill and level, the line is the level's own `line`. It fires only when a level is earned by doing the thing. So the six `line` strings in section 8 are the toast text too: **they must be short** (the guitar's names are too long for a toast; the toast uses the line, not the name).
- **Botany (issue 220) is the model for what a skill unlocks**: `BOTANY_SKILL.unlocks` (config.ts line 1208) names the level each thing appears at, and tasks carry `skill: { id, level }` (src/game/interactable.ts line 73): the task is not offered, with no prompt, until the level. A level changes texture, never points or a gate on anything you need. Drawing follows the same rule: its levels unlock *more things to draw and places to hang them*, nothing you must do.

**Tasks and activities.** A task is a row in tasks.ts (`id, name, prompt, duration, points`, optional `activity`, `pose`/`held`, `cooldown`, `skill`). The journal task is `{ id: 'journal', duration: 5, points: 50 }` at the standing desk (apartment.ts line 159), mood +6 (tasks.ts line 229), a `held: "book"` look (line 356), best 05:00 to 08:00 and 20:00 to 24:00 (line 384). Activities (src/game/activities/index.ts): `Wait`, `Dialog` (a menu or message), `Cutscene` (view, zoom, say steps), `Typing`, `Notes` (the arrow game), `Fingerstyle`, `MakeTrack`, `SwapDecor` (a list that swaps what is in a decor slot), `Examine`, `OutfitSlots`, `PotSlots`, `PotLook`, `Flashcards`. An activity ends with a `quality` from 0 to 1 that scales points (activity.ts line 36); a task with no quality pays its base. The reduced-motion check is `reducedMotionAsked()` in src/game/reduced-motion.ts.
- **Points** (src/game/scoring.ts, `SCORING` in config.ts line 53): points are *earned* per finished task, halved for each repeat within 90 seconds, multiplied by a variety combo (+0.5 per different task, up to 3x) and by a time-of-day bonus; at least 1. **Nothing in the game spends them**: a search of src/game for price, cost and spend finds no sink. "Add to cart" in the ad encounters is free and arrives as a gift (docs/random-encounters.md section 4, line 86: it queues a delivery). So points are a score, not a currency (section 9 uses this).

**Examine** (src/game/activities/examine.ts, issues 173 and 185, docs/trinket-display-design.md): a quiet card over the dimmed room with a large picture, a name, a `FROM:` line and a note. The picture is a 48 x 48 close-up named `<sprite>-close` drawn at 3x (`CLOSE_SIZE`, `CLOSE_SCALE`; the framed field is 148 px). It pays nothing, stores nothing, has no cooldown, E or Esc or a tap closes it. A drawing card should look and behave the same way. It draws a *named sprite*, so showing a generated picture needs a small extension (draw a pixel grid) or a sibling activity that reuses `examineLayout` (section 4).

**Decor slots and items** (src/game/decor-data.ts): `DECOR_SLOTS` rows `{ id, where, room, name, area: {x,y,w,h}, kinds, default?, object }`; an item fits a slot only if its size is the same (line 39) or it names the slot in `slots`. Wall art slots: `art-table` and `art-desk` (32 x 16) and `art-bed` (48 x 16), kind `art` (lines 176 to 178). The desk corner `trinket-desk` is 16 x 16. The save (`DecorSave`, src/game/decor.ts line 15) is `{ owned: string[], placed: Record<slot, item>, seen?, outfits?, cuttings? }`: **item ids only, no picture data**. The precedent for something held that is not an owned item is `cuttings` (issue 236): its own optional field, left out when empty.
- **The wall shelf** (issue 169, three 16 x 16 trinket slots above the bookshelf at x 160, 176, 192) is **status todo, not built**. Do not depend on it.
- **A picture painted over a sprite** already exists: a goldfish swims over its bowl (`DecorLook.swimmer`, decor.ts line 43; src/game/goldfish.ts). A frame with a generated picture inside is the same trick.

**The fridge.** It is the `F` piece (apartment.ts line 284): name "fridge", sprite `fridge` (32 x 32, art/src/fridge.sprite), tasks `fridge-stare` and `humidifier`, in the kitchen leg at tile cols 10 and 11, rows 7 and 8 (KITCHEN_MAP, line 233 to 243). **It has no decor slot and no props**: `KITCHEN_PROPS` holds only the coffee pot. The sprite is drawn near top-down (docs/art-style.md line 113): a thin strip of the two doors (rows 1 to 7 of the sprite, 7 pixels tall) with their handles, then the steel top with the humidifier, a basket and a folded tote painted in. **So "the fridge door" is a strip 32 wide and 7 tall in the room**: there is room for small papers (8 x 6) and magnets, not for a 32 x 24 drawing. That is why the fridge needs a close-up (section 7). The text of the fridge task is recorded in docs/ideas.md line 61 ("Nothing new has appeared since the last check").

**The photo and framed-photo notes.** The photo reel, the PHOTOS page and the sofa scene were **removed in issue 180** (docs/photo-gallery-design.md is history). The idea in docs/ideas.md line 10 ("Framed photos", on hold at Marc's request) set the rules this design keeps: a frame arrives as a gift item; **the decor save must hold no picture data**; a reference that may be missing on another device must show a generic frame; which slots take it; reset and sync behaviour; a THINGS entry. A drawing is simpler than a photo: it is *regenerated from three numbers*, so it can never be missing, and it contains nothing private.

**The THINGS page** (issues 109b and 109c, src/game/achievements/inventory-draw.ts, docs/inventory-design.md): a read-only grid of owned items with a name, a deadpan line, where it came from and where it is now. Frames (items) belong there; drawings (not items) do not need to.

**Sync and save size.** The save is the progress group in `life.progress.v1`; `mergeSaves` (src/game/sync/merge.ts line 246) joins two devices: owned items are a union, skill records take the higher epoch then level (`mergeRecords`), the *world group* (apartment, `decor.placed`) comes whole from the device with the newest real play (docs/sync.md lines 36 to 50). The synced body is capped at 128 KB, with a real save "a few KB plus tracks of about 2 KB each" (docs/sync.md line 95). A sketchbook of 12 drawings is about 0.5 KB. Safe.

**Art tooling.** `scripts/sprite-lib.mjs` (palette, `parseSprite`, `rasterize`) and `scripts/sprite-tool.mjs` (`encodeIndexedPng`) are what the mock-up generator uses.

## 3. The activity: what the player does

### 3.1 Options

| | What happens | For | Against |
|---|---|---|---|
| A. Timed, like the journal | Press E, a book in your hands for 5 seconds, a drawing appears | Smallest build (a `Wait`-style task) | You never choose anything; drawings feel random |
| B. Arrow-key mini-game | Arrows choose strokes or colours, like the guitar | Hands-on | Invites scoring and "doing it wrong", which the quiet rule forbids; much more to build and to make work on a phone |
| **C. A calm draw-in with one choice** | Pick what to draw from a short list, the page draws itself shape by shape over about six seconds, a card shows the result | You choose the subject (a small act of authorship), you watch it come together, nothing can go wrong | Slightly more than A: a menu, a reveal, a card |

**Recommended: C.** The one choice is the subject (a `Dialog` menu, the same kind the record player uses). There is no quality score: the task pays its base points like the journal and the level, not a mini-game result, decides how good the drawing is. That keeps a bad drawing from ever meaning you did badly.

### 3.2 Where and how long

- **The dining table**, with a sketchbook. The table already has the eating pose (`eat-table`, poses.ts line 51) and tasks for coffee and meals; a drawing beside a coffee is natural and the table's task list (apartment.ts line 152) is short, where the desk's already holds ten. The player holds the existing `book` look (tasks.ts line 356) while drawing, so no new pose art is needed for the first build. (The desk and the sofa are possible; decision d3 in the issue.)
- **Length: `duration: 6`** (six seconds, the journal is 5), the reveal running through it. Cooldown the default.
- **A good hour**: the journal's windows (05:00 to 08:00, 20:00 to 24:00) are for writing; drawing's `GOOD_HOURS` should be the afternoon (15:00 to 19:00, as for `admire-art`, tasks.ts line 393) so the two do not compete. Marc can move it.
- **Points and mood**: base about 55 points and mood +6, like the journal (tasks.ts line 229). No points that rise with the level.

### 3.3 What the player sees

1. Prompt: **Draw**.
2. A short menu: what to draw. The list grows with the level (section 8). Choosing is the whole task; Esc backs out and nothing is lost.
3. The page draws itself. The generator paints shapes in order; the reveal shows the page after each shape (about 10 to 25 steps over six seconds). With reduced motion (`reducedMotionAsked()`), the finished page shows at once.
4. A card, in the Examine style: the drawing at **4x (128 x 96, inside the 148 px field)**, a plain line under it, E to close. Nothing to confirm; the drawing is already in the sketchbook.
5. If the fridge has a free place and DRAWING is level 2 or more, the card's line may say **ON THE FRIDGE?** with E to say yes and Esc to leave it in the book. (Not a prompt that blocks anything.)

### 3.4 Calm rules

No score, no grade, no timer you can lose to, no "better than last time", no streak. A drawing is never compared with another. Phone: the whole thing is E and Esc (or the A and B buttons and a tap), the menu is the existing menu. Reduced motion: no reveal. Sound: optional and quiet; a pencil scratch is a stretch goal, not a requirement.

## 4. The drawings themselves

### 4.1 Generated, not stored

A drawing is `{ s, k, l }`: a **seed** (a whole number up to about four billion), a **subject** number (0 to 7 in the mock-ups) and the **skill level at the time** (1 to 6), plus (optionally) a counter `n` for the order made. `draw(subject, seed, level)` returns a grid of palette keys, **the same grid every time**. Nothing but the three numbers is ever saved or synced, so a drawing cannot go missing on another device and holds no picture data (the rule in docs/ideas.md line 11).

Size on disk: `{"s":3735928559,"k":3,"l":4,"n":27}` is 36 bytes. A sketchbook of 12 is about 430 bytes; the whole record with hung places is under 1 KB (compare a made track of about 2 KB, docs/sync.md line 95).

Cost to draw: the mock-up page takes about **2 ms** to generate in Node (500 pages timed). A sketchbook of 12 is drawn once when opened.

### 4.2 The generator in this branch

`docs/drawing-mockups/drawing-gen.mjs` (about 430 lines, a throwaway: nothing imports it; run `node docs/drawing-mockups/drawing-gen.mjs` to write the pictures and run its checks). It builds a page from a few rules:

- **A seeded random number generator** (`rng`, mulberry32). The seed chooses the colours (a cat's fur, a mug's colour, a house's roof), the small shifts, and the "pen".
- **Shapes** are tests ("is this pixel inside an ellipse, a polygon, a stroke"), painted in order, each with an outline pixel where its edge is.
- **`LOOK`**, a six-row table, is the whole idea of skill (code line 72): how much the page *wobbles*, how far the picture is *shifted and shrunk off-centre*, how it is *filled*, and how much it *knows how to draw*.
- **Each subject** (cat, plant, mug, house, sun, face, fish, lamp) is a list of shapes and details, each added only at the level where the drawer would know how.
- **`check()`** draws 5,760 pages (8 subjects x 40 seeds x 6 levels x 3 sizes) and fails if any is not repeatable or has a pixel outside the 22 colours. It passes.

### 4.3 How skill changes a drawing

| Level | What changes in the drawing |
|---|---|
| 1 | One pen colour, outlines only, a wobbling line, small, off-centre, a few details missing. A scribble that is *nearly* the thing. |
| 2 | Colour appears but slips outside the lines (the fill is shifted a pixel). Eyes and a first detail. |
| 3 | Neat ink outline, filled shapes in tidy colours, faces and a second detail. The first "properly a drawing". |
| 4 | A ground (a floor, grass, a table). More parts (whiskers, a tree, steam). Straighter lines. |
| 5 | Composition: centred, a shadow under it, a sky or a dark room, darker outlines in the object's own shade, patterns. |
| 6 | Dithered shading, a light source, a border, small extras (a ball of wool, a halo of lamplight). |

This is texture only: nothing is better, only richer.

### 4.4 Three sizes, drawn again, not shrunk

Shrinking a finished 32 x 24 page to 16 x 12 turns it to mush (tested: a 2 x 2 reduction made the cat and the sun unreadable). So `draw(subject, seed, level, { w, h })` evaluates the same shapes **at the smaller grid** with a one-pixel outline, thin lines widened to a pixel, and tiny shapes left without an outline. Same seed, same colours, same composition, bolder drawing. Sizes: **32 x 24** (the page, the sketchbook, the card at 4x), **16 x 12** (a frame, section 7.2), **8 x 6** (a paper on the fridge door, section 7.1).

### 4.5 Subjects

Plain objects only, no real people, brands, readable text or copyrighted characters: **cat, plant, mug, house, sun, face** (a made-up round face with hair, not a person), **fish** (the game has a goldfish), **lamp**. Later: the room's own things (the record stand, the sofa, the window, the bookshelf) so a drawing can be "of here" (stage G). The seed makes every drawing different: the same subject at the same level looks different each time (picture 05).

### 4.6 How many are kept, and throwing one away

**The sketchbook keeps the last 12** (default; decision recorded in this note, not asked). The 13th makes the oldest fall out without a message. A drawing that is on the fridge or in a frame is **kept regardless** (its record is stored with the place, section 7.3), so hanging something is also how you keep it. **Toss**: in the sketchbook look, a plain TOSS on the highlighted page (then it is gone); that is the only way to remove one besides the book rolling over. Never a pile to manage: no count is shown, there is no limit warning, the 12 is not mentioned in the game.

### 4.7 Two risks to settle before the port

- **The same drawing on every device.** The mock-up uses `Math.sin` to warp shapes. Browsers may differ in the last digit of a sine, which could flip a single pixel on another device (a drawing that is 99.9 percent the same). In the game use **integer noise or a lookup table** (no `Math.sin`) and a golden test that stores the grids of a few seeds. (Stage A includes it, and input validation: the mock-up clamps levels but throws on a fractional level, NaN or an unknown subject.)
- **Changing the generator later.** If the shapes change, old drawings would be re-drawn differently. So the generator is **frozen per version**: a drawing may carry `v` (default 1) and a new look ships as version 2 beside version 1, or changes only apply to new levels and subjects. Recommended default: freeze version 1 when stage B ships, and add new subjects and levels without touching the old ones (the same promise skills make: issue 253).

## 5. The mock-ups: what they show and what I saw

All in `docs/drawing-mockups/`, made by the generator, palette-only, no text. I looked at every picture at the sizes below. To look: open them in order.

- **`01-ladder-all-subjects-by-level-4x.png`**: eight subjects (rows) at levels 1 to 6 (columns). The whole idea in one picture.
- **`02-cat-levels-1-to-6-8x.png`, `03-house-...`, `04-plant-...`**: one subject, levels 1 to 6, large.
- **`05-six-seeds-cat-and-mug-levels-1-and-6-4x.png`**: six different seeds of a cat and a mug at level 1 and at level 6: no two alike.
- **`06-fridge-with-three-papers-8x.png`**: the real fridge sprite with three 8 x 6 papers and magnets on its door strip.
- **`06b-fridge-door-closeup-at-2x.png`**: the door as a close-up card (four 32 x 24 pages at 2x on the steel).
- **`07-framed-on-the-wall-4x.png`** and **`07b-page-and-its-16x12-twin-6x.png`**: five 20 x 16 frames with their 16 x 12 drawings, and each page beside its 16 x 12 twin.
- **`08-a-sketchbook-of-eight-4x.png`**: a sketchbook of eight drawings made at rising levels.

**What I saw (the author; the reviewer's look is recorded separately in the issue file).** Do they look like charming drawings? **Yes from level 3 up, and the early ones are charming in a different way.** The level 1 and 2 pages read as a child's pen scribble (a cat as a blue-pen loop with ears, a mug as a lopsided cup, a house as a tangle with a roof); the colour slipping outside the lines at level 2 is the most characterful thing in the set. From level 3 the cat, mug, house, sun, fish and lamp are clean little pictures; at 4 they stand on a floor; at 5 and 6 there is a sky, shadows, a halo round the lamp, a border. **Do they visibly improve across levels? Yes**, in every row of picture 01 each step is a step you can name (colour, neat lines, a ground, light, a border); the weakest step is 5 to 6, which is mostly a border and a checker dither that looks noisy on the plant, the house wall and the mug heart. **Flaws I see and did not fix:** level 1 of the sun and the plant is nearly unreadable (acceptable: "charmingly bad"); the made-up face looks hooded at levels 4 to 6 (hair drawn behind and around it; it would need a redesign before shipping); at level 3 the house's two windows and a door can read as a face (funny, but unintended); at 16 x 12 the plant and the face are weak and the house is a smudge (the cat, sun and fish are good), so a frame should probably show only drawings of those subjects or a plant with a simpler small form; at 8 x 6 on the fridge the papers read as colourful doodles, not as subjects, which is probably right for fridge art seen from across a room, and the close-up is where you read them. The room's own things are not drawn.

## 6. Keeping them: the fridge

### 6.1 In the room: papers and magnets (8 x 6)

On the 7-pixel door strip: up to **three paper rectangles** (8 x 6, cream) each with the drawing at 8 x 6, and a magnet (a 2-pixel colour dot) above each (picture 06). At that size they read as bright doodles, which is what a fridge looks like from across a kitchen. They fit the strip's width (3 papers and gaps in 32 pixels) and nothing about the fridge's top (humidifier, basket, tote) changes. The strip is a few pixels of overlay on the existing sprite: no new fridge art is needed for the first build.

### 6.2 Looking closely: the door close-up

A new quiet task at the fridge, **Look at fridge door** (shown only once something is hung), opens a card in the Examine style: the door as steel with the hung drawings at 2x (picture 06b), E or Esc closes. It pays nothing and stores nothing. This is where you read what you drew.

### 6.3 Putting one on the fridge

A task at the fridge, **Hang a drawing** (offered when there is a drawing to hang and a place free or taken), opens a swap-style list (the `SwapDecor` pattern, src/game/activities/swap-decor.ts): the sketchbook's pages as thumbnails, pick one, pick a place (1, 2 or 3), and it goes on the door. The earlier one in that place goes back to the sketchbook (or is lost if it had already rolled out: say so plainly in decisions if Marc wants it never lost).

**The rule (decision d4): the fridge unlocks at DRAWING level 2, and takes any drawing, including the level 1 ones.** Reason: fridge art is for the proud and the early, nobody grades it; the early scribbles are the best fridge art. Places: one at level 2, two at level 4, three at level 6 (a quiet reward, not a gate).

### 6.4 The fridge is not a decor slot

A decor slot item is a fixed sprite of the slot's size (decor-data.ts line 39). A generated picture is not an item. So the fridge uses the decor system for **where** (a slot with an area and a name, so it appears in the THINGS and swap language) but the picture comes from the drawing record, painted as an overlay (like the goldfish). If that is too bent, the fridge can be a drawing-only mechanism with its own small draw hook. Either way the decor save is untouched.

## 7. Keeping them: frames

### 7.1 What a frame is

A **frame is an ordinary decor item** (kind `frame`, a few designs: wood, black, white) that arrives as a gift through the existing routes (a package on an occasion list, issue 209; an ad in the encounter ladder), like the plants and the trinkets. This follows the "frame arrives as a gift item" rule of docs/ideas.md line 10 and means frames are never a menu option and never required. Frames appear in THINGS like everything else.

### 7.2 Where, and at what size

The wall art slots are 32 x 16 (`art-table`, `art-desk`) and 48 x 16 (`art-bed`); a frame 20 x 16 (1 px ink, 1 px wood, a 16 x 12 window) fits inside one with room to stand beside a second frame (picture 07). Two ways to use that: (a) frames join the wall slots with a new `frame` kind that fits the 32 x 16 slots in place of a painting (a frame replaces a painting; the painting goes back to the inventory, like the other swaps), and a slot shows one or two frames; (b) wait for the wall shelf (issue 169, not built) and use its 16 x 16 slots for small standing frames with a 12 x 9 window. Recommended: (a), because every part of it exists today.

### 7.3 Which drawing is in which frame, and what the save holds

Each place holds a **self-contained record**: `{ s, k, l }` copied from the sketchbook (not a reference to it). So a drawing in a frame does not need the sketchbook, cannot dangle if the page rolls out or is tossed, and never leaves an "empty frame" the way a deleted photo would. The record lives in a new optional save field, `drawings: { book: Mark[], hung: Record<placeId, Mark> }`, read tolerantly (junk dropped, capped, left out when empty, like `cuttings`).

- **The sketchbook** merges across devices as a union of marks (by the triple), capped at the newest 12 by `n`. **The hung places** are part of the *world group*: they come whole from the device with the newest real play (docs/sync.md line 46), the same as `decor.placed`, and the placement repair ("a placed slot whose item is not owned is dropped") also drops a hung drawing whose frame is not owned. A frame you do not own on one device never shows a drawing.
- **Reset** (the existing reset) clears `drawings` with the rest. The skill record resets as the other skills do.

### 7.4 The rule for what a frame takes

**A frame takes a drawing made at level 4 or later (decision d4).** It is the drawing's own level that counts, not your level now, so once you are level 6 the old level-2 drawing is still a fridge drawing and stays beautiful as one. The reason: the fridge is for everything, the wall is for the ones that look finished (a ground at 4, a sky at 5). An unframable drawing is never refused with a message: the framing list simply does not show it.

## 8. The skill: DRAWING

**The name: DRAWING** (plain, one word, what the task is called; alternatives: SKETCHING, DOODLING, ART, PENCIL). The skills page shows `DRAWING  1/6` once you have drawn once.

**Six levels like the others.** Increments (the `more` field): **0, 3, 5, 8, 12, 18**, so the levels arrive after 3, 8, 16, 28 and 46 drawings. Botany is 4, 6, 10, 15, 20; guitar the same shape. A draw takes six seconds, so level 2 comes in about a minute of play and level 6 in about five; Marc can slow it (these are the numbers in one place, the table row, like the others). **Starting level: 1, from the moment it ships** (issue 253; the skills page lists it after the first drawing).

| Level | Name (the page) | Line (page footer and the toast) | What it adds |
|---|---|---|---|
| 1 | ONE PEN, ONE PAGE | THE DRAWINGS ARE ONE COLOUR. | Subjects: SUN, MUG, PLANT |
| 2 | NEARLY INSIDE THE LINES | THE DRAWINGS HAVE COLOUR. THE FRIDGE TAKES THEM. | the fridge (1 place); subject: HOUSE |
| 3 | NEAT, ON PURPOSE | THE DRAWINGS HAVE NEAT LINES. | subjects: CAT, FISH |
| 4 | A FLOOR TO STAND ON | THE DRAWINGS HAVE A GROUND. FRAMES TAKE THEM. | frames; the fridge's 2nd place; subjects: LAMP, FACE |
| 5 | KNOWS WHERE THE LIGHT IS | THE DRAWINGS HAVE SHADOWS AND SKY. | the room's own things as subjects |
| 6 | SIGNS IT WITH A SQUIGGLE | THE DRAWINGS HAVE A BORDER. | the fridge's 3rd place; a bigger page (idea, section 11) |

Voice: the game's plain, deadpan capitals, as the guitar's and botany's levels (config.ts lines 1082 and 1221). The toast shows `DRAWING n/6` and the level's line (`levelUpToast`); a line over about 42 characters may not fit the toast: they are written short, and **I have not measured them against the toast width** (listed as unverified).

A level changes only what you can draw, how it looks and where it can hang. Nothing is ever required, nothing is lost, no points change.

## 9. Selling or giving

**What "selling" would mean today.** There is no money. Points are a running score the game earns you for finished tasks (`Scoreboard.score`, scoring.ts): they are never spent, never reduced, and there is no shop (a search of src/game finds no spend). "Selling a drawing" would mean *adding something the game has never had*, a currency or a counter that goes up for a reason other than finishing a task.

| Option | What it is | For | Against (and the quiet-collecting rule: nothing required, no scarcity or pressure, no grades) |
|---|---|---|---|
| **1. No selling (recommended)** | Drawings are for the fridge, a frame and the sketchbook | Needs nothing the game lacks; no pressure; the reason to draw is to draw | Nothing happens to a drawing beyond hanging it |
| 2. Give one as a gift | At an occasion (issue 209), or from the phone, you send a drawing: "YOU SENT A DRAWING. THEY SAID IT WAS NICE." A plain line, no reply, no points | Warm; ties to the monthly package idea (docs/gifts-by-occasion-design.md); costs nothing; implies no market | The game has **no outbound action today** (every package comes *to* you: src/game/deliveries.ts), so it is new but small; keep it one line and never required, or it becomes a chore |
| 3. Sell for a few points | A drawing goes to "someone" for a few points, or just "SOMEONE BOUGHT IT" | The smallest "selling" | Points have no use, so it pays out nothing real; it quietly makes a drawing something to *convert*; a price ranks drawings by quality, which is exactly the grade the game avoids; it could feel like a chore |
| 4. An online shop | A real or fake storefront | Would feel real | Needs a server, accounts, payments and moderation; contradicts "repo public, no real brands"; far outside a calm game; no |

**Recommendation: build none of them first. Ship option 1. If Marc wants more, option 2 (a gift), later and small.** Option 3 only if the game later gets a use for points, and even then without prices that depend on level. The question is d6 in the issue.

## 10. Staged build plan

Each stage is safe to merge alone and the game is whole after each (Marc's rule that `main` is always releasable). Sizes: S is under a day, M a day or two, L several.

| Stage | Issue | Size | Depends on | What is playable after |
|---|---|---|---|---|
| A | Drawing generator and the sketchbook store | M | none | Nothing visible (pure code, tests, a dev page of samples). Safe: no game change |
| B | The DRAWING skill and the Draw task at the table | L | A | **Marc can draw, see each drawing, and the skill levels up.** The idea is complete. The sketchbook holds 12 |
| C | Look through the sketchbook (toss a page) | M | B | Look back at what you made at the table |
| D | The fridge: papers, magnets, the door close-up, Hang a drawing | M | B | Drawings on the fridge from level 2 |
| E | Frames: a frame kind, frame items arriving as gifts, a frame on a wall slot | L | B | Drawings in frames from level 4 |
| F | Give a drawing as a gift (optional, only if Marc wants) | S | B, 209 | A plain line after sending |
| G | More subjects and a bigger page: the room's own things, a 48 x 36 page at level 6 | M | B | A richer top level |

**Recommended first build: A, then B.** Reason: A is the risk (does the generator draw well in the game's own font of pixels, does it repeat on every device) and is invisible, so it can merge without changing the game; B then gives the whole of Marc's idea (draw, see the result, improve over time) and every later stage is optional.

### Ready-to-paste issues

```
Title: Drawing generator and the sketchbook store (stage A of docs/drawing-design.md)
Summary: A seeded, palette-only drawing generator and a tiny saved sketchbook of drawings, as pure code with tests and no change to the game.
Size: M
Depends on: 256 (the design note)
Scope: port docs/drawing-mockups/drawing-gen.mjs to src/game/drawing/ as TypeScript: draw(subject, seed, level, size), no Math.sin (integer noise or a table), a version number, eight subjects, three sizes; a golden test of a few seeds; tests for repeatability, palette-only and "every level adds something"; the optional `drawings` save field (a book of {s,k,l,n} capped at 12, tolerant load, sync merge as a union, left out when empty); a dev-only sample page. No task, no skill, no UI.
```

```
Title: DRAWING skill and the Draw task at the dining table (stage B)
Summary: A calm Draw task at the table: choose what to draw, watch it appear, see the finished drawing; a six-level DRAWING skill.
Size: L
Depends on: Drawing generator and the sketchbook store
Scope: a `drawing` row in SKILLS (epoch 0, no legacyFrom, more 0,3,5,8,12,18), six level names and lines (section 8), the `draw` task at the table (menu of subjects by level, a six-second reveal, reduced motion shows the finished page, a result card in the Examine style at 4x), the drawing recorded in the sketchbook at the level at the time, the level-up toast and the skills page working through the existing code, copy for the text review, tests (skills start at level 1 on a save with history; the reveal; reduced motion; phone and keyboard).
```

```
Title: Look through the sketchbook (stage C)
Summary: A quiet look at the table through the last twelve drawings, with a way to throw one away.
Size: M
Depends on: DRAWING skill and the Draw task
Scope: a Look at the sketchbook task and a card with a left and right browse and TOSS; no pause page, no counts.
```

```
Title: Drawings on the fridge (stage D)
Summary: Hang up to three drawings on the fridge door from DRAWING level 2, and look closely at the door.
Size: M
Depends on: DRAWING skill and the Draw task
Scope: the fridge door papers and magnets painted over the fridge sprite (8 x 6, section 6.1), the Hang a drawing swap-style task, the Look at fridge door close-up (2x), places 1 at level 2, 2 at level 4, 3 at level 6, the `hung` save field and its sync (world group).
```

```
Title: Frames for drawings (stage E)
Summary: A frame item that arrives as a gift and holds a drawing you made at DRAWING level 4 or later.
Size: L
Depends on: DRAWING skill and the Draw task
Scope: a `frame` item kind and two or three frame designs (20 x 16, 16 x 12 window), arrival through an occasion list or the encounter ladder, a wall-slot rule (a frame replaces a painting), the Frame a drawing task, the 16 x 12 render in the window, the THINGS entry, the placed-and-owned repair.
```

```
Title: Give a drawing as a gift (stage F, only if Marc wants it)
Summary: Send a drawing to someone at an occasion, as a plain line.
Size: S
Depends on: DRAWING skill and the Draw task; 209
```

```
Title: More to draw: the room's own things and a bigger page (stage G)
Summary: Subjects drawn from the apartment and a larger page at DRAWING level 6.
Size: M
Depends on: DRAWING skill and the Draw task
```

## 11. Later ideas

A bigger page (48 x 36) at level 6; a pencil sound; a drawing as the pause-screen wallpaper; a drawing "seen" in a random encounter; a signature squiggle (never letters).

## 12. Open decisions, in the order to ask Marc

All are in `issues/256-drawing-design.md` with a recommended default. One at a time:

1. **Do the sample drawings feel right?** Look at the pictures (section 5, the first is `01-ladder-all-subjects-by-level-4x.png`). Recommended: yes, with the face and the 16 x 12 plant to redo in stage A.
2. **What does the player do?** A calm draw-in with one choice, or timed like the journal, or an arrow mini-game. Recommended: the calm draw-in with a subject menu.
3. **Where?** The dining table (recommended), the desk or the sofa.
4. **Which drawings can be displayed?** Fridge from level 2 for any drawing; a frame for a drawing made at level 4 or later. Recommended as written.
5. **Where do frames come from?** A gift item (recommended) or a free unlock at level 4.
6. **Selling and giving?** None now (recommended); a gift later; a small points sale; a shop.
7. **The skill's name?** DRAWING (recommended), SKETCHING or DOODLING.

Defaults I took without asking (change them in the issue if Marc disagrees): the sketchbook keeps 12; the generator is frozen per version; points and mood like the journal; the first fridge has three places.

## 13. What is unverified

- **Nothing was run in the game or in a browser**: the generator is a Node script and the pictures were viewed as PNGs on this machine. How the six-second reveal feels, whether the card at 4x sits well in the 148 px field, the phone layout, and reduced motion in a real OS are untested.
- **The level names and lines were not measured** against the skills page row or the toast width in the game's 5 x 7 font.
- **`Math.sin` agreement across browsers** was not tested (there is one JavaScript engine here); section 4.7 is the plan.
- **16 x 12 and 8 x 6 renders** were looked at in the room-like mock-ups only, not placed in the real kitchen or wall; the 7-pixel door strip is measured from `art/src/fridge.sprite` and the kitchen map, not from a screenshot of the game.
- **The room's own things** (stage G) are not drawn.
