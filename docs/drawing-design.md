# Drawing, and the ART skill: a task, a skill, and drawings you can keep (design, issues 256 and 258)

Status: design for Marc to read and decide (2026-11-30). Nothing is built; `src/` and `art/` are untouched. The only new files are this note and `docs/drawing-mockups/` (a throwaway generator and the sample pictures).

Revised in issue 258 (2026-11-30): Marc answered d7 of issue 256 with **ART**. The skill is ART; drawing is its first medium, and painting and sculpting may follow later (section 8.1 says how the model leaves room, section 11 sizes them; neither is in the build stages). A snake that has swallowed something elephant-shaped is added as a subject (section 4.5).

Written to stand alone (Marc sometimes works without Claude). Every claim about the game names the file it came from. The open decisions are in `issues/256-drawing-design.md` (`npm run issues`), one at a time, with a recommended default each; section 12 lists them in the order to ask.

Marc's idea (2026-11-30): drawing as a thing to do and a skill. After each time you do it you see the final drawing, and they improve over time. Depending on skill you could put them on the fridge or frame them. Selling is a question to explore, not a requirement.

## 1. The design in twelve lines

1. **ART is a skill** (its first medium is drawing) with six levels, a row in `SKILLS` like the guitar and botany. It starts at level 1 the moment it ships and never counts old history (issue 253).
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

**Skills.** `SKILLS` (src/game/config.ts, line 1232) is a table of rows `{ id, name, accrues: { kind: "tasks", ids }, levels, epoch? }`; today the guitar (epoch 0, `legacyFrom` for its old counts) and botany (`epoch: 1`). A level is `{ id, more, name, line }`: `more` is how many further finished sessions the level asks for after the previous one (the first is 0), `name` and `line` are the plain words the skills page and the level-up toast show. The count is the sum of `stats.taskCounts` for the listed task ids, so nothing new needs counting. Progress is saved as `{ level, base, epoch? }` per skill (src/game/skills.ts: `settleSkill`, `settleSkills`, `mergeRecords`); a record from an older epoch is thrown away and the skill starts fresh. **A new skill row with no `legacyFrom` and no record starts at level 1 with the base at the count now** (skills.ts, the `else` branch of `settleSkill`; issue 253). So ART needs no migration and cannot start high.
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
5. If the fridge has a free place and ART is level 2 or more, the card's line may say **ON THE FRIDGE?** with E to say yes and Esc to leave it in the book. (Not a prompt that blocks anything.)

### 3.4 Calm rules

No score, no grade, no timer you can lose to, no "better than last time", no streak. A drawing is never compared with another. Phone: the whole thing is E and Esc (or the A and B buttons and a tap), the menu is the existing menu. Reduced motion: no reveal. Sound: optional and quiet; a pencil scratch is a stretch goal, not a requirement.

## 4. The drawings themselves

### 4.1 Generated, not stored

A drawing is `{ s, k, l }`: a **seed** (a whole number up to about four billion), a **subject** number (0 to 8 in the mock-ups) and the **skill level at the time** (1 to 6), plus (optionally) a counter `n` for the order made, and a **medium** `m` (section 8.1: 0 is drawing and is left out, so a drawing stays 36 bytes and a later painting or sculpture needs no change of shape). `draw(subject, seed, level)` returns a grid of palette keys, **the same grid every time**. Nothing but the three numbers is ever saved or synced, so a drawing cannot go missing on another device and holds no picture data (the rule in docs/ideas.md line 11).

Size on disk: `{"s":3735928559,"k":3,"l":4,"n":27}` is 36 bytes. A sketchbook of 12 is about 430 bytes; the whole record with hung places is under 1 KB (compare a made track of about 2 KB, docs/sync.md line 95).

Cost to draw: the mock-up page takes about **2 ms** to generate in Node (500 pages timed). A sketchbook of 12 is drawn once when opened.

### 4.2 The generator in this branch

`docs/drawing-mockups/drawing-gen.mjs` (about 450 lines, a throwaway: nothing imports it; run `node docs/drawing-mockups/drawing-gen.mjs` to write the pictures and run its checks). It builds a page from a few rules:

- **A seeded random number generator** (`rng`, mulberry32). The seed chooses the colours (a cat's fur, a mug's colour, a house's roof), the small shifts, and the "pen".
- **Shapes** are tests ("is this pixel inside an ellipse, a polygon, a stroke"), painted in order, each with an outline pixel where its edge is.
- **`LOOK`**, a six-row table, is the whole idea of skill (code line 72): how much the page *wobbles*, how far the picture is *shifted and shrunk off-centre*, how it is *filled*, and how much it *knows how to draw*.
- **Each subject** (cat, plant, mug, house, sun, face, fish, lamp, snake-lump) is a list of shapes and details, each added only at the level where the drawer would know how.
- **`check()`** draws 6,480 pages (9 subjects x 40 seeds x 6 levels x 3 sizes) and fails if any is not repeatable or has a pixel outside the 22 colours. It passes.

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

Plain objects only, no real people, brands, readable text or copyrighted characters: **cat, plant, mug, house, sun, face** (a made-up round face with hair, not a person), **fish** (the game has a goldfish), **lamp**, and the **snake**. Later: the room's own things (the record stand, the sofa, the window, the bookshelf) so a drawing can be "of here" (stage G). The seed makes every drawing different: the same subject at the same level looks different each time (picture 05).

**The snake with a lump** (subject 8, internal name `snake-lump`, picture 09). A snake that has had a big meal, drawn three ways as the drawer improves. **Levels 1 and 2: a hat.** A smooth dome with a tiny head at the right and a thin tail at the left; a wobbly one-pen outline at level 1, a flat colour at level 2 (the colour slips). **Levels 3 and 4: the cut-away.** The same dome, now a thin green skin round a pale grey elephant in profile, drawn on its own: a round back, a head with an eye, a big ear, a trunk hanging and curling at the ground, four separate legs and a stub of a tail; the snake's small head and thin tail stay outside the dome. Level 4 adds a floor. **Levels 5 and 6: the coil.** The snake is a short stack of three banded rings, its head turned toward a small grey elephant calf whose head and ear stick out of the top, with the tail trailing off along the ground; sky, ground and a shadow at 5, a border and shading at 6. The pictures use the idea only: they were drawn from scratch and no existing artwork was traced or copied. There is no text, no caption and no name beyond the plain subject name. **It is for the 32 x 24 page only**: at 16 x 12 (a frame) and 8 x 6 (the fridge) the elephant cannot be read (checked at 16 x 12 in a throwaway render), so the snake should not be offered for frames or the fridge, or only shown at 4x in a close-up; that is a stage A and D question, not decided. **Where it unlocks (decision d2 of issue 258; planner default recorded):** SNAKE is an ordinary subject at ART level 3, and about one snake in six, chosen by the seed, is the elephant one (the rest plain snakes), so it is a quiet discovery, never a thing to collect. Because the hat form is a picture of an earlier skill level, a plain snake and the elephant snake would both start at level 1; the 'hat' look at levels 1 and 2 is shown only when the seed picks the elephant snake. The mock-up always draws the elephant snake; the plain snake and the one-in-six choice are part of stage A (a seed test).

### 4.6 How many are kept, and throwing one away

**The sketchbook keeps the last 12** (default; decision recorded in this note, not asked). The 13th makes the oldest fall out without a message. A drawing that is on the fridge or in a frame is **kept regardless** (its record is stored with the place, section 7.3), so hanging something is also how you keep it. **Toss**: in the sketchbook look, a plain TOSS on the highlighted page (then it is gone); that is the only way to remove one besides the book rolling over. Never a pile to manage: no count is shown, there is no limit warning, the 12 is not mentioned in the game.

### 4.7 Two risks to settle before the port

- **The same drawing on every device.** The mock-up uses `Math.sin` to warp shapes. Browsers may differ in the last digit of a sine, which could flip a single pixel on another device (a drawing that is 99.9 percent the same). In the game use **integer noise or a lookup table** (no `Math.sin`) and a golden test that stores the grids of a few seeds. (Stage A includes it, and input validation: the mock-up clamps levels but throws on a fractional level, NaN or an unknown subject.)
- **Changing the generator later.** If the shapes change, old drawings would be re-drawn differently. So the generator is **frozen per version**: a drawing may carry `v` (default 1) and a new look ships as version 2 beside version 1, or changes only apply to new levels and subjects. Recommended default: freeze version 1 when stage B ships, and add new subjects and levels without touching the old ones (the same promise skills make: issue 253).

## 5. The mock-ups: what they show and what I saw

All in `docs/drawing-mockups/`, made by the generator, palette-only, no text. I looked at every picture at the sizes below. To look: open them in order.

- **`01-ladder-all-subjects-by-level-4x.png`**: nine subjects (rows) at levels 1 to 6 (columns), the last row the snake with a lump. The whole idea in one picture.
- **`02-cat-levels-1-to-6-8x.png`, `03-house-...`, `04-plant-...`, `09-snake-lump-levels-1-to-6-8x.png`**: one subject, levels 1 to 6, large. The last is the snake with the lump (section 4.5).
- **`05-six-seeds-cat-and-mug-levels-1-and-6-4x.png`**: six different seeds of a cat and a mug at level 1 and at level 6: no two alike.
- **`06-fridge-with-three-papers-8x.png`**: the real fridge sprite with three 8 x 6 papers and magnets on its door strip.
- **`06b-fridge-door-closeup-at-2x.png`**: the door as a close-up card (four 32 x 24 pages at 2x on the steel).
- **`07-framed-on-the-wall-4x.png`** and **`07b-page-and-its-16x12-twin-6x.png`**: five 20 x 16 frames with their 16 x 12 drawings, and each page beside its 16 x 12 twin.
- **`08-a-sketchbook-of-eight-4x.png`**: a sketchbook of eight drawings made at rising levels.

**What I saw (the author; the reviewer's look is recorded separately in the issue file).** Do they look like charming drawings? **Yes from level 3 up, and the early ones are charming in a different way.** The level 1 and 2 pages read as a child's pen scribble (a cat as a blue-pen loop with ears, a mug as a lopsided cup, a house as a tangle with a roof); the colour slipping outside the lines at level 2 is the most characterful thing in the set. From level 3 the cat, mug, house, sun, fish and lamp are clean little pictures; at 4 they stand on a floor; at 5 and 6 there is a sky, shadows, a halo round the lamp, a border. **Do they visibly improve across levels? Yes**, in every row of picture 01 each step is a step you can name (colour, neat lines, a ground, light, a border); the weakest step is 5 to 6, which is mostly a border and a checker dither that looks noisy on the plant, the house wall and the mug heart. **Flaws I see and did not fix:** level 1 of the sun and the plant is nearly unreadable (acceptable: "charmingly bad"); the made-up face looks hooded at levels 4 to 6 (hair drawn behind and around it; it would need a redesign before shipping); at level 3 the house's two windows and a door can read as a face (funny, but unintended); at 16 x 12 the plant and the face are weak and the house is a smudge (the cat, sun and fish are good), so a frame should probably show only drawings of those subjects or a plant with a simpler small form; at 8 x 6 on the fridge the papers read as colourful doodles, not as subjects, which is probably right for fridge art seen from across a room, and the close-up is where you read them. The room's own things are not drawn.

**The snake with a lump (issue 258; the author's look at `09-snake-lump-levels-1-to-6-8x.png` and the last row of picture 01; the reviewers' looks are in the issue file).** Four earlier versions did not work (an elephant with a snake's head stuck on, a thick snake with a lumpy hump that read as a dinosaur, a snake with a smooth bulge and a grey blob inside); the current one changes the picture with the level. What I see at 8x: **levels 1 and 2** are a smooth dome with a tiny dark head and a thin tail, a blue pen outline then a flat blue fill: it reads as a hat or a hill, which is the intended joke. **Levels 3 and 4** are a thin green skin round a pale grey elephant that I can see as an elephant: round back, head and eye, a tan ear, a trunk hanging down, four legs with gaps between them. The skin outline is broken in a few places and the snake's own head is tiny and green at level 3. **Levels 5 and 6** are a green stack of banded rings with a grey calf's head and ear sticking out of the top and a green hook turned toward it (at level 6 with a red tongue); at 6 the border and shading; it reads as a snake wrapped round something grey, and as an elephant calf only because of the ear and the eye. At 4x in the ladder row the elephant in levels 3 and 4 still reads; the coil at 5 and 6 reads as a green coil with a grey top. At 16 x 12 none of it reads. It is charming. What is off: the dome's skin outline is dotted, the snake's head is small and hard to see, and the coil's rings have heavy dark outlines.

## 6. Keeping them: the fridge

### 6.1 In the room: papers and magnets (8 x 6)

On the 7-pixel door strip: up to **three paper rectangles** (8 x 6, cream) each with the drawing at 8 x 6, and a magnet (a 2-pixel colour dot) above each (picture 06). At that size they read as bright doodles, which is what a fridge looks like from across a kitchen. They fit the strip's width (3 papers and gaps in 32 pixels) and nothing about the fridge's top (humidifier, basket, tote) changes. The strip is a few pixels of overlay on the existing sprite: no new fridge art is needed for the first build.

### 6.2 Looking closely: the door close-up

A new quiet task at the fridge, **Look at fridge door** (shown only once something is hung), opens a card in the Examine style: the door as steel with the hung drawings at 2x (picture 06b), E or Esc closes. It pays nothing and stores nothing. This is where you read what you drew.

### 6.3 Putting one on the fridge

A task at the fridge, **Hang a drawing** (offered when there is a drawing to hang and a place free or taken), opens a swap-style list (the `SwapDecor` pattern, src/game/activities/swap-decor.ts): the sketchbook's pages as thumbnails, pick one, pick a place (1, 2 or 3), and it goes on the door. The earlier one in that place goes back to the sketchbook (or is lost if it had already rolled out: say so plainly in decisions if Marc wants it never lost).

**The rule (decision d4): the fridge unlocks at ART level 2, and takes any drawing, including the level 1 ones.** Reason: fridge art is for the proud and the early, nobody grades it; the early scribbles are the best fridge art. Places: **one for now** (Marc, issue 262; a later fridge may have more).

**As built (issue 262, with Marc's changes of 2026-12-04).** The fridge is a drawing-only mechanism (6.4's second way): `works.hung` holds `place id -> { s, k, l, m?, v? }` in the same `works` field, and the papers are painted over the fridge sprite in `game.ts` (`paintPapers`, src/game/drawing/fridge.ts). **One place per fridge for now** (`fridge-1`, from ART 2; a later fridge may have more, like furniture, and the saved record already holds any place id). Hanging a drawing **takes it out of the sketchbook's list** while it hangs: the saved book is not edited (the page stays in `works.book`, hidden by `Sketchbook.list()` while its numbers match a hung place), so the sync's union of books is exactly what it was and nothing can come back or double; the hung place is the apartment's, the whole of the side played more recently. A drawing replaced or taken down is a page again, and is put back into the book if it had rolled out. The snake is not offered (page only, 4.5). Tasks: `hang-drawing` (hidden below ART 2; one card: look through the book, E hangs, T takes down, and the card says what the place holds) and `look-fridge-door` (hidden until something is hung); both pay nothing. HANG, TAKE DOWN and the sketchbook's TOSS are boxes for the touch layer only; on a desktop the note names the keys. Only the level line of ART 2 names the fridge (A PLACE ON THE FRIDGE.). Both fridge cards are drawn as the door seen from the front (`paintFridge`, activities/fridge-chrome.ts: grey steel edge, enamel panel, handle strip left, hinges right; a magnet on the picture).

### 6.4 The fridge is not a decor slot

A decor slot item is a fixed sprite of the slot's size (decor-data.ts line 39). A generated picture is not an item. So the fridge uses the decor system for **where** (a slot with an area and a name, so it appears in the THINGS and swap language) but the picture comes from the drawing record, painted as an overlay (like the goldfish). If that is too bent, the fridge can be a drawing-only mechanism with its own small draw hook. Either way the decor save is untouched.

## 7. Keeping them: frames

### 7.1 What a frame is

A **frame is an ordinary decor item** (kind `frame`, a few designs: wood, black, white) that arrives as a gift through the existing routes (a package on an occasion list, issue 209; an ad in the encounter ladder), like the plants and the trinkets. This follows the "frame arrives as a gift item" rule of docs/ideas.md line 10 and means frames are never a menu option and never required. Frames appear in THINGS like everything else.

### 7.2 Where, and at what size

The wall art slots are 32 x 16 (`art-table`, `art-desk`) and 48 x 16 (`art-bed`); a frame 20 x 16 (1 px ink, 1 px wood, a 16 x 12 window) fits inside one with room to stand beside a second frame (picture 07). Two ways to use that: (a) frames join the wall slots with a new `frame` kind that fits the 32 x 16 slots in place of a painting (a frame replaces a painting; the painting goes back to the inventory, like the other swaps), and a slot shows one or two frames; (b) wait for the wall shelf (issue 169, not built) and use its 16 x 16 slots for small standing frames with a 12 x 9 window. Recommended: (a), because every part of it exists today.

### 7.3 Which drawing is in which frame, and what the save holds

Each place holds a **self-contained record**: `{ s, k, l }` copied from the sketchbook (not a reference to it). So a drawing in a frame does not need the sketchbook, cannot dangle if the page rolls out or is tossed, and never leaves an "empty frame" the way a deleted photo would. The record lives in a new optional save field, `works: { book: Mark[], hung: Record<placeId, Mark> }` (named `works`, not `drawings`, so painting and sculpting need no rename; the wall-art decor kind is already called `art`), read tolerantly (junk dropped, capped, left out when empty, like `cuttings`).

- **The sketchbook** merges across devices as a union of marks (by the triple), capped at the newest 12 by `n`. **The hung places** are part of the *world group*: they come whole from the device with the newest real play (docs/sync.md line 46), the same as `decor.placed`, and the placement repair ("a placed slot whose item is not owned is dropped") also drops a hung drawing whose frame is not owned. A frame you do not own on one device never shows a drawing.
- **Reset** (the existing reset) clears `works` with the rest. The skill record resets as the other skills do.

### 7.4 The rule for what a frame takes

**A frame takes a drawing made at ART level 4 or later (decision d4; "drawing level" in that decision now means ART level).** It is the drawing's own level that counts, not your level now, so once you are level 6 the old level-2 drawing is still a fridge drawing and stays beautiful as one. The reason: the fridge is for everything, the wall is for the ones that look finished (a ground at 4, a sky at 5). An unframable drawing is never refused with a message: the framing list simply does not show it.

## 8. The skill: ART

**The name: ART** (Marc's answer to d7 of issue 256, 2026-11-30). It starts as drawing, and painting and perhaps sculpting may come later under the same name. The skills page shows `ART  1/6` once you have drawn once (the earlier alternatives were DRAWING, SKETCHING, DOODLING and PENCIL).

**Six levels like the others.** Increments (the `more` field): **0, 3, 5, 8, 12, 18**, so the levels arrive after 3, 8, 16, 28 and 46 drawings. Botany is 4, 6, 10, 15, 20; guitar the same shape. A draw takes six seconds, so level 2 comes in about a minute of play and level 6 in about five; Marc can slow it (these are the numbers in one place, the table row, like the others). **Starting level: 1, from the moment it ships** (issue 253; the skills page lists it after the first drawing).

**How levels are earned, as built (issues 260 and 272; this supersedes the six levels, the increments and the per-level subject unlocks below).** ART has ten levels on six looks, paired: levels 1 and 2 share look 1, 3 and 4 look 2, 5 and 6 look 3, 7 and 8 look 4, level 9 look 5, level 10 look 6. **All nine subjects are available from level 1** (Marc: no subject is locked behind a level; what unlocks are the fridge, frames, paint by numbers, painting and sculpting, and the drawings improve on their own). **The two levels of a pair share ONE pool of the nine**: the Draw list offers only the subjects not yet drawn in the pair, so every subject is seen once per pair. The earlier level asks for the smaller half (4), the later for the rest (5); levels 9 and 10 each ask the whole pool (9) with a fresh list. The asks are 4, 5, 4, 5, 4, 5, 4, 5, 9: **45 drawings to level 10**. If a merge of two devices leaves nothing to offer, the whole list is offered again. The record of what the pair drew is `works.here = { l, k }` where `l` is the pool's key (`poolKey` in src/game/art-skill.ts: the later level of the pair, 9 and 10 their own) and `k` the subject numbers; it merges by the higher key, then the union, and an older key reads as empty, so nothing is reset by hand. **Level words (issue 272 d4, d5):** the look improves silently and a level's line may only name an unlock that is built. None is built yet, so every line is empty (the toast is just `ART n/10`, the skills footer is blank) and the names are neutral; the fridge (262), frames (263) and paint by numbers (268) each add a line to the level that unlocks theirs.

| Level | Name (the page) | Line (page footer and the toast) | What it adds |
|---|---|---|---|
| 1 | ONE PEN, ONE PAGE | THE DRAWINGS ARE ONE COLOUR. | Subjects: SUN, MUG, PLANT |
| 2 | NEARLY INSIDE THE LINES | THE DRAWINGS HAVE COLOUR. THE FRIDGE TAKES THEM. | the fridge (1 place); subject: HOUSE |
| 3 | NEAT, ON PURPOSE | THE DRAWINGS HAVE NEAT LINES. | subjects: CAT, FISH, SNAKE |
| 4 | A FLOOR TO STAND ON | THE DRAWINGS HAVE A GROUND. FRAMES TAKE THEM. | frames; the fridge's 2nd place; subjects: LAMP, FACE |
| 5 | KNOWS WHERE THE LIGHT IS | THE DRAWINGS HAVE SHADOWS AND SKY. | the room's own things as subjects |
| 6 | SIGNS IT WITH A SQUIGGLE | THE DRAWINGS HAVE A BORDER. | the fridge's 3rd place; a bigger page (idea, section 11) |

Voice: the game's plain, deadpan capitals, as the guitar's and botany's levels (config.ts lines 1082 and 1221). The toast shows `ART n/6` and the level's line (`levelUpToast`); a line over about 42 characters may not fit the toast: they are written short, and **I have not measured them against the toast width** (listed as unverified). These lines talk about the drawings because drawing is all there is at first; when a second medium ships, the lines of the levels that unlock it are reworded in the same commit (a text change, not an epoch bump).

A level changes only what you can make, how it looks and where it can hang. Nothing is ever required, nothing is lost, no points change.

### 8.1 What 'a medium' means, and how the model leaves room (issue 258)

**What it is.** A medium is a kind of making with its own task and its own generator (drawing: shapes and lines; painting: dabs of colour; sculpting: small modelled shapes), under one skill.

**The two ways to model it, and the recommendation (decision d1 of issue 258).**

| | One ART skill, one set of levels; later levels unlock new tasks (like botany) | A level track for each medium |
|---|---|---|
| How it works | `SKILLS` has one `art` row. Its `accrues.ids` lists the finished sessions that count (`draw` now; `paint` and `sculpt` later). Levels unlock tasks the way botany's `unlocks` does: a task carries `skill: { id: "art", level }` and is not offered until then (interactable.ts line 73) | Three skill rows (drawing, painting, sculpting), each with its own six levels, or one skill with sub-records |
| For | Nothing to rebuild: the existing row, page, toast and save record all fit. One number on the skills page. A new medium is a new task plus a generator. Doing any art moves the one number up | Each medium has its own pace |
| Against | A player who only paints gets levels from painting, so the level lines must not talk only about drawings once painting exists (a wording change at that time) | The skills page and the toast would need to show sub-skills (new UI); three levels to keep in step; a lot for a quiet game |

**Recommended: one ART skill, one set of levels.** A medium is then not a field of the skill but **a task the skill's levels unlock**, exactly as botany unlocks the mist at level 2 and the cutting at level 4. Proposed unlock levels (only proposals, none is built): **Paint at ART level 4** (you have drawn about 16 times, so you know shapes and ground before you dab colour) and **Sculpt at level 6** (the last and biggest thing, as botany's repotting is). Drawing is there from level 1.

**How the levels are shared.** All mediums add to one count, so every finished sketch, painting or sculpture is a session towards the next level, and the level a work is made at is the shared level (`l`). A painting made at level 4 looks like the level 4 look of painting, not like a first drawing: each generator has its own `LOOK` table (section 4.2), indexed by that shared level.

**What a later medium needs.** (a) A task with `skill: { id: "art", level }` and its id added to `accrues.ids`; this lowers no one's level, since a level is a count of sessions and the count only goes up. (b) A generator `make(medium, subject, seed, level, size)` that is deterministic and palette-only, like `draw`. (c) A place to keep the work: paintings use the same page record and the same fridge and frames; a sculpture is a small thing for a shelf or the desk corner (`trinket-desk`, 16 x 16, decor-data.ts), so it needs the wall shelf of issue 169 or that corner, and its own way of being shown (section 11). (d) Subjects per medium, so the subject number `k` is read per medium.

**What the first build must do so the later ones fit without rework** (cheap now, costly to retrofit):
1. The mark carries a medium: `{ s, k, l, n?, m? }`, with `m` left out for drawing, so old and new records read the same.
2. The generator's entry point takes the medium: `make(medium, subject, seed, level, size)`, with drawing the only medium that exists. Stage A builds it that way and a test checks that an unknown medium is rejected.
3. The save field is `works` (section 7.3), not `drawings`. The sketchbook is the drawing medium's book; in the code it is `works.book`, so a studio or portfolio later is a look at the same list grouped by medium, not a new store.
4. The skill row is called `art` and its task `draw`; the level names and lines live in the one table so they can be reworded without a migration (a wording change is not a rule change, so no epoch bump).
5. Nothing else in the first build says 'drawing' in the skill, the save or the toast, other than the level lines and the task's own name.

The save stays small: a painting or a sculpture is the same few numbers.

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
| B | The ART skill and the Draw task at the table | L | A | **Marc can draw, see each drawing, and the skill levels up.** The idea is complete. The sketchbook holds 12 |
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
Scope: port docs/drawing-mockups/drawing-gen.mjs to src/game/drawing/ as TypeScript: draw(subject, seed, level, size), no Math.sin (integer noise or a table), a version number, nine subjects (the snake with its one-in-six lump chosen by the seed), a medium in the entry point (`make(medium, ...)`, drawing the only one), three sizes; a golden test of a few seeds; tests for repeatability, palette-only and "every level adds something"; the optional `works` save field (`works: { book }`, marks {s,k,l,n,m?} capped at 12, tolerant load, sync merge as a union, left out when empty); a dev-only sample page. No task, no skill, no UI.
```

```
Title: ART skill and the Draw task at the dining table (stage B)
Summary: A calm Draw task at the table: choose what to draw, watch it appear, see the finished drawing; a six-level ART skill whose first medium is drawing.
Size: L
Depends on: Drawing generator and the sketchbook store
Scope: an `art` row in SKILLS named ART, counting the `draw` task (so later `paint` and `sculpt` tasks can be added to the same ids, section 8.1; epoch 0, no legacyFrom, more 0,3,5,8,12,18), six level names and lines (section 8), the `draw` task at the table (menu of subjects by level, a six-second reveal, reduced motion shows the finished page, a result card in the Examine style at 4x), the drawing recorded in the sketchbook at the level at the time, the level-up toast and the skills page working through the existing code, copy for the text review, tests (skills start at level 1 on a save with history; the reveal; reduced motion; phone and keyboard).
```

```
Title: Look through the sketchbook (stage C)
Summary: A quiet look at the table through the last twelve drawings, with a way to throw one away.
Size: M
Depends on: ART skill and the Draw task
Scope: a Look at the sketchbook task and a card with a left and right browse and TOSS; no pause page, no counts.
```

```
Title: Drawings on the fridge (stage D)
Summary: Hang up to three drawings on the fridge door from ART level 2, and look closely at the door.
Size: M
Depends on: ART skill and the Draw task
Scope: the fridge door papers and magnets painted over the fridge sprite (8 x 6, section 6.1), the Hang a drawing swap-style task, the Look at fridge door close-up (2x), places 1 at level 2, 2 at level 4, 3 at level 6, the `works.hung` field and its sync (world group).
```

```
Title: Frames for drawings (stage E)
Summary: A frame item that arrives as a gift and holds a drawing you made at ART level 4 or later.
Size: L
Depends on: ART skill and the Draw task
Scope: a `frame` item kind and two or three frame designs (20 x 16, 16 x 12 window), arrival through an occasion list or the encounter ladder, a wall-slot rule (a frame replaces a painting), the Frame a drawing task, the 16 x 12 render in the window, the THINGS entry, the placed-and-owned repair.
```

```
Title: Give a drawing as a gift (stage F, only if Marc wants it)
Summary: Send a drawing to someone at an occasion, as a plain line.
Size: S
Depends on: ART skill and the Draw task; 209
```

```
Title: More to draw: the room's own things and a bigger page (stage G)
Summary: Subjects drawn from the apartment and a larger page at ART level 6.
Size: M
Depends on: ART skill and the Draw task
```

## 11. Later: other mediums, and ideas

None of this is in the build stages above. The sizes are guesses for planning, for after stage B ships and only if Marc wants them.

- **Painting (size M; an ART level 4 unlock, proposed).** A second generator, `make("paint", ...)`: the same 32 x 24 page, built from larger overlapping dabs of two or three palette colours with no outline, bigger and blobbier at low level, layered and lit at high level. The task reuses the Draw activity (menu, reveal, card) with its own subject list. Keeping, the fridge and frames are unchanged, because a painting is the same page record with `m: 1`. Needs: the generator and its golden test, a task row with its unlock, and reworded level lines.
- **Sculpting (size L; an ART level 6 unlock, proposed).** Small modelled shapes for a shelf or a desk: a 16 x 16 piece drawn with fake lighting on rounded forms (a lit side, a dithered shadow side), like a little lump of clay or carved wood. It does not fit the page model, so it needs: the generator, a place to show it (the desk corner `trinket-desk`, or the wall shelf of issue 169, which is still todo, so this waits for it), a card in the Examine style at 3x, and its own record (still a few numbers, `m: 2`). Honest warning: this is the one that costs real work and may not be worth it.
- **A studio or portfolio (size S, after painting).** The sketchbook look grouped by medium; no new store (section 8.1, step 3).

Other ideas: a bigger page (48 x 36) at level 6; a pencil sound; a drawing as the pause-screen wallpaper; a drawing "seen" in a random encounter; a signature squiggle (never letters).

## 12. Open decisions, in the order to ask Marc

All are in `issues/256-drawing-design.md` with a recommended default. One at a time:

1. **Do the sample drawings feel right?** Look at the pictures (section 5, the first is `01-ladder-all-subjects-by-level-4x.png`). Recommended: yes, with the face and the 16 x 12 plant to redo in stage A.
2. **What does the player do?** A calm draw-in with one choice, or timed like the journal, or an arrow mini-game. Recommended: the calm draw-in with a subject menu.
3. **Where?** The dining table (recommended), the desk or the sofa.
4. **Which drawings can be displayed?** Fridge from level 2 for any drawing; a frame for a drawing made at level 4 or later. Recommended as written.
5. **Where do frames come from?** A gift item (recommended) or a free unlock at level 4.
6. **Selling and giving?** None now (recommended); a gift later; a small points sale; a shop.
7. **The skill's name?** Answered by Marc: **ART** (d7 of issue 256). Two new questions from issue 258 are asked in `issues/258-art-skill-design-revision.md`: **d1** how ART works with more than one medium (recommended: one skill and one set of levels, with later mediums as tasks its levels unlock, section 8.1) and **d2** where the snake with the lump unlocks (recommended: SNAKE from level 3, about one snake in six has the lump, section 4.5). Decisions 2 to 6 above are still Marc's and unchanged; where d4 says 'drawing level' it now means ART level.

Defaults I took without asking (change them in the issue if Marc disagrees): the sketchbook keeps 12; the generator is frozen per version; points and mood like the journal; the first fridge has one place (changed by Marc in issue 262).

## 13. What is unverified

- **Nothing was run in the game or in a browser**: the generator is a Node script and the pictures were viewed as PNGs on this machine. How the six-second reveal feels, whether the card at 4x sits well in the 148 px field, the phone layout, and reduced motion in a real OS are untested.
- **The level names and lines were not measured** against the skills page row or the toast width in the game's 5 x 7 font.
- **`Math.sin` agreement across browsers** was not tested (there is one JavaScript engine here); section 4.7 is the plan.
- **16 x 12 and 8 x 6 renders** were looked at in the room-like mock-ups only, not placed in the real kitchen or wall; the 7-pixel door strip is measured from `art/src/fridge.sprite` and the kitchen map, not from a screenshot of the game.
- **The room's own things** (stage G) are not drawn.
- **The snake with a lump** was looked at as PNGs at 8x and 4x, and at 16 x 12 in a throwaway render where the elephant does not read; 8 x 6 and placement in a frame or the fridge were not looked at (the checker only confirms those sizes draw and stay palette-only). The plain snake and the one-in-six choice are not in the mock-up. Painting and sculpting are described, not tried: their looks, sizes and unlock levels are proposals.
