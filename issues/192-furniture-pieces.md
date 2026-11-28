---
id: "192"
title: "Furniture: replacements for the nightstand, desk, sofa and bookshelf"
short: "Furniture pieces"
status: todo
owner: marc + claude
depends_on: ["172"]
summary: "Replacement sprites for four single-sprite furniture pieces, as items in furniture slots like the record stand."
kind: build
changelog: "New nightstands, desks, sofas and bookshelves can turn up and replace the old ones."
decisions:
  - id: d1
    who: marc
    q: "Which nightstands? Open the options page (group Nightstand): A apple crates, B teal mid-century cabinet, C cane cabinet, D steamer trunk."
    options:
      - "A, B and D (keep three)"
      - "all four"
      - "none of these: I will look up inspo"
    recommendation: "A, B and D: C (cane) reads as a flat strip at this size"
    status: answered
    answer: "all four nightstands (A, B, C, D); the trunk (D) looks like it is on its side: redo it with the perspective adjusted to a diagonal view from above (the front on the north strip, the lid as the top surface)"
    by: marc
    on: 2026-11-28
  - id: d2
    who: marc
    q: "Which desks? Group Desk: A white laminate on steel legs, B dark walnut, C teal with a drawer, D pale pine on trestle legs."
    options:
      - "all four"
      - "A, B and D"
      - "none of these: I will look up inspo"
    recommendation: "all four (they differ most in colour and legs, and all keep the laptop, the two corners and the knee space)"
    status: answered
    answer: "all four desks (A, B, C, D)"
    by: marc
    on: 2026-11-28
  - id: d3
    who: marc
    q: "Which sofas? Group Sofa: A teal velvet, B dusk-blue Chesterfield, C cream linen with a knit throw, D mustard corduroy daybed."
    options:
      - "A, B and D"
      - "all four"
      - "none of these: I will look up inspo"
    recommendation: "A, B and D (C is pale and the closest to the floor tone; D is loud but clear)"
    status: dropped
    note: "replaced by d6 (the sofa colours and the couch)"
    by: marc
    on: 2026-11-28
  - id: d4
    who: marc
    q: "Which cube bookshelves? Group Cube bookshelf: A white, B dark walnut, C black frame with a light top, D dusk blue."
    options:
      - "A, B and D"
      - "all four"
      - "none of these: I will look up inspo"
    recommendation: "A, B and D (C's side rails crowd the pots)"
    status: answered
    answer: "all four bookshelves (A, B, C, D)"
    by: marc
    on: 2026-11-28
  - id: d5
    who: marc
    q: "The starting things are now 18, so the THINGS page has two pages on the wide view (it had one). Leave it, or add a fourth row of cells?"
    options:
      - "leave it: two pages"
      - "a fourth row on the wide view"
    recommendation: "leave it: two pages (nothing is lost, and the page already pages)"
    status: answered
    answer: "as recommended: leave the THINGS page at two pages"
    by: planner
    on: 2026-11-28
  - id: d6
    who: marc
    q: "Furniture (192, d6): the sofa colours: Marc likes the sofa shapes but not all the colours (teal is not liked for a whole sofa, the mustard daybed colour and the cream sofa's throw colour are not liked). What next?"
    options:
      - "show colour and pattern swatches on the sofa forms to choose from (teal as an accent such as cushions or trim), recolour the daybed and the throw, and add an old analyst-style couch (a long reclined couch with a raised head end)"
      - "recolour the existing four only"
    recommendation: "show colour and pattern swatches on the sofa forms to choose from (teal as an accent such as cushions or trim), recolour the daybed and the throw, and add an old analyst-style couch (a long reclined couch with a raised head end)"
    status: answered
    answer: "sofas: A4, A9, B1, B2, B3, B12, B14, C5, C6, C10, D1, D3, D11 and E4"
    by: marc
    on: 2026-11-28
needs: [{who: marc, kind: try, why: "Look at the shipped desks and nightstands and the sofa swatches: cd ~/Dev/repos/mcordova47/sim-worktrees/192-furniture-pieces && npm run tools -- options (groups Sofa and Sofa colours and patterns); ?own=furniture-desk-white,furniture-desk-walnut,furniture-desk-teal,furniture-desk-pine,furniture-nightstand-crates,furniture-nightstand-midcentury,furniture-nightstand-cane,furniture-nightstand-trunk in npm run dev; pick sofas (d6, for example 'sofa B3, A13, D8' or 'couch E2'), bookshelves (d4) and the THINGS pages (d5); say 'looks great' to merge what is built", since: 2026-11-28}]
---

## Goal
Step N of `docs/decor-expansion-design.md` (section 8), with Marc's answer (furniture only through the delivery pipe and the item pool, one piece at a time) and the pattern issue 172 built for the record stand (a `furniture` slot on the piece, the piece keeps its sprite name and object name, the old piece goes to the inventory): nightstand (48x16 at (224, 16): keep the phone prop at local x 18, the painting above, the top strip free in the middle, the swap task for the bed painting), standing desk (64x32 at (96, 16): keep the laptop where the typing pose is (local x 32-47) and the two free corners (the trinket slot and clutter)), sofa (96x32 at (32, 80): keep the cushions where the poses are (`sit-sofa` local x 61, `read-sofa` local x 45), the north side stays the standing edge), cube bookshelf (16x64 at (160, 16): keep the plant pots and their props, the bare oak where the pots sit and no baked items there; it now has three pot slots and the cubbies: check issues 182 and 187). Poses that draw their own piece (typing at the desk, sitting on the sofa) must still look right with a replacement: say how each pose finds its piece and what you did.

## Acceptance criteria
- Per piece: a `furniture-<piece>` slot with the current piece as the owned default, a swap task ('Change nightstand', 'Change desk', 'Change sofa', 'Change bookshelf': no 'the'), 2 to 4 replacement designs each as items (Marc picks designs like for the record stand: put candidates on the options page first (`npm run tools -- options`) and ship only after Marc picks; ask via an open decision), the viewpoint rule (the south-wall pieces are drawn from behind: the sofa is, and the front faces north: remember the orientation lesson of issue 172: look at the original as the template), the THINGS cell for big things (crop or reduce: decide and say), the new items are in the item pool and the ladder (a furniture shop exists from issue 172), no gift days; tests (the poses, task spots, solids unchanged, the golden frames for a fresh game unchanged); Look at all art and the result in the running game yourself (dev server with `?own=` ids; see docs/decor.md) at 1x and 8x on desktop and phone size and say what you saw; the reviewer must too; give Marc exact commands with absolute `~/...` paths.
- Stage the work if it is too big for one review: the nightstand first, then desk, sofa, bookshelf, each independently releasable.
- Standard checks pass: `npm test`, `npx tsc --noEmit`, `npm run build`, `npm run check:dist`, `npm run issues:check -- --validate`, `npm run sprites` leaves git clean; golden frames for a fresh game unchanged unless the issue says which change; new strings into docs/text-review.md; docs/decor.md 'What issue NNN built' (use this issue's number); a `changelog:` line (at most 140 characters) stays.

## Progress log
- 2026-11-25 (planner): filed on main from the merged designs; not started (Marc asked to file the remaining build issues without starting them).
