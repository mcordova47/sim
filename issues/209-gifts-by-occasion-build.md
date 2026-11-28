---
id: "209"
title: "Build gifts by occasion: twelve a year"
short: "Build gifts by occasion"
status: review
owner: marc + claude
depends_on: ["208"]
summary: "Replace the day-by-day gift checkpoints with twelve occasions a year, starting with a birthday on day zero."
kind: build
changelog: "Gifts now arrive about once a month for occasions (a birthday, the solstices and equinoxes, and plain packages), instead of every few days."
unverified:
  - "How the pacing feels when played: twelve gifts a year, about one every 4.5 to 6 hours of play; nobody has played a year."
  - "The deadpan occasion lines are drafts for the text pass; nobody has read them in a long play session."
  - "The dev-server frames were taken in headless Chrome by driving the keys; no touch screen or phone-width check of the longer birthday line."
needs:
  - who: marc
    kind: decide
    why: "The birthday line is one dialog page of two sentences (the approved mockup showed them on two lines); say if you want two pages instead."
    since: 2026-11-29
decisions:
  - id: d1
    who: marc
    q: "Should the birthday line be one dialog page ('IT IS YOUR BIRTHDAY. NOBODY MADE A BIG DEAL OF IT. THERE WAS A BOX, THOUGH.') or two pages (the first sentence pair, then 'THERE WAS A BOX, THOUGH.')?"
    options:
      - "one page, as the build says"
      - "two pages, one per line of the mockup"
    recommendation: "one page, as the build says"
    status: open
---

## Goal
Build the design Marc approved in issue 208 (docs/gifts-by-occasion-design.md; every decision d1 to d8 is answered in issues/208-gifts-by-occasion.md): a 365-day game year laid out as real months with day zero on 13 April, twelve occasions (the birthday, the two solstices, the two equinoxes, seven plain packages from mom, brother, sister, a friend, a partner in rotation), one item each from themed lists, the day-based gifts retired for everyone, the three achievement gifts kept, random encounters untouched.

## Acceptance criteria
- Stages A to D of section 11 of the design, in one branch with a commit per stage and the game releasable at the end (not between: B and C land together here): `occasions.ts` data and its test; `Deliveries` occasion instances with the caught-up rule, pruning of past years' ids, the occasion id carried on pending and waiting entries and returned by `open()` (tolerant save field; old saves load as before and lose nothing); day checkpoints retired but kept as ordering data; the occasion line said once, before the OPENED lines, one page; docs pointers (decor.md, random-encounters.md); the tests that fire day gifts rewritten for occasions and every test importing `CHECKPOINTS` still passing.
- Old-save behaviour exactly as section 9: items owned stay owned; fired ids stay; only the latest reached occasion is delivered, once; never a pile (test a day-83 and a day-40 save, and a save at day 0 and at day 400).
- Dev check: `?days=37`, `?days=69` and `?days=365` in the dev server give the right box and line (show frames); the first-run birthday box arrives about a minute in with the Robin print, the line, then OPENED. No month, date or year appears anywhere in the game; no calendar or countdown.
- Mockup lines are drafts for the text pass: keep them deadpan and plain; add them to docs/text-review.md. Nothing assumes the player has a mom or a partner beyond the plain line Marc approved.
- Fresh reviewer verifies each acceptance point with their own checks (including the old-save cases and `npm run sprites`, `check:dist`, `issues:check --validate`). Nothing requires pushing; no deploy.

## Progress log
- 2026-11-29 (planner): filed on main after Marc approved the design and said yes to the build.
- 2026-11-29 (claude): started in the worktree on branch issue/209-gifts-by-occasion-build. Plan: stage A `occasions.ts` and its tests; stage B `Deliveries` occasions, caught-up rule, pruning, occasion id on pending and waiting entries, retire the day checkpoints; stage C the opening line in `collectDeliveries`; stage D docs and the dev check.
- 2026-11-29 (claude): built, status review.
  - Stage A: `src/game/occasions.ts` (year length 365, the twelve occasions, six lists, senders, `occasionKey`, `occasionLine`); `src/game/occasions.test.ts` (calendar shape, 43 listed items plus 3 achievement gifts cover all 46 old items, none repeats, lines carry no month or digit).
  - Stage B: `Deliveries.checkOccasions(days)` (called from the achievements `check`, beside `deliveries.check`): looks only at this year's occasions, delivers the first unowned item of the latest reached one, marks earlier reached ones fired with nothing given, drops fired ids of past years, holds the latest back (not fired) if the queue is full, withdraws a not-yet-arrived box of an older occasion. The occasion id rides on `Pending.occasion` and in a new optional save field `waitingFrom` (item id to occasion id); `open()` returns `occasions` (only when there are some, so existing callers and tests are unchanged); `parseDeliveries` reads both tolerantly and the sync merge (`sync/merge.ts`) carries `waitingFrom`. Day checkpoints are `retired: true` (the list `CHECKPOINTS` is unchanged as ordering data, and `sync/gen.ts` still uses its ids); the three achievement gifts still fire. Tests that fired day gifts rewritten: `checkpoints-stage-a.test.ts` (birthday, 40 days of play, fuzz now over occasions and achievements), `decor-plants-147.test.ts`; `deliveries.test.ts` and `achievements/feature.test.ts` set `occasions = []` in their setup because they are about the queue and saving, not occasions. The other 12 files that import `CHECKPOINTS` pass unchanged.
  - Stage C: `collectDeliveries` in `game.ts` says each opened occasion's line once, as one page, before the OPENED lines.
  - Stage D: pointers in `docs/decor.md` and `docs/random-encounters.md`; the lines in `docs/text-review.md`; dev `?days=N` (`decor-dev.ts`) first drops an unarrived occasion box so the jump gives the day's box only.
  - Found while checking: with `?days=37` the birthday box was already queued when the game loaded, and the jump delivered it too; fixed in `decor-dev.ts` and by the withdraw rule above.
  - Not changed: encounters (`ENCOUNTERS`), the ladder, the golden frame (the room is unchanged; golden test passes).
  - The old saves (section 9) tested in `occasions.test.ts`: day 83 gives one box (summer solstice), day 40 gives the first plain box, day 0 gives the birthday, day 400 gives the second birthday and drops year 0's ids, owned items stay owned, `gift-day-*` ids stay.
  - Checks run: `npx tsc --noEmit`, `npm test` (190 files, 4500 tests pass), `npm run build`, `npm run sprites` (no change), `npm run check:dist`. Dev frames (headless Chrome driving the keys, vite dev server): `?days=37` shows A PACKAGE FROM YOUR MOM. then OPENED: FRENCH PRESS; `?days=69` shows THE LONGEST DAY. SOMEONE SENT SOMETHING LIGHT. then OPENED: CASUAL CLOTHES; `?days=365` shows IT IS YOUR BIRTHDAY AGAIN. THERE IS A BOX. (then the Robin print on a fresh game); a fresh game with no `?days` shows, a minute in, the box at the door, then IT IS YOUR BIRTHDAY. NOBODY MADE A BIG DEAL OF IT. THERE WAS A BOX, THOUGH. on one page (two lines, fits), then OPENED: ROBIN PRINT. No month, date or year appears in any frame, and no calendar or countdown exists.
  - Open: the birthday line is one page of two sentences; recorded as decision d1 above.
- 2026-11-29 (claude, independent review): approve. Own checks in a scratch vitest file outside the repo (18 cases, importing the worktree's src; the one failure was a bug in my test, `advance` returns nothing):
  - Old saves (with the old `gift-day-*` ids in `fired`): day 0 gives the birthday, day 40 the first plain box, day 83 the summer solstice, day 400 the second birthday, each exactly one box, once, a second pass gives nothing; old ids stay in `fired`; year 0 ids dropped at day 400; an owned birthday item is skipped for the next and stays owned. Garbage `waitingFrom`, `occasion`, `__proto__` keys and unknown occasion ids load without harm and give no line; negative, NaN and infinite days do nothing. A save round trip and the sync normalise carry `occasion` on pending and `waitingFrom` on waiting.
  - Long game: 30 years of daily checks keep `fired` under the 200 cap and still deliver. A full queue holds the latest back unfired and delivers it once there is room. Plain-box senders run mom, brother, sister, friend, partner over three years in the running order. An emptied list gives nothing quietly. The three achievement gifts still fire and no `gift-day-*` ever fires; `CHECKPOINTS` still has every day entry, marked retired (ordering data for the ladder and `sync/gen.ts`; their tests pass unchanged). Repeated checks make no extra save calls. A jump 0 to 364.9 to 365 gives the spring equinox, then the second birthday with the AGAIN line.
  - Commands: `npm test` 190 files, 4500 pass; `npm run build` ok; `npm run sprites` leaves git status clean; `npm run check:dist` ok; `npm run issues:check -- --validate` ok (244 valid, three length warnings on other issues).
  - Public repo: no new sprites or `reference-photos/` changes (diff touches only src, docs and issues); the occasion lines have no brand, artist, month, date or year (the test forbids digits and month names in the lines); no month or date is in `src` outside a test regex; no reason for the day-zero date anywhere in the diff.
  - Criteria: stages A to D in the diff, one commit per stage: pass. Section 9 old-save behaviour: pass. Dev frames and first-run timing: can't verify (did not drive Chrome; the author's frames are not re-checked, only the logic behind `?days=` is covered by the withdraw rule and tests). No month/date/year or calendar: pass for code and docs. Lines drafted and in `docs/text-review.md`, nothing assumes a mom or partner beyond the plain line: pass. Reviewer's own checks: done.
  - Minor, not blocking: `waitingFrom` entries for waiting ids dropped by `load()` stay in memory until the next `open()` (never saved). Open decision d1 (one page or two for the birthday line) stays with Marc and does not block.
  - Still unverified (kept in the list above): how the pacing feels; the deadpan wording in a long session; phone-width and touch for the birthday line. PLAN.md table needs updating by the planner.
- 2026-11-29 (claude): Marc tried it: at `?days=365` he got "A PACKAGE FROM YOUR BROTHER", and nothing said what the occasion was.
  - Cause: the dev jump `?days=N` ADDED N days to the clock. On a save that already had progress (or after a reload, which added another N) it landed on some later day, so the latest reached occasion was a plain box of year 1 or 2 (a brother box is a running box count of 1 mod 5), not the birthday. Also the occasion ids fired on the first visit stayed in the save, so a second visit to the same day gave nothing for it. The occasion code itself (id, line, sender) was right: the new test `decor-dev-days.test.ts` failed first with the day at 203.8 for `?days=37` on a save at day 166.
  - Fix: `skipDaysFromSearch` (`decor-dev.ts`, dev server only) now goes TO game day N, forgets fired occasion ids and any unarrived occasion box, then plays the last hour, so each `?days=N` visit gives the box of day N every time, on a fresh or a progressed save. A player who already owns every item on that occasion's list gets nothing and no line (quiet, as designed); that is what a very progressed save will see.
  - Lines now name the occasion every time: THE LONGEST DAY OF THE YEAR. SOMEONE SENT SOMETHING LIGHT. / THE LONGEST NIGHT OF THE YEAR. SOMEONE SENT A LIGHT. / DAY AND NIGHT ARE EQUAL LENGTH TODAY. SOMEONE SENT A PLANT. (spring) / DAY AND NIGHT ARE EQUAL LENGTH AGAIN. SOMEONE SENT SOMETHING WARM. (autumn); the birthday lines name the birthday. Test added that the birthday and the four sky days always have such a line. The seven plain boxes are unchanged. `docs/text-review.md` updated.
  - Checks: `npm test` and `tsc` pass; frames re-taken in headless Chrome in fresh profiles for `?days=0` (no param), 37, 69, 98, 162, 252, 341 and 365 (each showed the line above, or for 98 and 37 the sender line then OPENED: FRENCH PRESS), and in one profile with progress visited in turn at 69, 365 and 365 again (each time THE LONGEST DAY OF THE YEAR. ..., then IT IS YOUR BIRTHDAY AGAIN. THERE IS A BOX. twice).
