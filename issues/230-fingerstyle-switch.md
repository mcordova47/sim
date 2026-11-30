---
id: "230"
title: "Fingerstyle 3: a second guitar task, shown from level 6"
short: "Fingerstyle: second task at level 6"
status: todo
owner: marc + claude
depends_on: ["228", "229"]
summary: "A Play fingerstyle task beside the guitar, shown only from level 6, running the timing game."
kind: build
changelog: "At the guitar's top level, a new Play fingerstyle task appears: a timing game over the groove."
---

## Goal
Part of the fingerstyle timing game (research: docs/fingerstyle-research.md, issue 225). Marc answered d6 (2026-11-29): the timing game is at level 6 as a SECOND task next to a plain notes task that plays the level 5 chords (option 2). The old level 6 groove is removed by issue 234; this issue adds the second task. The research note's section 8 describes option 1 (one task); where it differs, this issue and issue 234 follow Marc's answer (option 2): read section 5 and the note's remarks on option 2 for the extra work.

## Acceptance criteria
- A second task, 'Play fingerstyle', at the same guitar (Tab cycles between Play guitar and Play fingerstyle, as other stands with two tasks do), running the timing game of issues 228 and 229, shown only once the guitar skill is at level 6 or more. A task below that level is hidden through `interaction.hidden` (not greyed: no player below level 6 sees it); the level reaches the game through a host member set from `features.ts` (read once per task start, default level 1 in tests); the dev override `?guitarskill=6` is honoured.
- Everything keyed by the task id `guitar` (`syncGuitar`, the pose and held table, the hours table, the achievement `guitar-3`, the skill's session count) is extended to the new task id so the guitar is on the stand and in hands exactly as for the notes task, and sessions of the new task count toward the guitar skill's count only if you say they should (decide and record: recommended: yes, it is the guitar). The skills page stays 6/6; nothing about the saved skill record changes.
- Anyone at level 6 or more (55 or more sessions) has the task at once: intended (it replaces the groove).
- Tests: the task is absent below level 6 and present at 6; Tab cycles; the pose, hours and achievement behave; the activity and the sound feature dispatch on the activity that runs (the three `"notes"` tests in `features.ts`); the host default; no change to saves, merge or counts (replay section 5.3 of the note on the real functions).
- Read docs/fingerstyle-research.md first. Standard checks pass; a fresh reviewer re-checks each criterion with their own evidence; nobody can hear audio in an agent run: what Marc judges by ear is listed as unverified with the exact command.

## Progress log
- 2026-11-29 (planner): filed on main from the fingerstyle research (issue 225).
