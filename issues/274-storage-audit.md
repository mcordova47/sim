---
id: "274"
title: "Audit: how much storage the save and the sync use, and a budget"
short: "Storage audit"
status: review
owner: marc + claude
depends_on: []
summary: "Measure the real size of the save and the sync document, find what grows, and set a budget before more content lands."
kind: design
changelog: none
decisions:
  - id: d1
    who: marc
    q: "If the audit shows the budget is tight, what gives first?"
    options:
      - "compress or pack the biggest growers (tracks, paintings) and keep the content"
      - "cap the content (fewer frames, one sculpture, fewer stored pages)"
      - "raise the server body cap if it is cheap and safe to"
    recommendation: "compress or pack first, cap second, raise the cap last"
    status: open
unverified:
  - "A real player's save was not measured; the three cases are built from the game's data and caps."
  - "The browser's localStorage limit and Netlify's own limits are quoted from general knowledge, not tested."
  - "The planned pictures are a model (works.pieces is not a saved field until issues 268 to 270); packed lengths are exact, the JSON around them is estimated."
  - "Compression of real tracks and paintings is estimated from seven mock-up pictures plus a synthetic worst case."
  - "Review 2026-12-04: browser localStorage and Netlify limits still not tested; a real player save still not measured."
  - "Review round 2: the 180 KB ceiling of a hand-edited blob (round 1 figure, in the note but not in the test) was not re-measured."
needs:
  - who: marc
    kind: decide
    why: "Read docs/storage-budget.md: nothing is tight now (worst case 50.0 KB of a 60 KB hide-sync limit); answer d1 on what gives first when it is."
    since: "2026-12-04"
---

## Goal
Marc (2026-12-04) saw the painting and sculpting storage numbers and feels we are getting low on storage, and asked for "an arc" to look at it. Today the sync document has a 128 KB body cap on the server (docs/sync.md) and `SYNC.maxChars` of 256 KB in src/game/config.ts; the tracks may reach about 72 KB, a normal save a few KB; paintings (1,440 characters each), a sculpture (1,920), drawings (about 40 bytes each, 12 in the book) and the fridge and frames add more. Marc has already cut sculptures to one spot for now (issue 273) and wants frames kept few.

## Acceptance criteria
- A note, docs/storage-budget.md, self-contained, and the measurements behind it. Read docs/sync.md, src/game/config.ts (`SYNC`), the sync code under src/game/sync/, the save code, the tracks code (what the 72 KB figure is made of and whether it can be smaller), docs/painting-sculpting-design.md section on how many exist at most, and docs/drawing-design.md.
- It measures, with a throwaway script or a test committed under scripts/ or src/ (kept if useful, deterministic, no network): (1) the size of the local save and of the sync document today for a fresh game, a typical mid game, and a worst case where everything built so far is maxed; (2) the same with everything planned added (painting, frames, one sculpture, fridge, easel pages, sketchbook of 12), using the real packers from issues 265 to 267; (3) which parts grow fastest and which are loosest (tracks first); (4) the browser's own limit for where the save lives (localStorage or what the game uses) and the server's caps, and how close each case gets.
- It proposes a BUDGET: a table of what may use how much, a worst-case test that fails the build when a document goes over it (small and fast), and ranked options if it is tight (compress or pack, cap the content, trim the tracks, raise the cap), each with the saving in bytes. Decision d1 is Marc's; the note gives the evidence.
- No gameplay change and no change to saved formats in this issue; a worst-case size test is welcome. Standard checks pass (`npm test`, `npm run build`, `npm run issues:check -- --validate`). The agent and a fresh reviewer each re-run the measurements and say what they saw; anything not measured is listed as unverified.

## Progress log
- 2026-12-04 (planner): filed on main from Marc's worry about storage after the painting and sculpting numbers. Issue 273 (frames) may use its budget; the two run side by side.
- 2026-12-04 (claude): started. Plan: a deterministic vitest test that builds fresh, mid and worst saves from the real game data and the real packer (issue 266), measures the local save and the sync document, and holds a budget; then docs/storage-budget.md. No gameplay or saved-format change.
- 2026-12-04 (claude): built, status review. Files: `src/game/sync/storage-budget.test.ts` (12 tests, about 20 ms; `STORAGE_REPORT=1` prints the numbers), `docs/storage-budget.md`. Findings: the worst document with everything planned (36 fullest tracks, full book, all items, 3 frames, 1 sculpture, easel pages) is 48,570 bytes, 37 percent of the 128 KB server cap but 81 percent of the 60,000 character hide-sync limit, which is the first limit to bite. Tracks are 78 percent of the worst document (29.7 KB; the 72 KB in the docs is 36 times the 2 KB validator limit, the editor never writes over 781 bytes). Each frame costs about 1.6 KB, each sculpture 2.1 KB. localStorage on one device at worst 88 KB, under 4 percent of the browser's. Budget table and ranked options (trim tracks, compress, cap content, raise cap) are in the note; d1 stays open for Marc. Checks: `npm test` 223 files pass, `npm run build` ok.
- 2026-12-04 (review, fresh agent): verdict CHANGES NEEDED (small; nothing is tight and the conclusion stands, but two stated facts are wrong). Re-measured with my own throwaway scripts outside the repo (vite-node against the real normaliseDoc, DemoStore, gridToTrackText, ProgressStore code).
  - Reproduced: worst planned doc 48,570; 36 tracks 29,689; fresh 954; mid 10,103; hostile 36 x 2 KB 93,716; design max 52,914; localTotal 88,439; deflate 4,509. All match the note. Test is deterministic (same output on repeat runs).
  - Limits table matches the code: server maxBytes 128 KB (netlify/lib/sync-handler.mjs:13), keepaliveMaxChars 60000 (compared to body.length, client.ts:43), SYNC.maxChars 256 KB, maxTracks 36, maxTaskIds 300, maxRooms 100, DECOR.maxOwned 500, maxSeen 100, BOOK_MAX 12, HUNG_MAX 16, MAKE_TRACKS maxTracks 12, maxTextBytes 2048.
  - Budget test fails when a budget is exceeded: in a scratch copy outside the repo I lowered syncDocMax to 40000, piecesMax to 9 KB, progressMax to 8000, tracksLocalMax to 12000, serverCap to 90000, localTotalMax to 80000, and raised PLAN frames to 8; each made exactly one test fail with a clear message. Base copy passes.
  - Criteria: (1) note and measurements exist, self-contained: pass. (2) fresh, mid, worst, with and without planned pictures, real packer: pass (planned pictures are a model, as the note says). (3) growers ranked, tracks first: pass. (4) browser and server limits and closeness: pass for server (matches code), can't verify for browser localStorage (general knowledge). Budget table, failing test, ranked options with bytes: pass. No gameplay or format change: pass (diff is the note, the test and the issue file only). Standard checks: npm test 223 files pass, npm run build ok, issues:check --validate 309 valid. Re-run and say what they saw: done here.
  - FAIL 1, the largest track the editor can write is 822 bytes, not 781. The test's builder (maxTrackText) takes keys from a repeating pattern that is not all black keys, despite its comment. With every melody and bass note a black key (C#, D#, F#, G#, A#), a 24 letter title, tempo 180 and 96 notes of one step, gridToTrackText gives 822 bytes; DemoStore.save accepted 12 of them, and parseTrack reads it. So: 36 widest distinct tracks are 31,069 bytes (note: 29,689, "at the very most"), the worst planned document is about 49,950 (note 48,570; 83 percent of the 60,000 limit, not 81), and "never writes over 781" appears in the note (sections 1, 3, 4, 6) and the issue log. Conclusion unchanged.
  - FAIL 2, a track can be stored locally and carried at the full 2,048 bytes, not only by a hostile blob. DemoStore.add (used by sync arrival, achievements/feature.ts:292) stores the incoming text as given up to maxTextBytes. 14 padded 2 KB distinct tracks: 12 added, 2 refused as full; life.tracks.v1 then holds 25,194 bytes (note's worst local tracks figure is 12,544; with a draft about 27 KB). Still under the 32 KB tracksLocalMax and the test does not cover this path.
  - FAIL 3, the hostile ceiling is understated. The note says a hostile blob tops out at 93,716 (36 tracks at 2 KB with everything else normal). normaliseDoc also keeps up to 300 task ids and 300 skills, 100 rooms and long keys up to 64 characters, 500 owned items plus unknown ids, unlimited placed slots, long fired and seen ids. A hand-edited blob with all caps maxed and 36 distinct 2 KB tracks comes out of normaliseDoc at 180,572 bytes (tracks 75,241; stats 57,574; decor 33,965; deliveries 13,454), over the 128 KB server cap (the server answers 413 and the client reports refused; it is a gentle failure, under the 256 KB maxChars so it can be pasted in). Without the 2 KB tracks it is 111,602 alone. Hostile blobs only; no honest player gets near it. The note's statement that the server cap is never the first limit and the 72 percent figure should say "for a blob whose non-track parts are normal".
  - Minor: the design maximum (52,914) is only asserted under the server cap, not under 60,000, although the note's headline is the hide-sync limit; the test would not fail if a planned design maximum passed 60,000. The hung marks and book marks in the builder omit the optional m, v and x fields and use short place ids (about 0.5 KB more in a real worst case, immaterial).
  - Out of scope: none (diff touches only docs/storage-budget.md, the test and this issue file).
  - To do (author):
    - [x] Fix maxTrackText so it really is the widest track (all black keys on melody and bass; 822 bytes), say 822 and the 31,069 / about 49,950 figures in the note and the issue log, and drop "781" everywhere.
    - [x] Add the DemoStore.add path (12 tracks at 2,048 bytes, about 25 KB in life.tracks.v1) to the local worst case or say it in the note.
    - [x] State the true ceiling of a hand-edited blob (about 180 KB, over the server cap, refused with 413) and correct "hostile blob 93,716 / 72 percent" wording.
    - [x] Optionally assert the design maximum against the 60,000 hide-sync budget too (or say why not).
- 2026-12-04 (claude): review round 1 fixed, status review. maxTrackText now really is the widest track (black keys, 24 letter title): 822 bytes; the worst planned document is 49,950 (83 percent of the 60,000 hide-sync limit), 36 tracks 31,069, local total 90,293. Added a test for the DemoStore.add path (12 tracks at 2 KB, life.tracks.v1 27,600, under its 32 KB budget) and asserted the design maximum (54,294) against the 60,000 limit too. The note now says 822 everywhere and gives the reviewer's figure for a blob with every cap maxed (about 180 KB, over the server cap, refused with 413; not in the test). `npm test`, `npm run build`, issues:check pass.
- 2026-12-04 (review round 2, fresh agent): verdict CHANGES NEEDED, small and only in the note's arithmetic (the measurements, the test and the checks are good). Re-measured with my own scripts outside the repo (vite-node and vitest on the real gridToTrackText, DemoStore, normaliseDoc) and by running `STORAGE_REPORT=1` on the test.
  - Confirmed: widest track 822 bytes (my own all-black-keys builder 822 for the editor's range; a random search of 3,000 grids never beat 796; parseTrack reads it); 36 widest tracks 31,068 to 31,069 (863 a track with the made time); worst planned doc 49,950 (83 percent of 60,000); worst doc today 39,484; 36 tracks are 79 percent; fresh 954; mid 5,722 / 10,103; design max 54,294 (under 60,000); hostile 36 x 2 KB 93,716; planned pictures 10,296 (14,568 at the design maximum); local total 90,293; progress 8,352; life.tracks.v1 13,018. DemoStore.add with 14 padded 2,048-byte tracks: 12 added, 2 refused ("full"), life.tracks.v1 25,196 without a draft (27,600 with, as the test). Deflate 4,370 (doc), 1,232 (tracks), 1,921 for the seven real pictures. Test: 13 pass, deterministic. npm test 223 files / 5,280 tests pass; npm run build ok; issues:check --validate 309 valid (only the 268 to 270 length warnings, not this issue's). Diff is still the note, the test and this file only.
  - Stale numbers: 781, 48,570, 38,104, 12,544, 52,914, 88,439 and 29,689 no longer appear in docs/storage-budget.md or the test. They remain only in earlier log entries here, which is right (history). The log line "12 tests" is now 13; not worth a change.
  - FAIL 1 (note section 6, option 1): "SYNC.maxTracks 36 to 24 saves 9.7 KB worst". The code gives 10,356 bytes (12 of the 36 entries at 863; 31,068 down to 20,712). Say about 10.4 KB.
  - FAIL 2 (note section 5, "Spare" column): the spare figures use 1,000 bytes to the KB (23 KB, 19 KB, 4 KB, 5.7 KB, 1.4 KB) but the budgets in the test are 32 * 1024 and 16 * 1024. Against the test's real budgets: progress 32,768 - 8,352 = 24.4 KB (note 23); tracks 32,768 - 13,018 = 19.7 KB (note 19) and 32,768 - 27,600 = 5.2 KB (note 4); pictures 16,384 - 10,296 = 6.1 KB (note 5.7) and 16,384 - 14,568 = 1.8 KB (note 1.4). Either use 1,024 or state the budgets as 32,000 and 16,000 and change the test to match; the note should say which.
  - Minor, optional: stats are 5.4 percent of the worst document (note 6); the pasted-save share is 19 percent of 262,144 (note 20).
  - Not re-measured: the reviewer figure of about 180 KB for a blob with every cap maxed (kept in the note, labelled as not in the test). Browser localStorage and Netlify limits still general knowledge.
  - To do (author):
    - [ ] Option 1 saving: 9.7 KB becomes about 10.4 KB.
    - [ ] Spare column in section 5: recompute against 1,024-byte KB (or change the budgets to round decimal numbers in test and note together).
- 2026-12-04 (claude): review round 2 items fixed in the note (24 to 36 tracks saves 10.4 KB; spare column in 1,024-byte KB: 24.4, 19.7 and 5.2, 6.1 and 1.8; stats 5 percent). Not re-reviewed (two rounds done): numbers only, no code change.
