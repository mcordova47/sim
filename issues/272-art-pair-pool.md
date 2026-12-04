---
id: "272"
title: "ART levels: a pair of levels shares one pool"
short: "ART pair pool"
status: todo
owner: marc + claude
depends_on: ["260"]
summary: "Fix: two ART levels that share a look draw from one pool, so the second only offers what the first left, as Marc answered."
kind: fix
changelog: none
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
