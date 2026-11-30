---
id: "226"
title: "Design: a window sill that holds anything, and more than one of a kind"
short: "Sill holds anything"
status: todo
owner: marc + claude
depends_on: []
summary: "Let the window sill hold any item (live plants too) and let you have several of a kind, via cuttings."
kind: design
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
    status: answered
    answer: "i'd be okay with either the counted version or having copies, but i think with copies they should be ephemeral — once you replace a cutting with something else, it disappears from the inventory (so we never have like 7 different \"pothos cutting\"s in the inventory)"
    by: marc
    on: 2026-11-29
  - id: d2
    who: marc
    q: "How many places does the window sill have?"
    options:
      - "two: one on each east window, sharing one ledge drawing"
      - "one: the lower window only"
      - "a long sill of five places down the wall"
    recommendation: "two: one on each east window, sharing one ledge drawing"
    status: answered
    answer: "two: one on each east window, sharing one ledge drawing"
    by: marc
    on: 2026-11-29
  - id: d3
    who: marc
    q: "How many copies of one plant can you have at most?"
    options:
      - "two copies of each plant"
      - "one copy of each plant"
      - "no limit"
    recommendation: "two copies of each plant"
    status: answered
    answer: "answered above: two copies (original and cutting, e.g. \"pothos\" and \"pothos cutting\")"
    by: marc
    on: 2026-11-29
  - id: d4
    who: marc
    q: "Does a plant on the sill need care?"
    options:
      - "none at first; one shared watering for the whole sill can come later"
      - "none, ever"
      - "its own care for each place, like the plant pot"
    recommendation: "none at first; one shared watering for the whole sill can come later"
    status: answered
    answer: "none at first; one shared watering for the whole sill can come later"
    by: marc
    on: 2026-11-29
  - id: d5
    who: marc
    q: "Which plants can you take a cutting from?"
    options:
      - "the four houseplants: snake plant, pothos, monstera, spider plant"
      - "the houseplants and also the succulent and the moss"
      - "only the pothos and the monstera"
    recommendation: "the four houseplants: snake plant, pothos, monstera, spider plant"
    status: answered
    answer: "the four houseplants: snake plant, pothos, monstera, spider plant"
    by: marc
    on: 2026-11-29
  - id: d6
    who: marc
    q: "What do you need to take a cutting?"
    options:
      - "the plant in the plant pot, once it is grown (its third look, stage 2, or later)"
      - "any houseplant you own, even in your things"
    recommendation: "the plant in the plant pot, once it is grown (its third look, stage 2, or later)"
    status: answered
    answer: "the plant in the plant pot, once it is grown (its third look, stage 2, or later)"
    by: marc
    on: 2026-11-29
  - id: d7
    who: marc
    q: "Does a cutting take time before it is a plant?"
    options:
      - "no: it arrives as a small potted plant at once"
      - "yes: a jar of water for two game days first, then potted"
    recommendation: "no: it arrives as a small potted plant at once"
    status: answered
    answer: "no: it arrives as a small potted plant at once"
    by: marc
    on: 2026-11-29
  - id: d8
    who: marc
    q: "May a houseplant itself stand on the sill?"
    options:
      - "no: only its copies; the plant itself stays in the plant pot where it grows"
      - "yes: shown at one fixed size, with no growth"
    recommendation: "no: only its copies; the plant itself stays in the plant pot where it grows"
    status: answered
    answer: "no: only its copies; the plant itself stays in the plant pot where it grows"
    by: marc
    on: 2026-11-29
  - id: d9
    who: marc
    q: "What else may the sill hold besides plant copies?"
    options:
      - "trinkets, still dried arrangements and still low plants"
      - "plant copies only"
    recommendation: "trinkets, still dried arrangements and still low plants"
    status: answered
    answer: "trinkets, still dried arrangements and still low plants"
    by: marc
    on: 2026-11-29
---

## Goal
Marc (2026-11-29), while planning the botany skill (issue 220): the window sill could hold whatever (live plants included), so that if you want more than one plant of the same kind you are not locked out; a cutting (a botany unlock) could be how you transfer something to the window sill. This reopens decision d2 of issue 169 (the sill was 'still items only'); see docs/decor-expansion-design.md sections 3 and 9 and docs/plant-pots-design.md for the sill and the pots.

## Acceptance criteria
- A design note, docs/window-sill-design.md, self-contained (Marc sometimes works without Claude), covering: (1) how items, ownership and slots work today (the decor model: the owned list is a set of item ids, `fits` and `plantKind`, one slot per item, swap tasks, the Change plants list, plant care variables that exist for exactly three pots, `Decor.isLive`, sync merge of owned items) and exactly why you cannot hold two of the same plant today; (2) the sill as a general slot: what it can hold (any kind of item that is small enough: plants, trinkets, dried arrangements, a cutting jar), how many places (one long sill with N places or N slots), the art (the lower window needs a piece; issue 169 has the numbers), which plant care a sill plant gets (a fourth, fifth care state? a simplified care for sill plants: no new variables per plant?) and what that does to the save and the sync merge; (3) duplicates: how to have more than one of a kind: options with a recommendation (a cutting item that becomes its own owned item id for each plant kind with its own copy; counted ownership such as `owned: { id: count }`; instance ids for each placed plant), the cost of each across the save, sync merge (monotonic?), the THINGS page and the ladder; how a cutting works as a botany unlock (issue 220: level 4): what you do, what you see, how long it takes to root, what it grows into, whether it takes a plant you own; (4) the quiet-collecting rule (no scarcity, no required care, no loss) and the old-save question (nothing lost, saves from before load unchanged); (5) a staged build plan with sizes and ready-to-paste issues (title, summary, size, dependency) and how it fits with 169 (shelf and sill), 171 (cut flowers), 220 (botany) and 190 (live low plants); open decisions with a recommended default each (in the issue file with `npm run issues -- ask`, not in chat); a short list of what to ask Marc first.
- No game code changes. A fresh reviewer checks the claims about the code against the code. Standard checks pass (`npm run issues:check -- --validate`).

## Progress log
- 2026-11-29 (planner): filed on main from Marc's idea while planning botany (issue 220); 169 d2 updated by hand to point here.
