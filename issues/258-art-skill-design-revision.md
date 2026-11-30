---
id: "258"
title: "Revise the drawing design: the ART skill with mediums, and an elephant in a snake"
short: "ART skill revision"
status: todo
owner: marc + claude
depends_on: ["256"]
summary: "Reframe the skill as ART (drawing first, then maybe painting and sculpting) and add a subtle elephant-in-a-snake drawing."
kind: design
changelog: none
decisions:
  - id: d1
    who: marc
    q: "How does ART work with more than one medium (drawing first; painting and sculpting later)?"
    options:
      - "one skill with one set of levels; later mediums are tasks its levels unlock (like botany's mist and cutting)"
      - "separate skills per medium (DRAWING, PAINTING, SCULPTING)"
    recommendation: "one skill with one set of levels; later mediums are tasks its levels unlock (like botany's mist and cutting)"
    status: answered
    answer: "one skill with one set of levels; later mediums are tasks its levels unlock (like botany's mist and cutting)"
    by: planner
    on: 2026-11-30
  - id: d2
    who: marc
    q: "Where does the snake-with-a-lump unlock?"
    options:
      - "SNAKE is an ordinary subject at ART level 3, and about one snake in six has the lump"
      - "a rare surprise subject at a higher level"
    recommendation: "SNAKE is an ordinary subject at ART level 3, and about one snake in six has the lump"
    status: answered
    answer: "SNAKE is an ordinary subject at ART level 3, and about one snake in six has the lump"
    by: planner
    on: 2026-11-30
  - id: d3
    who: marc
    q: "One more round on the snake with the elephant? Marc shared two book illustrations as a guide: the hat-like silhouette (a dome with a small head at one end), the elephant seen inside the snake, and a snake coiling around its prey."
    options:
      - "yes, one more round with a progression: low levels a hat-like lump, middle levels the elephant visible inside, high levels the snake coiling around its prey"
      - "drop it"
    recommendation: "yes, one more round with a progression: low levels a hat-like lump, middle levels the elephant visible inside, high levels the snake coiling around its prey"
    status: answered
    answer: "try once more with the progression (hat-like lump, the elephant inside, the snake coiling around its prey); if the next one does not look quite right, Marc is fine to drop the subject"
    by: marc
    on: 2026-11-30
needs: [{who: marc, kind: try, why: "Look at the snake with the elephant in it: ~/Dev/repos/mcordova47/sim-worktrees/258-art-skill/docs/drawing-mockups/09-snake-lump-levels-1-to-6-8x.png (and the last row of 01-ladder-all-subjects-by-level-4x.png); read the revised ART sections of ~/Dev/repos/mcordova47/sim-worktrees/258-art-skill/docs/drawing-design.md (8.1 the medium model, 11 the later mediums). Say if the snake works as a subtle nod or needs another round", since: 2026-11-30}]
---

## Goal
Marc (2026-11-30) liked the drawing mock-ups (issue 256) and suggested two things: (1) a drawing of an elephant inside a snake, as a subtle nod to a well-known children's book, without naming it; (2) reframing the skill as ART, which starts as drawing and then maybe unlocks painting later, maybe sculpting down the line (these do not have to be implemented at first). His d7 answer on issue 256 is ART.

## Acceptance criteria
- Update docs/drawing-design.md (the merged note) and the build plan: the skill is ART (name, plain level lines, the skills page row and toast wording use ART); drawing is the first medium. Describe the medium idea honestly: what 'a medium' means in the model (a skill with several kinds of activity under one skill and one set of levels, or a skill whose later levels unlock new tasks such as Paint and Sculpt, like botany unlocks misting and cuttings: propose which and why), how the levels are shared or split across mediums, what a later painting or sculpting medium would need (a new task and a different generator: paint = larger dabs of colour, sculpture = small 3D-ish shapes for a shelf or a desk?), and what is needed in the first build so the later ones fit without rework (the drawing record's shape: a `medium` field and a subject, the sketchbook becoming a studio or portfolio, the skill's levels naming). Keep the first build to drawing only; the later mediums go in a short 'later' section with sizes, not in the build stages. Update the seven proposed issues and the open decisions accordingly (d2 to d6 stay open for Marc; do not answer them; if a decision's text changes because of ART, note it).
- The elephant in a snake: add it as a subject to the generator (docs/drawing-mockups/drawing-gen.mjs): a long snake whose body has a big rounded lump in it shaped like an elephant (head and trunk at one end of the lump, small legs and a tail suggested by the silhouette), drawn at levels 1 to 6 like the other subjects, in palette colours only, no readable text, and no name or caption that names the book or its author; the nod is the picture alone. It must read at levels 3 and up as 'a snake that swallowed something elephant-shaped'; at levels 1 and 2 it can be charmingly bad (a wobbly snake with a lump). Render a sheet for it at levels 1 to 6 at 8x in docs/drawing-mockups/ like the cat and house sheets, add it to the ladder sheet and the subject lists in the note (where it unlocks: propose a level, for example a surprise subject at a higher level, or one the sketchbook offers rarely; make it a delightful discovery and not a collectible chore), and check the generator's built-in determinism and palette check still pass.
- The viewing requirement is critical: the agent and a fresh reviewer must each LOOK at the new images (the elephant-in-a-snake sheet at levels 1 to 6 and the updated ladder sheet) and say plainly whether it reads as an elephant inside a snake, whether it is charming, and what is off. No game code changes. Standard checks pass (`npm run issues:check -- --validate`); quiet collecting; reference-photos/ untouched. Open decisions (the medium model, where the elephant unlocks) go in the issue file with `npm run issues -- ask` and a recommended default each.

## Progress log
- 2026-11-30 (planner): filed on main from Marc's suggestions after issue 256 and started.
