---
id: "249"
title: "Redesign the east windows in true top-down, with a sill that holds things"
short: "Window redesign"
status: todo
owner: marc + claude
depends_on: ["235"]
summary: "Mockups of the east windows as seen from above (frame, glass, blinds, sill) so the sill and the blinds read correctly."
kind: design
changelog: none
decisions:
  - id: d1
    who: marc
    q: "Which window design for the two east windows? (Options page group East windows redrawn from above.)"
    options:
      - "F: whole window length, deep sill, a 3 px bunched-blinds block over the sill's back at the top (reads more as a sill or counter; closed blinds weak)"
      - "G: your example at full window length: sill, ink jamb, frame and 2 px glass; the blinds stack at the bottom beside the glass; reads like your example and the blinds never extend past the sill"
      - "H: G with an explicit frame (dusk jamb, mist glass edge, a bar across the glass making two panes) and the stack at the top; the most window-like at 8x"
      - "keep A or D and skip the redesign"
    recommendation: "H: G with an explicit frame (dusk jamb, mist glass edge, a bar across the glass making two panes) and the stack at the top; the most window-like at 8x"
    status: answered
    answer: "H: G with an explicit frame (dusk jamb, mist glass edge, a bar across the glass making two panes) and the stack at the top; the most window-like at 8x"
    by: marc
    on: 2026-11-29
needs: [{who: marc, kind: try, why: "Look at the window designs: cd ~/Dev/repos/mcordova47/sim-worktrees/249-window-redesign && npm run tools -- options, group East windows redrawn from above (the three side-by-side strips at 8x for F, G and H beside NOW, A and your example); at 1x all six look alike (two white boxes with a dab of tan); then answer d1 in the issues tool", since: 2026-11-29}]
---

## Goal
Marc (2026-11-29), after seeing the flat sill (issues 235 and 248): look D reads wrong, look A reads better but is not great. His reading: the room is near top-down (the bed is shown almost straight down), so a side-view window looks sideways; with D the vertical blinds seem to extend past the sill, or if they are at the top the creases run the wrong way; A at least reads as a top-down view of a window with vertical blinds that do not extend past the sill. He asks whether the whole window needs a redesign. The planner's analysis: from above, vertical blinds hang just inside the glass and appear as a thin strip along the wall (open: bunched into a short stack at one end of the window; closed: the full window length); the sill is a surface that projects from the wall into the room, as long as the window, with the blinds strip behind it against the wall.

## Acceptance criteria
- Mockups only (no game change): on the options page (`npm run tools -- options`, a new group, state open) at least three whole-window designs in true top-down for the two east windows (each the tile column 16 px wide and the window's length), drawn from scratch to the room's style (docs/art-style.md viewpoint rule; look at how the other wall pieces such as the bookshelf, the radiator and the south-wall pieces are drawn from above), each with: the wall and window frame, the glass (so it still reads as a window at 1x), the blinds strip (open: stacked at one end; closed: full length; the slats read as vertical blinds seen from above, not as horizontal stripes unless you argue otherwise), the sill (its length, depth and top colour; items 16 px wide such as the dried arrangement and the vase must fit on it, trinkets ≤10x8 and low plants too), and the interplay (where the blinds sit relative to the sill). Variations to explore: sill depth, whether the blinds strip sits behind or beside the glass, whether the open blinds stack at the top or bottom of the window, and a more explicit frame. Include the current looks A and D for comparison, and Marc's example art/window-sill-example.png for reference.
- For each design a one-line 'why' and a caption on how it differs from A, D and Marc's example; show each at 8x in the crop Marc uses (the east wall strip with the bed beside it), open and closed, with items on both sills, and at 1x as the whole room composite, and in the real game's draw order. The agent and a fresh reviewer must each LOOK at the rendered options page (their own screenshots at 8x and 1x) and say plainly whether each design reads as a top-down window, whether the blinds appear to extend past the sill, and whether the window still reads as a window at 1x; reject any design that fails.
- Recommend one, put Marc's pick as an open decision in the issue file with `npm run issues -- ask` (recommended default). Do not change the game sprites in this issue: the build follows as a separate issue after Marc picks. Standard checks pass.

## Progress log
- 2026-11-29 (planner): filed on main from Marc's feedback on issue 248; started.
