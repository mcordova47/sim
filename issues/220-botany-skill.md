---
id: "220"
title: "Botany: a plant skill"
short: "Botany skill"
status: todo
owner: marc + claude
depends_on: ["218"]
summary: "Watering counts toward BOTANY and the plant lines get more particular as you go; never points or growth."
kind: build
changelog: "Watering your plants now builds a small BOTANY skill that makes the plant lines more particular."
decisions:
  - id: d1
    who: marc
    q: "Marc wants BOTANY to enable something real, like the guitar skill does, not only words (this overrides the research's 'words only' rule, d7 of issue 217). What should it enable?"
    options:
      - "new things to do: botany levels unlock extra plant actions (for example misting the low plants, taking a cutting, repotting), and the plants themselves are never locked"
      - "harder plants gated on skill: some plants can only be placed or kept in a pot once your skill is high enough (you can own them from the start)"
      - "both: new actions and a couple of harder plants"
    recommendation: "new things to do: botany levels unlock extra plant actions (for example misting the low plants, taking a cutting, repotting), and the plants themselves are never locked"
    status: answered
    answer: "both: new actions and a couple of harder plants"
    by: marc
    on: 2026-11-29
  - id: d2
    who: marc
    q: "Which plants are the harder ones that need a botany level to keep? (You can own any plant from the start.)"
    options:
      - "reuse existing plants: the small bonsai and the pothos (two harder plants, no new art)"
      - "add one new fiddly plant (a fern or orchid) plus the bonsai (needs new art and an item)"
      - "only the bonsai for now"
    recommendation: "reuse existing plants: the small bonsai and the pothos (two harder plants, no new art)"
    status: answered
    answer: "reuse existing plants: the small bonsai and the pothos (two harder plants, no new art)"
    by: marc
    on: 2026-11-29
  - id: d3
    who: marc
    q: "What does a harder plant do when your level is too low?"
    options:
      - "it cannot be placed in a pot yet, and the Change plants list says so in the game's plain voice; anything already placed stays"
      - "it can be placed but droops sooner until your level catches up"
    recommendation: "it cannot be placed in a pot yet, and the Change plants list says so in the game's plain voice; anything already placed stays"
    status: answered
    answer: "it cannot be placed in a pot yet, and the Change plants list says so in the game's plain voice; anything already placed stays"
    by: marc
    on: 2026-11-29
  - id: d4
    who: marc
    q: "Which new plant actions does botany unlock, and at which levels? (Each is a small optional task.)"
    options:
      - "level 2 misting the low plants, level 4 taking a cutting, level 6 repotting"
      - "level 3 misting, level 5 repotting; no cuttings"
      - "something else (say what)"
    recommendation: "level 2 misting the low plants, level 4 taking a cutting, level 6 repotting"
    status: answered
    answer: "level 2 misting the low plants, level 4 taking a cutting, level 6 repotting; every unlocked action must have a visible effect, never an empty task: misting makes plants look a bit better afterwards (a fresher look or a new state), and Marc is curious to see how cuttings and repotting work (the agent proposes what each does and what you see)"
    by: marc
    on: 2026-11-29
  - id: d5
    who: marc
    q: "How many botany levels, and how many sessions each?"
    options:
      - "six levels: 0, 4, 6, 10, 15, 20 more sessions (the guitar's pattern)"
      - "four levels, with larger steps"
    recommendation: "six levels: 0, 4, 6, 10, 15, 20 more sessions (the guitar's pattern)"
    status: answered
    answer: "six levels: 0, 4, 6, 10, 15, 20 more sessions (the guitar's pattern)"
    by: marc
    on: 2026-11-29
  - id: d6
    who: marc
    q: "What does repotting do and show? (Built with the default.)"
    options:
      - "the pot changes colour (terracotta, teal, blush, then the original) and the soil is fresh (the dry clock restarts, no growth counted)"
      - "it counts as a watering toward the next plant stage"
    recommendation: "the pot changes colour (terracotta, teal, blush, then the original) and the soil is fresh (the dry clock restarts, no growth counted)"
    status: open
  - id: d7
    who: marc
    q: "At which botany levels do the harder plants unlock?"
    options:
      - "pothos at level 3, bonsai at level 5"
      - "pothos at level 2, bonsai at level 4"
    recommendation: "pothos at level 3, bonsai at level 5"
    status: answered
    answer: "pothos at level 3, bonsai at level 5"
    by: planner
    on: 2026-11-29
  - id: d8
    who: marc
    q: "How does misting look and how long does it last? (Built with the default.)"
    options:
      - "small drops over the plant for 8 game hours"
      - "drops until the next sleep"
      - "a second fresher picture per low plant (four more sprites)"
    recommendation: "small drops over the plant for 8 game hours"
    status: open
  - id: d9
    who: marc
    q: "Does check-plant count toward BOTANY, and is a line said after watering?"
    options:
      - "neither"
      - "check-plant counts"
      - "a line after watering"
    recommendation: "neither"
    status: answered
    answer: "neither"
    by: planner
    on: 2026-11-29
needs: [{who: marc, kind: try, why: "Try botany: cd ~/Dev/repos/mcordova47/sim-worktrees/220-botany-skill && npm run dev, open /?own=plant-cactus,plant-moss,plant-bonsai,plant-pothos&skills=botany:55, stand at col 9 row 5 facing the shelf; Tab to Repot, then Change plants (down to BOWL, right to pick, E); Tab to Mist; &skills=botany:3 shows the locked reasons; &set=potLook:1 (or 2, 3) for pot colours; L then K for the skills page. Then answer d6 (repot) and d8 (misting) in the issues tool", since: 2026-11-29}]
---

## Goal
Stage 3 of the skills plan (docs/skills-research.md, issue C; decision d2: the skill is called BOTANY; d7: words and cosmetic variants only).

## Acceptance criteria
- A BOTANY row in the skills table over `water-plant` and `water-plant-droop`; a pool of `check-plant` lines per plant stage chosen by the real stage so they never lie; a line after watering; plain level names for the text pass; deadpan, capitals, font-safe.
- Marc (2026-11-29, d1): BOTANY enables things, like the guitar skill does, so it is not words only. Both: (a) new things to do at higher levels (extra plant actions such as misting the low plants, taking a cutting, repotting; design each as a small task on the existing plant tasks and `pot-slots` machinery, a level or two apart, never required) and (b) a couple of harder plants that need a botany level to keep (own them from the start, via the pool and ladder as now; the level decides whether one can be placed in a pot or kept in good health: say which, and show the reason in the game's plain voice when the level is too low, e.g. in the Change plants list; never a loss of what you own; a plant already placed stays placed). Pick which plants are 'harder' (new ones such as a fiddly fern or an orchid would need new art and items: say what you propose and keep new items to a minimum, or reuse existing plants such as the pothos, pampas or the bonsai) and the levels with a one-line reason each; the decisions go in the issue file as open decisions with a recommended default and are asked one at a time.
- Marc (2026-11-29), more unlocks: (a) DRYING CUT FLOWERS is something botany unlocks (the 'drying flowers as an active choice' idea in docs/ideas.md and issue 171: cut flowers sit somewhere and drying them is an active choice that takes some time, then you collect the dried flowers and put them in the vase); at what level, and whether it waits for issue 171 (cut flowers) to exist, is for the agent to propose; (b) a CUTTING can be transferred to the window sill, and the window sill should hold whatever (live plants included), so that you can have more than one plant of the same kind. That second part needs a design first (issue 226: item counts, the sill as a general slot, how a cutting becomes a second plant); do not build duplicates or the general sill in this issue: build the cutting task so it produces what 226 decides, or leave the cutting for after 226 and say so. Keep the levels from d4 (misting 2, cutting 4, repotting 6) and place drying where it fits.
- Plant growth speed and the points are not changed by the skill itself; what it enables is the new actions and the harder plants. No scarcity, no decay of skill, nothing required. Ties to the pots design (docs/plant-pots-design.md): leave a note where a low-plant mist could share the row later.
- Tests: the lines match the real stage at every level; no rule changed; the skill shows on the skills page (issue 219) if it has landed, otherwise only its table row. Add the lines to docs/text-review.md. Read docs/skills-research.md first (the relevant sections are named below), the guitar skill code and issue 114. Rules for every skill: it changes texture only (text, a nicer result, a small variant), never points, never a gate; no decay, no grades, no rankings, no 'next level' nags, nothing required. Standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; anything not seen in a browser is listed as unverified.

## Progress log
- 2026-11-29 (planner): filed on main from the skills research (issue 217, docs/skills-research.md; all its decisions are answered in issues/217-skills-research.md: the plant skill is BOTANY, the page is its own page on K, a skill shows after its first completion, name plus one plain line, no numbers).
- 2026-11-29 (planner): the cutting task is now issue 237 (built on 236, ephemeral cuttings, after this skill exists); this issue keeps misting, repotting, drying cut flowers (if 171 exists) and the harder plants (bonsai and pothos need a botany level). Do not build duplicates or the sill here.
