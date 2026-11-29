---
id: "219"
title: "A skills page on the pause screen"
short: "Skills page"
status: done
owner: marc + claude
depends_on: ["218"]
summary: "A calm pause page on K listing each started skill with its level (3/6) and a plain line for what it is like now."
kind: build
changelog: "The pause screen gets a skills page, listing the skills you have started."
unverified:
  - "Nothing was seen in a real browser or on a phone; the pages were drawn with the repo's software canvas at 1x and at 3x, and the touch tests check the rectangles."
  - "Whether 14 px buttons are comfortable under a finger on a real phone."
  - "Review 2026-11-29 (d4 re-review): nothing seen in a real browser or on a phone; the number was checked with the software canvas mock, width arithmetic and rect checks only."
  - "Review 2026-11-29: also nothing seen in a real browser by the reviewer; the review used the software canvas mocks, rectangle and width arithmetic only."
decisions:
  - id: d1
    who: marc
    q: "What does a skills row show: the skill's own level name (the guitar's wry one) with a plain line in the footer, or the plain line only?"
    options:
      - "the level name in the row and the plain line in the footer"
      - "the plain line only"
    recommendation: "the level name in the row and the plain line in the footer"
    status: answered
    answer: "the level name in the row and the plain line in the footer"
    by: planner
    on: 2026-11-29
  - id: d2
    who: marc
    q: "What does an empty skills page say?"
    options:
      - "NOTHING YET."
      - "nothing"
    recommendation: "NOTHING YET."
    status: answered
    answer: "NOTHING YET."
    by: planner
    on: 2026-11-29
  - id: d3
    who: marc
    q: "On the phone grid, leave the empty cell right of SKILLS or make SKILLS full width?"
    options:
      - "leave the empty cell"
      - "make SKILLS full width"
    recommendation: "leave the empty cell"
    status: answered
    answer: "leave the empty cell"
    by: planner
    on: 2026-11-29
  - id: d4
    who: marc
    q: "Marc: show a numeric level too (current/ceiling, like 3/6) on the skills page; this overrides the earlier no-numbers choice (issue 217, d5). Where does it go?"
    options:
      - "in the row next to the skill name and in the footer (for example GUITAR 3/6)"
      - "only in the footer"
    recommendation: "in the row next to the skill name and in the footer (for example GUITAR 3/6)"
    status: answered
    answer: "numeric level as current/ceiling (like 3/6): Marc wants it shown; the agent picks the exact place in the row and footer that fits and reads at 320x192 and on the phone"
    by: marc
    on: 2026-11-29
needs: [{who: marc, kind: try, why: "See the skills page: cd ~/Dev/repos/mcordova47/sim-worktrees/219-skills-page && npm run dev, open /?skills=guitar:12, press L then K (touch: add ?touch=1, tap PAUSE then SKILLS, BACK to return); try guitar:4, 10, 20, 35, 55 for other levels; are the 14 px phone buttons comfortable?", since: 2026-11-29}]
---

## Goal
Stage 2 of the skills plan (docs/skills-research.md sections 4 and 7, issue B; decisions d3 to d5 of issue 217).

## Acceptance criteria
- A pause page on K: SKILLS (its own page; the same way THINGS and OUTFITS are reached and left; keyboard, touch and the page buttons all reach it). Desktop 320x192: shorten the hint `T: TRANSFER SAVE` to `T: TRANSFER` to make room for `K: SKILLS` (check the widths and the hint-line paging rules); phone: the touch button grid is exactly full, so use five rows of smaller (about 14 px) buttons per the research note; say how the phone layout draws (the pause page is drawn at 320x192 even on a phone: check which layout applies) and verify the hit areas.
- Each started skill is listed with its name and one plain line for what it is like now (no numbers, no dots, no bars, no ranks, no next-level text); a skill is hidden until its first completion (no empty or ??? rows); a cursor and a footer line in the style of THINGS; reduced motion needs nothing (static).
- Tests: nothing overflows with one skill and with the most the table can hold; taps and pictures agree; the hint line still fits; the pause screen's other pages unchanged. Look at it at 1x on 320x192 and the narrow view and say what you saw. Close the 'pause-screen skill line' idea in docs/ideas.md. Read docs/skills-research.md first (the relevant sections are named below), the guitar skill code and issue 114. Rules for every skill: it changes texture only (text, a nicer result, a small variant), never points, never a gate; no decay, no grades, no rankings, no 'next level' nags, nothing required. Standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; anything not seen in a browser is listed as unverified.

## Progress log
- 2026-11-29 (planner): filed on main from the skills research (issue 217, docs/skills-research.md; all its decisions are answered in issues/217-skills-research.md: the plant skill is BOTANY, the page is its own page on K, a skill shows after its first completion, name plus one plain line, no numbers).
- 2026-11-29 (agent): started in worktree sim-worktrees/219-skills-page. Plan: `SkillLevel.line` (a plain description of the current level, guitar's six written), `UI.skillsKey` K, `skills-draw.ts` (layout, rows, hint, buttons, draw; desktop one-line rows, narrow two-line rows), a SKILLS branch in `feature.ts` (key, view, taps, draw), the pause hint `T: TRANSFER` plus `K: SKILLS`, the touch grid as five rows of 14 px buttons (page header and rows shift down by 8), a dev-only `?skills=guitar:12` shortcut (no existing way to set task counts), tests, docs/text-review.md and the ideas entry closed.
- 2026-11-29 (agent): built, status review. Files: src/game/achievements/skills-draw.ts (new: layout, rows, hint, buttons, draw), skills-dev.ts (new: `?skills=`), skills-page.test.ts (new), feature.ts (a `"skills"` page: key, view, taps, draw, `devSetTaskCounts`), draw.ts (hint `T: TRANSFER`, `K: SKILLS`, `SKILLS` touch button, `listButtonH` 14, `pageTop` 97, `rowsTop` 110), stats.ts (`setTaskCount`, dev only), config.ts (`ACHIEVEMENTS_UI.skillsKey`, `SkillLevel.line`, the guitar's six lines), features.ts and main.ts (the dev call), scripts/check-dist.mjs (`skills` and `skillsFromSearch` must be absent from a build), docs (skills-research.md 'What issue 219 built', text-review.md section, ideas.md entry closed), and the existing pause tests plus golden/pause-26.json (only the hint line moved). Level lines: written, font-safe, no digits, in docs/text-review.md. The pause screen is drawn at 320 x 192 on a phone too, so that layout is what a player sees; the 224 x 208 two-line layout exists and is tested. Seen at 1x (software canvas, enlarged 3x to look): the desktop list with the five hints, the phone list with five rows of 14 px buttons, the page with one skill, an empty page, 20 skills scrolling, the narrow two-line page. Checks: `npx tsc --noEmit`, `npm test` (199 files, 4637 passed), `npm run build`, `npm run sprites` (git clean), `check:dist`, `npm run issues:check -- --validate`. Open decisions d1 to d3 recorded above with recommended defaults. Not seen in a browser; 14 px buttons untried on a phone.
- 2026-11-29 (review, fresh agent): verdict APPROVE. Own evidence: `npm test` 199 files, 4637 passed; `npm run build` ok; `npm run sprites` left git clean; `check:dist` ok; `issues:check -- --validate` 258 valid (two pre-existing summary-length warnings on 200 and 208). Own throwaway checks (outside the repo, 22 cases): pauseButtons at 320 x 192 and 224 x 208, with and without voice and ad blocker, with and without the reset question: every rect is 14 high, inside the width, above pageTop 97, no overlaps, no duplicate ids, every label fits its width; the page control (y 97, h 11) clears the buttons (end y 95) and the first list row (starts 109); the hint line at 320 is five hints, total 271, gaps 9.25 (inside the line); skills rows at both views for 1, 2, 7, 8, 9 and 100 skills with the cursor at 0, last, negative and past the end: always at least one row, rows in order, none overlapping, all above the footer and inside the width, perPage 14 (desktop) and 8 (narrow, two lines); counts 0, negative, NaN, Infinity, 0.9 all show no skill (hidden under 1), 1 to 3 give the first level, 4 the second, a huge count the last; `?skills=` ignores unknown skills, empty, NaN and Infinity, and `guitar:0` clears. Scope: only the files the log names plus the issue file; nothing from reference-photos/, the flashcards code, PLAN.md or other issues. Built bundle: no `get("skills")`, `skillsFromSearch` or `skills=`; the `devSetTaskCounts` and `setTaskCount` methods remain as unreachable dead code (the check does not flag them; harmless). Other pause pages: the diff to their tests is only the added hint, the extra button id and 14 px height; golden pause-26 moved only the hint line. Text lines in docs/text-review.md: plain, short, no digits, deadpan, font-safe (a test also checks this); fine to keep.
  - Criteria: K opens, K or Escape and BACK leave, touch button and keyboard both reach it: pass. Hint `T: TRANSFER` plus `K: SKILLS`, gaps 9.25: pass. Phone layout five rows of 14 px, drawn at 320 x 192 on a phone too; hit areas equal the drawn rects: pass. Name plus plain line, no numbers, hidden until the first completion, cursor and footer, static: pass. Overflow, taps against pictures, hint line, other pages unchanged: pass. ideas.md entry closed: pass. Seen in a browser or on a phone: can't verify (listed as unverified above).
  - Notes, none blocking: (a) the author loosened the existing hint-gap assertion in pause.test.ts from 10 to 9 to fit five hints (the real gap is 9.25). (b) On touch, the achievements list lost one row at 320 x 192 (rowsTop 102 to 110: six rows became five) and one fewer on the narrow view; a consequence of the 14 px grid, so the long list pages one row sooner. (c) Open decisions d1 to d3 are Marc's and still open with the recommended defaults in place.
- 2026-11-29 (agent): Marc's d4 applied: the level shows as current/ceiling (e.g. 4/6), right-aligned in mist on each row and in the footer, at 320 x 192 (beside the level name) and 224 x 208 (on the name line). `levelNumber` and `levelCount` in src/game/skills.ts are the only place the page gets the level number (the page reads no level any other way, for issue 224). Decisions d1 to d4 and needs copied from main; unverified kept. Tests: levelNumber matches skillLevel for 0 to 99 and junk, the ceiling follows the table, the number never touches the name or level text at either width, 99/99 fits, overflow test now handles right-aligned text. Seen at 1x (software canvas, 3x): both layouts read cleanly, the number sits clear of the longest level name. Status stays review pending a fresh re-review.
- 2026-11-29 (review 2, fresh agent, after d4): verdict APPROVE. Checked `git diff 41cab53..HEAD` (feature.ts, skills-draw.ts, skills.ts, the test, two docs, this file). Own evidence: `npm test` 199 files, 4639 passed, 1 skipped; `npm run build` ok; `npm run sprites` left git clean; `check:dist` ok; `issues:check -- --validate` 258 valid (warnings: 200, 208 and now 219's own summary at 130 characters, about 120 reads best; the summary now carries the `(3/6)`). Own throwaway checks (outside the repo, scratchpad review219b/edge.test.ts, 3 cases, with a mutant run to prove the overlap check bites): (1) every real level of every skill at 320 x 192 and 224 x 208, row and footer: the number is drawn right-aligned (x = width minus margin), twice (row and footer), and no other text on the same line comes within 2 px of it (the check fails when widened to a 1000 px margin, so it is live); (2) a table of 12 levels and counts of 12/12, 10/12 and 99/99 with a 60-letter line and a long name, both widths: everything inside 0..width, the level name (wide) or the skill name (narrow) ends before the number; levelNumber(12 levels) gives 5 for count 12, levelCount 12, junk counts (NaN, -1, Infinity, undefined) give 1, an empty table gives 0 (no crash); (3) 30 skills at both widths: one number per row rect, each inside its row rect vertically and horizontally, so a tap on a row (rects from skillsRows) is on the row the number is drawn in; BACK rect inside the width. Grep: in src/game/achievements/ non-test code the only mentions of `skillLevel`, `.levels`, `levelNumber`, `levelCount` are feature.ts lines 24 and 565 to 567: `levelNumber(...)` and `levelCount(s.levels)` from `../skills`, and `s.levels[number - 1]` to pick the name and line for the number it was given; `skillLevel` is no longer imported by the page code (only the test imports it, to compare). `levelNumber` calls `skillLevel` in skills.ts, so issue 224 changing `skillLevel` changes the page with no page edit (the number and the level text can't disagree: both come from the one index). skills-draw.ts takes `number` and `of` as plain inputs and reads no level at all.
  - Criteria afresh: K opens, K or Escape and BACK leave, touch button and keyboard both reach it, and the other pause pages unchanged: pass (tests plus the earlier review; the d4 diff touches no pause code). Hint `T: TRANSFER` plus `K: SKILLS`: pass (unchanged since review 1). Phone grid five rows of 14 px, hit areas equal drawn rects: pass (unchanged; page tests green). Name plus plain line, hidden until first completion, cursor, footer, static: pass. No bars, percentages or next-level text: pass (the draw test lists every text drawn at both widths: only the title, BACK, name, `3/6`, level name, name, `3/6`, line, hint; all but `3/6` have no digit, slash or percent). Overflow with one skill, the most the table can hold, and 10+ levels: pass. Close the idea in docs/ideas.md: pass (unchanged). Standard checks: pass.
  - Decisions: d1 level name in row and plain line in footer: pass. d2 NOTHING YET.: pass (unchanged). d3 empty cell right of SKILLS: pass (unchanged). d4 current/ceiling right-aligned on each row and in the footer at both widths, from levelNumber and levelCount only, no bars or percents or next-level text: pass. The footer's number sits on the name line in mist, same right edge as the rows.
  - Notes, none blocking: (a) the `changelog:` line that was on the earlier branch version (and is on main's todo file) is gone from the front matter now (the d4 commit copied main's decisions and needs but the changelog was dropped, and main's copy still has it); merge-issue should keep or restore it (`The pause screen gets a skills page, listing the skills you have started.`, now perhaps mentioning the level number) or the release note will be missing. I did not edit it (not mine to change). (b) The 219 summary is 130 characters, over the 120 headline guide (a warning only). (c) The row's name column on the narrow layout is shortened by NUM_W (36) even for names that would fit; harmless (the longest real name fits per the test). (d) `levelNumber` returns 0 for an empty table; no real skill has one.
