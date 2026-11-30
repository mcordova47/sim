---
id: "255"
title: "Interleave the encounter ladder so kinds are spread out"
short: "Ladder interleave"
status: done
owner: marc + claude
depends_on: ["183"]
summary: "The ladder runs in long single-kind stretches (12 outfits, 15 trinkets, 7 plants, 32 furniture); spread the kinds out."
kind: build
changelog: "Random ads now offer a better mix of things instead of long runs of one kind."
unverified:
  - "No draws were looked at in the dev server (?days=...&encounter=random); the spread was checked by script over the real LADDER, not by playing."
  - "Whether the woven order feels right (which furniture or trinket comes when) is Marc's to judge by play."
  - "Seven tests fail on the branch because of Marc's alt-hoodie commit, not this issue (see the log); they were not touched."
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
- 2026-11-30 (claude): started on branch alt-hoodies in ~/Dev/repos/mcordova47/sim-worktrees/alt-hoodies. Merged main into it first with a normal merge commit (the issue file and everything since), ran npm install. Marc's commit a1cce962 (three alt hoodies, sprites, three lines each in decor-data.ts, encounter-ladder.ts and outfits.ts) is kept. Read: encounter-ladder.ts and its test, docs/random-encounters.md sections 15 and 16, ENCOUNTERS.window (size 5, repeatShare 1/3, specialShare 0.15), encounter-draw.ts (the window is the next 5 unowned items; a shop is drawn by the kind of the chosen item), occasions.ts (gifts are lists by occasion and do not read the ladder; nothing reads the ladder order as the gift order except the old encounter-ladder.test.ts "gift-day order" test and five decor tests that asserted "after the alebrijes/bonsai").
- 2026-11-30 (claude): built. The weave is a script (scratchpad, not in the repo): each kind is laid at evenly spaced places between a start and an end (art, lamp, plant, trinket first; outfit and coffee next; rug, instrument and furniture a little later but all inside the first 20; every kind ends in the last fifth), ordered within the kind by tier (easy first) with the famous paintings, trees, hard furniture and sofas pushed late; then merged by place and clashes fixed. Result: 113 items, same ids, same tiers, alt hoodies present.
  - Before (runs): A2 L1 P1 A1 L1 A2 L1 A1 P1 A1 P2 A1 P2 A1 P1 O12 R2 T1 R1 T1 C1 R1 T1 C1 R1 T1 C1 R1 T1 C1 R1 T1 C1 R1 I1 C1 R1 I2 R1 T15 P7 F32 O3. Longest run: A2 L1 P1 O12 R2 C1 I2 T15 F32 (P7 later). Of 109 windows of 5 (all unowned), 50 held one kind only; mean 1.88 kinds per window.
  - After: A L P T O T P I C A R T O F P T F O F R T F P A O F T C F P R F T O F A T F P O F R T F C F O P T L A F R F T O I P F T F O F C A R T P F F T O F P F R T O A F T F P C F O R T F P F T A O F F R T P F O C T F L I A F P O R T F (A art, L lamp, P plant, T trinket, O outfit, C coffee, R rug, I instrument, F furniture). Longest run: 1 for every kind except furniture 2 (twice). No window of 5 holds one kind; mean 4.39 kinds, fewest 3.
  - First 20 after: art-concert-poster, lamp-warm, plant-dried, trinket-finger-skateboard, outfit-casual, trinket-alebrije-frog-turtle, plant-pothos, instrument-harmonica, coffee-french-press, art-robin, rug-striped, trinket-telescope, outfit-pajamas, furniture-record-stand-crate, plant-spider, trinket-goose-egg, furniture-record-stand-wire, outfit-casual-hoodie, furniture-record-stand-cabinet, rug-bed-field. The first window is a poster, a lamp, dried flowers, a skateboard and casual clothes. The last item is the big analyst sofa; the great wave is at 93 and starry night at 107; the grey hoodie is 18 and the alt hoodies 40, 47 and 62.
  - Player experience: the window is 5 items, so the shops (drawn by the kind of the chosen item) now show a mix at every point instead of the same shop for a dozen ads; a repeat (1 in 3) is of anything owned, so it follows the same mix; special ads (15%) are outside the window and unchanged. Easy small things come first, so the early failure rate is low; hard things are mostly late.
  - Files: src/game/encounter-ladder.ts (data and header comment), encounter-ladder.test.ts (the old gift-day test replaced by the spread tests: runs at most 3, every kind with 8 or more items in the first 20, first window at least 4 kinds, no kind used up early, small before big, alt hoodies separated), encounter-draw.test.ts (the window test now uses the new first items), five decor tests (decor-alebrijes-201, 204, floor-trees-189, low-plants-188, goldfish-215) lose their "after X on the ladder" order assertions and keep membership and tier, docs/random-encounters.md (section 16 text and the full table, now 113 rows with kind and difficulty; the Gift column is gone because gifts are occasions). docs/gifts-by-occasion-design.md still says the ladder starts with art-robin; it is a design note and was left.
  - Checks: npm run build ok; npm run sprites leaves git clean; check:dist ok; issues:check --validate ok. npm test: 7 failures, all of which fail on alt-hoodies before my changes (verified by stashing) and come from the alt-hoodie commit: outfit-main.test.mjs, outfits-page.test.ts (2), checkpoints-stage-a, decor-entries, encounter-draw "the pool is data" (outfit count 12), outfit-towel-184. They are asked about in d1; I did not touch them.
  - Not checked: no dev-server draws were looked at.
- 2026-11-30 (review, fresh agent): verdict approve. My own script over the real LADDER, compared with `git show c8e25f6c:src/game/encounter-ladder.ts`: 113 items both sides, no duplicates, nothing dropped or added, every tier identical for every item; the alt hoodies are at 40 (blue), 47 (green), 62 (pink), all easy, outfit-casual-hoodie at 18. Kinds: art 9, lamp 3, plant 14, trinket 21, outfit 15, instrument 3, coffee 6, rug 10, furniture 32. Longest run: 1 for every kind except furniture 2. The kind string I got is the same as the log's "After" string. First 20 span all 9 kinds, so every kind of 8 or more items is in them. First window: poster, warm lamp, dried flowers, finger skateboard, casual clothes (5 kinds out of 5). All 109 windows of 5 hold at least 3 kinds (none single, mean 4.39). Every kind's last item is at place 102 or later (of 113). Small before big: art runs easy, then normal, then the great wave (93) and starry night (107) last; the 14 sofas run easy (69, 70, 73), normal (75 to 91), hard (96 to 113, the analyst couch last at 113); trinkets and rugs end hard. Furniture tiers are not strictly sorted (an easy bookshelf at 52, hard suitcase players at 44 and 46, a hard trunk nightstand at 61 and pine desk at 63 before the easy sofas) but the sofas and the couch are late. Nothing reads the ladder order as a gift order: encounter-draw.ts only uses ladderOrder for the window; occasions.ts, decor-worn tests and deliveries tests do not read it; the changed decor tests keep membership and tier. The table in docs/random-encounters.md has 113 rows and matches LADDER by place, name, kind and tier (checked by script). Checks I ran: npm run build ok; npm run sprites leaves git clean; check:dist ok; issues:check --validate ok (290 files valid, summary-length warnings only on other issues); npm test: 7 failed, 4986 passed, in 6 files. The 7 failures are outfit-main (14 design values), outfits-page (2: 8 not 5 outfits listed, a name missing), checkpoints-stage-a (counts 60 vs 57), decor-entries, encounter-draw "the pool is data" (expects 12 outfits, there are 15), outfit-towel-184 (outfit count). All are counts or lists of outfits that grew from 12 to 15 with the alt hoodies; none reads the ladder order, and the files they test have no change since a1cce962. Not caused by this issue; d1 is Marc's. Nits, not blockers: docs/decor.md lines 584 and 633 and docs/gifts-by-occasion-design.md lines 130 and 209 still describe the old ladder order ("after the alebrijes", "starts with art-robin", "starts from the gift-day order"); the author named the design note as left. Unverified by me: no dev-server draws were looked at, and the feel of the order is unplayed. Decisions d1 to d3 stay open for Marc.
- 2026-11-30 (claude): d1 answered yes; fixed the 7 failures in a separate commit. What each test protects and the new value: (1) scripts/outfit-main.test.mjs "design's values": pins the main colour of every outfit; extended with the three hoodies (sky, fern, blush, as in outfits.ts), 14 to 17. (2) checkpoints-stage-a GIFT_ITEMS length: pins the size of the gift item list; the three hoodies are in it, 57 to 60. (3) decor-entries "not duplicated": every item note must be different; the three hoodies copied the grey hoodie's note, so I gave each its own (THE SAME POCKETS, BUT BLUER / GREENER / PINKER; Marc may reword) instead of loosening the test. (4) encounter-draw pool outfits count 12 to 15 (the pool includes them). (5) outfit-towel-184: found a real problem, not a count: the hoodies had been inserted in the middle of OUTFITS, which moves the saved outfit number of every outfit after the grey hoodie (the file says add at the END because `outfit` saves the index). I moved the three lines after the towel, so no saved number changes (pajamas-robe stays 12, towel 13) and the test now pins the towel at 13 and the three hoodies at 14 to 16, in place of "towel is last". (6) outfits-page cursor test: the casual list in OUTFITS order is now the five old ones then the three hoodies (8 entries). The outfits-page name-fits test passes again after the move. No assertion was weakened. Whole suite green (one unrelated transfer test failed once and passed on rerun).

