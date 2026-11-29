---
id: "217"
title: "Research: a skills system and a skills page"
short: "Skills research"
status: review
owner: marc + claude
depends_on: []
summary: "Look into skills beyond the guitar (a plant skill, others) and a skills page, enough to file the build issues."
kind: research
changelog: none
unverified:
  - "Nothing was seen in a browser or on a phone; layout numbers (hint widths, button rows, text widths) are computed by hand from the code's constants."
  - "Whether 14 pixel touch buttons are comfortable on a real phone."
  - "Thresholds and level lines are first guesses, untested by play."
needs:
  - who: marc
    kind: decide
    why: "Eight decisions on skills are open (build order first); the build issues can be filed once d1 is answered."
    since: 2026-11-29
decisions:
  - id: d1
    who: marc
    q: "What should be built first for skills?"
    options:
      - "the skills table with the guitar moved in, then the skills page, then the plant skill"
      - "the plant skill first, with its own small page"
    recommendation: "the skills table with the guitar moved in, then the skills page, then the plant skill"
    doc: "docs/skills-research.md"
    status: open
  - id: d2
    who: marc
    q: "What should the plant skill be called (instead of gardening)?"
    options:
      - "PLANT CARE"
      - "GREEN THUMB (and rename the achievement)"
    recommendation: "PLANT CARE"
    doc: "docs/skills-research.md"
    status: open
  - id: d3
    who: marc
    q: "Where should the skills page go in the pause screen?"
    options:
      - "its own page on K: SKILLS, the desktop hint shortened to T: TRANSFER, and on the phone five rows of smaller buttons"
      - "a second view inside THINGS"
    recommendation: "its own page on K: SKILLS, the desktop hint shortened to T: TRANSFER, and on the phone five rows of smaller buttons"
    doc: "docs/skills-research.md"
    status: open
  - id: d4
    who: marc
    q: "Should a skill show on the page before you have started it?"
    options:
      - "no: a skill is listed only after its first completion, with no empty or ??? rows"
      - "yes: list every skill from the start"
    recommendation: "no: a skill is listed only after its first completion, with no empty or ??? rows"
    doc: "docs/skills-research.md"
    status: open
  - id: d5
    who: marc
    q: "How should a skill's level look on the page?"
    options:
      - "its name and one plain line about what it is like now, with no dots or numbers"
      - "the same, plus a dot for each level reached"
    recommendation: "its name and one plain line about what it is like now, with no dots or numbers"
    doc: "docs/skills-research.md"
    status: open
  - id: d6
    who: marc
    q: "What tone should the skill lines have?"
    options:
      - "keep the guitar's wry names, write new ones plain, and let the text review settle it"
      - "all wry, like the guitar's"
    recommendation: "keep the guitar's wry names, write new ones plain, and let the text review settle it"
    doc: "docs/skills-research.md"
    status: open
  - id: d7
    who: marc
    q: "May the plant skill ever change how fast the plant grows or when it droops?"
    options:
      - "no: words and small cosmetic variants only"
      - "yes: a high level could need one watering less to grow"
    recommendation: "no: words and small cosmetic variants only"
    doc: "docs/skills-research.md"
    status: open
  - id: d8
    who: marc
    q: "May a typing skill make typing faster?"
    options:
      - "no: it changes the text only, because typing speed decides the points"
      - "yes, and the points formula is adjusted to match"
    recommendation: "no: it changes the text only, because typing speed decides the points"
    doc: "docs/skills-research.md"
    status: open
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
