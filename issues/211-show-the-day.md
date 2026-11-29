---
id: "211"
title: "Show the current day in the pause menu"
short: "Day in pause menu"
status: done
owner: marc + claude
depends_on: ["209"]
summary: "Somewhere easy to reach in the pause menu, the player can see what day it is in the game."
kind: build
changelog: "The pause menu now shows what day it is."
unverified:
  - "How it feels on a real phone and with a real keyboard in a long session; only a headless browser was used."
  - "The very long header when the desktop list has 27 or more achievements (a page label) was checked by tests only, since the list has 26 today."
decisions:
  - id: d1
    who: marc
    q: "What should the pause menu show for the current day? Issue 209 chose to show no month or date anywhere in the game; the occasions follow a hidden calendar."
    options:
      - "the day count: DAY 37 (counting from day zero, which is your birthday)"
      - "the calendar date: a month and day, like 20 MAY (so the player can see the occasions coming)"
      - "both, on one line: DAY 37, 20 MAY"
    recommendation: "the day count: DAY 37"
    status: answered
    answer: "the day count: DAY 37 (counting from day zero, which is your birthday)"
    by: marc
    on: 2026-11-28
---

## Goal
Marc (2026-11-29): add the current day somewhere accessible via the pause menu. What it shows is decision d1 (answered: the day count).

## Acceptance criteria
- To follow once d1 is answered: a read-only line or small panel reachable from the pause menu without hunting (say where it fits at 320x192 and at the phone layout; the pause hint line, the list page header, or the THINGS page: pick with a one-line reason; keyboard and touch both reach it), drawn from state with no new save data; reduced-motion and the quiet-collecting rule respected (no countdown, no 'days until').
- Tests; look at it in the dev server (wide and phone) and say what you saw; a fresh reviewer too. Docs. Standard checks pass.

## Progress log
- 2026-11-29 (planner): filed on main from Marc's request; waiting on d1 before building.
- 2026-11-28 (claude): started. Counting: the game day is `dayOf(deliveries.hours)` = floor(hours / 24), the same `days` the occasions use (day 0 is the first morning; `?days=N` goes to day N).
- 2026-11-28 (claude): built. Where: the list page header, after the count: `SIMAGOTCHI 0/26 DAY 37`. Reason: it is the first page of the pause menu and every other page (THINGS, OUTFITS, SYNC, TRANSFER) returns to it, so it is one step from anywhere, and the header already sits at the top on both layouts; the hint line is full on desktop and a button row would invite pressing. Keyboard: L opens the pause menu, the header is there. Touch: the PAUSE button opens the same page; it is plain text with no button (read-only). The pause screen is a full picture, so the phone draws it at 320x192 too (the 224x208 view is not used for it); looked at in a headless Chrome with a phone viewport and `?touch=1`. Drawn from the delivery clock: no new save data, nothing moves while paused. `DAY n` is plain text (no month, year, countdown, "days until"); no motion, so reduced-motion needs nothing. If the desktop list ever pages (27+ achievements) the page label shortens to `1/2` (then goes) so the legend stays clear.
- Files: src/game/achievements/draw.ts (`ListView.day`, `headerParts`, header draw), feature.ts (`day: dayOf(hours)`), pause-day.test.ts (new, 8 tests), docs/gifts-by-occasion-design.md (the one exception in section 8).
- Checks: `npx tsc --noEmit`, `npm test` (4511 passed), `npm run build`, `npm run issues:check -- --validate`. Frames looked at: wide (1100x760) and phone (390x844, `?touch=1`) with `?days=37`: header reads `SIMAGOTCHI 0/26 DAY 37`, clear of the legend in both. Not checked: real phone, real long sessions.
- Open decision for Marc (nothing blocks the merge): none. Default taken: the day shows on the main list page only, not repeated on the THINGS and OUTFITS pages.
- 2026-11-28 (review, independent): APPROVE. Ran npm test (4511 passed), tsc, build, issues:check --validate: all clean. Looked at the real screen in headless Chrome: wide 1100x760 with ?days=0/37/365 (and 9999, which the dev cap turns into DAY 400) reads `SIMAGOTCHI 0/26 DAY n`, clear of the legend; phone 390x844 with ?touch=1 draws the pause screen on a 320x192 canvas (not the 224x208 view), `DAY 37` in the header, and tapping the PAUSE button reaches it. Keyboard L reaches it. Criteria: reachable on keyboard and touch pass; read-only plain `DAY n` with no month, year, countdown or "days until" pass; day is `dayOf(deliveries.hours)`, the same as the occasions pass; no new save data (only a view field, no store writes) pass; reduced motion nothing animated pass; tests and docs pass. My own checks of `headerParts` over 26/27/60/150 achievements, with and without the legend sprite, touch and keyboard, days 0, 12.9, 365, 99999, 1e9, negative, NaN, Infinity: NaN and Infinity show no day, negative shows DAY 0, fractions floor. Minor, not blocking: (1) at 99999 days or more with 26/26 unlocked the header can overrun the legend by about 2 px (the dev cap is 400 days, so this is some 270 years in); (2) on desktop with 27 or more achievements, once the day reaches about 365 with all unlocked the page label is dropped entirely (`1/2` does not fit either), so the page position is no longer shown (arrows still work); the real screen for that case is unverified.
