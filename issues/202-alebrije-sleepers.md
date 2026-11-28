---
id: "202"
title: "More alebrijes: sleeping creatures and a howling wolf or dog"
short: "Sleeping alebrijes"
status: review
owner: marc + claude
depends_on: ["201"]
summary: "Rough close-up drafts of five sleeping alebrijes and a howling dog or wolf, on the options page."
kind: design
unverified:
  - "The options page was seen only in a headless Chrome screenshot of the new section, not opened by hand in a browser or at phone width."
  - "How the drafts look when polished: these are rough drafts only, and the 10x8 silhouette check is the page's automatic shrink, not a hand drawing."
needs:
  - who: marc
    kind: decide
    why: "Pick which sleepers and howlers to polish (for example 'S3A and H3A'); open ~/Dev/repos/mcordova47/sim-worktrees/202-alebrije-sleepers and run npm run tools -- options."
    since: 2026-11-28
changelog: none
---

## Goal
Marc (2026-11-28): the goat's sleeping pose read as a sheep, so he wants other creatures that look good in a sleeping pose with no raised head. He picked from the ideas in docs/ideas.md ('Alebrijes that sleep well'): 1 an axolotl-cat lying flat with feathery gills; 2 a dragon-cat curled around its own tail; 3 an armadillo-lizard curled into a patterned ball; 4 a xolo-style hairless dog curled up with a painted coat; 9 a long dragon in a coil with a tiny head resting on its coils. And: try a HOWLING dog or wolf pose (the dog already has a howling draft, 18D in issue 198; a wolf or a wolf-hybrid alebrije is the new idea).

## Acceptance criteria
- Rough 48x48 close-ups (same rules as issue 198: flat colour blocks with a strong silhouette, one painted pattern per creature, palette only, no text, bright and richly patterned like real alebrijes; label any that depend on detail) of: the five sleeping creatures in TWO sleeping poses each (for example curled nose to tail and stretched out on its side, or loaf-like and curled, chosen to suit the creature; the head never raised: the point is the silhouette of a sleeper), and for the howl: at least four drafts: the dog howling (a fresh take: not a copy of 18D), a wolf howling with its head thrown back, a wolf-hybrid alebrije howling (for example a wolf with moon-and-star painted fur, or a wolf with butterfly wings or an owl's feathered chest), and a howling dog or wolf in a second angle (profile and three-quarter). Each on the options page (`npm run tools -- options`: the group 'Alebrije drafts, round 2', state open, same layout as issue 198: a contact sheet at 2x, each on the mock Examine card at 3x with a made-up name and note, and the 10x8 silhouette check beside the owl and cat) with numbers and letters.
- The agent looks at every draft itself (2x and 3x) and says what reads best and what depends on detail; a fresh reviewer does too. Reference photos: look read-only at `~/Dev/repos/mcordova47/sim/reference-photos/` (Marc's photos) for ideas; never copy, trace, name a file from or describe a photo in the repo or the report. Nothing ships; polish and the final small sprites, items and ladder placement are a follow-up after Marc picks. Standard checks pass (`npm run sprites` leaves git clean, `npm run issues:check -- --validate`).

## Progress log
- 2026-11-28 (planner): filed on main from Marc's picks and started.
- 2026-11-28 (agent): worktree issue/202-alebrije-sleepers cut from main, npm install done. Plan: one throwaway generator (art/options/alebrije/gen-sleepers.mjs, built on the issue 198 one) writing s*.sprite (sleepers) and h*.sprite (howlers), plus the group 'Alebrije drafts, round 2' (state open) in options.json using the existing alebrije-drafts layout. Marc's addition (howling xolo, two drafts) is included as H4A and H4B.
- 2026-11-28 (agent): done, ready for review. 18 rough 48x48 drafts, flat blocks, palette only, no text. Sleepers (head never raised): S1A axolotl-cat flat in profile with a gill fan; S1B axolotl-cat from above; S2A dragon-cat curled, banded tail ring; S2B dragon-cat stretched out, tail looped into a ring; S3A armadillo-lizard banded ball; S3B banded dome; S4A xolo curled (ring, bat ears); S4B xolo loaf; S9A coil dragon stacked rings; S9B spiral from above. Howlers: H1A dog standing, H1B dog sitting facing you; H2A wolf sitting profile, H2B wolf three-quarter; H3A moon-and-star wolf standing, H3B butterfly-winged wolf; H4A xolo standing profile, H4B xolo sitting three-quarter. Files: art/options/alebrije/gen-sleepers.mjs and 18 sprites, art/options/options.json (group added, nothing else changed), this file. Reference photos consulted read-only for ideas about poses and patterns; none copied or named.
  - What I saw, every draft at 2x (contact sheet), 3x (Examine cards) and in the 10x8 silhouette strip. Read best: S3A and S3B (the banded ball and dome are bold and colourful, the armadillo read is instant, and they survive the 10x8 shrink as bright blobs); S2A (curled dragon-cat, the banded tail ring and spiked ridge read); S9A (stacked coil with a tiny red-horned head, an unmistakable coil); S1A (flat axolotl-cat with the brick gill fan standing up, clear at 3x); H3A (the moon wolf: blue with a butter crescent, the raised muzzle and open mouth read, the most alebrije-like howler); H1A (orange zigzag dog, arched throat, raised muzzle). Fine: S4B, H2A, H4A, H1B. Depend on detail or weak: S1B (from above the gill fans are red tufts; reads as a flower-cat), S2B (tail ring is the read and it is small), S4A (dark slate ring, the head is muddy and the ring looks like a doughnut with ears), S9B (the spiral reads as a coil but the head in the middle is muddy), H2B and H3B (front-facing, the pale chest disc reads as a medallion and the head is small; H3B needs the wings), H4B (the head is small against the busy stripes). Silhouette strip: the tall howlers are a vertical blob 5 to 7 px wide with a notch at the top, the ball and coils are the clearest; the flat sleepers (S1A, S4B, S3B) are low blobs.
  - Criteria: (1) five sleepers in two poses each plus at least four howl drafts including a fresh dog, wolf, wolf-hybrid and a second angle, and the xolo howl pair Marc added: met, 10 + 8 drafts. (2) options group 'Alebrije drafts, round 2', state open, contact sheet at 2x, Examine cards at 3x with made-up names and notes, 10x8 silhouette check: met (page built, section screenshotted). (3) every draft looked at at 2x and 3x, what reads best and what depends on detail said, labels say 'Depends on detail' for S1B, S2B, S9B and H3B: met. Nothing ships: met. Standard checks: npm run sprites leaves git clean, issues:check --validate passes.
