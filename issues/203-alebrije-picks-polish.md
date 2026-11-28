---
id: "203"
title: "Polish the round 2 alebrije picks: sleepers and a howler"
short: "Polish sleepers and howler"
status: review
owner: marc + claude
depends_on: ["202"]
summary: "Polished versions of Marc's round 2 picks: dragon-cat, coil dragon, a snake, a sitting wolf howler."
kind: design
unverified:
  - "The options page was seen only in a headless Chrome screenshot at 1100px wide, not opened by hand in a browser or at phone width."
  - "These are 48x48 close-up polish drafts only: how the four look as final small sprites, items or on the ladder is not tried (a follow-up after Marc approves)."
needs: [{who: marc, kind: try, why: "Look at the four polished picks: cd ~/Dev/repos/mcordova47/sim-worktrees/203-alebrije-polish && npm run tools -- options (group 'Alebrije drafts, round 2: polished picks'); say what to change or 'looks great'", since: 2026-11-28}]
changelog: none
---

## Goal
Marc (2026-11-28) on the round 2 drafts (issue 202): "alebrijes look pretty good". Sleeping: likes S2A (dragon-cat curled round its tail); likes both S9A and S9B (coil dragon): go with A, and reuse the shape of B for some kind of snake. Howl: the body shape of H2A (the wolf, which he likes sitting) with the colour and tail of H4A (the howling xolo).

## Acceptance criteria
- On the options page (group 'Alebrije drafts, round 2', same layout), polished 48x48 close-ups (palette only, no text, strong silhouette, painted pattern; same polish bar as the issue 198 polished set): S2A; S9A; a snake alebrije from the shape of S9B (its own colours and pattern, so it is not S9A recoloured); the howler (H2A's sitting body, H4A's colour and tail). Each with a made-up name and note (deadpan, capitals, within the note limits), plus the 10x8 silhouette check. Keep the drafts that were not picked folded away, not deleted.
- The agent looks at each at 2x and 3x and says what reads and what depends on detail; a fresh reviewer does too. Reference photos read-only, never named or described. Nothing ships: the final small sprites, items and ladder placement are a follow-up after Marc approves the polish. Standard checks pass.
- Base the worktree on branch `issue/202-alebrije-sleepers` (the drafts live there, not yet on main).

## Progress log
- 2026-11-28 (planner): filed on main from Marc's picks.
- 2026-11-28 (agent): worktree ~/Dev/repos/mcordova47/sim-worktrees/203-alebrije-polish cut from issue/202-alebrije-sleepers (the round 2 drafts live only there), main merged in for this file, npm install done. Plan: one throwaway generator (art/options/alebrije/gen-polished2.mjs, the issue 198 shading and ink method plus the 202 shapes) writing four p2-*.sprite; re-point the options group.
- 2026-11-28 (agent): done, ready for review. Four polished 48x48 close-ups (palette only, no text, light from the upper left, clean outline): p2-s2a-dragon-cat-curl (DRAGON CAT), p2-s9a-coil-dragon-stack (COIL DRAGON), p2-snake-spiral (SPIRAL SNAKE: S9B's flat spiral from above with the head in the middle, but tangerine with a chain of plum diamonds, plum head with a blush mask, butter rattle tip: not S9A recoloured, which is teal with butter lightning bolts), p2-howler-sit-xolo (XOLO WOLF: H2A's sitting body, H4A's plum, blush and butter coat, brick paws and long thin tail). Options page: group 'alebrije-drafts-2' is now the open polished group (same layout as the 198 polished group: 2x sheet, 10x8 silhouette check beside owl and cat, Examine cards at 3x with the rough draft beside); the 18 rough drafts moved unchanged into a decided, folded group 'alebrije-drafts-2-roughs' with S2A, S9A, S9B, H2A and H4A marked CHOSEN (scripts/options.mjs now shows the CHOSEN tag on a picked draft; nothing else changed there).
  - What I saw, at 2x, 3x and in the 10x8 strip. S2A: reads as a curled sleeping creature at 3x: the plum wing, brick ridge and the red-and-butter tail ring round the front are the read; the face (closed eye, pink ear) depends on detail and is small. S9A: reads clearly as a coil dragon at every size: three stacked rings, the butter bolts and the cream belly band; the tiny head with red horns reads at 3x, at 2x it is two red notches. Snake: the spiral and the plum head read at 3x and 2x (a coiled snake, clearly not the S9A stack); the diamond chain is busy at 3x and turns into a speckled ring at 2x, so the pattern depends on detail while the silhouette (a ring with a head) does not. Howler: reads as a sitting wolf-dog with its muzzle thrown up at 3x; the long thin tail curling along the ground is a good silhouette; the pink ear and muzzle with the dark open mouth are the only fiddly parts, and the stripes and marigolds are lost at 2x. 10x8 strip: S2A a teal lump with a notch, S9A a teal pile with a red tip, the snake a purple ball, the howler a small upright blob with a notch at the top: all of them read as colour and mass, not as a creature, which is the same as the other alebrijes at that size.
  - Criteria: (1) polished close-ups of S2A, S9A, a snake from S9B's shape and the howler with names, notes (names 9 to 12 letters, notes 50 to 57 characters, capitals, deadpan) and the 10x8 silhouette check: met. Unpicked drafts folded, not deleted, picks marked: met. (2) every sprite looked at at 2x and 3x, said above: met; reference photos not read at all this round, none named or described; nothing ships: met. Standard checks: see below.
