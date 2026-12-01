---
id: "264"
title: "Design: painting and sculpting in the ART skill"
short: "Painting and sculpting design"
status: todo
owner: marc + claude
depends_on: ["233", "258"]
summary: "Design the interactive painting task (the pixel art tool in the game) and sculpting, with the keeping rule, paint by numbers and scale-down."
kind: design
changelog: none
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
needs: [{who: marc, kind: try, why: "Look at the mock-ups in ~/Dev/repos/mcordova47/sim-worktrees/264-painting-sculpting/docs/painting-mockups/ (start with 02-large-and-their-small-versions-a.png, 04-three-rules-16x12-mean-vote-outline.png, 06-sculptures-large-trinket-cell-and-on-a-shelf.png, 08-paint-by-numbers-picture-page-own-colours-finished.png) and read ~/Dev/repos/mcordova47/sim-worktrees/264-painting-sculpting/docs/painting-sculpting-design.md (headline and section 8.2); then answer d1 to d12 in the issues tool, d1 then d2 then d3 first", since: 2026-12-01}]
---

## Goal
Marc (2026-12-01) asked to design the painting and sculpting features and file the issues. His ideas are in docs/ideas.md ('Painting as the interactive pixel art tool', 'Sculpting with the same tool: trinket-like sculptures'): the painting task is the pixel art tool we are building (issues 233 and 241 to 244) brought into the game, as a more interactive thing at a later ART level; sculpting creates trinket-like sculptures through the same tool; PAINT BY NUMBERS is an earlier unlock (a generated picture as numbered regions you fill in); both can be drawn larger and scaled down automatically so Examine shows the full close-up; player-made pictures SYNC across devices (they are not photographs: the framed picture's pixels must exist on every device); and the keeping rule: you decide at creation whether to frame (or place) a piece, otherwise it is destroyed, and a second one replaces the first (like the ephemeral cuttings of issue 236), which also bounds the saved bitmaps. Builds on the ART skill plan: docs/drawing-design.md (the later mediums, section 11; one skill, later levels unlock mediums as tasks, like botany's mist and cutting), issues 259 to 263 and the drawing generator.

## Acceptance criteria
- A design note, docs/painting-sculpting-design.md, self-contained (Marc sometimes works without Claude), covering: (1) what exists to build on, with file references: the pixel art tool research and converter (docs/pixel-art-tool-research.md, scripts/sprite-tool.mjs, the palette files), the drawing design and generator (docs/drawing-design.md, docs/drawing-mockups/), the ART skill rows and unlock pattern (src/game/skills.ts, botany's tasks with `skill: { id, level }`), the Examine close-up card (48x48 at 3x, `<sprite>-close`), the trinket policy (art at most 10x8 in a 16x16 cell, foot on row 12), the ephemeral items of issue 236 (`Decor.hold`, `cuttings`, merge rules), the sync document and its size limits (SYNC.maxChars, tracks), the decor save, frames of issue 263; (2) the interactive painting activity inside the game: the controls on keyboard and touch (a cursor moved with arrows, a palette picker, place and erase, undo), the page size (a larger working page such as 48x48 or 48x36 scaled down to 16x12 and 8x6 for frames and the fridge), the palette (the 22 colours, a few at low level and more with levels), the screen layout at 320x192 and the phone layout, reduced motion, how it ends (a gentle finishing card with the keeping choice: FRAME IT?), no pressure; the key-mashing protection (issues 212 and 257: is it a mashing activity?); (3) paint by numbers as an earlier unlock: how numbered regions are derived from a generated drawing, how you fill them, what 'finished' means without grading, whether the player's own colour choices are kept; (4) the scale-down rule (averaging to the nearest palette colour with an outline pass; a mock-up: render at least six sample large pictures scaled to 16x12 and 8x6 as images in docs/painting-mockups/ with a throwaway script so Marc can see whether the down-scaled versions read; the large pictures can be generated or hand-written pixel arrays), and whether the player may touch up the small version; (5) sculpting through the same tool: the working size and how the trinket-size sprite (16x16 cell, foot on row 12, art at most 10x8) is made from the large piece automatically, the lit-side and shadow shading help, where a sculpture stands (the desk corner, the wall shelf of issue 169 if it exists, the window sills of issue 235), what it is as an item (a new decor kind holding a bitmap; how it replaces the earlier one), the Examine card for your own piece; (6) the keeping rule and the save: one bitmap per frame or spot, the paletted encoding and the byte size (compute it exactly: 48x48 at 5 bits, maybe run-length or 4-bit packing), the sync merge for bitmaps (which side wins: the newer-played side like equipped outfits, as for the cuttings; never a union), old saves, and what 'destroyed' looks like in a quiet-collecting game (nothing required, a clear but gentle choice, an undo moment so nobody loses a picture by a stray key); (7) unlock levels in the ART skill for paint by numbers, painting and sculpting (propose levels against the six-level table of the drawing design), plain level lines, and level-up toast wording; (8) a staged build plan with sizes and ready-to-paste issues (title, summary, size, dependency; stage 1 should be the in-game pixel canvas as pure code with tests, which is also the code the dev-only sprite editor of issue 242 needs: say how to share it), and open decisions with a recommended default each (in the issue file with `npm run issues -- ask`, not in chat), and a short list of what to ask Marc first.
- No game code changes. The mock-up images and a throwaway script (committed under docs/painting-mockups/) are welcome; palette only, no readable text. The viewing requirement is critical (earlier art rounds were rejected for not looking): the agent and a fresh reviewer must each LOOK at the rendered mock-ups with the Read tool and say plainly whether the down-scaled versions read. A fresh reviewer also checks the claims about the code against the code and every constraint. Standard checks pass (`npm run issues:check -- --validate`).

## Progress log
- 2026-12-01 (planner): filed on main from Marc's request and started.
