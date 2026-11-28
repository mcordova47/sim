---
id: "197"
title: "The options page: fold away what has been decided"
short: "Options page folds"
status: todo
owner: marc + claude
depends_on: []
summary: "The art options page is long: collapse the groups that are decided or shipped, and keep the open ones in front."
kind: chore
changelog: none
needs: [{who: marc, kind: try, why: "Open the folded options page: cd ~/Dev/repos/mcordova47/sim-worktrees/197-options-fold && npm run tools -- options; click a line under Gone through to unfold; then say 'merge 197'", since: 2026-11-27}]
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
