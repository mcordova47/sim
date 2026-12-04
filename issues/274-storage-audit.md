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
needs:
  - who: marc
    kind: decide
    why: "Read docs/storage-budget.md: nothing is tight now (worst case 48.6 KB of a 60 KB hide-sync limit); answer d1 on what gives first when it is."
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
