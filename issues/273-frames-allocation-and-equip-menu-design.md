---
id: "273"
title: "Design: frames for paintings, the allocation screen, an equip menu, and crowded menus"
short: "Frames and equip menu design"
status: todo
owner: marc + claude
depends_on: ["263", "264", "176"]
summary: "Design how paintings get framed and hung, with n blank frames, an allocation screen, and less crowded menus."
kind: design
changelog: none
decisions:
  - id: d1
    who: marc
    q: "When do frames arrive, now that only paintings are framed and painting unlocks at ART 8?"
    options:
      - "with painting (ART 8): the first frame (and perhaps more) comes with the unlock, so ART 4 becomes a quiet level"
      - "still at ART 4, given early so the player has frames waiting"
    recommendation: "with painting (ART 8)"
    status: answered
    answer: "Marc: paint by numbers at ART 4, painting and the first frame at ART 7 (sculpting stays at ART 10); so ART 4 is not quiet (paint by numbers), levels 5, 6, 8 and 9 are quiet"
    by: marc
    on: 2026-12-04
  - id: d2
    who: marc
    q: "How does the player get more blank frames (n of them)?"
    options:
      - "a few at the unlock, more later from the shop or as quiet gifts, never required"
      - "one per painting kept, so a frame is always waiting"
    recommendation: "a few at the unlock, more later quietly"
    status: answered
    answer: "Marc: one frame arrives as a quiet gift with painting (ART 7) and the others come through encounters; keep the total small because of storage (the design note default is 3; the storage arc, issue 274, may lower it)"
    by: marc
    on: 2026-12-04
  - id: d3
    who: marc
    q: "Should the pause menu get an equip page (Outfits and Frames as submenus), and what happens to the crowded pause screen and task menus?"
    options:
      - "repurpose Outfits into an Equip page with Outfits and Frames as submenus, and audit every menu for crowding in this issue"
      - "keep Outfits as is, add Frames as its own page"
    recommendation: "repurpose Outfits into an Equip page"
    status: answered
    answer: "repurpose Outfits into an Equip page with Outfits and Frames as submenus, and audit every menu for crowding in this issue"
    by: marc
    on: 2026-12-04
needs: []
---

## Goal
Marc (2026-12-04), after trying issue 263 (frames for drawings), asked to rethink frames. The Frame a drawing task works but is hard to discover, so issue 263 is parked on branch issue/263-drawing-frames and must not be merged as built. Marc's direction, in his words summarised:
- Only PAINTINGS are framed. Sketches go on the fridge (issue 262) or stay in the sketchbook.
- Offer framing right after a painting is finished.
- There can be n blank frames the player fills. An allocation screen moves framed paintings between frames: no frames = no option; one or more empty frames = pick which empty frame takes the painting; only full frames = pick which frame, and the painting in it is tossed.
- Framed paintings turn into art options when hanging things on a wall. Empty frames cannot be hung.
- Any framed painting can be examined from the spot it hangs at (art without closeups cannot be examined).
- A pause-menu screen to equip things: maybe repurpose Outfits into a place where you equip anything, with Outfits and Frames as submenus.
- Separately: the menus are getting crowded and need a closer look.

## Acceptance criteria
- A design note, docs/frames-and-equip-menu-design.md, self-contained (Marc sometimes works without Claude). No game code changes. Read first: docs/painting-sculpting-design.md (frames, keeping rule, d2 finishing card), docs/drawing-design.md section 7.3, docs/outfit-equip-screen-design.md (issue 176) and what was built of it, docs/decor.md, docs/sync.md, and the parked branch issue/263-drawing-frames (frame sprites, frame items, keying by frame item, the hide-from-list sync rule) to decide what to keep.
- It covers: (1) what exists to build on, with file references; (2) the allocation flow in all three states, from the finish of a painting (how it relates to 269's KEEP PAINTING / FRAME IT / LET IT GO / TAKE IT BACK card, and what the tossed painting means for the quiet-collecting rule: a painting is only ever removed by the player's own choice, with the choice clear); (3) frame supply (d1, d2) and what happens to issue 263's ART 4 unlock and level line; (4) the wall-hanging options and the examine-from-the-wall task; (5) the pause-menu Equip page and a crowding audit of the pause screen and the task/dialog menus, with mock-ups at 320x192 and 224x208; (6) the sync and save shape (frame ownership, which painting sits in which frame, the 64 KB hide-sync limit); (7) a build order as issues, and which existing issues (263, 269, 176 follow-ups) change; (8) decisions for Marc, one at a time, each with a recommended default.
- Mock-ups are palette-only with no readable text in sprites; the agent and a fresh reviewer must each LOOK at the rendered mock-ups and say what they saw. Standard checks pass (`npm run issues:check -- --validate`; `npm test` and the build still pass).

## Progress log
- 2026-12-04 (planner): filed on main from Marc's feedback on issue 263 (see that issue's log). Decisions d1 to d3 recorded as open with defaults; Marc answers in the issues tool, or here in chat.
- 2026-12-04 (marc): levels changed: paint by numbers at ART 4 (was 6), painting and the first frame at ART 7 (was 8), sculpting stays at ART 10. Storage: he is worried about running low; ONE sculpture spot (was 3; 264 d9 had a desk corner and two sills) and frames kept few; issue 274 is a storage audit and sets the real budget; use its numbers if it lands first. The design must keep the frame count and the paintings' size a small, tunable constant.
