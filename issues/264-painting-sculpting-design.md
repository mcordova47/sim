---
id: "264"
title: "Design: painting and sculpting in the ART skill"
short: "Painting and sculpting design"
status: done
owner: marc + claude
depends_on: ["233", "258"]
summary: "Design the interactive painting task (the pixel art tool in the game) and sculpting, with the keeping rule, paint by numbers and scale-down."
kind: design
changelog: none
unverified:
  - "Nothing was seen in the game or a browser: the 320x192 and 224x208 layouts are measured on paper from the Examine card, not tried."
  - "The feel of the controls (E for pen down and up, Z and C for colours, key repeat, Space to fill) and of tap-per-pixel on a phone; only E and Escape were checked in the key map."
  - "The large mock-up pictures are procedural stand-ins, cleaner than a player's wobbly dabs, so the real reduction quality is unknown and probably worse."
  - "That a registered run-time canvas can go through every sprite drawing path, and that a trinket-kind ephemeral item needs no engine change beyond issue 236, is assumed from reading the code."
  - "How often the progress group saves and syncs while an easel page changes, and a worst-case document against the 128 KB server cap, were not run."
  - "The three new level lines were not measured against the toast width (37, 32 and 34 characters; the toast box is config toastWidth 150)."
  - "Review 2026-12-01: nothing was seen in a browser or the game by the reviewer either; the feel of the controls and touch, how real hand-painted pictures reduce, whether a run-time sprite can pass every draw path, and save frequency are still untried."
  - "Review round 2 2026-12-01: still unseen in a browser: the feel of the controls and touch, how hand-painted pictures reduce (the mock-up pictures are procedural), run-time sprite registration through every draw path, the save and sync frequency of an easel page, and the toast width of the three level lines (37, 32, 34 characters against toastWidth 150)."
decisions:
  - id: d1
    who: marc
    q: "Where is a free painting kept?"
    options:
      - "in a frame only (the fridge keeps drawings and paint-by-numbers pictures, which are seeds)"
      - "in a frame or on the fridge (3 more bitmaps; the 8x6 version is only a colour chip)"
    recommendation: "in a frame only (the fridge keeps drawings and paint-by-numbers pictures, which are seeds)"
    status: answered
    answer: "in a frame only (the fridge keeps drawings and paint-by-numbers pictures, which are seeds)"
    by: marc
    on: 2026-12-01
  - id: d2
    who: marc
    q: "The finishing card: how does letting a piece go work?"
    options:
      - "starts on KEEP PAINTING; FRAME IT or LET IT GO; then TAKE IT BACK until you leave, no timer"
      - "ask 'let it go?' first, no take-it-back"
    recommendation: "starts on KEEP PAINTING; FRAME IT or LET IT GO; then TAKE IT BACK until you leave, no timer"
    status: answered
    answer: "starts on KEEP PAINTING; FRAME IT or LET IT GO; then TAKE IT BACK until you leave, no timer"
    by: marc
    on: 2026-12-01
  - id: d3
    who: marc
    q: "At which ART levels do paint by numbers, painting and sculpting unlock?"
    options:
      - "3, 4 and 5 (painting with frames at 4; sculpting where the light matters)"
      - "3, 4 and 6 (the drawing note's sculpting level)"
      - "other levels"
    recommendation: "3, 4 and 5 (painting with frames at 4; sculpting where the light matters)"
    status: dropped
    note: "Replaced by d13: Marc asked for empty levels between the unlocks, which needs more than six levels."
    by: marc
    on: 2026-12-01
  - id: d4
    who: marc
    q: "How big is the working page?"
    options:
      - "painting 48x36 and sculpture 48x48 (1,440 and 1,920 characters saved)"
      - "32x24 and 32x32 (bigger pixels, a rougher reduction, fewer bytes)"
    recommendation: "painting 48x36 and sculpture 48x48 (1,440 and 1,920 characters saved)"
    status: answered
    answer: "painting 48x36 and sculpture 48x48 (1,440 and 1,920 characters saved)"
    by: marc
    on: 2026-12-01
  - id: d5
    who: marc
    q: "Is an unfinished page kept on an easel (saved and synced), one per medium?"
    options:
      - "yes, one easel page for painting and one for sculpting"
      - "no, leaving loses it"
    recommendation: "yes, one easel page for painting and one for sculpting"
    status: answered
    answer: "yes, one easel page for painting and one for sculpting"
    by: marc
    on: 2026-12-01
  - id: d6
    who: marc
    q: "When two devices disagree about kept pieces, who wins?"
    options:
      - "the newer-played side wins whole, never a union (as the cuttings)"
      - "the newest piece per frame or spot"
    recommendation: "the newer-played side wins whole, never a union (as the cuttings)"
    status: answered
    answer: "the newer-played side wins whole, never a union (as the cuttings)"
    by: marc
    on: 2026-12-01
  - id: d7
    who: marc
    q: "How many colours does painting start with?"
    options:
      - "12 at ART 4, 18 at 5, all 22 at 6"
      - "all 22 from the start"
    recommendation: "12 at ART 4, 18 at 5, all 22 at 6"
    status: answered
    answer: "12 at ART 4, 18 at 5, all 22 at 6"
    by: marc
    on: 2026-12-01
  - id: d8
    who: marc
    q: "How do the numbers of paint by numbers show?"
    options:
      - "a digit in each region, and you may change what a number means (your colours)"
      - "only the number of the region under the cursor, no digits on the page"
    recommendation: "a digit in each region, and you may change what a number means (your colours)"
    status: answered
    answer: "a digit in each region, and you may change what a number means (your colours)"
    by: marc
    on: 2026-12-01
  - id: d9
    who: marc
    q: "Where can a sculpture stand at first?"
    options:
      - "the desk corner and the two window sills; the wall shelf later"
      - "wait for the wall shelf (issue 169)"
    recommendation: "the desk corner and the two window sills; the wall shelf later"
    status: answered
    answer: "the desk corner and the two window sills; the wall shelf later"
    by: marc
    on: 2026-12-01
  - id: d10
    who: marc
    q: "May the player touch up the small version of a made piece?"
    options:
      - "yes, in a later stage (a tidy page for the little one)"
      - "yes, in the first build"
      - "never, the game's reduction is final"
    recommendation: "yes, in a later stage (a tidy page for the little one)"
    status: answered
    answer: "let's say no, for now, reconsider if anything looks bad"
    by: marc
    on: 2026-12-01
  - id: d11
    who: marc
    q: "Does sculpting get a LIGHT button (lit top left, dithered shadow side)?"
    options:
      - "yes, as one undo step, tuned by eye"
      - "no, shade by hand"
    recommendation: "yes, as one undo step, tuned by eye"
    status: answered
    answer: "yes, as one undo step, tuned by eye"
    by: marc
    on: 2026-12-01
  - id: d12
    who: marc
    q: "In what order do we build it?"
    options:
      - "pixel canvas, scale-down, run-time pictures, then paint by numbers, painting, sculpting"
      - "a different order"
    recommendation: "pixel canvas, scale-down, run-time pictures, then paint by numbers, painting, sculpting"
    status: answered
    answer: "pixel canvas, scale-down, run-time pictures, then paint by numbers, painting, sculpting"
    by: marc
    on: 2026-12-01
  - id: d13
    who: marc
    q: "How many ART levels, and which ones unlock something? Marc wants quiet levels between unlocks so progress is felt without everything arriving at once."
    options:
      - "10 levels: 2 fridge, 3 snake, 4 frames, 6 paint by numbers, 8 painting, 10 sculpting; levels 5, 7 and 9 unlock nothing and only make drawings look better"
      - "8 levels: 2 fridge, 3 snake, 4 frames, 5 paint by numbers, 7 painting, 8 sculpting; only 6 is quiet"
      - "other"
    recommendation: "10 levels: 2 fridge, 3 snake, 4 frames, 6 paint by numbers, 8 painting, 10 sculpting; levels 5, 7 and 9 unlock nothing and only make drawings look better"
    status: answered
    answer: "10 levels: 2 fridge, 4 frames, 6 paint by numbers, 8 painting, 10 sculpting; levels 3, 5, 7 and 9 unlock nothing and only make drawings look better (the snake is now there from level 1, see 260 d1)"
    by: marc
    on: 2026-12-01
needs: []
---

## Goal
Marc (2026-12-01) asked to design the painting and sculpting features and file the issues. His ideas are in docs/ideas.md ('Painting as the interactive pixel art tool', 'Sculpting with the same tool: trinket-like sculptures'): the painting task is the pixel art tool we are building (issues 233 and 241 to 244) brought into the game, as a more interactive thing at a later ART level; sculpting creates trinket-like sculptures through the same tool; PAINT BY NUMBERS is an earlier unlock (a generated picture as numbered regions you fill in); both can be drawn larger and scaled down automatically so Examine shows the full close-up; player-made pictures SYNC across devices (they are not photographs: the framed picture's pixels must exist on every device); and the keeping rule: you decide at creation whether to frame (or place) a piece, otherwise it is destroyed, and a second one replaces the first (like the ephemeral cuttings of issue 236), which also bounds the saved bitmaps. Builds on the ART skill plan: docs/drawing-design.md (the later mediums, section 11; one skill, later levels unlock mediums as tasks, like botany's mist and cutting), issues 259 to 263 and the drawing generator.

## Acceptance criteria
- A design note, docs/painting-sculpting-design.md, self-contained (Marc sometimes works without Claude), covering: (1) what exists to build on, with file references: the pixel art tool research and converter (docs/pixel-art-tool-research.md, scripts/sprite-tool.mjs, the palette files), the drawing design and generator (docs/drawing-design.md, docs/drawing-mockups/), the ART skill rows and unlock pattern (src/game/skills.ts, botany's tasks with `skill: { id, level }`), the Examine close-up card (48x48 at 3x, `<sprite>-close`), the trinket policy (art at most 10x8 in a 16x16 cell, foot on row 12), the ephemeral items of issue 236 (`Decor.hold`, `cuttings`, merge rules), the sync document and its size limits (SYNC.maxChars, tracks), the decor save, frames of issue 263; (2) the interactive painting activity inside the game: the controls on keyboard and touch (a cursor moved with arrows, a palette picker, place and erase, undo), the page size (a larger working page such as 48x48 or 48x36 scaled down to 16x12 and 8x6 for frames and the fridge), the palette (the 22 colours, a few at low level and more with levels), the screen layout at 320x192 and the phone layout, reduced motion, how it ends (a gentle finishing card with the keeping choice: FRAME IT?), no pressure; the key-mashing protection (issues 212 and 257: is it a mashing activity?); (3) paint by numbers as an earlier unlock: how numbered regions are derived from a generated drawing, how you fill them, what 'finished' means without grading, whether the player's own colour choices are kept; (4) the scale-down rule (averaging to the nearest palette colour with an outline pass; a mock-up: render at least six sample large pictures scaled to 16x12 and 8x6 as images in docs/painting-mockups/ with a throwaway script so Marc can see whether the down-scaled versions read; the large pictures can be generated or hand-written pixel arrays), and whether the player may touch up the small version; (5) sculpting through the same tool: the working size and how the trinket-size sprite (16x16 cell, foot on row 12, art at most 10x8) is made from the large piece automatically, the lit-side and shadow shading help, where a sculpture stands (the desk corner, the wall shelf of issue 169 if it exists, the window sills of issue 235), what it is as an item (a new decor kind holding a bitmap; how it replaces the earlier one), the Examine card for your own piece; (6) the keeping rule and the save: one bitmap per frame or spot, the paletted encoding and the byte size (compute it exactly: 48x48 at 5 bits, maybe run-length or 4-bit packing), the sync merge for bitmaps (which side wins: the newer-played side like equipped outfits, as for the cuttings; never a union), old saves, and what 'destroyed' looks like in a quiet-collecting game (nothing required, a clear but gentle choice, an undo moment so nobody loses a picture by a stray key); (7) unlock levels in the ART skill for paint by numbers, painting and sculpting (propose levels against the six-level table of the drawing design), plain level lines, and level-up toast wording; (8) a staged build plan with sizes and ready-to-paste issues (title, summary, size, dependency; stage 1 should be the in-game pixel canvas as pure code with tests, which is also the code the dev-only sprite editor of issue 242 needs: say how to share it), and open decisions with a recommended default each (in the issue file with `npm run issues -- ask`, not in chat), and a short list of what to ask Marc first.
- No game code changes. The mock-up images and a throwaway script (committed under docs/painting-mockups/) are welcome; palette only, no readable text. The viewing requirement is critical (earlier art rounds were rejected for not looking): the agent and a fresh reviewer must each LOOK at the rendered mock-ups with the Read tool and say plainly whether the down-scaled versions read. A fresh reviewer also checks the claims about the code against the code and every constraint. Standard checks pass (`npm run issues:check -- --validate`).

## Progress log
- 2026-12-01 (planner): filed on main from Marc's request and started.
- 2026-12-01 (claude): started in worktree ~/Dev/repos/mcordova47/sim-worktrees/264-painting-sculpting. Plan: read the ideas, drawing design, pixel art research, 236, window sill, trinket display, skills and sync code; write docs/painting-sculpting-design.md; a throwaway script (docs/painting-mockups/painting-mockups.mjs) renders large pictures and their down-scaled versions with three rules, sculptures to trinket cells, a shading help and paint by numbers; look at every image with the Read tool; file the decisions here.
- 2026-12-01 (claude): done, in review. Files: docs/painting-sculpting-design.md, docs/painting-mockups/ (script and ten PNGs), this file (twelve decisions d1 to d12, unverified, a need). No game code changed. What I saw (viewed with the Read tool): the large pictures read; a mean-colour reduction is mush (rejected); a vote reads at 16x12 for broad scenes (hills, boat, flowers, house); 8x6 does NOT read as the same picture (colour chip only), so the default keeps paintings to frames; sculptures reduce to a trinket cell that reads for a bold silhouette (the sprout) and poorly for detail (the cat), so a live preview and a later touch-up are proposed; the shading help is rough; paint by numbers works for a fish and a house, not the cat. Findings from the code that shape the design: sprites load only from PNG files (a run-time hook is needed), no pointer drag exists, a new ART unlock stays in the one count, the sync merge takes the newer-played side whole. Fixed during the work: the still-life window looked like a currency sign and was redrawn.
- 2026-12-01 (reviewer, fresh agent): Review. Verdict: CHANGES NEEDED (small, all fixable in the note; the design is sound overall). Checks that passed: `git diff main --stat` shows only docs/ and this file (no src, no art, no flashcards, no reference-photos named); `npm run issues:check -- --validate` passes (299 valid; the only warning for this file is the 140 character summary, a warning); `node docs/painting-mockups/painting-mockups.mjs` run in a scratch copy prints its check line and all ten PNGs are byte-identical to the committed ones (deterministic); sizes recomputed by me: 48x36 at 5 bits = 8,640 bits = 1,080 bytes = 1,440 base64 characters; 48x48 = 1,440 bytes = 1,920; 16x12 = 120 bytes = 160; 16x16 = 160 bytes = 216 (padded); 3x1,440 + 3x1,920 + 1,440 + 1,920 = 13,440 (10.3 percent of 128 KB; with the touch-ups about 11 percent); level lines are 37, 32 and 34 characters as stated.
  What I saw (viewed every PNG with the Read tool). 01: six large pictures read clearly (sunset hills with a tree and sun, a mug and pear by a window, a sailboat on dotted sea, a night house with crescent moon and stars, flowers in a teal vase, a cat). 02 and 03: at 16x12 the hills (bands, sun, tree) and the boat (white sail, brown hull, yellow sun bar) read; the flowers are colour blobs over a teal vase and only read because the large one is beside them; the mug and pear are a teal block and a green block; the night window loses its moon: it is a yellow L-shaped block, not a moon (the note calls the moon recognisable: overclaim); the cat is a grey figure with two pink ears. At 8x6 only the hills (colour bands) survive; the boat is a white and tan smear, the night picture is a dark smear, the cat is a grey block: it does not read, so the note's decision to keep paintings to frames is right. 03b and the 16x12 cat and house show stray tan pixels in the top corners (the generated picture has a tan border that the vote half-keeps), which the note does not mention. 04 and 04b: the mean rule is clearly mud (grey fog, ghost outlines); the vote and the weighted vote are clean; the weighted vote is paler and loses the mug edge, as the note says; at 8x6 the three rules are all colour chips. 05: six framed 16x12 pictures at 3x look like small paintings (sunset, boat, flowers best, night window a dark lump); the 8x6 chips below are tiny coloured rectangles with no subject. 06: the owl trinket cell is a brown body with two ears and two eyes (reads only knowing it is an owl), the cat is a grey lump with one ear (does not read as a cat), the sprout in its pot reads well; on the shelf at 3x they read as small made things, the sprout the best. 07: after the shading help the owl gets a pale top-left and a dithered dark right side, the cat a blue-grey dithered underside and a jagged light edge, the pot a rim and dither; the sprout leaves get a harsh yellow top, the owl's right eye gets a grey-blue patch: rough, matches what the note says. 08: the numbered pages are pale boards with slate region borders and tiny single-digit numbers (hard to read at 1x in this sheet, 1 to 4 for the cat, up to 7 for the house, 1 to 3 for the fish); the fish and house finish as clear pictures (purple and pink fish; red-roof grey house, brown door), the cat finishes as a grey and blue-ish blob with lost ears and eyes. The note's description of these matches what I see except the moon (above) and the corner pixels.
  Code claims checked: SKILLS config.ts 1232, BOTANY_SKILL 1208, Interactable.skill interactable.ts 73, decor needs decor-data.ts 107, trinket-desk decor-data.ts 196, Decor.hold decor.ts 434 and cuttings 27 to 29 and 668 to 716, merge.ts ephemeral set line 120 (used at line 141), cuttingsField 185, worldText 217, SYNC.maxChars config.ts 2062, maxTracks 2064, CLOSE_SIZE and CLOSE_SCALE examine.ts 17 and 18, closeUp 27, controls INTERACT and CANCEL lines 10 and 11, activity.ts mashesKeys 131, holdsClock 138, strayKeys 127, tapTargets 164, game.ts Escape lifts the gate near 797, docs/sync.md 66 (backup) and 95 (128 KB), the trinket policy (cols 3 to 12, rows 5 to 12, foot row 12), the drawing-design ART table (increments 0,3,5,8,12,18; frames and fridge levels) are all right. sprites.ts really only loads PNG files through `Image` (`loadOne`; no register). Plans 242 to 244 and 259 to 263 and 169 are todo as stated.
  Changes needed (checklist for the author):
  - [x] Q and W keys: `KeyW` is the game's move-up key (src/input/controls.ts line 5, so `controls.dir` is "up" whenever W is pressed). The note's colour stepping on Q and W would also move the cursor up. Pick other keys (or say the activity must ignore `dir` for W) and mark the key plan as needing a collision check against every bound key (A, S, D, W, E, X, Escape, M for mute if it applies). The note only checked E and Escape.
  - [x] Frame keying differs from issue 263 without saying so: drawing-design section 7.3 keeps hung drawings keyed by place id (`hung: Record<placeId, Mark>`, repair drops one whose frame is not owned), and issue 263 puts frames in wall slots; the note keys paintings by frame item id ("moving the frame moves the painting"). Say that this is a deliberate change (or follow the place-id model), and say what happens to a painting whose frame is not placed or whose frame item is a different design.
  - [x] Easel and `activeAt`: docs/sync.md line 50 sets `activeAt` only on a finished task or a decor change, so painting strokes on the easel never bump it. Putting `easel` in the winner-whole group means a device that was played later (another task) wins with an empty or older easel and the unfinished page on the other device is dropped. Either say the easel bumps `activeAt` when it is saved, or give the easel a union-by-stamp rule, or accept and state the loss in section 6.3.
  - [x] Sync limits: docs/sync.md line 74 says the hide-time sync uses `keepalive` whose body limit is 64 KB, so a document over 64 KB skips it. A worst-case save (about 90 KB) would. Mention it next to the 128 KB margin.
  - [x] Pointer claim (sections 2 and 3.1) is stale: `src/input/touch-ui.ts` lines 207 to 209 handle `pointermove` with pointer capture for the d-pad; only the canvas has no move or drag (it handles pointerup as a tap). Correct the wording, and say how the phone d-pad and the touch E button fit the cursor and pen (the d-pad already moves a cursor, so tapping each pixel may not be the first-build default).
  - [x] The finishing card: LET IT GO clears the easel page at once and keeps it only in memory until OK; a phone closing or discarding the tab on the card loses the piece, and the note says "same as pressing OK" (for LET IT GO nothing was replaced, it is the loss itself). Safer: keep the easel page saved until OK or leaving. Also say what Escape does on the card before a choice (it should be KEEP PAINTING) and what the "leave menu" of section 3.1 contains.
  - [x] Paint by numbers subjects include LAMP (and the drawing plan unlocks LAMP and FACE at ART 4) while PbN opens at ART 3; either drop LAMP or say the PbN menu ignores the drawing's subject levels. Say too that marks of medium n share the sketchbook's cap of twelve with drawings.
  - [x] Section 4.3: change "night window ... moon" to say the moon is an L-shaped block at 16x12, and mention the stray corner pixels in the 16x12 cat and house.
  - [x] Edge case in `trinketFrom` (my script, scratch dir): an empty 48x48 page gives an all-empty cell and a NaN-driven 10x10 box, which breaks "always satisfies the policy test"; a one-pixel page is blown up to a 6x6 fill (8x8 with the ring). Everything else (full frame, ink only, hairline wide and tall, a piece in the corner, a ringed piece) stays inside cols 3 to 12 and rows 5 to 12 with the foot on row 12 and is deterministic. Say that an empty sculpture cannot be kept (the 24 pixel guard of section 3.1 is for sessions, not for keeping) and that a tiny piece is scaled up.
  Other findings (no change needed): the level lines differ from the drawing note's lines for levels 3 to 5 and sculpting moves from level 6 to 5; the note says so (section 10, d3) and it is consistent otherwise (frames 4, fridge 2); but the replaced lines drop the drawing-look information the old ones carried. The ready-to-paste issues have title, summary, size, dependency and notes; stage 1 (src/pixel, shared with 242, with an order recommendation) is explained well enough to act on, though "the music lab already imports from src/; check" is left unchecked and the palette build step from art/palette.json (outside src) is not shown to work with Vite. Decisions d1 to d12 are each one question with options and a recommended default (d3 has an "other levels" option, fine). No real brands, living artists, copyrighted characters or readable text found; player-made pictures sync (stated and designed); no reference-photos named; no game code changed; the flashcards repo untouched. Left as `review`: the author fixes the checklist and asks for a second look at the sections changed.

- 2026-12-01 (claude): round 2 after the review's checklist (all items ticked above): colour keys moved to Z and C (W is move-up), redo Y; the d-pad and touch E button as the phone cursor and the corrected pointer-move statement; frame keying difference from issue 263 stated with a recommendation; the easel and activeAt rule (leaving the activity bumps it); hide-sync 64 KB note; the easel kept until OK so a discarded tab loses nothing; paint by numbers subjects (lamp at ART 4) and the shared sketchbook cap; wording of the moon and the corner pixels; an empty page makes no trinket (script guard added, PNGs unchanged). Status stays review for the second look.

- 2026-12-01 (reviewer, second round, fresh agent): Review. Verdict: APPROVE (design note and mock-ups; no game code). Nothing was changed by me except this file.
  Checklist from round 1, re-read against the new text and the code: (1) keys: colours on Z and C, redo Y, undo U, fill Space; src/input/controls.ts binds only WASD and arrows, E, Escape and X, interaction.ts CYCLE_KEYS are Tab and Q, config.ts hotkeys are L, D, B, T, P, I, F, K, M, R; Z, C, U, Y and Space are free (Y only in the pause reset confirm), so no collision; the note still says every hotkey must be checked before the stage ships, and names M and Tab but not Q, a small omission. (2) frame keying: section 6.1 now says plainly it differs from drawing-design 7.3 (place id) and recommends frame item id, with a frame of another design being another item; the repair in 6.3 matches. (3) activeAt: 6.3 now says leaving the activity bumps activeAt, and states the remaining loss; consistent with docs/sync.md line 50 (a rule change to that doc that stage 5 must carry; the stage 5 issue text does not list it, minor). (4) hide-sync 64 KB: in 6.2, matches docs/sync.md line 74. (5) pointers: touch-ui.ts lines 207 to 209 do handle pointermove with pointer capture on the d-pad, touch.ts maps A to KeyE, and the note now says only the page has no drag; correct. (6) finishing card: easel kept until OK, Escape before a choice is KEEP PAINTING, Escape after is OK, no timer; no path found that loses a piece (tab closed after LET IT GO keeps the easel; after FRAME IT over an older piece the old one is held). One gap: that held old piece is not in the 6.3 record or in the 13,440 character count (temporary, about 1.4 KB more); a stage detail, not a contradiction. (7) paint by numbers: lamp at ART 4 and the shared sketchbook cap of twelve are stated. (8) moon and corner pixels: wording now matches what I see. (9) empty page makes no trinket: stated; script guard added and all ten PNGs are byte-identical to the committed ones when the script is run in a scratch copy (cmp on each).
  Acceptance and constraints: design note covers sections 1 to 8 of the criteria (what exists with file references, activity and controls, paint by numbers, scale-down and mock-ups, sculpting, keeping and save with exact sizes, levels and lines, staged plan with ready-to-paste issues and shared stage 1): pass. Public repo (no brands, living artists or copyrighted characters; owl, cat, sprout, hills, boat, flowers): pass. No readable text in images (only 3x5 digits on picture 08, as designed interface): pass. Quiet collecting and a gentle undoable destroyed: pass. Player pictures sync (works.pieces and works.easel, newer-played side whole, no union): pass. No reference-photos named (grep finds none): pass. No game code changes: `git diff main...HEAD --stat` shows only docs/painting-mockups, docs/painting-sculpting-design.md and issues/264 (a plain `git diff main` also lists issues/259 as deleted only because main has moved on with 259 commits, not a change on this branch): pass. Decisions d1 to d12: each one question with options and a recommendation, all open: pass. `npm run issues:check -- --validate`: 299 valid, only the 140 character summary warning.
  What I saw (every PNG opened with the Read tool). 01: six large pictures clear (sunset hills, mug and pear, boat, night house with crescent moon, flowers, cat). 02 and 03: the 16x12 versions read for the hills and the boat; the night picture loses the moon (a yellow L block); the flowers are colour blobs; the mug and pear are a teal and a green block; the cat is a grey figure with pink ears and stray tan corner pixels; at 8x6 only the hills survive as bands, the rest are smears. 03b: same for the generated cat and house (the house at 16x12 still reads: red roof, door, sun). 04 and 04b: the mean rule is grey fog, the vote and weighted vote are clean, the weighted one paler; at 8x6 all three are colour chips. 05: six 16x12 pictures in frames look like small paintings (sunset, boat, flowers best); the 8x6 chips below are tiny coloured rectangles with no subject. 06: the sprout trinket cell reads, the owl cell reads as a brown creature with ears and eyes only if you know, the cat cell is a grey lump with one ear; on the shelf they read as small made things. 07: the shading help gives a pale top left and a dithered dark side; rough, harsh yellow on the sprout leaves and a grey patch on the owl eye, as the note admits. 08: numbered pages show slate region borders and very small single digits (hard to read at this sheet scale, small by design); the fish and house finish as clear pictures, the cat finishes as a grey and pale blue blob with its ears and eyes lost. So 16x12 reads for broad scenes, 8x6 does not read, sculpture cells read for bold shapes only, shading help is rough, paint by numbers works for fish and house and not for the cat; the note says all of this.
  Remaining small errors (not blocking): Q is also a task-cycle key and is not named in the key check; the held old piece (FRAME IT over an older one) has no slot in the 6.3 record or the size count; the stage 5 issue text omits the activeAt bump and the 64 KB hide-sync point. PLAN.md table needs updating by the planner.
