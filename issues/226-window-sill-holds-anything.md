---
id: "226"
title: "Design: a window sill that holds anything, and more than one of a kind"
short: "Sill holds anything"
status: in-progress
owner: marc + claude
depends_on: []
summary: "Let the window sill hold any item (live plants too) and let you have several of a kind, via cuttings."
kind: design
changelog: none
---

## Goal
Marc (2026-11-29), while planning the botany skill (issue 220): the window sill could hold whatever (live plants included), so that if you want more than one plant of the same kind you are not locked out; a cutting (a botany unlock) could be how you transfer something to the window sill. This reopens decision d2 of issue 169 (the sill was 'still items only'); see docs/decor-expansion-design.md sections 3 and 9 and docs/plant-pots-design.md for the sill and the pots.

## Acceptance criteria
- A design note, docs/window-sill-design.md, self-contained (Marc sometimes works without Claude), covering: (1) how items, ownership and slots work today (the decor model: the owned list is a set of item ids, `fits` and `plantKind`, one slot per item, swap tasks, the Change plants list, plant care variables that exist for exactly three pots, `Decor.isLive`, sync merge of owned items) and exactly why you cannot hold two of the same plant today; (2) the sill as a general slot: what it can hold (any kind of item that is small enough: plants, trinkets, dried arrangements, a cutting jar), how many places (one long sill with N places or N slots), the art (the lower window needs a piece; issue 169 has the numbers), which plant care a sill plant gets (a fourth, fifth care state? a simplified care for sill plants: no new variables per plant?) and what that does to the save and the sync merge; (3) duplicates: how to have more than one of a kind: options with a recommendation (a cutting item that becomes its own owned item id for each plant kind with its own copy; counted ownership such as `owned: { id: count }`; instance ids for each placed plant), the cost of each across the save, sync merge (monotonic?), the THINGS page and the ladder; how a cutting works as a botany unlock (issue 220: level 4): what you do, what you see, how long it takes to root, what it grows into, whether it takes a plant you own; (4) the quiet-collecting rule (no scarcity, no required care, no loss) and the old-save question (nothing lost, saves from before load unchanged); (5) a staged build plan with sizes and ready-to-paste issues (title, summary, size, dependency) and how it fits with 169 (shelf and sill), 171 (cut flowers), 220 (botany) and 190 (live low plants); open decisions with a recommended default each (in the issue file with `npm run issues -- ask`, not in chat); a short list of what to ask Marc first.
- No game code changes. A fresh reviewer checks the claims about the code against the code. Standard checks pass (`npm run issues:check -- --validate`).

## Progress log
- 2026-11-29 (planner): filed on main from Marc's idea while planning botany (issue 220); 169 d2 updated by hand to point here.
- 2026-11-29 (claude): started on branch issue/226-window-sill-holds-anything. Plan: read the decor model (decor.ts, decor-data.ts, sync/merge.ts, plant care code), then write docs/window-sill-design.md with a recommendation for each open question; open decisions go in this file with the ask command; no game code changes.
