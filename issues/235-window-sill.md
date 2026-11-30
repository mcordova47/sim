---
id: "235"
title: "Window sill: two places for still things on the east windows"
short: "Window sill places"
status: todo
owner: marc + claude
depends_on: []
summary: "Two sill places (one per window, with a ledge) that take trinkets, dried arrangements, still low plants and later cuttin"
kind: build
changelog: "The two east windows get a ledge that holds small things."
decisions:
  - id: d1
    who: marc
    q: "Which ledge look for the two east windows? (Mockup: the options page group Window ledge, issue 235.)"
    options:
      - "A: an oak plank (cream top, tan front lip, the warm wood of the floor; in the build)"
      - "B: a white painted ledge flush with the window frame and radiator"
      - "C: a narrow slate stone slab, the coolest and shortest"
    recommendation: "A: an oak plank (cream top, tan front lip, the warm wood of the floor; in the build)"
    status: dropped
    note: "Marc (2026-11-29): the edge-on ledge makes the whole window look like it is on its side; he had read the windows as vertical blinds pushed to the side. He drew an example (art/window-sill-example.png in the 235 worktree) of a sill seen from above; the ledge looks are being redrawn in that perspective and a new pick will be asked"
    by: marc
    on: 2026-11-29
  - id: d2
    who: marc
    q: "Which look for the flat sill on the two east windows? (Mockup: the options page group Window ledge, issue 235.)"
    options:
      - "A: pale painted (closest to your example; matches the frame, radiator and bed linen; in the build)"
      - "B: oak (more contrast for pale items like the pampas and white vase)"
      - "C: slate"
    recommendation: "A: pale painted (closest to your example; matches the frame, radiator and bed linen; in the build)"
    status: dropped
    note: "the looks were redrawn in round 3 (a fourth look D added); asked again as d3"
    by: marc
    on: 2026-11-29
  - id: d3
    who: marc
    q: "Which look for the flat sill on the two east windows? (Options page group Window ledge, issue 235; each look has a caption saying how it differs from your example.)"
    options:
      - "A: his proportions, 12x24 pale sill with outline and mist lip"
      - "B: oak, reddish top with grain and a dark lip (reads a bit like a crate; dark trinkets lose contrast)"
      - "C: slate, cool stone top (the heaviest object on the wall)"
      - "D: shorter pale sill, 12x18, so wall, blinds and glass show above it and the window stays a window (in the build)"
    recommendation: "D: shorter pale sill, 12x18, so wall, blinds and glass show above it and the window stays a window (in the build)"
    status: open
needs: [{who: marc, kind: try, why: "Look at the ledge: cd ~/Dev/repos/mcordova47/sim-worktrees/235-window-sill && npm run tools -- options (group Window ledge, first on the page); game: npm run dev, open ?own=trinket-goose-egg,plant-pampas,plant-bonsai (add &set=blinds:0 to close the blinds), stand at col 17 row 6 (lower window) or col 17 row 4 (upper), face east, Tab to Change sill, E. Then answer d1 (ledge look) in the issues tool", since: 2026-11-29}, {who: marc, kind: try, why: "Look at the flat sill: cd ~/Dev/repos/mcordova47/sim-worktrees/235-window-sill && npm run tools -- options (group Window ledge, first); game: npm run dev, open ?own=trinket-goose-egg,plant-pampas,plant-bonsai (&set=blinds:0 closes the blinds), stand at col 17 row 6 (lower) or col 17 row 4 (upper) facing east, Tab to Change sill, E. Then answer d2 (look). Note: your example art art/window-sill-example.png (1.2 MB) is committed on the branch (c2ccac20) and would merge into main: say if you want it dropped", since: 2026-11-29}]
---

## Goal
Stage A of the design. Replaces the sill half of issue 169 (169 keeps the wall shelf). Marc looks at a mockup of the ledge on a fresh game first (as issue 169 d1 did for the shelf): put the mockup on the options page or in docs and record a `try` need before building the final art.

Design: docs/window-sill-design.md (issue 226; all nine decisions are answered in issues/226-window-sill-holds-anything.md; the main ones: copies must be ephemeral (d1), two sill places sharing one ledge (d2), at most the plant and its cutting (d3), no care at first (d4), the four houseplants are cuttable (d5), the plant must be grown (d6), a cutting arrives potted at once (d7), only cuttings stand on the sill, not the houseplants (d8), the sill also holds trinkets, still dried arrangements and still low plants (d9)).

## Acceptance criteria
- `sill-window-lower` and `sill-window-upper` slots (no default), their props on the two windows (abs (288, 112) and (288, 64), 16x16), the window pieces renamed and each with its own swap task, the Examine gate (trinkets only) and the exclusion of the always-owned empty vase and bowl, `plantKinds` takes the new kind `window`; the two window sprites edited (a ledge, open and closed) and the base sprite `window-blinds.sprite` kept in step; tests including the `apartment.test.ts` name check; golden frames re-recorded only if a fresh game's frames change (they should not: the places start empty); a 'What issue 235 built' section in docs/decor.md.
- Read docs/window-sill-design.md first (the sections named above and section 7's table). Tests as the note lists; look at everything you draw in the dev server at 1x and 8x and say what you saw; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; quiet collecting (nothing lost, nothing required, old saves load unchanged); unverified items listed.

## Progress log
- 2026-11-29 (planner): filed on main from the window sill design (issue 226).
