---
id: "202"
title: "More alebrijes: sleeping creatures and a howling wolf or dog"
short: "Sleeping alebrijes"
status: todo
owner: marc + claude
depends_on: ["201"]
summary: "Rough close-up drafts of five sleeping alebrijes and a howling dog or wolf, on the options page."
kind: design
changelog: none
needs: [{who: marc, kind: try, why: "Browse the round 2 drafts: cd ~/Dev/repos/mcordova47/sim-worktrees/202-alebrije-sleepers && npm run tools -- options (group Alebrije drafts, round 2); pick which to polish (for example 'S3A and H3A'); 'looks great' merges the page", since: 2026-11-28}]
---

## Goal
Marc (2026-11-28): the goat's sleeping pose read as a sheep, so he wants other creatures that look good in a sleeping pose with no raised head. He picked from the ideas in docs/ideas.md ('Alebrijes that sleep well'): 1 an axolotl-cat lying flat with feathery gills; 2 a dragon-cat curled around its own tail; 3 an armadillo-lizard curled into a patterned ball; 4 a xolo-style hairless dog curled up with a painted coat; 9 a long dragon in a coil with a tiny head resting on its coils. And: try a HOWLING dog or wolf pose (the dog already has a howling draft, 18D in issue 198; a wolf or a wolf-hybrid alebrije is the new idea).

## Acceptance criteria
- Rough 48x48 close-ups (same rules as issue 198: flat colour blocks with a strong silhouette, one painted pattern per creature, palette only, no text, bright and richly patterned like real alebrijes; label any that depend on detail) of: the five sleeping creatures in TWO sleeping poses each (for example curled nose to tail and stretched out on its side, or loaf-like and curled, chosen to suit the creature; the head never raised: the point is the silhouette of a sleeper), and for the howl: at least four drafts: the dog howling (a fresh take: not a copy of 18D), a wolf howling with its head thrown back, a wolf-hybrid alebrije howling (for example a wolf with moon-and-star painted fur, or a wolf with butterfly wings or an owl's feathered chest), and a howling dog or wolf in a second angle (profile and three-quarter). Each on the options page (`npm run tools -- options`: the group 'Alebrije drafts, round 2', state open, same layout as issue 198: a contact sheet at 2x, each on the mock Examine card at 3x with a made-up name and note, and the 10x8 silhouette check beside the owl and cat) with numbers and letters.
- The agent looks at every draft itself (2x and 3x) and says what reads best and what depends on detail; a fresh reviewer does too. Reference photos: look read-only at `~/Dev/repos/mcordova47/sim/reference-photos/` (Marc's photos) for ideas; never copy, trace, name a file from or describe a photo in the repo or the report. Nothing ships; polish and the final small sprites, items and ladder placement are a follow-up after Marc picks. Standard checks pass (`npm run sprites` leaves git clean, `npm run issues:check -- --validate`).

## Progress log
- 2026-11-28 (planner): filed on main from Marc's picks and started.
