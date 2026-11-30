---
id: "236"
title: "Cuttings: one ephemeral item per houseplant (window kind)"
short: "Ephemeral cuttings"
status: review
owner: marc + claude
depends_on: ["235"]
summary: "Four fixed cutting items you hold only while you have one, kept in a small held list in the save; replacing one makes it"
kind: build
changelog: none
decisions:
  - id: d1
    who: marc
    q: "The four cuttings' names, notes and FROM line (plain, deadpan, capitals). The design said FROM: YOUR OWN CUTTING, but the THINGS page test bans the word OWN on that page, so the FROM line is A CUTTING. Names and notes as built: SNAKE CUTTING (A SMALL ONE OF THE SNAKE PLANT. IT STANDS UP BY ITSELF.), POTHOS CUTTING (A BIT OF POTHOS IN A TINY POT. IT HAS NOT NOTICED THE MOVE.), MONSTERA CUTTING (A YOUNG MONSTERA. THE HOLES ARE STILL ON ORDER.), SPIDER CUTTING (THE SMALLER ONE THAT NOBODY ASKED FOR. NOW IT HAS A POT.). Keep them?"
    options:
      - "Keep the names, notes and FROM: A CUTTING as built"
      - "Change a line (say which)"
    recommendation: "Keep the names, notes and FROM: A CUTTING as built"
    status: open
unverified:
  - "Nothing gives a cutting yet (issue 237), so it was only seen with ?own=; how it feels to take one is not checked."
  - "Only the lower window sill was looked at in the dev server; the upper sill uses the same data and art."
  - "The older-build read is tested with a data table that lacks the cuttings, not with a real older build."
needs:
  - who: marc
    kind: decide
    why: "Are the four cutting names and notes right (d1)?"
    since: 2026-11-29
---

## Goal
Stage B of the design. A cutting is never sold or on the ladder; it only comes from the botany task (issue 237).

Design: docs/window-sill-design.md (issue 226; all nine decisions are answered in issues/226-window-sill-holds-anything.md; the main ones: copies must be ephemeral (d1), two sill places sharing one ledge (d2), at most the plant and its cutting (d3), no care at first (d4), the four houseplants are cuttable (d5), the plant must be grown (d6), a cutting arrives potted at once (d7), only cuttings stand on the sill, not the houseplants (d8), the sill also holds trinkets, still dried arrangements and still low plants (d9)).

## Acceptance criteria
- The `window` plant kind; four fixed items `plant-<kind>-cutting` with `ephemeral: true` and `how: "cutting"` and their FROM line; `Decor.hold`; the release rule in `place()` (replacing a cutting, or choosing NOTHING for its place, releases it; moving it between the two sill places does not); `toJSON` and `parseDecor` for the new `cuttings` field (an ephemeral id found in a raw `owned` array is dropped; `reset()` clears the held list); `merge.ts` (strip ephemeral ids from the union; the winner's `cuttings`, from the newer-played side like the equipped outfits; add `cuttings` to `worldText` and to `sync/gen.ts`); the pool and ladder skip ephemeral items; the tests the note names change (`apartment.test.ts`, `decor-low-plants-188.test.ts`, `plant-pots.test.ts`, `decor.test.ts`, the owned-never-changes assertion in `decor-inventory.test.ts`); docs/decor.md's 'items cannot be lost' rule gets a note for cuttings; `?own=` can hold a cutting for trying. Tests: hold, release by replacing, by NOTHING, a move between places, reload, an old save, a merge both ways, an older-build read.
- Read docs/window-sill-design.md first (the sections named above and section 7's table). Tests as the note lists; look at everything you draw in the dev server at 1x and 8x and say what you saw; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; quiet collecting (nothing lost, nothing required, old saves load unchanged); unverified items listed.

## Progress log
- 2026-11-29 (planner): filed on main from the window sill design (issue 226).
- 2026-11-29 (claude): started in the worktree. Plan: `ephemeral` flag and `cutting` how on items, four cutting items on existing stage-2 art, `Decor.hold` and the release rule in `place()`, `cuttings` in toJSON/parseDecor/merge/worldText/gen, pool, ladder and deliveries skip ephemeral, tests, docs/decor.md note, then look at it in the dev server.
- 2026-11-29 (claude): built stage B. Data: `CUTTING_ITEMS` (four fixed items, `plantKind: "window"`, `ephemeral: true`, `how: "cutting"`, FROM: A CUTTING, art plant-2, pothos-2, monstera-2, spider-2, no new art). `decor.ts`: `Decor.hold`/`holds`, `own()` on an ephemeral id goes to `hold`, the release rule in `place()` (a held cutting that no place shows after the change is released: replaced, or NOTHING; a move or swap between places keeps it), `toJSON` writes `cuttings` (left out when none) and never lists a cutting in `owned`, `parseDecor` reads `cuttings` (known ephemeral ids only), drops an ephemeral id from a raw `owned` and from `seen`, `reset()` clears the list, `markSeen` refuses one. `merge.ts`: `cuttingsField` (the winner's, never in the owned union), `cuttings` in `worldText`, delivery `usable` refuses ephemeral; `sync/gen.ts` makes random cuttings. `itemPool`, `Deliveries.deliver` and the queue filters skip ephemeral items (the ladder never lists them; a test checks). Deviation from the design: the FROM line is A CUTTING, because the THINGS page test forbids the word OWN (a note ending "ON ITS OWN" had the same problem; reworded). Tests: new `src/game/decor-cuttings-236.test.ts` (20 tests: items, never sold, hold, save shape, reload, old save, raw owned, tolerant read, older-build read, reset, release by replacing and by NOTHING, a move and a swap, merge both ways, tie, strip); changed `decor-inventory.test.ts` (the owned-never-changes fuzz assertion counts held cuttings and allows only a release), `window-sill-235.test.ts` (four window items), and `checkpoints-stage-a`, `encounter-draw`, `encounter-game` (lists of queueable items skip ephemeral). `apartment.test.ts`, `decor-low-plants-188`, `plant-pots` and `decor.test.ts` needed no change (stage A already did them; they pass). Docs: decor.md (the items-cannot-be-lost rule and a stage B section), sync.md (table). Checks: `npm test` 204 files, 4775 passed; `npm run build`; `npm run sprites` leaves git clean; `check:dist`; `issues:check -- --validate`. Dev server (headless Chrome, `?own=plant-pothos-cutting,trinket-goose-egg`, standing at the lower window): the pothos cutting shows on the lower sill at 3x and 8x as a small leafy plant in an orange pot standing on the ledge; after a reload it is still there; replacing it with the egg shows the egg alone, the saved `cuttings` is gone, and a second reload keeps it gone. The four cuttings drawn at 8x side by side read as four small potted plants (grass-like snake, orange pothos, round-leaved monstera, arching spider). Not done: the task that gives a cutting (issue 237).
