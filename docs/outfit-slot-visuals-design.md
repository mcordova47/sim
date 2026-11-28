# Outfit slot visuals (issue 199)

Status: a design for Marc to read and decide on (d1 in the issue file). Nothing is built; no code or art is added to the game. Marc's idea (2026-11-28): the OUTFITS page (issue 181, [outfit-equip-screen-design.md](outfit-equip-screen-design.md), 'What issue 181 built' in [decor.md](decor.md)) could stay exactly as it is, with a small visual slot beside each category: an empty look when nothing is equipped, then the primary colour of whatever outfit is. It is in the spirit of the sockets on a classic equipment screen: inspiration for the idea only. The look here is the game's own: its 5x7 font, its palette, its box borders and pointer, and nothing is taken from any other game.

## 1. Summary

- Five ideas were drawn on the real page, each in four states (empty, filled, filled and worn, cursor on it) for all four slots, at 320 x 192 and 224 x 208: **A round socket**, **B gem**, **C swatch strip**, **D linked pair**, **E edge tab**. A sixth picture shows A's version of d1's second option (a small orb on every row of the list).
- **Recommendation: A, the round socket**, exactly as d1's first option says: the page is unchanged; each slot gets a 9 x 9 socket on its name row (a dark ring when empty, an orb in the outfit's main colour when filled, a butter ring with four small ticks when it is the slot you have on).
- **Main colour: a one-word field on `OutfitDef` (`main: "<palette name>"`), checked by a test against `art/outfits.json` and the sprite**, not derived at runtime. Deriving from the sprite is wrong for 3 of the 14 outfits (section 4).
- Cost: no art, one field on 14 data lines, about 40 lines of drawing in `outfits-draw.ts`, one test file. The cursor, keys, rectangles and taps do not change.

## 2. How the mockups were made

`docs/outfit-slot-visuals-mockups/render.ts` (run with `npx vite-node ~/Dev/repos/mcordova47/sim-worktrees/199-slot-visuals/docs/outfit-slot-visuals-mockups/render.ts`; a design aid, nothing in the game imports it). It draws the **real `drawOutfits`** (the game's layout, font, palette, borders, the real `.sprite` files) into the repo's `SoftCanvas`, then redraws the four slot boxes with the idea added, using a copy of the slot lines of `outfits-draw.ts`. Checks the script runs and prints:

- **Fidelity:** with no idea, the copy equals the real page byte for byte at both sizes ('baseline ... 0 differing bytes'). So the mockups are what the page would look like, not a lookalike.
- **Palette:** every pixel of every mockup is one of the 22 colours of `art/palette.json` ('palette check'); the script has no colour that is not read from that file. No anti-aliasing, no transparency.
- **Shape, not colour:** it repaints the worn and filled sockets with the same colour and counts the pixels whose presence differs (section 6).

Everything was looked at as PNGs; none of it ran in a browser (see 'Unverified').

States: the sheets use the four slots as `EVERYDAY` holding GREY HOODIE, `PAJAMAS` STRIPED PAJAMAS, `ROBE` BATHROBE and `GOING OUT` PEACOAT (a light, a sky, a white and a dark main colour, so the sheet tests readability). 'Empty' means no outfit is owned for the slot; the page itself (the `-page-` pictures) shows what a fresh-ish game looks like: hoodie worn, PAJAMAS empty, the towel in ROBE, the peacoat in GOING OUT.

Note on empty slots: auto-fill (issue 175) fills a slot with the first owned outfit it takes, so a slot is empty only when you own none for it. EVERYDAY always has the starting clothes and ROBE always has the towel (issue 184), so in a real game only PAJAMAS and GOING OUT can be empty, and only until the first such outfit arrives.

## 3. The five ideas

All sizes are in game pixels. 'Cell' is the room the visual needs on the name row.

| | Idea | Empty | Filled | Worn | Cursor on it |
|---|---|---|---|---|---|
| A | **Round socket**, 9 x 9 | dusk ring, ink hollow, one slate glint | mist ring, orb in the main colour, two paper glint pixels | butter ring plus four butter ticks (11 x 11), like a small sun | ring one step lighter (mist empty, paper filled), on top of the page's butter box and pointer |
| B | **Gem**, 9 x 9 diamond | dusk outline, ink inside | the main colour with a paper lit facet and an ink shadow facet | butter outline plus four butter corner sparkles | as A |
| C | **Swatch strip**, 20 x 7 | three ink chips in a dusk frame | three chips: outer, second, third colour of the garment | butter corner brackets around the strip | frame one step lighter |
| D | **Linked pair** | two sockets joined by a bar on EVERYDAY (two styles), one socket on the others | the half of the equipped outfit's style fills | the bar and a tick turn butter | as A |
| E | **Edge tab**, 3 px x the box's height | ink and night checker | the main colour down the left edge | a butter stitched seam beside it | a paper left edge |

Pictures (each `*-states.png` is the 320 x 192 states on the left and the 224 x 208 ones on the right, at 2x; each `*-page-*.png` is the whole page at 3x):

| Idea | States | Page 320 x 192 | Page 224 x 208 |
|---|---|---|---|
| today | [today-states](outfit-slot-visuals-mockups/today-states.png) | [today-desktop](outfit-slot-visuals-mockups/today-desktop.png) | [today-phone](outfit-slot-visuals-mockups/today-phone.png) |
| A | [a-orb-states](outfit-slot-visuals-mockups/a-orb-states.png) | [a-orb-page-desktop](outfit-slot-visuals-mockups/a-orb-page-desktop.png) | [a-orb-page-phone](outfit-slot-visuals-mockups/a-orb-page-phone.png) |
| B | [b-gem-states](outfit-slot-visuals-mockups/b-gem-states.png) | [b-gem-page-desktop](outfit-slot-visuals-mockups/b-gem-page-desktop.png) | [b-gem-page-phone](outfit-slot-visuals-mockups/b-gem-page-phone.png) |
| C | [c-strip-states](outfit-slot-visuals-mockups/c-strip-states.png) | [c-strip-page-desktop](outfit-slot-visuals-mockups/c-strip-page-desktop.png) | [c-strip-page-phone](outfit-slot-visuals-mockups/c-strip-page-phone.png) |
| D | [d-pair-states](outfit-slot-visuals-mockups/d-pair-states.png) | [d-pair-page-desktop](outfit-slot-visuals-mockups/d-pair-page-desktop.png) | [d-pair-page-phone](outfit-slot-visuals-mockups/d-pair-page-phone.png) |
| E | [e-edge-states](outfit-slot-visuals-mockups/e-edge-states.png) | [e-edge-page-desktop](outfit-slot-visuals-mockups/e-edge-page-desktop.png) | [e-edge-page-phone](outfit-slot-visuals-mockups/e-edge-page-phone.png) |
| A with list orbs (d1 option 2) | | [a-orb-with-list-orbs-desktop](outfit-slot-visuals-mockups/a-orb-with-list-orbs-desktop.png) | [a-orb-with-list-orbs-phone](outfit-slot-visuals-mockups/a-orb-with-list-orbs-phone.png) |

Also: [all-ideas-1x](outfit-slot-visuals-mockups/all-ideas-1x.png) (today and the five ideas at true pixel size, both views), [a-orb-colour-blind](outfit-slot-visuals-mockups/a-orb-colour-blind.png) (A's states sheet as seen with deuteranopia, protanopia, tritanopia and in greys) and [main-colours](outfit-slot-visuals-mockups/main-colours.png) (the 14 main colours as filled orbs on the box colour, 4x).

### What each one is like

- **A, round socket.** The plainest and the closest to the thing Marc described. It reads as 'a place something goes' with nothing to explain. The worn mark (ticks) is a different silhouette from the plain ring, so it does not rely on butter.
- **B, gem.** Prettier at 4x, busier at 1x: the facets are 1 to 2 pixels and at 1x a diamond and a circle are about equally readable, but the worn corner sparkles are fainter than A's ticks (they float in the corners). It says 'jewel' more than 'outfit'. A fair second choice.
- **C, swatch strip.** Shows more than one colour of the garment (the cardigan's fern with its white tee; the scarf's brick on the dusk jacket), and is the only idea with real information in the colours. It needs a second and third colour per outfit (data to keep right), is twice as wide (22 px: on the phone it pushes the outfit name over by 25 px, so 'STRIPED PAJAMA' loses a letter on the phone when worn) and it looks most like a 'grade' or a palette chart. It leans toward collecting-as-comparing, which the quiet-collecting rule avoids.
- **D, linked pair.** Rejected on the data, not the look. EVERYDAY takes two styles (home and casual), but a slot holds **one** outfit, so the half of the pair whose style is not equipped is dark for ever, even though you may own such an outfit: it looks like an unfinished set. The other three slots take one style, so only EVERYDAY would get a pair and the column would be uneven. A pair would fit only if a slot could hold two outfits, which is not how issue 175 works.
- **E, edge tab.** Costs no layout space at all (it sits inside the box's left border and the pointer is untouched), but it fails on the dark colours: the peacoat's slate is the box's own colour, so the tab vanishes, and the empty tab (a checker of ink and night) and a dark filled tab are nearly the same. It also leaves no gap before the first letter of the outfit name on the desktop (the name starts at x + 4, the tab ends at x + 3). Reads as a bar, not a place for something; the worn seam is the weakest of the five.

## 4. The main colour of an outfit

Two ways: a field in data, or work it out from the sprite. The data in `art/outfits.json` already has `torso.outer` for the 10 generated outfits and the 3 hand-drawn 'poseOnly' ones; the starting clothes (`player`) are in neither.

**Derived from the sprite fails.** The most common non-outline, non-skin colour in the torso rows (7 to 11) of `<prefix>-idle-down` was counted for all 14 outfits (script output, `dominant`): it is right for 10 and wrong for 3 outfits where a white tee shows more than the jacket (CARDIGAN AND TEE: paper 20 pixels against fern 12; DENIM JACKET AND TEE: paper 20 against denim 16; BLAZER AND TEE: paper 20 against taupe 16), and the flannel (OUT, `out`) is a near tie between brick (23) and walnut (18). A rule such as 'ignore white' would then break the BATHROBE (white terry). The stripes (sky 25, paper 21) and the towel (sky 22, paper 10) are close calls too. So any rule needs a list of exceptions, and then the data is the list.

**Recommendation: a `main` field on `OutfitDef` in `outfits.ts`** (a palette colour name, such as `main: "fern"`), one word per line of the 14 lines, next to `name`, `style` and `prefix`, because 'an outfit is a line of data' (the header of `outfits.ts`) and this is the player-facing description of it. It is drawn with `paletteColor(name)` (already in `render/colors.ts`). To keep it right:

1. **A test** (new, like `scripts/outfits.test.mjs`) reads `art/outfits.json` and fails if an entry's `main` is not a palette name, or if it differs from that outfit's `torso.outer` letter's name **unless** the outfit lists a reason (the starting clothes have no JSON entry: the test reads the sprite's shirt colour). It also checks every `OUTFITS` entry has a `main`, so a new outfit cannot be added without one.
2. **For a generated outfit** the generator's data stays the source of truth for the art: the test ties `main` to `torso.outer`, so editing the palette in the JSON without the matching `main` fails the test with a message that names both.
3. **For a hand-drawn outfit** (home, casual, out, pajamas; and any later one) the test compares `main` with the dominant torso colour of the idle-down sprite and fails if they differ **and** the outfit is not in a short explicit exception list in the test (with the reason: 'white tee beats the jacket'). That catches a redraw that changes the shirt.

Alternatives considered: (a) `main` inside `art/outfits.json` read by the game: `resolveJsonModule` is on so it works, but it ties game data to the art script's file and the starting clothes and hand-drawn ones still need rows; (b) reusing the existing `DecorItem.color`: its type is `keyof typeof COLOR`, the ten colours the code names (no fern, putty, taupe or denim), and it is the colour of a placeholder box when a sprite is missing; 13 of the 14 outfit items say `dusk` today (the towel says `mist`). Widening it would change that placeholder, so a separate field is cleaner (d2).

The 14 values (from `torso.outer`, and the shirt for the starting clothes): EVERYDAY CLOTHES denim, CASUAL CLOTHES fern, GOING OUT CLOTHES brick, PAJAMAS teal, CARDIGAN AND TEE fern, GREY HOODIE putty, DENIM JACKET AND TEE denim, JACKET AND SCARF dusk, BUTTON-UP SHIRT sky, BLAZER AND TEE taupe, PEACOAT slate, STRIPED PAJAMAS sky, BATHROBE paper, BATH TOWEL sky. Two pairs share a colour in one slot (the cardigan and the casual sweater, both fern, in EVERYDAY); the colour is a hint, never an identity, and the outfit's name is always on the next line.

## 5. Palette and contrast

- **Membership:** every socket colour is a palette colour: ink (hollow, shadow), slate (glint), dusk and mist (rings), paper (glints, cursor ring), butter (worn), plus the outfit's own `main`. The script verifies it on every mockup pixel (no violations).
- **Contrast of the main colours** (script output, WCAG ratio): against the slate box, putty 6.1, sky 6.4, paper 9.2, taupe 3.8, teal 3.2, denim 2.3, brick 2.4, dusk 2.1, fern 1.6 and **slate 1.0** (PEACOAT). Against the mist ring (the filled ring) every colour but paper and sky is darker than the ring, so the ring does the work: the ring against slate is 4.7 (mist) and 2.1 (dusk, empty). A 3:1 rule for the fill alone would fail fern, denim, brick, dusk and slate, so the design does not rely on the fill alone: the ring is what says 'something is here', the fill is a hint.
- **The dark colours.** The peacoat's slate fill on a mist ring still reads as a ring around a dark middle, close to the empty socket (ink hollow in a dusk ring). The differences are the lighter ring, and two paper glint pixels that only a filled socket has. At 1x it is distinguishable but the weakest case ([all-ideas-1x](outfit-slot-visuals-mockups/all-ideas-1x.png), GOING OUT in the A rows). Since the ring and glint carry 'filled', the colour need not be exaggerated; if Marc wants more, d3 offers `main` overrides for dark outfits.

## 6. Reading at 1x and for colour-blind players

- **1x.** All five were looked at at true size on both views ([all-ideas-1x](outfit-slot-visuals-mockups/all-ideas-1x.png)). A and B read at once as 'ring / orb' and 'diamond'; A's empty and filled states are different at a glance (dark hollow against a coloured orb), as is the worn sun against both. C reads as a bar at 1x, with its three colours legible but small; D's two-circle pair reads; E reads only for light colours.
- **Colour-blind safety.** The state of a slot is never carried by colour alone:
  - **empty versus filled:** a dark hollow against a lit orb with a paper glint: a lightness and pattern difference, and the outfit name or a dash is written beside it;
  - **worn:** the page already writes **WORN** in words; the socket adds a shape: the four ticks of A make an 11 x 11 sun silhouette against the plain 9 x 9 circle. The script repaints worn and filled with one colour and counts the pixels that differ in shape: A and B 4 (the ticks or sparkles), C 20 (the brackets), D 4 and E 6 to 11 (the seam). Four pixels is small, so A's ticks are the thing to look at in [a-orb-colour-blind](outfit-slot-visuals-mockups/a-orb-colour-blind.png): in the greys and in each simulated vision the worn socket is still a spiky ring and the word WORN is beside it. Butter against the slate box is also the strongest contrast on the page (7.0);
  - **the main colour** itself can be confusing (fern and brick are close for red-green blindness) but it is not information: the outfit's name is on the next line, so nothing depends on telling two fills apart.
- Not tested with a person; the simulations are the standard matrices (Machado 2009 at full severity), applied to the mockup pixels.

## 7. Fit with the page: layout, keys, quiet collecting

- **Nothing about equipping changes.** No new key, no new tap target (a socket is not a button; a tap on it is a tap on the slot as today), no state, no save field, no new rectangle in `outfitsLayout()`. The socket is drawn inside the existing slot rectangles, after the text.
- **Desktop (320 x 192).** The slot box is 130 x 32. A sits in the free stretch of the name row (x from 72 to 83 inside the box): the longest slot name ends at 63, WORN starts at 103. Nothing moves; no name is shortened.
- **Phone view (224 x 208).** The slot is a 14 px row and the name column starts at x + 10. The socket needs the left of the row, so the name moves 14 px to the right and the outfit name with it. Two names then lose letters when that slot is worn (the room for the name drops from 112 px to 98 px): GOING OUT CLOTHES (101 px) loses one letter and DENIM JACKET AND TEE (119 px, already cut today when worn) another. B is the same as A; D needs 24 px and C 25 px (so more names are cut); E needs nothing. Today the real phone shows the page at 320 x 192 (issue 181's note: 'the phone's pause view is 320 x 192'), so the 224 x 208 layout is built and tested but not shown; this cut matters only if that changes. A change of 'gap 6' to 4 and 'socket gap 3' to 2 would give back 3 of the 14 px.
- **The cursor** is the existing butter box and pointer; the ring takes one step lighter only as a hint. The preview, the top bar, the list and the facings are untouched.
- **Quiet collecting** (docs/decor.md, collecting): no count, no total, no 'x of y', no grade and no outfit better than another. A socket is not a goal: an empty one is dark and flat (no dashes, no plus, no pulse, no 'fill me'); a filled one is a colour, not a rarity (no gold for a rare outfit; a colour is only the garment's). Two things to guard in the build: no animation on the sockets (the ring is static, so `reduced-motion.md` needs no new row), and no sound. Names stay neutral and the colours are a spread (denim, fern, brick, teal, putty, sky, taupe, white), no gender default.
- **List orbs (d1's second option).** [a-orb-with-list-orbs-desktop](outfit-slot-visuals-mockups/a-orb-with-list-orbs-desktop.png) shows a 7 x 7 orb before each row of the right-hand list. It works and is pleasant (the whole list becomes a small palette), but it costs 10 px of the row's text, adds the colour of every owned outfit to the list (the more you own, the more orbs: a collection you look at, which is the quiet-collecting line's edge, though no number appears) and the existing butter square for 'equipped here' sits beside it, so there are two small marks per row. It is a possible second step after A, not part of it.

## 8. What it costs

- **Art:** none. No `.sprite`; the socket is `fillRect` calls, so nothing in `art/` or the sprite pipeline changes.
- **Data:** `main` on 14 `OUTFITS` lines (and a type change of `OutfitDef`). Every future outfit adds one word.
- **Code:** `outfits-draw.ts`: a `socket(ctx, x, y, state, color, cursor)` of about 40 lines (a 9 x 9 mask of `o`, `f`, glints) and one call per slot in the existing slot loop; on the phone the text x moves by 14 when the socket is drawn. `OutfitsSlotView` gains `main?: string`, filled in `feature.ts`' `outfitsView()` from the outfit's data (a 'what the player sees' field, not state).
- **Tests:** (1) the `main` test above; (2) in `outfits-page.test.ts` the existing 'every part is inside the picture and none overlap' and text tests stay true (no new rectangle), plus: a slot with an outfit draws a filled socket in the outfit's `main`, an empty slot an empty one, the worn slot has the ticks, and no number or count text is drawn; and both layouts keep the name inside the box (the phone truncation above). About half a day for A with the tests.
- **Docs:** a short paragraph in `decor.md` ('What issue 181 built').

## 9. Recommendation

**Build A, the round socket, on the page as it is** (d1's first option), with `main` as a field on `OutfitDef` checked by a test (d2). It is the idea closest to Marc's own description, costs no art and no layout rectangle, reads at 1x, its worn mark is a shape, and it leaves the quiet-collecting rule alone. Keep the list orbs and the swatch strip as later options; do not build the linked pair (a slot holds one outfit) or the edge tab (it vanishes for dark colours).

## 10. Decisions

- d1 (in the issue file, from the planner): which direction; recommended default A as above. Not answered here.
- d2: where an outfit's main colour lives. Recommended: a `main` palette name on `OutfitDef` with the test above.
- d3: dark main colours (the peacoat's slate, the jacket's dusk). Recommended: keep the true colour and let the ring and glint carry 'filled'; do not add a per-outfit override unless Marc dislikes how the peacoat looks.

## 11. Unverified

- Nothing ran in a browser: the mockups are soft-canvas renders. How the sockets feel at the real pixel size on a monitor and on a phone is not checked.
- The 224 x 208 layout is not shown in the running game today (see section 7); it was rendered and looked at only.
- Colour-blind safety is by simulation and shape counts only, not with a person.
- The classic equipment screen that inspired the idea could not be reopened (the screenshot Marc shared earlier was no longer on disk), so the sockets here follow his description only: nothing was compared with it, and nothing from it is in the repo.
