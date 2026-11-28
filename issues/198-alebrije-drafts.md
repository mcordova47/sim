---
id: "198"
title: "More alebrijes: rough close-up drafts in a couple of poses"
short: "Alebrije drafts"
status: todo
owner: marc + claude
depends_on: ["185"]
summary: "Rough 48x48 drafts of eleven new alebrijes in two poses each, on the options page, for Marc to pick from."
kind: design
changelog: none
needs: [{who: marc, kind: try, why: "Browse the 14 polished alebrije close-ups: cd ~/Dev/repos/mcordova47/sim-worktrees/198-alebrije-drafts && npm run tools -- options (group Alebrije close-ups (polished)); pick the final set (for example '4B, 5C, 17B') and say what to adjust; 'looks great' merges the page", since: 2026-11-28}]
---

## Goal
Marc (2026-11-27): he likes the alebrijes as trinkets and chose from the idea list in docs/ideas.md ('More alebrije designs'): 1 a rooster-lizard with zigzags, 3 a dog with a snake tail and stripes, 4 a frog-turtle with flowers, 5 a rabbit with antlers and vines, 8 a butterfly-lion with petals, 11 a bat-dragon with stars, 12 a goat with a fish tail and waves, 14 a dragon-cat with a long tail, 16 a turtle with a cactus shell; plus a peacock (like the one in his reference photos) and a plain dog. Drawing the small in-room sprite first will not help him decide, so the quick way to judge a design is a ROUGH close-up: the 48x48 picture shown on the Examine card (issue 185), drawn fast in a few flat colours with the silhouette and one painted pattern, no polish. He also wants to try a couple of different poses (for example standing in profile, and sitting or turned toward the viewer, or one with wings spread).

## Acceptance criteria
- Eleven creatures (the nine chosen, a peacock and a dog), each in TWO poses, as rough 48x48 drafts (palette only, no text, flat colour blocks, strong silhouettes: the creature's parts that stick out (wings, tails, antlers, tails, plumes) must read at a glance; one painted pattern per creature: zigzags, stripes, flowers, vines, petals, stars, waves, cactus spines, eyes, dots). Real alebrijes are bright and richly patterned: keep the drafts colourful. A creature that depends on detail to be understood is a warning sign: say so in its label. The peacock and any other idea with a photo: the agent may look at `reference-photos/` read-only (Marc's trinket photos, including the peacock) but never copies, traces, names a file from or describes a photo in the repo.
- Put them on the options page (`npm run tools -- options`; read how issues 167 and 172 added groups; the page format may have a `state` per group after issue 197: a new group is open) as a group 'Alebrije drafts' with a number and a plain description per creature and pose, each shown at 3x on a mock Examine card with a made-up name and note, and as a single contact sheet of all 22 drafts at 2x so Marc can compare silhouettes side by side; also show each draft reduced to the in-room size (about 10x8 pixels) beside the owl and cat as a quick check that the silhouette survives.
- Look at every draft yourself and say what you saw; drop and replace any that do not read; a fresh reviewer does the same. Nothing ships: no items, no gifts, no pool changes; after Marc picks creatures and poses, a follow-up polishes the close-ups, draws the small sprites and adds the items (names, notes, pool and ladder placement, the Odds and Ends Shop). Standard checks pass; `npm run sprites` leaves git clean.

## Progress log
- 2026-11-27 (planner): filed on main from Marc's picks and started.
