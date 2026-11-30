---
id: "220"
title: "Botany: a plant skill"
short: "Botany skill"
status: done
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
    q: "Repotting (level 6) is built with a default so you can see it: what should it do and show?"
    options:
      - "the pot changes colour (terracotta, teal, blush, then the pot it always had) and the soil is fresh (the dry clock starts over, no growth counted); the colour stays when you change plants"
      - "the plant grows a step sooner (counts as a watering toward its next stage)"
      - "something else (say what)"
    recommendation: "the pot changes colour (terracotta, teal, blush, then the pot it always had) and the soil is fresh (the dry clock starts over, no growth counted); the colour stays when you change plants"
    status: open
  - id: d7
    who: marc
    q: "The pothos and the small bonsai need a botany level to be placed. Built with the pothos at level 3 (ten waterings, easy once you know the soil) and the bonsai at level 5 (thirty-five waterings, the fussiest). Keep?"
    options:
      - "pothos at level 3, small bonsai at level 5"
      - "pothos at level 2, small bonsai at level 4 (sooner)"
    recommendation: "pothos at level 3, small bonsai at level 5"
    status: open
  - id: d8
    who: marc
    q: "Misting (level 2) shows small drops over the low plant in the bowl for 8 game hours, then the plain look is back and you can mist again (nothing due, nothing lost, a night's sleep dries it). Keep that look and length?"
    options:
      - "drops for 8 game hours"
      - "drops until the next sleep"
      - "a second, fresher picture of each low plant instead of drops (four more sprites)"
    recommendation: "drops for 8 game hours"
    status: open
  - id: d9
    who: marc
    q: "Does Check plant count toward BOTANY? And should a line be said after watering?"
    options:
      - "no, only the two watering tasks count; no line after watering (it would show on every watering)"
      - "check-plant counts too"
    recommendation: "no, only the two watering tasks count; no line after watering (it would show on every watering)"
    status: open
unverified:
  - "Not seen on a real phone or the touch buttons: the narrow 224 wide Change plants list was seen in an emulated mobile viewport only (review, 2026-11-29)."
  - "Pothos at stages 4 and 5 over a repotted pot (the vine may cross the new pot colour); only the small pothos was looked at."
  - "How the misted drops and the three pot colours feel at 1x on a real screen; looked at in a headless browser at 1x and 4x."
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
- 2026-11-29 (agent): built BOTANY on the merged skills system, with defaults for the open questions (d6 to d9 above, which the planner copies to main).
  - Skill: `BOTANY_SKILL` and a row in `SKILLS` (config.ts): six levels 0, 4, 6, 10, 15, 20 over `water-plant` and `water-plant-droop`; check-plant does not count (d9). Names and lines in docs/text-review.md ("BOTANY").
  - Mist (level 2): task `mist-bowl` hidden below the level and with an empty bowl (new `Interactable.skill` and `fullSlot`), worded with the bowl's plant (new `taskName` on moss, succulent, cactus, bonsai). Effect: `bowlMist` hours, drops drawn over the plant (`bowl-mist` sprite, prop `prop-bowl-mist`), wearing off with time; a new plant in the bowl starts dry.
  - Repot (level 6): task `repot-plant` on a live plant: `potLook` steps the pot colour (`pot-look-1..3` over the pot's body rows) and the soil starts fresh (`plantDry` 0, no growth).
  - Harder plants (d2, d3): `DecorItem.needs` on the pothos (3) and bonsai (5); `Decor.plan` refuses a new placing with `locked` and the plain reason, already placed stays, the Change plants list keeps them in the cycle and shows TOO FUSSY UNTIL BOTANY N in the footer, E places nothing.
  - Check plant: two lines now, by real stage and by derived `botanyLevel` (syncBotany), 12 lines in all; tests run the task at every stage and level.
  - Not built: the cutting (issue 237), drying cut flowers (waits for 171; note in docs/ideas.md), a line after watering, any change to growth or points.
  - Files: config.ts, state-vars.ts, state.ts, tasks.ts, interactable.ts, apartment.ts (one task-list edit and two scenery props: expect a merge with issue 235 there), decor.ts, decor-data.ts, game.ts, features.ts, achievements/stats.ts, activities/pot-slots.ts, four sprites, tests (botany-220.test.ts new; four older tests adjusted for the new tasks, props and the bowl reset), docs (decor.md, skills-research.md, text-review.md, ideas.md, plant-pots-design.md).
  - Looked at in the dev server (headless Chrome, 1x and 4x, `?own=...&skills=botany:55`): the list with the reason, misted bowl, repotted pot in three colours, pothos in a teal pot.
  - Checks: `npm test` (4727 pass), `npm run build`, `npm run sprites` leaves git clean, `npm run check:dist`, `npm run issues:check -- --validate`. Golden frames unchanged.
- 2026-11-29 (reviewer, independent, fresh agent): verdict APPROVE.
  - Checks re-run: `npm test` 4727 pass; `npm run build`; `npm run sprites` leaves git clean; `npm run check:dist`; `npm run issues:check -- --validate` (281 valid, two long-summary warnings on other issues).
  - Own scratch tests (outside the repo, vitest with a scratchpad config) passed: a save with the pothos and bonsai placed reloaded at level 1 keeps both placed and owned, check-plant still offered, mist and repot hidden; the list with only a locked spare shows it third in the cycle with TOO FUSSY UNTIL BOTANY 3, E does nothing, Escape leaves the shelf and calls setState never; E on another row while the bowl pick is locked leaves the bowl alone; repot hidden with the empty pot in the plant pot, `potLook` goes 1,2,3,0,1; `bowlMist` never goes below 0 after a large negative add; no botany record or an empty record gives level 1, old watering history (60 waterings) gives level 6 at once; new state vars start at 0 on a game with no saved values.
  - Narrow: the reason is 24 characters, narrower than the 180 px row at 224 wide (computed), and seen in headless Chrome at a 390 px phone viewport (narrow layout, 224 wide): list plus footer TOO FUSSY UNTIL BOTANY 5, no overflow.
  - Criteria: BOTANY row over the two watering tasks, six levels 0/4/6/10/15/20, names and lines font-safe capitals, in docs/text-review.md: pass. Check-plant lines by real stage and level, never contradicting (the task is only offered damp; tested every stage and level for the pothos): pass. Misting (2), repotting (6), pothos (3) and bonsai (5) gating at placing only, placed stays placed, always owned, reason in the list: pass. Each unlocked action has a visible effect (drops, pot colour with fresh soil): pass. No points, growth, decay, nothing required: pass. Cutting (237) and drying flowers (171) not built, noted in docs/ideas.md: pass. Skills page row: pass (SKILLS row, issue 219 present).
  - Defaults d6 to d9 are sensible and visible in the issue file and docs.
  - Merge risk: `src/game/apartment.ts` (cube bookshelf task list and two scenery props) overlaps with issue 235; `src/game/tasks.ts` and `config.ts` are also touched.
  - Minor, not blocking: with a locked pick on a row other than the cursor, E places the others and skips the locked one without a word; the old watering history gives existing players a high BOTANY level at once (the same as the guitar's settling, so as designed).
  - Not seen: real phone and touch layer, pothos stages 4 and 5 over a repotted pot, feel at 1x on a real screen.
