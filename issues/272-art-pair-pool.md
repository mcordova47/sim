---
id: "272"
title: "ART levels: a pair of levels shares one pool"
short: "ART pair pool"
status: done
owner: marc + claude
depends_on: ["260"]
summary: "Fix: two ART levels that share a look draw from one pool, so every subject is seen once per pair."
kind: fix
changelog: none
unverified:
  - "The toast and skills-page renders were drawn by the game's own draw code into canvases in the dev server (wide and phone views), not seen as a toast sliding in after a real level-up (the reviewer did not see one either)."
decisions:
  - id: d1
    who: agent
    q: "How is the second level's ask computed (and what if a subject unlocks mid-pair)?"
    options:
      - "the pair asks the pool: the earlier level floor(pool / 2), the later the rest"
    recommendation: "the pair asks the pool: the earlier level floor(pool / 2), the later the rest"
    status: answered
    answer: "Superseded in part by d5: there are no subject unlocks any more, so the pool is the nine subjects at every level and nothing joins mid-pair. The earlier level of a pair asks floor(9 / 2) = 4, the later 5, levels 9 and 10 ask 9."
    by: agent
    on: 2026-12-03
  - id: d2
    who: agent
    q: "Which number is the `works.here` record's `l` when the record is shared by two levels?"
    options:
      - "the pair's later level (poolKey: 2, 2, 4, 4, 6, 6, 8, 8, 9, 10)"
      - "the pair's earlier level"
    recommendation: "the pair's later level"
    status: answered
    answer: "Planner default: the later level, so a record already saved at level 2 under the old rule still means the same pool, and works.ts (merge: higher key wins, same key unions) needs no code change; only art-skill.ts `poolKey` and the Draw activity use it. A saved record from the old build at level 1 (key 1, below the new key 2) is replaced by the first new drawing, so a player part-way through level 1 may see one subject offered again once (a build that is only on Marc's machine)."
    by: agent
    on: 2026-12-03
  - id: d3
    who: marc
    q: "Is the pair-shared pool alone slow enough, or should a pair's pool be drawn more than once?"
    options:
      - "a single pass: 2, 4, 3, 5, 4, 5, 4, 5, 9 = 41 drawings to level 10 (pool of 9 gives Marc's 4 and 5)"
      - "the pool drawn twice (82 drawings)"
    recommendation: "a single pass"
    status: answered
    answer: "Marc: no second round at the same level; the original pair-shared design, one pass. Built as such: the pair asks for the later level's pool, the earlier level floor(pool(earlier) / 2), the later the rest, levels 9 and 10 their whole pool. Asks per level 1 to 9: 2, 4, 3, 5, 4, 5, 4, 5, 9 = 41 drawings to level 10 (was 39 before this fix). The asks derive from the unlock table `subjectsAt` and `pairs` in src/game/art-skill.ts (retune those). A planner-default `rounds` multiplier (2 = 82) was built first and removed."
    by: marc
    on: 2026-12-04
  - id: d4
    who: agent
    q: "How do level-up words read when a level unlocks nothing, and must they avoid saying the drawings look better? (Marc's clarification relayed by the planner)"
    options:
      - "a line only for levels that unlock a subject; the others have no line, so the toast is just ART n/10 and the skills footer is blank; neutral level names"
      - "keep a neutral filler line for the quiet levels"
    recommendation: "no line for quiet levels"
    status: answered
    answer: "Built as the first option. WORDS in art-skill.ts: level 2 'A HOUSE AND A CAT TO DRAW.', 4 'A FISH AND A LAMP TO DRAW.', 6 'A FACE TO DRAW.', every other line empty. Names no longer describe the pictures: A PEN AND A PAGE, A LITTLE MORE TO DRAW, KEEPS AT IT, MORE TO DRAW, STILL AT IT, A FACE FOR THE PAGE, BACK AT THE DESK, A BIT OF A HABIT, PENS EVERYWHERE, ALWAYS A PEN IN HAND. `ToastQueue.push` shows no body for an empty description (a one-row toast, the title alone); the skills page footer is simply blank. A test blocks quality words in names and lines."
    by: agent
    on: 2026-12-03
  - id: d5
    who: marc
    q: "Do ART levels unlock drawing subjects (house and cat at 2, fish and lamp at 4, face at 6)?"
    options:
      - "no: all nine subjects from level 1; only the fridge, frames, paint by numbers, painting and sculpting unlock; the drawings improve on their own"
      - "yes, as issue 260 d9 had it"
    recommendation: "no: all nine subjects from level 1"
    status: answered
    answer: "Marc never discussed subject unlocks (issue 260 d9 was a planner default, now superseded): all nine subjects are available from level 1, so the pool is 9 at every level. Asks 4, 5, 4, 5, 4, 5, 4, 5, 9 = 45 drawings to level 10. A level-up line may only name an unlock that is built; the fridge (262), frames (263) and paint by numbers (268) are not, so every line is empty for now (title-only toast ART n/10) and those issues add theirs. Built: `subjectsAt` and `unlockedAt` removed, `POOL` is the list of nine, `drawingsNeeded` and `offered` are plain."
    by: marc
    on: 2026-12-04
---

## Goal
Marc played 260 and said levelling does not work the way he answered (issue 260 d3, d5, d6). What he answered: a pair of levels that share a look draws from ONE pool of subjects. Half of that pool done moves you up one level; the rest done moves you up again into the next look. With 9 subjects: level 1 = 4 drawings, level 2 = the other 5, level 3 (new look, the list is full again) = 4, level 4 = the other 5, and so on; levels 9 and 10 each ask the whole pool. Earlier levels are always the easier ones (smaller half first). The aim: the player gets to see every drawing, and levelling is not fast.

What was built (src/game/art-skill.ts, works.ts `here`): the list is reset at EVERY level, so at level 2 the subjects drawn at level 1 are offered again, and each level asks about half of its OWN pool (39 drawings to level 10). The second level of a pair should offer only the subjects the first did not use.

## Scope
Make the pair share its pool: entering the second level of a pair keeps the subjects already drawn in the pair (do not reset `here` when moving from the first to the second level of a pair; reset when a new look begins, and at level 9 and 10); the first level of a pair asks floor(pool / 2); the second asks everything left (the whole pool is drawn by the time the pair is finished); a subject unlocked mid-pair (house and cat at level 2, fish and lamp at 4, face at 6) joins the pool and the second level's ask grows to include it. Levels 9 and 10 each ask the whole pool with a fresh list. Recompute the `more` table and the level lines if needed, and say the new total drawings to level 10. Keep the 253 rule (a new skill starts at level 1 and never counts history) and the sync merge laws (works.here merges by the higher level then the union; extend the tests, including the fuzz, for a record that now spans two levels). Update docs/drawing-design.md where it describes the pool. The sketchbook issue (261) is being built in parallel and also touches works.ts: keep this change small and avoid its files (src/game/activities/sketchbook.ts).

## Acceptance criteria
- A test plays real drawing sessions through every level with the real list: at each pair the second level offers only the subjects the first left, each level moves up at exactly its last needed drawing, and every subject is drawn exactly once per pair; with a pool of 9 the asks are 4 and 5. Say the new total.
- The list is never empty (the 260 rule that offers the whole list if a merge made it empty stays).
- Read src/game/art-skill.ts and issue 260's file first. Standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks with their own evidence and looks at the Draw list in the dev server at several levels (`?skillrecord=art:N:0`); unverified items listed.

## Progress log
- 2026-12-03 (planner): filed on main after Marc played 260 and said levelling does not work as he answered.
- 2026-12-03 (author): starting. Plan: add `poolKey` (later level of a pair) in art-skill.ts, make `drawingsNeeded` ask the later level pool(later) - floor(pool(earlier)/2), key the Draw activity's reads and writes by it, extend the tests (real playthrough, shared-pool merge, the three laws across both levels of a pair), update docs/drawing-design.md section 8.
- 2026-12-03 (planner relay of Marc): the pair-shared pool is only the recommended start; the goals are (a) every unlocked subject gets drawn and (b) levelling is not fast. And level-ups must not announce that the drawings improved. Handled as d3 (pace: `ART_SKILL.rounds`, built at 2) and d4 (words) above.
- 2026-12-03 (author): changes: art-skill.ts (`poolKey`, `rounds`, `drawingsNeeded`, the level words), activities/draw.ts (reads and writes the pool by `poolKey`), achievements/toasts.ts (`ToastQueue.push` with an empty description shows a title-only toast), drawing/works.ts (a comment on `Here` only; merge code unchanged). Asks 4, 8, 6, 10, 8, 10, 9, 9, 18 = 82 drawings to level 10 (was 39). Tests: art-260.test.ts and one skills-page test now allow an empty line. Drew toast and skills-page renders for levels 2 to 8, wide and phone, in the dev server.
- 2026-12-03 (author): what I saw. Draw list in the dev server (`?skillrecord=art:N:0`, the desk in the afternoon): level 2 wide: CAT, PLANT, MUG, HOUSE, SUN, SNAKE (six, the house and cat joined); level 9 wide: all nine, fits the menu. Level-up words rendered with the game's own draw code (skills page row and footer, and the toast) for levels 2 to 8, wide and phone: a quiet level's toast is the title alone (ART 3/10) in a one-row box, its footer line is blank, the name reads neutrally (KEEPS AT IT); level 4's toast says A FISH AND A LAMP TO DRAW. Checks: npm test 5139 passed, 1 skipped; build, sprites (git clean), check:dist, issues:check --validate pass. Set to review.
- 2026-12-03 (reviewer): REVIEW, approve. Checks I ran myself in the worktree: npm test 5139 passed, 1 skipped; npm run build ok; npm run sprites leaves git clean; check:dist ok; issues:check --validate 307 files valid (only the two unrelated summary-length warnings on 269 and 270).
  - Own throwaway test (deleted, outside the commit): asks per level 4,8,6,10,8,10,9,9,18 = 82; with rounds 1 it is 2,4,3,5,4,5,4,5,9 (41) and with 3 it is 6,12,9,15,12,15,13,14,27 (123), so `rounds` retunes the whole table; poolKey 2,2,4,4,6,6,8,8,9,10; for every level 1 to 10 and all 512 drawn-subsets `offered` is never empty; mergeHere over a grid of keys 1,2,3,4,6,8,9,10 with empty, small and full k, plus undefined: commutative, associative and idempotent. The author's tests cover the real-session playthrough, the mid-pair unlocks (house and cat, fish and lamp, face joining the pool and being asked for), the pair-shared pool through real sessions and the sync fuzz; I read them and the diff and found nothing missing.
  - Words: toasts for levels 2 to 10 read "A HOUSE AND A CAT TO DRAW.", "A FISH AND A LAMP TO DRAW.", "A FACE TO DRAW." and otherwise an empty line (the title ART n/10 alone, `ToastQueue.push` gives no lines); level names are neutral; nothing says the drawings look better or mentions colour, lines, shadows or ground. An empty line is handled by the toast and the skills-page tests.
  - Draw list in the dev server (npm run dev on port 5272, `?skillrecord=art:N:0`, seeded `life.progress.v1` works.here with a full save shape; a bare `{works}` is dropped by the loader for lack of `version`, so the seed must be a whole save; Draw is 3 Tabs from the desk at about 15:15): level 2 with the four level-1 subjects drawn (pool key 2): CAT, HOUSE only; level 2 with plant and mug drawn: CAT, HOUSE, SUN, SNAKE; level 2 with all six drawn: all six offered again; level 3 with an old key-2 record: all six (fresh pair, stale record reads empty); level 4 with the six drawn: FISH, LAMP; level 6 with cat and face drawn: seven subjects without those two; level 8 with four drawn: the five others. Seen at 1280x800 and 800x600 for level 2, and at 390x844 for levels 3, 4 and 8, and an empty-record level 2 at 390x844: the menu fits at every width, no clipping. Empty-record level 2 and level 9 (all nine) were already seen by the author and match.
  - Not checked: a toast sliding in after a real level-up played in the browser (the real-session tests cover the level-up and the `levelUpToast` output; a title-only toast box was seen only as the author's canvas render, and the ToastQueue test shows it has no lines); whether the pace feels right (Marc's call, still in `needs`).
  - Scope: only art-skill.ts, activities/draw.ts, achievements/toasts.ts (the empty description), drawing/works.ts (comment only), the two test files, docs/drawing-design.md and this issue; no other issues, PLAN.md, skills or sketchbook.ts touched; nothing from reference-photos. Nit, not blocking: the long comment lines in art-skill.ts (the "How a level is earned" header and `offered` comment) run past the file's wrapping, and the docs note leaves the old six-level table below it (it says it is superseded).
  - Verdict: approve. PLAN.md's table needs updating by the planner.
- 2026-12-04 (author): Marc chose a single pass (d3): removed the `rounds` multiplier from art-skill.ts, asks 2, 4, 3, 5, 4, 5, 4, 5, 9 = 41 drawings to level 10; tests, docs section 8 and d1 to d3 updated; the pace `needs` closed; quiet-level words unchanged.
- 2026-12-04 (reviewer): REVIEW of the single-pass version (HEAD 3f3433d, after the rounds removal), approve. Own checks in the worktree: npm test 5139 passed, 1 skipped; npm run build ok; npm run sprites leaves git clean; check:dist ok; issues:check --validate 307 files valid (only the unrelated summary-length warnings on 268, 269, 270).
  - Own throwaway script (outside the repo): asks per level 1 to 9 are 2,4,3,5,4,5,4,5,9 = 41; levels 9 and 10 ask 9; pool of 9 gives 4 and 5 (levels 7 and 8); poolKey 2,2,4,4,6,6,8,8,9,10. Simulated each pair: after the first level's drawings the second offers exactly the later level's pool minus what the first drew (4, 5, 5, 5 subjects, so the unlocked house and cat, fish and lamp, face are included), and drawing what is offered covers every subject exactly once per pair. `offered` is never empty for any level 1 to 10 and all 512 drawn-subsets.
  - No `rounds` left in src or docs (grep; the only hits are unrelated words). docs/drawing-design.md section 8 ("How levels are earned, as built") matches the code: single pass, 2,4,3,5,4,5,4,5,9 = 41, poolKey, merge by higher key then union. The commit changed only that note, art-skill.ts, art-260.test.ts and the issue file; the Draw list code is untouched. d3 and the progress log record the choice.
  - Not checked: the Draw list in the browser after this commit (only the numbers changed; the previous review saw it at several levels and widths), and a toast sliding in after a real level-up. Earlier nits stand: the old six-level table stays below the superseding note in section 8, and a few art-skill.ts comment lines run long.
  - Verdict: approve. PLAN.md's table needs updating by the planner.
- 2026-12-04 (author): Marc's answer d5: no subject unlocks. Removed `subjectsAt` and `unlockedAt` (art-skill.ts has `POOL`, the nine); asks 4, 5, 4, 5, 4, 5, 4, 5, 9 = 45 drawings to level 10; every level line is empty (quiet toast ART n/10), names neutral (ANOTHER PAGE, A FEW MORE PAGES, A SPOT AT THE DESK among them); saved `here` record and `poolKey` unchanged, so existing saves keep working; tests and docs section 8 updated; the 'whole list again if a merge emptied it' guard stays.
- 2026-12-04 (reviewer): REVIEW of the no-unlocks version (HEAD cfa1f7f5, d5), approve. Own checks in the worktree: npm test 5138 passed, 1 skipped (an earlier run during heavy machine load had one timeout failure and three failed files; the rerun on a quiet machine is clean, 218 files passed); npm run build ok; npm run sprites leaves git clean; check:dist ok; issues:check --validate 307 files valid (only the unrelated summary-length warnings on 268, 269, 270).
  - Own throwaway test (deleted, not committed): asks per level 1 to 9 are 4,5,4,5,4,5,4,5,9 = 45; poolKey 2,2,4,4,6,6,8,8,9,10; every WORDS line is empty. For each pair, drawing the first level's ask leaves the second level offering exactly the later ask (5) and none of the first's subjects. `offered` is never empty for levels 1 to 10 over all 512 drawn-subsets. Old-style here records keyed 1, 2 and 3 still parse unchanged (an old key-1 record reads as stale at pool key 2, the known d2 trade). mergeHere over keys 1,2,3,4,6,8,9,10 with empty, small and full k plus undefined: commutative, associative, idempotent.
  - Greps: no `unlockedAt`, `subjectsAt` or `rounds` left in src or docs; docs/drawing-design.md section 8 "as built" says all nine from level 1, pool 9, asks 4,5,4,5,4,5,4,5,9 = 45, every line empty, no house/cat/fish/lamp/face unlock lines there (older six-level text below it is marked superseded; an old snake-unlock sentence at line 124 is in that superseded text, a nit). Level names are neutral and no level line says the drawings improve. Scope of the commit: docs/drawing-design.md, art-260.test.ts, art-skill.ts, this issue only.
  - Not checked: the Draw list in the browser after this commit (only the pool became the constant nine; the earlier review saw the list at several widths), and a toast sliding in after a real level-up (a title-only toast was seen only as a canvas render earlier). Nits: a awkwardly wrapped comment above `offered`; superseded old text remains in the docs.
  - Verdict: approve. PLAN.md's table needs updating by the planner.
