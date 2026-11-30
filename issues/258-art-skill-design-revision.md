---
id: "258"
title: "Revise the drawing design: the ART skill with mediums, and an elephant in a snake"
short: "ART skill revision"
status: review
owner: marc + claude
depends_on: ["256"]
summary: "Reframe the skill as ART (drawing first, painting and sculpting later) and add a quiet elephant-in-a-snake drawing."
kind: design
changelog: none
unverified:
  - "Nothing was run in the game or a browser; the snake was only viewed as PNGs at 8x and 4x, not at 16x12 or 8x6 in a frame or on the fridge."
  - "The plain snake and the one-in-six lump choice are described, not drawn; the sheet always draws the lump."
  - "Painting and sculpting (unlock levels, sizes, looks) are proposals, nothing about them was tried."
needs:
  - who: marc
    kind: decide
    why: "Two new decisions (d1 the medium model, d2 where the snake unlocks); d2 to d6 of issue 256 are still open."
    since: 2026-11-30
decisions:
  - id: d1
    who: marc
    q: "How should ART work with more than one medium later? Read section 8 of ~/Dev/repos/mcordova47/sim-worktrees/258-art-skill/docs/drawing-design.md."
    options:
      - "One ART skill with one set of levels; every medium counts towards it and later levels unlock Paint and Sculpt as new tasks"
      - "A separate level track for each medium under ART (drawing 1 to 6, painting 1 to 6)"
      - "Drawing only for now and decide the rest when painting is built"
    recommendation: "One ART skill with one set of levels; later mediums are tasks that ART levels unlock, like botany's mist and cutting"
    status: open
  - id: d2
    who: marc
    q: "Where does the snake with the lump unlock? See section 4.5 of ~/Dev/repos/mcordova47/sim-worktrees/258-art-skill/docs/drawing-design.md."
    options:
      - "A SNAKE subject from level 3; about one in six snakes has the lump (a quiet discovery)"
      - "Always the lump, as its own subject from level 5"
      - "A surprise: now and then the table offers it once, from level 5"
    recommendation: "A SNAKE is an ordinary subject from ART level 3, and about one snake in six has swallowed something elephant-shaped"
    status: open
---

## Goal
Marc (2026-11-30) liked the drawing mock-ups (issue 256) and suggested two things: (1) a drawing of an elephant inside a snake, as a subtle nod to a well-known children's book, without naming it; (2) reframing the skill as ART, which starts as drawing and then maybe unlocks painting later, maybe sculpting down the line (these do not have to be implemented at first). His d7 answer on issue 256 is ART.

## Acceptance criteria
- Update docs/drawing-design.md (the merged note) and the build plan: the skill is ART (name, plain level lines, the skills page row and toast wording use ART); drawing is the first medium. Describe the medium idea honestly: what 'a medium' means in the model (a skill with several kinds of activity under one skill and one set of levels, or a skill whose later levels unlock new tasks such as Paint and Sculpt, like botany unlocks misting and cuttings: propose which and why), how the levels are shared or split across mediums, what a later painting or sculpting medium would need (a new task and a different generator: paint = larger dabs of colour, sculpture = small 3D-ish shapes for a shelf or a desk?), and what is needed in the first build so the later ones fit without rework (the drawing record's shape: a `medium` field and a subject, the sketchbook becoming a studio or portfolio, the skill's levels naming). Keep the first build to drawing only; the later mediums go in a short 'later' section with sizes, not in the build stages. Update the seven proposed issues and the open decisions accordingly (d2 to d6 stay open for Marc; do not answer them; if a decision's text changes because of ART, note it).
- The elephant in a snake: add it as a subject to the generator (docs/drawing-mockups/drawing-gen.mjs): a long snake whose body has a big rounded lump in it shaped like an elephant (head and trunk at one end of the lump, small legs and a tail suggested by the silhouette), drawn at levels 1 to 6 like the other subjects, in palette colours only, no readable text, and no name or caption that names the book or its author; the nod is the picture alone. It must read at levels 3 and up as 'a snake that swallowed something elephant-shaped'; at levels 1 and 2 it can be charmingly bad (a wobbly snake with a lump). Render a sheet for it at levels 1 to 6 at 8x in docs/drawing-mockups/ like the cat and house sheets, add it to the ladder sheet and the subject lists in the note (where it unlocks: propose a level, for example a surprise subject at a higher level, or one the sketchbook offers rarely; make it a delightful discovery and not a collectible chore), and check the generator's built-in determinism and palette check still pass.
- The viewing requirement is critical: the agent and a fresh reviewer must each LOOK at the new images (the elephant-in-a-snake sheet at levels 1 to 6 and the updated ladder sheet) and say plainly whether it reads as an elephant inside a snake, whether it is charming, and what is off. No game code changes. Standard checks pass (`npm run issues:check -- --validate`); quiet collecting; reference-photos/ untouched. Open decisions (the medium model, where the elephant unlocks) go in the issue file with `npm run issues -- ask` and a recommended default each.

## Progress log
- 2026-11-30 (planner): filed on main from Marc's suggestions after issue 256 and started.
- 2026-11-30 (worker): started in ~/Dev/repos/mcordova47/sim-worktrees/258-art-skill. Plan: add a snake-with-a-lump subject to the generator and look at it until it reads, render its 8x sheet and the ladder, then revise docs/drawing-design.md (ART, the medium model, the later section, the seven issues). No game code.
- 2026-11-30 (worker): added the subject `snake-lump` to docs/drawing-mockups/drawing-gen.mjs (appended last, so every other drawing is unchanged: the other PNGs are byte-identical), rendered 09-snake-lump-levels-1-to-6-8x.png and regenerated the nine-row ladder (01). check() passes: 6,480 drawings repeatable and palette-only. Viewed each render. Tries 1 and 2 read as a turtle and a stegosaurus (boxy lump, ear a solid blob, snake head hidden); the final one has a high round back, lower head, ear ring, trunk, four legs, tail and reads as an elephant-shaped lump in a snake from level 3, clearly at 4 to 6; charming; off: thin tube so it also reads as an elephant with a snake head and tail, small head at the edge, busy level 6 dither, stub legs. Revised docs/drawing-design.md: ART everywhere, new section 8.1 (the medium model: one skill, one set of levels, later mediums as tasks its levels unlock; what the first build must do: a medium `m` in the mark, `make(medium, ...)`, save field `works`), section 4.5 (the snake, where it unlocks), section 11 (painting M, sculpting L, studio S, not in the stages), the seven issues reworded, section 12 and 13 updated. d2 to d6 of 256 untouched (d4 now means ART level, noted in section 12). Asked d1 (medium model) and d2 (snake unlock) here with recommended defaults. No game code. Status review.
