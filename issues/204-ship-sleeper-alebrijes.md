---
id: "204"
title: "Ship four more alebrijes as trinkets"
short: "Ship sleeper alebrijes"
status: todo
owner: marc + claude
depends_on: ["203"]
summary: "Turn the polished dragon cat, coil dragon, spiral snake and xolo wolf into trinket items."
kind: build
changelog: "Four more painted alebrijes (a dragon cat, a coil dragon, a snake and a howling wolf) can turn up as trinkets."
needs: [{who: marc, kind: try, why: "Look at the four sleeper alebrijes as trinkets (dragon cat and xolo wolf small sprites are the weakest): cd ~/Dev/repos/mcordova47/sim-worktrees/204-ship-sleeper-alebrijes && npm run dev, open /?own=trinket-alebrije-dragon-cat,trinket-alebrije-coil-dragon,trinket-alebrije-spiral-snake,trinket-alebrije-xolo-wolf, at the desk Tab to Display trinket (E), then Tab to Examine (E)", since: 2026-11-28}]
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
