---
id: "250"
title: "Build the framed window (design H) for the two east windows"
short: "Framed window H"
status: todo
owner: marc + claude
depends_on: ["235", "249"]
summary: "Put design H (frame, two panes, blinds stack at the top, a sill that holds items) into the game for both east windows."
kind: build
changelog: "The two east windows are redrawn as framed windows seen from above, with a sill that holds small things."
needs: [{who: marc, kind: try, why: "Look at the framed window H: cd ~/Dev/repos/mcordova47/sim-worktrees/250-window-h && npm run dev, open http://localhost:5173/?own=trinket-goose-egg,plant-pampas,plant-bonsai,plant-lavender (add &set=blinds:0 for closed blinds), stand at col 17 row 6 (lower) or row 4 (upper) facing east, Tab to Change sill; options page: npm run tools -- options, open the 'East windows redrawn from above (issues 249 and 250)' entry under Gone through", since: 2026-11-30}]
---

## Goal
Marc (2026-11-29) picked design H from the window redesign mockups (issue 249, options page group 'East windows redrawn from above'): the sill at the window's full length with an explicit frame (dusk jamb, mist glass edge, a bar across the glass making two panes) and the bunched blinds stack at the top. This supersedes the sill looks of issues 235 and 248 (248 is dropped by this).

## Acceptance criteria
- The H sprites are on the unmerged branch `issue/249-window-redesign`, in its worktree ~/Dev/repos/mcordova47/sim-worktrees/249-window-redesign/art/options/window-redesign/ (read-only: copy the files into your branch; do not merge that branch). Replace the three window sprites (art/src/window-blinds-open.sprite, window-blinds-closed.sprite and the base window-blinds.sprite) with H (open, closed, base), run `npm run sprites`, keep the old looks D and A on the options page as unchosen (mark H IN THE GAME / the group shipped with a picked line) and add the 249 group's candidates to the options page if they are not already on main (the options group, `scripts/options.mjs` comparison strip and why lines from 249 are not on main: bring over what the page needs, or simply mark H shipped on a fresh small group with the H cards).
- Re-check the item cells (16x16 at abs (288, 60) and (288, 108)) against H: every item a sill takes (trinkets, dried arrangements, the vase, low plants and the cuttings) must stand on the sill top and clear of the front lip; the 249 notes say that in G and H 29 of 31 items overlap the jamb and frame columns by 1 to 2 px, and that items in the closed state go 1 px over the blinds strip: decide with a screenshot whether that is fine or whether the cell x or the sill art needs a small change; adjust the slot x/y, prop offsets, the pinned test in src/game/window-sill-235.test.ts (so it covers H) and stale text; say what you chose and why.
- The viewing requirement is critical (previous rounds were rejected for not looking): the agent and a fresh reviewer must each look at the rendered options page at 8x in the east-wall crop beside the bed (open and closed, items on both sills) and at the game at 3x and 1x with their own screenshots and say plainly what they saw: does it read as a window from above, do the blinds appear to extend past the sill, does the window still read as a window at 1x (the 249 finding: at 1x every design looks like two small white boxes; do not hide a regression)?
- Docs: update docs/decor.md ('What issue 235 built' notes the look) and docs/window-sill-design.md where it describes the art. Standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); quiet collecting; unverified items listed.

## Progress log
- 2026-11-29 (planner): filed on main from Marc's pick of H (issue 249 d1) and started.
