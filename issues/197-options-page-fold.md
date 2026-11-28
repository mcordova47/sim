---
id: "197"
title: "The options page: fold away what has been decided"
short: "Options page folds"
status: review
owner: marc + claude
depends_on: []
summary: "The art options page is long: collapse the groups that are decided or shipped, and keep the open ones in front."
kind: chore
changelog: none
unverified:
  - "The page was seen only in headless Chrome screenshots (1280 and 500 px), not opened by hand in a browser; the folding by clicking a summary was not exercised, only that all details open and render when forced open."
---

## Goal
Marc (2026-11-27): the options page (`npm run tools -- options`, `scripts/options.mjs`, data in `art/options/options.json`, candidates under `art/options/`) is a bit long; hide the things we have gone through. It now holds the takeout bag, the casual, going-out and pajama outfits, the rugs (main and bed), the alebrijes, the record stands, the towel and more, most of them decided and shipped.

## Acceptance criteria
- Each group in the page data gets a state: open (waiting for Marc to pick), decided (Marc picked; some candidates shipped, some not), or shipped; a `picked` marker per candidate (the existing IN THE GAME and CHOSEN badges are the start). Set the states for every existing group from the issue files (read `issues/155`, `157`, `166`, `167`, `172`, `184` and their answers on main): decided or shipped groups are folded; groups still open stay open.
- The page opens with open groups expanded and decided groups folded into one line each (the group title, what was picked, a count of the candidates), in a section 'Gone through' at the end or collapsed in place, using `<details>` so it works with no JavaScript and no network; a small table of contents at the top; unpicked candidates of a decided group stay reachable (inside the fold) because Marc likes to keep options (for example the hybrid alebrijes and the record stand candidates that did not ship).
- The page stays one self-contained file built into the ignored folder, builds from a clean checkout, handles a group with no state (treated as open), and `npm run tools -- options` still opens it; a test builds the page and checks the folding and that every group appears once; document the group states in the options tool's header comment and in `docs/art-style.md` where the tool is described, so a new agent sets the state of the group it adds.
- Other agents add groups to this page while you work (issue 192 adds furniture candidates): keep the data format backward compatible and mention the change in your hand-back so conflicts are easy to resolve. Standard checks pass; `npm run sprites` leaves git clean.

## Progress log
- 2026-11-27 (planner): filed on main from Marc's request and started.
- 2026-11-27 (claude): started in the worktree on issue/197-options-fold. Plan: a `state` per group, a fold section, a table of contents, a test, docs.
- 2026-11-27 (claude): built. Data format (backward compatible): per group `state` (open | decided | shipped; missing means open) and `picked` (one line); per candidate `picked: true` (CHOSEN badge) and `shipped: true` (IN THE GAME badge; the old alebrije `current` and the rug `shipped` still work). States set from the issues: bag shipped (A2, 157); casual shipped (A, B, D); out decided (A, B, D, E in the game, the dress later); pajamas shipped (A, C); rugs decided (layouts C and D, ten designs in the game); alebrije decided (owl A and cat B in, hybrids later); record stand shipped (A to E2 and a gramophone); towel shipped (A). Open groups render first and expanded with a table of contents; the rest sit in a 'Gone through' section as one `<details>` per group (title, tag, picked line, candidate count) holding every candidate. No script, no network, one file. `OPTIONS_OUT` and `OPTIONS_CONFIG` env vars let the test build elsewhere. Also `.card>img{max-width:100%;height:auto}`, which stopped a sideways overflow at 500 px (scroll width was 840). The intro no longer says nothing is in the game. Files: scripts/options.mjs (header comment documents the states), art/options/options.json, scripts/options.test.mjs (new, 5 tests), docs/art-style.md.
- 2026-11-27 (claude): page length before and after (headless Chrome, full page): 58348 px at 1280 and 65119 px at 500 (with 840 px of sideways scroll); after, with every group decided or shipped, 904 px and 1463 px; with every fold forced open 58663 and 66116 (so nothing was lost). With a mixed fixture (bag and pajamas open) 2784 px at 1280: the TOC, two open groups, then the folded list. Seen: the badges, the one-line summaries wrapping cleanly at 500 px. Checks: `npm test` 182 files, 4298 passed; `npx tsc --noEmit`, `npm run build` ok; `npm run sprites` left git clean; `npm run tools -- options` builds. Not checked: clicking a summary by hand in a browser. Concurrent issue 192 adds groups with no `state`: they stay open; conflicts would only be in options.json (my edit adds `state`/`picked` after each `kind` and `shipped` flags) and the section builders in options.mjs (they now return the body without the `<section><h2>`; `furnitureSection` etc. are wrapped by the caller).
