---
id: "204"
title: "Ship four more alebrijes as trinkets"
short: "Ship sleeper alebrijes"
status: review
owner: marc + claude
depends_on: ["203"]
summary: "Turn the polished dragon cat, coil dragon, spiral snake and xolo wolf into trinket items."
unverified:
  - "Nothing was played by hand in a browser: every look was a headless Chrome screenshot of the dev server (wide 960x576 and the narrow touch view), driven by script (the player placed at the desk through a temporary look-only hook that was reverted)."
  - "The small sprites are at most 8x6 inside: the spiral snake and the coil dragon read well at 1x, the dragon cat is a striped teal blob with a plum back, and the xolo wolf reads as a plum sitting shape with a blush ear (howling is carried by the note and the close-up); Marc should judge them on his own screen."
decisions:
  - id: d1
    who: marc
    q: "The four names drop ALEBRIJE (ALEBRIJE DRAGON CAT would be 20 letters, the card has room for about 17), and the notes are drafts. Keep these names and notes?"
    options:
      - "keep DRAGON CAT, COIL DRAGON, SPIRAL SNAKE, XOLO WOLF with the drafted notes"
      - "rename or rewrite some (say which)"
    recommendation: "keep DRAGON CAT, COIL DRAGON, SPIRAL SNAKE, XOLO WOLF with the drafted notes"
    status: open
kind: build
changelog: "Four more painted alebrijes (a dragon cat, a coil dragon, a snake and a howling wolf) can turn up as trinkets."
---

## Goal
Marc (2026-11-28) approved the polished round 2 alebrijes (issue 203): the dragon cat (p2-s2a), the coil dragon (p2-s9a), the spiral snake (p2-snake) and the xolo wolf howler (p2-howler), all in art/options/alebrije/. Ship them the way issue 201 shipped the first nine.

## Acceptance criteria
- Each becomes a trinket item with: the polished 48x48 close-up (`<sprite>-close`) in the Examine card, a small sprite within the trinket size policy (art at most 10x8 in a 16x16 cell, foot on row 12), a plain name that fits the Examine card (about 17 letters; drop ALEBRIJE from long ones as issue 201 did), a deadpan note within 80 characters, `from` per the existing alebrije items, no gift days, pool and ladder placement (every new item must be placed; suggest tiers), shop lines by kind.
- Follow issue 201 and docs/decor.md ('What issue 201 built') exactly for the mechanics; the options-page names and notes from 203 are the starting point (keep or improve; sleeping pieces should read as asleep, the howler as howling, in the notes).
- Tests updated, docs/decor.md and docs/text-review.md sections added; the options page marks the four SHIPPED (group state per the tool's rules); changelog line present. Agent looks at each small sprite at 1x and 8x and on the real desk and Examine card (dev server, `?own=` the ids) and says what reads; a fresh reviewer does too. Standard checks pass (`npm test`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`).
- Marc's ear for names and notes is not required: record the planner's choices as decisions with defaults if any name is contested.

## Progress log
- 2026-11-28 (planner): filed on main from Marc's go-ahead and started.
- 2026-11-28 (claude): started in worktree ~/Dev/repos/mcordova47/sim-worktrees/204-ship-sleeper-alebrijes (branch issue/204-ship-sleeper-alebrijes). Plan: copy the four polished close-ups into art/src, hand-draw four small sprites in gen-small.mjs, add `SLEEPER_ALEBRIJE_ITEMS`, ladder entries, a test, docs, the options-page state.
- 2026-11-28 (claude): built it.
  - Items `trinket-alebrije-dragon-cat`, `-coil-dragon`, `-spiral-snake`, `-xolo-wolf` (DRAGON CAT, COIL DRAGON, SPIRAL SNAKE, XOLO WOLF; plain names, ALEBRIJE dropped; Examine words the same lowercased), FROM: A PACKAGE, no gift day, in `SLEEPER_ALEBRIJE_ITEMS` (decor-data.ts). Notes: sleepers say asleep, the wolf howling (the dragon cat's options-page note used OWN, which the THINGS page test forbids as a count word, so it became "SHE SLEEPS CURLED AROUND HER TAIL TO KEEP THE FIRE IN."; the options page was updated to the shipped notes). Ladder after the bat dragon: spiral snake easy, coil dragon normal, dragon cat and xolo wolf hard. Shop lines: the trinket kind already has its Odds and Ends Shop line; nothing new needed.
  - Close-ups: the four polished sprites copied unchanged (headers aside) to `art/src/trinket-alebrije-<name>-close.sprite`; small sprites from gen-small.mjs (interiors 8x6, foot on row 12).
  - Options page: group `alebrije-drafts-2` is `shipped`, picked line, four candidates marked.
  - Tests: new `decor-alebrijes-204.test.ts`; 201's trinket count 11 to 15 and examine-185's 19 to 23.
  - Seen (headless Chrome on the dev server, `?own=` the four ids, wide and narrow touch views): Examine cards fit on both (name, FROM, note in three lines), close-ups read: curled teal dragon-cat asleep with a plum wing; three-ring dragon; plum spiral snake; the howling wolf with its muzzle up. Small sprites on the real desk at 1x and 8x: spiral snake a ringed disc with a plum centre (reads); coil dragon three cream-banded rings with horns (reads); dragon cat a striped teal loaf with a plum back (a blob, asleep in spirit); xolo wolf a plum cone with a blush ear and brick paws (weakest).
  - Checks: `npm test` 4469 passed, `npx tsc --noEmit`, `npm run build`, `npm run check:dist`, `npm run sprites` (adds only the new sprites and pngs).
  - Not checked: see `unverified`. docs/random-encounters.md section 16 has no per-item list, so it was not edited.
