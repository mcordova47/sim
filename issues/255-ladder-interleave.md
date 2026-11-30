---
id: "255"
title: "Interleave the encounter ladder so kinds are spread out"
short: "Ladder interleave"
status: todo
owner: marc + claude
depends_on: ["183"]
summary: "The ladder runs in long single-kind stretches (12 outfits, 15 trinkets, 7 plants, 32 furniture); spread the kinds out."
kind: build
changelog: "Random ads now offer a better mix of things instead of long runs of one kind."
decisions:
  - id: d1
    who: marc
    q: "Your alt hoodie commit raises the outfit count from 12 to 15, which fails 7 tests (outfit counts, the outfits page, the outfit-main design values, the checkpoint and decor-entries counts). Fix them in a follow-up commit on alt-hoodies?"
    options:
      - "yes: update the counts and lists in a follow-up commit on alt-hoodies"
      - "no: you will fix them with the hoodie work"
    recommendation: "yes: update the counts and lists in a follow-up commit on alt-hoodies"
    status: answered
    answer: "yes: update the counts and lists in a follow-up commit on alt-hoodies"
    by: planner
    on: 2026-11-30
  - id: d2
    who: marc
    q: "Keep the spread test at runs of at most 3 (the data has 2) rather than testing at 2?"
    options:
      - "keep 3"
      - "test at 2"
    recommendation: "keep 3"
    status: answered
    answer: "keep 3"
    by: planner
    on: 2026-11-30
  - id: d3
    who: marc
    q: "Keep the alt hoodies spread out (positions 40, 47 and 62) rather than next to the grey hoodie?"
    options:
      - "keep spread"
      - "move them next to the grey hoodie"
    recommendation: "keep spread"
    status: answered
    answer: "keep spread"
    by: planner
    on: 2026-11-30
needs: [{who: marc, kind: try, why: "Look at the new ladder order: ~/Dev/repos/mcordova47/sim-worktrees/alt-hoodies/docs/random-encounters.md (113-row table) and the kind sequence; the branch alt-hoodies is yours: push it from ~/Dev/repos/mcordova47/sim-worktrees/alt-hoodies with git push -u origin alt-hoodies, or tell me to merge it", since: 2026-11-30}]
---

## Goal
Marc (2026-11-30): the encounter ladder (src/game/encounter-ladder.ts) is not shuffled at all because it was built from the old gift-day order and then each new batch of items was appended: art, lamps and plants first, then 12 outfits in a row, a mixed middle of rugs, trinkets, coffee and instruments, then 15 trinkets, 7 plants and 32 furniture items at the very end. Since the window is the next 5 items you do not own, a player gets long stretches of one kind. Marc asked for the interleaving to be done on his branch `alt-hoodies` (it adds alternate hoodie colours and their ladder lines), whose worktree is ~/Dev/repos/mcordova47/sim-worktrees/alt-hoodies.

## Acceptance criteria
- Work on the branch `alt-hoodies` in that worktree (do not create another branch; do not touch origin; commit locally; Marc pushes). The issue file (this file) is on main: first merge main into alt-hoodies with a normal merge commit so the issue file, the log and the later work are on the branch, and say so in your log.
- Re-weave `LADDER` so that adjacent items rarely share a kind: a stretch of at most 3 of the same kind in a row except where a kind has too many items to avoid it (furniture has 32 and will need to be spread across the whole ladder, not stacked at the end). Rules: keep every item's tier (easy, normal, hard) as it is; keep every item in the list (nothing dropped, nothing added except Marc's three alt hoodies already in the branch: keep their lines next to the original hoodie's neighbours in the new order, grouped with the outfits, each separated by other kinds); big or special things (the sofas, the couch, the dramatic furniture, the famous hard paintings) come later in the order within their kind and the easy small ones earlier, so the early game offers small cheap things; no kind is exhausted early and nothing special is lost (the starting window should offer a mix of art, lamps and plants and a trinket, not 12 outfits); roughly even spread of each kind across the whole list (for example, place each kind's items at evenly spaced positions, then interleave and fix local clashes by hand). The order of the old gift-days no longer matters (gifts are monthly occasions now: src/game/occasions.ts lists, and the old day checkpoints are retired); check whether anything still reads the ladder order as the gift order (encounter-ladder.test.ts, decor-worn.test.ts, deliveries tests, docs) and update those tests and comments.
- Add a test that pins the spread: no kind runs more than 3 in a row (with a stated allowance if you need one for a kind), every kind appears in the first 20 items if the kind has at least 8 items, and every item of the item pool is in the list exactly once (already tested). Update the ladder table in docs/random-encounters.md ('The ladder, in order' and the section on the ladder) and the comment block at the top of the ladder file (it says the ladder starts from the gift-day order: no longer true).
- Show Marc the result before and after in the log and the hand-back: the kind sequence before (the runs) and after (a compact string like A P L T F ...), the first 20 items, and the longest run per kind; the full table is in the docs.
- Standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`). A fresh reviewer checks the criteria with their own script over the real LADDER (runs, tiers unchanged for every item, nothing dropped, the alt hoodie lines present), and says what they saw. Nobody can play the encounters over days: the dev shortcut `?days=...&encounter=random` can draw ads: say if you looked at a few draws in the dev server.

## Progress log
- 2026-11-30 (planner): filed on main from Marc's request to interleave on his branch alt-hoodies and started.
