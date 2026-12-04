---
id: "274"
title: "Audit: how much storage the save and the sync use, and a budget"
short: "Storage audit"
status: todo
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
needs: []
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
