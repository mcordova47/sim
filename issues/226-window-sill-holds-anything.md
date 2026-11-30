---
id: "226"
title: "Design: a window sill that holds anything, and more than one of a kind"
short: "Sill holds anything"
status: review
owner: marc + claude
depends_on: []
summary: "Let the window sill hold any item (live plants too) and let you have several of a kind, via cuttings."
kind: design
unverified:
  - "Nothing was drawn or run in a browser: how a window ledge looks, and how the existing full-size plant sprites look standing on it, have not been seen."
  - "The botany skill (issue 220) is not built, so the level 4 timing is a calculation from its decisions, not from code."
  - "That the decor data check accepts two slots sharing one dry-hours variable (the optional sill water) was not tested."
changelog: none
decisions:
  - id: d1
    who: marc
    q: "How do you hold two of one plant?"
    options:
      - "copies: a cutting is its own item with its own id, so nothing about the save changes"
      - "counted ownership: the save says how many of each item you own"
      - "an id for every plant you place, each with its own state"
    recommendation: "copies: a cutting is its own item with its own id, so nothing about the save changes"
    doc: "docs/window-sill-design.md"
    status: open
  - id: d2
    who: marc
    q: "How many places does the window sill have?"
    options:
      - "two: one on each east window, sharing one ledge drawing"
      - "one: the lower window only"
      - "a long sill of five places down the wall"
    recommendation: "two: one on each east window, sharing one ledge drawing"
    doc: "docs/window-sill-design.md"
    status: open
  - id: d3
    who: marc
    q: "How many copies of one plant can you have at most?"
    options:
      - "two copies of each plant"
      - "one copy of each plant"
      - "no limit"
    recommendation: "two copies of each plant"
    doc: "docs/window-sill-design.md"
    status: open
  - id: d4
    who: marc
    q: "Does a plant on the sill need care?"
    options:
      - "none at first; one shared watering for the whole sill can come later"
      - "none, ever"
      - "its own care for each place, like the plant pot"
    recommendation: "none at first; one shared watering for the whole sill can come later"
    doc: "docs/window-sill-design.md"
    status: open
  - id: d5
    who: marc
    q: "Which plants can you take a cutting from?"
    options:
      - "the four houseplants: snake plant, pothos, monstera, spider plant"
      - "the houseplants and also the succulent and the moss"
      - "only the pothos and the monstera"
    recommendation: "the four houseplants: snake plant, pothos, monstera, spider plant"
    doc: "docs/window-sill-design.md"
    status: open
  - id: d6
    who: marc
    q: "What do you need to take a cutting?"
    options:
      - "the plant in the plant pot, at full size"
      - "any houseplant you own, even in your things"
    recommendation: "the plant in the plant pot, at full size"
    doc: "docs/window-sill-design.md"
    status: open
  - id: d7
    who: marc
    q: "Does a cutting take time before it is a plant?"
    options:
      - "no: it arrives as a small potted plant at once"
      - "yes: a jar of water for two game days first, then potted"
    recommendation: "no: it arrives as a small potted plant at once"
    doc: "docs/window-sill-design.md"
    status: open
  - id: d8
    who: marc
    q: "May a houseplant itself stand on the sill?"
    options:
      - "no: only its copies; the plant itself stays in the plant pot where it grows"
      - "yes: shown at one fixed size, with no growth"
    recommendation: "no: only its copies; the plant itself stays in the plant pot where it grows"
    doc: "docs/window-sill-design.md"
    status: open
  - id: d9
    who: marc
    q: "What else may the sill hold besides plant copies?"
    options:
      - "trinkets, still dried arrangements and still low plants"
      - "plant copies only"
    recommendation: "trinkets, still dried arrangements and still low plants"
    doc: "docs/window-sill-design.md"
    status: open
needs: [{who: marc, kind: decide, why: "Answer d1 (how to hold two of one plant); it decides the size of the rest", since: 2026-11-29}]
---

## Goal
Marc (2026-11-29), while planning the botany skill (issue 220): the window sill could hold whatever (live plants included), so that if you want more than one plant of the same kind you are not locked out; a cutting (a botany unlock) could be how you transfer something to the window sill. This reopens decision d2 of issue 169 (the sill was 'still items only'); see docs/decor-expansion-design.md sections 3 and 9 and docs/plant-pots-design.md for the sill and the pots.

## Acceptance criteria
- A design note, docs/window-sill-design.md, self-contained (Marc sometimes works without Claude), covering: (1) how items, ownership and slots work today (the decor model: the owned list is a set of item ids, `fits` and `plantKind`, one slot per item, swap tasks, the Change plants list, plant care variables that exist for exactly three pots, `Decor.isLive`, sync merge of owned items) and exactly why you cannot hold two of the same plant today; (2) the sill as a general slot: what it can hold (any kind of item that is small enough: plants, trinkets, dried arrangements, a cutting jar), how many places (one long sill with N places or N slots), the art (the lower window needs a piece; issue 169 has the numbers), which plant care a sill plant gets (a fourth, fifth care state? a simplified care for sill plants: no new variables per plant?) and what that does to the save and the sync merge; (3) duplicates: how to have more than one of a kind: options with a recommendation (a cutting item that becomes its own owned item id for each plant kind with its own copy; counted ownership such as `owned: { id: count }`; instance ids for each placed plant), the cost of each across the save, sync merge (monotonic?), the THINGS page and the ladder; how a cutting works as a botany unlock (issue 220: level 4): what you do, what you see, how long it takes to root, what it grows into, whether it takes a plant you own; (4) the quiet-collecting rule (no scarcity, no required care, no loss) and the old-save question (nothing lost, saves from before load unchanged); (5) a staged build plan with sizes and ready-to-paste issues (title, summary, size, dependency) and how it fits with 169 (shelf and sill), 171 (cut flowers), 220 (botany) and 190 (live low plants); open decisions with a recommended default each (in the issue file with `npm run issues -- ask`, not in chat); a short list of what to ask Marc first.
- No game code changes. A fresh reviewer checks the claims about the code against the code. Standard checks pass (`npm run issues:check -- --validate`).

## Progress log
- 2026-11-29 (planner): filed on main from Marc's idea while planning botany (issue 220); 169 d2 updated by hand to point here.
- 2026-11-29 (claude): started on branch issue/226-window-sill-holds-anything. Plan: read the decor model (decor.ts, decor-data.ts, sync/merge.ts, plant care code), then write docs/window-sill-design.md with a recommendation for each open question; open decisions go in this file with the ask command; no game code changes.
- 2026-11-29 (claude): wrote docs/window-sill-design.md (the whole design: today's model and why two of a kind are impossible, the sill as two general places, three ways to hold duplicates with a recommendation, the cutting as a botany level 4 task, quiet-collecting and old saves, a five-stage build plan with six ready-to-paste issues). Recommendation: copies are their own items (no save change, sync union stays monotonic); two sill places, one per window; copies are small still plants using existing art; care and a rooting jar are optional later stages. Nine open decisions d1 to d9 added with recommended defaults, in the order to ask. Findings worth knowing: both windows share their sprites (so a ledge on both costs the same as one), `apartment.test.ts` asserts the shared window name (stage A updates it), and removing an item from `owned` (the `become` idea of the pots design for 171) would be undone by the sync union, so nothing here consumes items. Files: docs/window-sill-design.md, this file. No game code changed. Not checked: see `unverified`. Asked on the branch with `--no-commit` (the planner carries the open decisions to main).
