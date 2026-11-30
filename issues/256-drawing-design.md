---
id: "256"
title: "Design: drawing as a task and a skill, with drawings you can keep"
short: "Drawing design"
status: done
owner: marc + claude
depends_on: []
summary: "A drawing task and skill: each time you draw you see the result, drawings improve with skill, and you can put them on the fridge or in a frame."
kind: design
changelog: none
unverified:
  - "Nothing was run in the game or a browser: the generator is a Node script and the pictures were viewed as PNGs, so the draw-in's feel, the 4x card in the 148 px field, the phone layout and reduced motion are untested."
  - "The level names and lines were not measured against the skills page row or the level-up toast width in the game's font."
  - "Whether Math.sin gives the same pixels in every browser was not tested (only one JavaScript engine here); the note plans integer noise and a golden test."
  - "The 16x12 and 8x6 renders were seen in mock-ups only, not placed in the real kitchen or wall; the fridge door strip height comes from art/src/fridge.sprite and the map."
  - "Reviewer 2026-11-30: whether the draw-in feels calm in a browser, whether the level lines fit the toast, whether Math.sin agrees across browsers and how the 16x12 and 8x6 pictures look placed in the real kitchen and wall all remain untested; the review only re-ran the generator in Node."
decisions:
  - id: d1
    who: marc
    q: "Look at the sample drawings in ~/Dev/repos/mcordova47/sim-worktrees/256-drawing-design/docs/drawing-mockups/ (start with 01-ladder-all-subjects-by-level-4x.png). Do they feel right: charmingly bad at level 1, visibly better by level 6?"
    options:
      - "Yes, go on"
      - "Yes, but redo the face and the small plant"
      - "No, try a different look"
    recommendation: "Yes, but redo the face and the small plant"
    status: answered
    answer: "Yes, go on"
    by: marc
    on: 2026-11-30
  - id: d2
    who: marc
    q: "What does the player do when drawing?"
    options:
      - "A calm draw-in: pick a subject, the page draws itself, a card shows it"
      - "Timed like the journal: press E, wait, see it"
      - "An arrow-key mini-game choosing strokes"
    recommendation: "A calm draw-in: pick a subject, the page draws itself, a card shows it"
    status: answered
    answer: "A calm draw-in: pick a subject, the page draws itself, a card shows it"
    by: marc
    on: 2026-11-30
  - id: d3
    who: marc
    q: "Where do you draw?"
    options:
      - "The dining table"
      - "The desk"
      - "The sofa"
    recommendation: "The dining table"
    status: answered
    answer: "The desk"
    by: marc
    on: 2026-11-30
  - id: d4
    who: marc
    q: "Which drawings can be shown? Fridge from level 2 for any drawing, frame for a drawing made at level 4 or later?"
    options:
      - "Yes, as written"
      - "Fridge and frame both from level 2"
      - "Frame only, no fridge"
    recommendation: "Yes, as written"
    status: answered
    answer: "Yes, as written"
    by: marc
    on: 2026-11-30
  - id: d5
    who: marc
    q: "Where do frames come from?"
    options:
      - "A gift item, like the plants and trinkets"
      - "A free unlock at drawing level 4"
    recommendation: "A gift item, like the plants and trinkets"
    status: answered
    answer: "A free unlock at drawing level 4"
    by: marc
    on: 2026-11-30
  - id: d6
    who: marc
    q: "Selling or giving drawings?"
    options:
      - "None for now"
      - "Give one as a gift, later"
      - "Sell for a few points"
      - "An online shop"
    recommendation: "None for now"
    status: answered
    answer: "None for now"
    by: marc
    on: 2026-11-30
  - id: d7
    who: marc
    q: "What should the skill be called?"
    options:
      - "DRAWING"
      - "SKETCHING"
      - "DOODLING"
    recommendation: "DRAWING"
    status: answered
    answer: "ART: the skill is ART, which starts as drawing and may later unlock other mediums (painting, maybe sculpting down the line); these need not be implemented at first"
    by: marc
    on: 2026-11-30
---

## Goal
Marc's idea (2026-11-30): drawing as a thing to do and a skill. After each time you do it you see the final drawing, and they improve over time. Depending on your skill you could put them on the fridge or frame them (or possibly sell them at a later stage; Marc is not sure what that would imply, so it may not make sense: treat it as a question to explore, not a requirement).

## Acceptance criteria
- A design note, docs/drawing-design.md, self-contained (Marc sometimes works without Claude), covering: (1) what exists to build on, with file references: the skills system (src/game/skills.ts, SKILLS table, saved progress and epochs from issues 218, 224 and 253: a new skill starts at level 1 from the moment it ships and never counts old history; the skills page 219; the level-up toast 254; the botany skill 220 as the model for what a skill unlocks), tasks and activities (tasks.ts, activities: the journal task, typing, the notes game, make-track), the Examine close-up cards (48x48 close-ups at 3x, trinket policy), the fridge and the fridge-top props (apartment.ts), decor slots and items (frames, the wall shelf of issue 169, the 'framed photo' idea in docs/ideas.md and its rule that the decor save must hold no picture data), the photo gallery rules (device-only pictures, privacy), the THINGS page, sync and the save size (the saved decor record must stay small); (2) the activity: what the player does while drawing (options: a short timed task like the journal; a small interactive mini-game with arrow keys choosing strokes or colours; a calm auto-drawing animation with one choice such as the subject or the colours), where (desk, sofa, table, floor with a sketchbook), how long, what the player sees afterwards, no pressure, no scoring that punishes, reduced motion, phone and keyboard; (3) the drawings themselves: generated, not stored as images: a small deterministic seed plus the skill level at the time (so a drawing re-renders identically from a few bytes, the save stays tiny and syncs), drawn from the game's 22-colour palette at a small size (for example 16x16 for the fridge, 32x24 for a frame, 48x36 close-up on the Examine card), how skill changes them (more detail, better composition, more colours, a recognisable subject at higher levels; early drawings charmingly bad), a set of subjects (plain objects: a cat, a plant, a mug, a house, a sun, a face, the room's own things; no real people, brands, readable text or copyrighted characters), how many are kept (a sketchbook of the last N, with a way to throw one away, never a pile to manage), and a worked mock-up: render at least six sample drawings at several levels as images in docs/drawing-mockups/ (a throwaway script is fine: a seeded generator over the palette) so Marc can see the idea; (4) keeping them: the fridge (a few magnets and paper rectangles on the fridge door), frames (wall and bookshelf slots: reuse the decor slot system; which items), the rule that what you can display depends on skill (for example a level to frame a drawing, or only drawings above a certain quality), how a drawing gets onto the fridge (a swap-like list), what the save holds, and sync; (5) selling or giving: explore the options with honest pros and cons, including: no selling at all (recommended if it needs a money system the game does not have); giving a drawing as a gift (ties to the monthly package occasions of issue 209: you send one to someone, a plain line); selling for a small amount of points or a plain line like 'SOMEONE BOUGHT IT'; an online shop; and why or why not each fits the quiet-collecting rule (nothing required, no scarcity or pressure, no grades); what the game's economy is today (points: read how they work) so the note says plainly what 'selling' would mean; (6) the skill: DRAWING (a plain name; propose alternatives), levels and increments (six levels like the others?), what each level unlocks (new subjects, colours, the fridge, frames, larger drawings), plain level lines in the game's deadpan voice, the starting level, the level-up toast; (7) a staged build plan with sizes and ready-to-paste issues (title, summary, size, dependency) and open decisions with a recommended default each (in the issue file with `npm run issues -- ask`, not in chat), and a short list of what to ask Marc first.
- No game code changes. Mock-up images and a throwaway generator in docs/drawing-mockups/ (the generator may be committed there as a small script) are welcome; they must be palette-only, no readable text. A fresh reviewer checks the claims about the code against the code, looks at the mock-up images and says plainly what they saw (do the drawings look like charming drawings, do they visibly improve with level), and checks every constraint. Standard checks pass (`npm run issues:check -- --validate`).

## Progress log
- 2026-11-30 (planner): filed on main from Marc's idea and started.
- 2026-11-30 (worker): started in worktree ~/Dev/repos/mcordova47/sim-worktrees/256-drawing-design. Plan: read the code the note builds on, write a seeded palette-only drawing generator in docs/drawing-mockups/ and look at its output until the drawings are charming and visibly improve by level, then write docs/drawing-design.md with a staged build plan. No game code changes.
- 2026-11-30 (worker): wrote docs/drawing-design.md (13 sections: what exists with file references, the activity, the generated drawings, the fridge, frames, selling and giving, the DRAWING skill, a staged build plan with ready-to-paste issues, decisions, what is unverified) and docs/drawing-mockups/ (drawing-gen.mjs, a seeded palette-only generator with a check that 5,760 pages are repeatable and palette-only, plus 10 PNGs). No game code changed. Seven decisions asked (d1 to d7). Viewed every PNG: levels 3 to 6 are charming and 1 and 2 are charmingly scribbly; each level adds something nameable. Flaws left in the note: the face looks hooded, the 16x12 plant and face are weak, level 1 sun and plant barely read. Found in the code that matter: the fridge has no decor slot or props and its door strip is only 7 px tall; the photo reel was removed in 180; wall shelf 169 is still todo; points are never spent. Status review; an independent review comes next.
- 2026-11-30 (reviewer, independent): Verdict CHANGES NEEDED (one small required fix; everything else passes). The caller asked for the status to go back to review; the review skill says in-progress, which is what is set so the author picks the checklist up.
  - Criteria 1 to 7 and the closing paragraph: all present and checked against the note. (1) what exists, with file references: pass. (2) activity options, where, how long, no pressure, reduced motion, phone: pass. (3) generated drawings, sizes, skill effects, subjects, kept count and a mock-up set of 10 PNGs: pass (the sizes chosen are 32x24, 16x12 and 8x6 rather than the examples in the criterion, and the note says why). (4) fridge, frames, display rules, save and sync: pass. (5) selling and giving with four honest options and what points are today: pass. (6) the skill, six levels, increments, lines, toast: pass. (7) staged plan with seven ready-to-paste issues and seven open decisions d1 to d7, each with a recommended default, ordered sensibly (the look first, then what you do, where, what can hang, where frames come from, selling, the name): pass. No game code changed (git diff main...HEAD touches only issues/256, docs/drawing-design.md and docs/drawing-mockups/; a plain git diff main also shows PLAN.md and issue 257 only because main has moved on since the branch was cut). Public repo, no real brands, living artists or copyrighted characters, quiet-collecting rule respected (nothing required, no grades, no scarcity), ~/ paths in the decision text, commit trailer present, `npm run issues:check -- --validate` passes (291 valid; one headline-length warning for this issue's summary at 143 characters, not an error).
  - Claims checked against the code (about 25, all correct in substance): SKILLS table at config.ts 1232 with guitar legacyFrom and botany epoch 1; the new-skill branch of settleSkill (skills.ts 72 to 73: level 1, base at the count now); settleSkills makes a record only after a count of 1 or a touch (skills.ts 99); levelUpToast at toasts.ts 96 uses the level's `line` and ignores level 1; Task.skill at interactable.ts 73; BOTANY_SKILL starts at config.ts 1208, its unlocks key at 1211 (the note's "unlocks (line 1208)" names the object: trivial); journal task tasks.ts 80 (5 s, 50 points), mood +6 at 229, held book at 356, hours 5 to 8 and 20 to 24 at 384; the desk piece at apartment.ts 159 with ten tasks; the table task list at 152 (the note says 150: trivial); fridge piece `F` at apartment.ts 284 with tasks fridge-stare and humidifier; KITCHEN_MAP at 232 to 243 with F at columns 10 and 11, rows 7 and 8; KITCHEN_PROPS holds only the coffee pot (247); no fridge slot in decor-data; fridge.sprite is 32x32 with the door face on rows 1 to 6, an edge on 7 and a dark line on 8, so "7 pixels tall" is fair; admire-art hours 15 to 19 at tasks.ts 393; eat-table pose at poses.ts 51; DECOR_SLOTS art-table, art-desk (32x16) and art-bed (48x16) at decor-data.ts 176 to 178, trinket-desk 16x16 at 196, the same-size fit rule at 39 with `slots` at 98; DecorSave at decor.ts 15 holds only ids, with `cuttings` optional at 29 and written only when non-empty at 681; swimmer at decor.ts 43; CLOSE_SIZE 48 and CLOSE_SCALE 3 at examine.ts 17 to 18 (field 148); ActivityResult.quality at activity.ts 36; reducedMotionAsked exists; the activity list matches activities/index.ts; SCORING repeat decay 0.5, combo step 0.5 up to 3x, minimum 1 (config.ts 53 to 66) and no code spends points (a search for spend, price and cost in src/game finds nothing relevant); issue 169 is status todo; issue 180 is done; issue 209 is done; ideas.md line 10 framed-photo rules and line 61 fridge line match; sync.md 128 KB cap, the "few KB plus 2 KB tracks" line at 95 and the world-group rule at 46; mergeSaves at merge.ts 246 unions owned. No claim was wrong in substance.
  - Own checks of the generator (a scratchpad script that imports it; nothing left in the repo): 720 pages (8 subjects x 6 levels x 5 seeds including 4294967295 x sizes 32x24, 16x12, 8x6) are repeatable, exactly the right size and palette-only (22 keys). Levels 0, 7 and -1 and a negative seed are accepted (clamped); a level of 2.5 or NaN throws and an unknown subject throws: the port must validate inputs, and the saved record must be read tolerantly (say so in stage A).
  - What I saw in the images (I opened all ten with the Read tool). No readable text or letters in any picture; the colours look like the game palette. Charming? Yes. Levels 1 and 2 are charmingly bad: a single-colour wobbly pen outline that is a loose version of the thing (the cat is a blue loop with ears, the mug a lopsided cup, the fish a good bare outline); level 2 adds colour that slips outside the lines, the most characterful step. From level 3 the cat, mug, fish, sun and lamp are clean, appealing little pictures; the cat at 5 and 6 (whiskers, a ball of wool, a shadow) and the lamp glowing in a dark room at 5 and 6 are the best. Improvement across 1 to 6: yes, visible and nameable in every row (colour, neat line, a ground, sky and shadow, border and dither). The step from 5 to 6 is the weakest: mostly a border plus a checker dither that looks noisy rather than richer on the plant, the house wall and the mug heart. Flaws: the face looks hooded and its level 6 cheek dither reads as a blemish; the house at levels 3 and 4 reads as a face (two dark window patches and a door); the level 3 and 4 plant pot is a dark blob with an orange stripe; the level 1 sun, plant and face are nearly unreadable; at 16x12 the house becomes a dark smudge under a purple hat and the plant is a weak green blob (the cat, sun and fish are good); the 8x6 fridge papers (picture 06) are bright doodles that cover the door handles, and the dots above them sit on the top edge, so it is a fair sketch of the idea but not a real placement. The author's section 5 matches what I see, including the weakest step, the hooded face, the house-as-face and the weak 16x12 plant and face; it is accurate, not flattering. It misses the house smudge at 16x12 and the dither noise at level 6 (suggestions below).
  - Required change (checklist):
    - [x] Delete the last bullet of docs/drawing-design.md section 13 (a privacy fix; details withheld). Done in round 2.
  - Suggested, not required: say in section 4.7 or stage A that `draw` must clamp a fractional or NaN level and reject an unknown subject; add the 16x12 house smudge and the level 6 dither noise to the flaws list; shorten this issue's summary to about 120 characters to clear the validate warning; say whether the fridge papers sit over the handles (the sprite's handle columns are 13 to 17).
  - Not verified (also added to `unverified:`): browser feel of the draw-in, whether the level lines fit the toast, Math.sin agreement across browsers, and in-room placement of the 16x12 and 8x6 renders.
- 2026-11-30 (worker): round 2 after the review: removed the section 13 bullet the first review flagged (a privacy fix); fixed the table task line number; added the reviewer's extra flaws (16x12 house smudge, level 6 dither noise) and the input-validation note to the note. Status review again.
- 2026-11-30 (reviewer 2, independent): Verdict CHANGES NEEDED (one tiny wording fix; everything else passes).
  - (a) Privacy: the note, mock-ups and generator are clean; the one remaining wording in this file has been reworded by the worker in round 3 (details withheld).
  - (b) Criteria 1 to 7 still hold. Code claims re-checked and correct: SKILLS table with guitar and botany (epoch 1) at config.ts 1232 to 1234; BOTANY_SKILL at config.ts 1208; settleSkill new-skill branch gives level 1 with base at the count now (skills.ts 72 to 73); settleSkills makes a record only for count 1, an existing record or a touch (skills.ts 99); levelUpToast at achievements/toasts.ts 96 (the note's path is right); CLOSE_SIZE 48 and CLOSE_SCALE 3 at activities/examine.ts 17 to 18; DECOR_SLOTS art-table, art-desk, art-bed at decor-data.ts 176 to 178 with the sizes stated; DecorSave at decor.ts 15; journal task 5 s and 50 points at tasks.ts 80; ActivityResult.quality at activity.ts 36; SCORING repeat decay 0.5, combo step 0.5, max 3, minimum 1 at config.ts 53 to 66. No wrong claim.
  - (c) What I saw. 01 (ladder): charming. Level 1 is a single-colour wobbly outline (the cat, house and fish are recognisable, the plant, sun and face are not), level 2 adds colour that slips outside the lines, 3 and 4 are clean little pictures, 5 and 6 add a ground, sky, shadow and a frame. The improvement is visible and nameable in every row. Weakest: the face (hooded and the level 6 cheek dither reads as a blemish), the house at 3 and 4 reads a little like a face, and 5 to 6 is a small step. 02 (cat, levels 1 to 6): the best sheet; a blue loop with ears becomes a dark cat, then adds pink ears, a grey belly, a floor, whiskers, a ball of wool and a frame; clearly better each step. 07b (page and its 16x12 twin): the 32x24 pages are charming (cat, house, plant, sun, fish); the 16x12 twins hold for the cat, sun and fish, the house becomes a dark smudge under a purple hat and the plant is a weak green blob. The note already says so. No readable text anywhere; colours look like the game palette.
  - (d) `npm run issues:check -- --validate` passes (291 valid; summary-length warnings only, one of them this issue's). The diff against main touches only issues/256-drawing-design.md, docs/drawing-design.md and docs/drawing-mockups/ (13 files); no src, PLAN.md or other issue.
  - Required change (checklist):
    - [x] Reword the first review's checklist item (and its first-review log line that points at it) so it no longer says what the removed bullet was about: for example "Delete the last bullet of section 13 (a privacy fix, details withheld)". Nothing else is required; after that this is an approve.
  - Not verified: browser feel of the draw-in, level lines in the toast, Math.sin across browsers, 16x12 and 8x6 placed in the real rooms (already in `unverified:`).
- 2026-11-30 (reviewer 3, independent): Verdict APPROVE.
  - Wording fixes: both correct. The first review's checklist item (line 112) and its log line now say only "a privacy fix; details withheld", and the note's section 13 ends with "The room's own things (stage G) are not drawn." with no leftover bullet. Nothing in the issue file or note still spells the removed detail out.
  - Criteria 1 to 7 and the closing paragraph: pass. The note is 314 lines, 13 sections, self-contained, with the staged plan, d1 to d7 each with a recommended default, and the ask-Marc-first list.
  - Code claims checked myself (all correct): SKILLS table with guitar legacyFrom and botany epoch 1 (config.ts 1232 to 1234); a new skill starts at level 1, base at the count now (skills.ts 72 to 73) and a record appears only on a count, record or touch (skills.ts 99); levelUpToast (achievements/toasts.ts 96); CLOSE_SIZE 48 and CLOSE_SCALE 3 (examine.ts 17 to 18); decor slots art-table 32x16, art-desk 32x16, art-bed 48x16 (decor-data.ts 176 to 178); DecorSave (decor.ts 15); journal task 5 s, 50 points (tasks.ts 80); ActivityResult.quality (activity.ts 36); points scoring with repeat decay 0.5, combo 0.5 up to 3x, minimum 1 (config.ts 53 to 66); KITCHEN_PROPS exists (apartment.ts 247) and the fridge sprite is art/src/fridge.sprite; issue 180 is done and removed the photo reel; wall shelf issue 169 is still todo.
  - Generator: `node docs/drawing-mockups/drawing-gen.mjs` ran, its built-in check passed and it rewrote all ten PNGs; `git status` was clean afterwards, so the images are byte-identical.
  - Scope: git diff main...HEAD touches only docs/drawing-design.md, docs/drawing-mockups/ and issues/256; nothing under src/, art/src/ or public/. Constraints: no readable text, real brands, artists or copyrighted characters in any image or the note; quiet-collecting respected (nothing required, no grades or scarcity); reference-photos are neither named nor described.
  - Images I viewed. 01 (ladder, 8 subjects by 6 levels): charming. Level 1 is a one-colour wobbly outline (cat, house and fish read, plant, sun and face barely), level 2 adds colour that slips outside the lines, 3 and 4 are clean little pictures, 5 and 6 add ground, sky, shadow, glow and a frame; visible improvement every row, nameable each step. 02 (cat 1 to 6): the best sheet; a blue loop with ears becomes a dark cat, pink ears, grey belly, floor, whiskers, wool ball and shadow, then a frame. 05 (six seeds, cat and mug, levels 1 and 6): level 1 variants are different scribbly colours; level 6 are clearly better and each seed varies in coat or colour, so the set does not look copied. 06 (fridge, 8x6 papers): three paper rectangles with small doodles and magnet dots on the door top; a fair sketch of the idea, not a faithful placement (papers sit over the handle area, doodles are bright). 07 (framed on the wall): five tiny framed pictures (cat, house, plant, sun, fish) that read well at 4x and look like small framed drawings. 08 (sketchbook of eight): a mix of levels (scribbly mug, kettle, sun, plant at level 1 or 2, then house, fish, face, glowing lamp), which shows the progression in one sheet. All are palette-only and have no letters. Remaining flaws are the ones the note admits: the hooded face, the house reading as a face at levels 3 and 4, the weak 16x12 plant and house smudge.
  - Not verified (already in `unverified:`): browser feel of the draw-in, level lines in the toast, Math.sin across browsers, 16x12 and 8x6 placed in the real rooms. The open `needs:` entry for Marc to answer d1 to d7 stays; it is a decision for Marc, not a review gap.
  - Note for the planner: PLAN.md table needs updating (only the planner edits it).
