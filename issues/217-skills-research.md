---
id: "217"
title: "Research: a skills system and a skills page"
short: "Skills research"
status: done
owner: marc + claude
depends_on: []
summary: "Look into skills beyond the guitar (a plant skill, others) and a skills page, enough to file the build issues."
kind: research
changelog: none
decisions:
  - id: d1
    who: marc
    q: "What should be built first for skills?"
    options:
      - "the skills table with the guitar moved in, then the skills page, then the plant skill"
      - "the plant skill first, with its own small page"
    recommendation: "the skills table with the guitar moved in, then the skills page, then the plant skill"
    status: answered
    answer: "the skills table with the guitar moved in, then the skills page, then the plant skill"
    by: planner
    on: 2026-11-29
  - id: d2
    who: marc
    q: "What should the plant skill be called (instead of gardening)?"
    options:
      - "PLANT CARE"
      - "GREEN THUMB (and rename the achievement)"
    recommendation: "PLANT CARE"
    status: answered
    answer: "BOTANY (plain word for the plant skill; it reads as plant knowledge but works)"
    by: marc
    on: 2026-11-29
  - id: d3
    who: marc
    q: "Where should the skills page go in the pause screen?"
    options:
      - "its own page on K: SKILLS, the desktop hint shortened to T: TRANSFER, and on the phone five rows of smaller buttons"
      - "a second view inside THINGS"
    recommendation: "its own page on K: SKILLS, the desktop hint shortened to T: TRANSFER, and on the phone five rows of smaller buttons"
    status: answered
    answer: "its own page on K: SKILLS, the desktop hint shortened to T: TRANSFER, and on the phone five rows of smaller buttons"
    by: marc
    on: 2026-11-29
  - id: d4
    who: marc
    q: "Should a skill show on the page before you have started it?"
    options:
      - "no: a skill is listed only after its first completion, with no empty or ??? rows"
      - "yes: list every skill from the start"
    recommendation: "no: a skill is listed only after its first completion, with no empty or ??? rows"
    status: answered
    answer: "no: a skill is listed only after its first completion, with no empty or ??? rows"
    by: planner
    on: 2026-11-29
  - id: d5
    who: marc
    q: "How should a skill's level look on the page?"
    options:
      - "its name and one plain line about what it is like now, with no dots or numbers"
      - "the same, plus a dot for each level reached"
    recommendation: "its name and one plain line about what it is like now, with no dots or numbers"
    status: answered
    answer: "its name and one plain line about what it is like now, with no dots or numbers"
    by: planner
    on: 2026-11-29
  - id: d6
    who: marc
    q: "What tone should the skill lines have?"
    options:
      - "keep the guitar's wry names, write new ones plain, and let the text review settle it"
      - "all wry, like the guitar's"
    recommendation: "keep the guitar's wry names, write new ones plain, and let the text review settle it"
    status: answered
    answer: "keep the guitar's wry names, write new ones plain, and let the text review settle it"
    by: planner
    on: 2026-11-29
  - id: d7
    who: marc
    q: "May the plant skill ever change how fast the plant grows or when it droops?"
    options:
      - "no: words and small cosmetic variants only"
      - "yes: a high level could need one watering less to grow"
    recommendation: "no: words and small cosmetic variants only"
    status: answered
    answer: "no: words and small cosmetic variants only"
    by: planner
    on: 2026-11-29
  - id: d8
    who: marc
    q: "May a typing skill make typing faster?"
    options:
      - "no: it changes the text only, because typing speed decides the points"
      - "yes, and the points formula is adjusted to match"
    recommendation: "no: it changes the text only, because typing speed decides the points"
    status: answered
    answer: "no: it changes the text only, because typing speed decides the points"
    by: planner
    on: 2026-11-29
---

## Goal
Marc (2026-11-29): another idea is skills. There is already a guitar skill (issue 114); there could be others, like a plant skill (gardening, "or is there a better word?") and a skills page. Marc asked for an agent to look into this enough to file an issue.

## Acceptance criteria
- A note, docs/skills-research.md, self-contained (Marc sometimes works without Claude), covering: (1) how the guitar skill works today (issue 114, `issues/114-guitar-skill.md`, the code, how skill is gained and shown, the pause-screen skill line idea in docs/ideas.md 'Guitar: a pause-screen skill line', the notes game, saves and sync); (2) what other skills the game's activities could support, grounded in the tasks that exist (tasks.ts and the activities: typing/work, writing in the journal, notes game, track making, cooking and coffee, plants and the pots, dishes, exercise if any, reading, photography if any): for each, what the practice is, what improves with skill (never the points, never a gate: better outcomes that are gentle, like faster, fancier text, a nicer result, a new variant, a note), and what a level means; a better word than "gardening" for the plant skill if there is one (plant care, green thumb: the 'Green Thumb' achievement exists) and the naming for each skill (plain words); (3) the skills page: where it goes in the pause screen (the pause pages today: list, THINGS, OUTFITS, SYNC, TRANSFER; the hint line and paging rules; the 320x192 and phone layouts), what it shows (a calm list of skills with a level word or small meter, no pressure, no grades, no 'next level in...' nags, no ranking), reduced motion, how it reads at 1x; (4) the model: one data-driven skill table (id, name, how practice accrues: per task done, per time, per item), levels as thresholds in data, state in the save (compact), sync merge (monotonic max), saves from before; how existing guitar skill maps in without losing progress; tests; (5) the quiet-collecting rule and Marc's standing preferences: nothing required, no scarcity, no 'better items' hierarchy, no decay or loss of skill from not playing; (6) a staged build plan with sizes (for example stage 1 the skills table and the page with the guitar skill moved in, stage 2 the plant skill, stage 3 others) and the issues to file (a title, summary, size and dependency each, ready to paste), plus open decisions with a recommended default each (put them in the issue file with `npm run issues -- ask`, not in chat); a short list of what to ask Marc first.
- No game code changes. A fresh reviewer checks the claims about the code against the code and that every constraint is met. Standard checks pass (`npm run issues:check -- --validate`).

## Progress log
- 2026-11-29 (planner): filed on main from Marc's idea and started.
- 2026-11-29 (agent): started in worktree sim-worktrees/217-skills-research. Reading the guitar skill code, tasks, stats, sync merge and the pause pages, then writing docs/skills-research.md and putting the open decisions in this file.
- 2026-11-29 (agent): wrote docs/skills-research.md (guitar skill today checked against the code, a one-table model with derived levels and no save change, skill candidates from the real tasks, the plant skill name PLANT CARE, the skills page on K with desktop and phone layouts and two layout conflicts found, rule checklist, staged plan with six issues ready to paste). Filed eight decisions d1 to d8 with recommended defaults. No game code changed. Found: the desktop hint line has no room for a fifth hint without shortening TRANSFER, and the phone's eight button cells are full. Not checked: a browser or phone. The `ask` command regenerated the PLAN.md table row; I reverted it (planner owns PLAN.md). Status review.
- 2026-11-29 (reviewer): independent review, verdict APPROVE. Criteria 1 to 6 all pass (see below); nothing could be run in a browser or on a phone, so the three items in `unverified` stay recorded as unverified, not passed. Evidence:
  - Scope: `git diff main...HEAD` touches only docs/skills-research.md and issues/217-skills-research.md; no src/, art/, PLAN.md or reference-photos change. (A plain `git diff main` also shows issues/216 only because the branch is behind main; not the author's change. `git merge-tree` of main and the branch is conflict free.)
  - Checks: `npm run issues:check -- --validate` (252 files valid, only old warnings), `npm run build`, `npx tsc --noEmit` and `npx vitest run` (195 files, 4569 passed) all clean.
  - Criterion 1 (guitar today) pass: GUITAR_SKILL at config.ts 1013 with the six levels and thresholds 0/4/10/20/35/55 and the names as quoted; guitar task (tasks.ts 73, 255: 5 s, 55 points, mood +10, bonus 0.3, notes x6); stats.completed adds to taskCounts (stats.ts 86, feature.ts 191); sound/feature.ts 221 reads the level once per session; maxStats at merge.ts 219 takes the max per task id, cap SYNC.maxTaskIds 300; levelDef is the only user of the level names and none is shown; ideas.md pause-line entry exists. I ran skillLevel and guitarSessions through tsx for 0,3,4,9,10,19,20,34,35,54,55,100, NaN, -5, 3.9, 4.2: all as the note says; junk gives the first level.
  - Criterion 2 (other skills) pass: task ids and numbers match tasks.ts (water-plant, water-plant-droop, check-plant text "The soil is still damp. The plant is doing fine.", work/work-sofa/work-bed, journal +6 mood, doomscroll -8, cook 8 s, drink-coffee, admire-art, contemplate, sit); PLANT.dampHours 6; typing quality 3 to 9 cps (TYPING.slowCps/fastCps) and quality multiplies points (scoring.ts); make-track ends quietly at make-track.ts 207 so it is not in taskCounts; Green Thumb is plant-3 on the two water ids (data.ts 37). Typing-speed trap is real and flagged. Names are plain; no brands or living artists.
  - Criterion 3 (page) pass: pause pages are list/transfer/sync/things/outfits (feature.ts 103); keys L,D,B,T,P,I,F in ACHIEVEMENTS_UI; `KeyK` appears nowhere in src, so K is free in every pause handler. Hint arithmetic recomputed: widths 41, 53, 59, 95 = 248, gap 20; with K: SKILLS (53) 301, gap 1.75; with T: TRANSFER (65) 271, gap 9.25; all match. textWidth is 6*n-1 (GLYPH_W 5 plus 1). Phone: buttons 17 + 4*16 + 3*2 = 87 (header at 89), five rows of 14 is 95 (so +8 and the rows move down 8), eight cells exactly full with the voice button; 35 characters is 209 px (fits 212), 36 is 215 (does not); CONTEMPLATING 77 px; desktop line at x 96 holds 36 characters (to x 311); desktop 13 rows fit from y 18 to the hint line. Page is static, so reduced motion is nil.
  - Criterion 4 (model) pass: one table, tasks/tally/items accrual, levels as data, derived from taskCounts so no save change, sync is monotonic by the existing max, tally design goes inside StatsData and loops in maxStats/normaliseStats (both exist), guitar identity test for counts 0 to 100, task-id existence test, tests listed.
  - Criterion 5 (quiet collecting) pass: a rule table covers required, scarcity, decay, hierarchy, grades, rankings, nagging, points; no achievements for levels.
  - Criterion 6 (plan) pass: staged table with sizes, six issues A to F with title, summary, size and dependency, ready to paste; eight decisions d1 to d8 in this file, each with options and a recommended default; the ask-Marc-first list is section 9. Standing constraints: no absolute home paths, no real brands, no emoji problems.
  - Nits, not blocking (the author may tidy or leave): section 2 says the quiet-collecting rule is "section 7", it is section 6; the SKILLS line "about 8 rows fit" on the phone is 7 or 8 depending on whether the footer is kept (1 px of arithmetic the build issue will settle); CONTEMPLATING counts the `sit` task, which has no dialog (the CONTEMPLATE dialog text only changes for `contemplate`); "see docs/sync.md" for additive optional fields is not in that doc (the code, merge.ts 150, does it with `seen` and `outfits`).
  - Unverified (kept in the front matter): layout and legibility in a browser and on a phone, comfort of 14 px touch buttons, play feel of thresholds and level lines.
  - For the planner: the PLAN.md table row for 217 needs updating to done on merge (only the planner edits it). Decisions d1 to d8 are still open, so the `needs` entry for Marc stays.
