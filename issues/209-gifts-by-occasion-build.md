---
id: "209"
title: "Build gifts by occasion: twelve a year"
short: "Build gifts by occasion"
status: todo
owner: marc + claude
depends_on: ["208"]
summary: "Replace the day-by-day gift checkpoints with twelve occasions a year, starting with a birthday on day zero."
kind: build
changelog: "Gifts now arrive about once a month for occasions (a birthday, the solstices and equinoxes, and plain packages), instead of every few days."
decisions:
  - id: d1
    who: marc
    q: "Is the birthday line one dialog page (two sentences, as built) or two pages, one per line of the approved mockup?"
    options:
      - "one page, as built"
      - "two pages"
    recommendation: "one page, as built"
    status: answered
    answer: "one page, as built"
    by: planner
    on: 2026-11-28
needs: [{who: marc, kind: try, why: "Try the gifts by occasion: cd ~/Dev/repos/mcordova47/sim-worktrees/209-gifts-by-occasion-build && npm run dev, then open /?days=37 (first plain box, from mom), /?days=69 (summer solstice), /?days=365 (second birthday); a box arrives about a minute after loading by the door, stand above it facing down, press E; fresh game (no days) for the first birthday", since: 2026-11-28}]
---

## Goal
Build the design Marc approved in issue 208 (docs/gifts-by-occasion-design.md; every decision d1 to d8 is answered in issues/208-gifts-by-occasion.md): a 365-day game year laid out as real months with day zero on 13 April, twelve occasions (the birthday, the two solstices, the two equinoxes, seven plain packages from mom, brother, sister, a friend, a partner in rotation), one item each from themed lists, the day-based gifts retired for everyone, the three achievement gifts kept, random encounters untouched.

## Acceptance criteria
- Stages A to D of section 11 of the design, in one branch with a commit per stage and the game releasable at the end (not between: B and C land together here): `occasions.ts` data and its test; `Deliveries` occasion instances with the caught-up rule, pruning of past years' ids, the occasion id carried on pending and waiting entries and returned by `open()` (tolerant save field; old saves load as before and lose nothing); day checkpoints retired but kept as ordering data; the occasion line said once, before the OPENED lines, one page; docs pointers (decor.md, random-encounters.md); the tests that fire day gifts rewritten for occasions and every test importing `CHECKPOINTS` still passing.
- Old-save behaviour exactly as section 9: items owned stay owned; fired ids stay; only the latest reached occasion is delivered, once; never a pile (test a day-83 and a day-40 save, and a save at day 0 and at day 400).
- Dev check: `?days=37`, `?days=69` and `?days=365` in the dev server give the right box and line (show frames); the first-run birthday box arrives about a minute in with the Robin print, the line, then OPENED. No month, date or year appears anywhere in the game; no calendar or countdown.
- Mockup lines are drafts for the text pass: keep them deadpan and plain; add them to docs/text-review.md. Nothing assumes the player has a mom or a partner beyond the plain line Marc approved.
- Fresh reviewer verifies each acceptance point with their own checks (including the old-save cases and `npm run sprites`, `check:dist`, `issues:check --validate`). Nothing requires pushing; no deploy.

## Progress log
- 2026-11-29 (planner): filed on main after Marc approved the design and said yes to the build.
