---
id: "256"
title: "Design: drawing as a task and a skill, with drawings you can keep"
short: "Drawing design"
status: review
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
needs:
  - who: marc
    kind: decide
    why: "Look at the sample drawings in docs/drawing-mockups/ and answer d1 to d7 one at a time, starting with whether they feel right."
    since: 2026-11-30
decisions:
  - id: d1
    who: marc
    q: "Look at the sample drawings in ~/Dev/repos/mcordova47/sim-worktrees/256-drawing-design/docs/drawing-mockups/ (start with 01-ladder-all-subjects-by-level-4x.png). Do they feel right: charmingly bad at level 1, visibly better by level 6?"
    options:
      - "Yes, go on"
      - "Yes, but redo the face and the small plant"
      - "No, try a different look"
    recommendation: "Yes, but redo the face and the small plant"
    doc: "docs/drawing-design.md"
    status: open
  - id: d2
    who: marc
    q: "What does the player do when drawing?"
    options:
      - "A calm draw-in: pick a subject, the page draws itself, a card shows it"
      - "Timed like the journal: press E, wait, see it"
      - "An arrow-key mini-game choosing strokes"
    recommendation: "A calm draw-in: pick a subject, the page draws itself, a card shows it"
    doc: "docs/drawing-design.md"
    status: open
  - id: d3
    who: marc
    q: "Where do you draw?"
    options:
      - "The dining table"
      - "The desk"
      - "The sofa"
    recommendation: "The dining table"
    doc: "docs/drawing-design.md"
    status: open
  - id: d4
    who: marc
    q: "Which drawings can be shown? Fridge from level 2 for any drawing, frame for a drawing made at level 4 or later?"
    options:
      - "Yes, as written"
      - "Fridge and frame both from level 2"
      - "Frame only, no fridge"
    recommendation: "Yes, as written"
    doc: "docs/drawing-design.md"
    status: open
  - id: d5
    who: marc
    q: "Where do frames come from?"
    options:
      - "A gift item, like the plants and trinkets"
      - "A free unlock at drawing level 4"
    recommendation: "A gift item, like the plants and trinkets"
    doc: "docs/drawing-design.md"
    status: open
  - id: d6
    who: marc
    q: "Selling or giving drawings?"
    options:
      - "None for now"
      - "Give one as a gift, later"
      - "Sell for a few points"
      - "An online shop"
    recommendation: "None for now"
    doc: "docs/drawing-design.md"
    status: open
  - id: d7
    who: marc
    q: "What should the skill be called?"
    options:
      - "DRAWING"
      - "SKETCHING"
      - "DOODLING"
    recommendation: "DRAWING"
    doc: "docs/drawing-design.md"
    status: open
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
