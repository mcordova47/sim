---
id: "248"
title: "Switch the window sill to look A"
short: "Sill look A"
status: todo
owner: marc + claude
depends_on: ["235"]
summary: "Marc picked look A (pale, 12x24) for the window sills; the build has look D (12x18)."
kind: fix
changelog: none
decisions:
  - id: d1
    who: marc
    q: "With look A the window barely reads as a window at 1x (only a 4 px glass strip is left; it can read as a niche or shelf with a blinds stripe), and the dried arrangement's top overlaps the glass strip because the item is 16 px wide and the sill 12. Keep A as you picked, or go back to D (a shorter sill, more window visible)?"
    options:
      - "keep A (your pick; D stays on the options page and is one file copy away)"
      - "switch to D (12x18, more window shows)"
    recommendation: "keep A (your pick; D stays on the options page and is one file copy away)"
    status: dropped
    note: "Marc (2026-11-29): superseded by the window redesign (issue 249); 248 waits for it"
    by: marc
    on: 2026-11-29
needs: [{who: marc, kind: try, why: "Look at look A in the game and on the options page: cd ~/Dev/repos/mcordova47/sim-worktrees/248-sill-look-a && npm run tools -- options (open the Window ledge line under Gone through; card A is IN THE GAME) and npm run dev, walk to col 17 beside the two windows (lower from rows 6 and 7, upper from row 4), Tab to Change sill; then answer d1 (keep A or D) in the issues tool", since: 2026-11-29}]
---

## Goal
Issue 235 shipped the window sills with look D (a shorter pale sill, 12x18). Marc (2026-11-29) picked look A (his proportions: a pale 12x24 sill with outline and mist lip), not D; the planner misread his 'the white sills look good' as D. Switch the build to A and make everything fit it.

## Acceptance criteria
- Copy A's three files from art/options/window-sill-top/ (sill-a-pale-open.sprite, -closed, -base) over art/src/window-blinds-open.sprite, window-blinds-closed.sprite and window-blinds.sprite; run `npm run sprites`; keep D and the others on the options page as unchosen candidates, mark A as chosen and in the game (the options page's badges: IN THE GAME / CHOSEN) and D unmarked.
- Re-check the item cells for A: the slots are at (288, 60) and (288, 108) (4 px up since round four of issue 235, chosen for D's sill rows 13 to 30; A's top surface is higher: rows 7 to 30 with the lip at row 29 or whatever the sprite has): every item a sill takes (trinkets, dried arrangements, the vase, low plants) must have its lowest drawn row on the sill's top surface and clear of the front lip and outline, and its top should not cover the window glass unnecessarily; adjust the slot y (and the prop offsets and the options-page composer) if A needs a different y than D, and say why; update the pinned test in src/game/window-sill-235.test.ts so it covers A, and the stale mentions of the old position (candidate A's caption on the options page, docs/window-sill-design.md lines about the lower half, the comments in apartment.ts and window-sill-235.test.ts).
- Look at the result yourself: the options page at 8x in the crop Marc uses (both windows, a trinket, a dried arrangement, a low plant and the vase, blinds open and closed), the game at 3x and 1x, and say what you saw (Marc earlier found the window barely read as a window when the sill covered too much: A leaves a 4 px glass strip: judge if the window still reads and say plainly); a fresh reviewer also looks at those views with their own screenshots and states what they saw. If A causes a real problem (items hang over, window unreadable), say so with screenshots and do not hide it: hand back with the choice for Marc.
- Update docs/decor.md ('What issue 235 built' mentions the look in the build). Standard checks pass.

## Progress log
- 2026-11-29 (planner): filed on main from Marc's correction (he meant A) and started.
