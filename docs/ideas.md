# Ideas

Loose ideas that are not planned work. There is no status, no owner and no deadline here, and nothing waits on any of it: a garden, not a backlog. Add an idea in a few lines when it comes up (date, whose idea, why it is interesting, what is open). When someone says "let's do this", or an idea has enough shape that it could be started, it **graduates**: it gets an issue (design first), its entry here is replaced by a one-line pointer to that issue, and it gets a row in the PLAN.md table. An idea that is tightly tied to a feature that already has an issue stays with that issue ("Later ideas" section) and is only linked from here.

Where other idea lists already live (not copied here): the decor wishlist in [decor.md](decor.md) ("Ideas backlog"), encounter card ideas in [random-encounters.md](random-encounters.md) (section 14), and the ranked real-world feeds (calendar, browser, music, delivery apps and so on) in [real-world.md](real-world.md).

## Cutscenes on the phone: a common aspect and screen chrome
*Marc, 2026-10-29.* Ideally every cutscene on the narrow (phone) view would share one aspect ratio and leave no empty band under the picture (full-screen pictures are 320 x 192 on a view that is otherwise 224 x 208, with a reserved gap above the controls). Because that may be hard, a likely middle path: a "screen" chrome (a device bezel) above the controls, with each cutscene picture centred in it and bars above and below. The side project picture already got its own taller layout (issue 125: a picture can ask for a taller view); that shows a painter that lays itself out against the live view size needs no engine change, while plain sprite pictures (ad cards, the gallery wall) would need a layout per size or bars. Start from `docs/mobile.md` section 13, `showsFullPicture` (`game.ts`), the reserve in `render/canvas.ts` and the `view-*` pictures. Open: one aspect for all, or bars; what the chrome looks like; the L list and the encounter cards.

## Framed photos (ads for frames, hung or shelved)
*Marc, 2026-10-29. On hold at his request.* Ads for framing a photo, so a framed photo can later hang on a wall or sit on the bookshelf; fits the decor system ([decor.md](decor.md): slots, gifts, ads from issue 043) and the zen-garden rule (no pressure, nothing to hoard). Things to settle, one question at a time: the ad (a fake frame brand; a frame arrives as a gift item like other decor); how a picture is chosen for a frame (from the close-up or the gallery); **what is stored**: the decor save must stay free of picture data (photos are device-only and never synced), so the decor record can only hold a reference such as a stored-picture id that may be missing on another device, which then shows an empty or generic frame; which slots take a framed photo (a wall slot, a bookshelf slot) and how it is drawn (the 48 x 36 pixels inside a frame sprite, 3x or 1x); what happens when the picture is deleted or REMOVE ALL runs; sync and reset behaviour; the THINGS page entry for the frame (issue 109). Privacy: no picture content in the repo, the save or sync. Builds on the photo gallery (issue 117).

## Guitar: a timing game (the notes, like a rhythm game)
*Marc, 2026-10-29. On hold at his request.* A separate activity, unlocked after a certain guitar skill level, that is the **only** mode with fingerstyle: the melody note must be pressed at the right moment, guitar-hero or DDR style. It needs no scrolling lane if that is hard; it only has to tell the player (a) which key they will press and (b) when. The level 6 groove already has fixed rest slots (about every 0.52 s), so the "when" is known in advance: cues could be a quiet flash or tick on the approaching slot and the arrow shown early, with the snap window (0.12 s) as the natural hit window. Open: does a miss sound messed up (see the wrong-note idea), does it cost anything (the zen-garden rule says no pressure), and is it its own node or what level 6 becomes. Related: `docs/guitar-skill-design.md`, issue 114.

## Guitar: wrong key presses sound messed up
*Marc, 2026-10-28. On hold.* In the notes game, a wrong key plays a deliberately off sound (a muted-string thunk, a buzz, a dissonant clash) instead of a clean note; it could depend on skill (a beginner clunks more, a better player's slips are subtler). Needs a look at how the notes activity decides what a wrong press is. Kept with the guitar skill issue ([114](../issues/114-guitar-skill.md), "Later ideas"), which also parks "more chords at higher levels".

## Plugins (VSTs) for the track editor
*Marc, 2026-10-23 (was issue 064).* Like customizable decor, "plugins" or "VSTs": add-ons that do interesting things in the track editor (see `docs/make-tracks.md`). He likes that the mixing feature has a lot of potential. **Marc's answer (2026-10-23):** the same as decor: plugins are a quiet side effect, a zen-garden thing you collect calmly, not a goal; no pressure or scarcity; they turn up (gifts, finds, small purchases that are never required, or as a calm reward for making tracks). Ideas for what a plugin does (each a small, separate thing the editor can apply, as data or a tiny function over a track): an arpeggiator (a held note becomes a run), a chord stamp (one key places a triad), an echo or delay (repeats notes quieter), a humanizer (small timing and volume drift), a swing control, a bit-crush or lo-fi colour on a channel, a drum pattern generator (four-on-the-floor, breakbeat), a transpose, a bounded random melody. Open: how you use one (a menu key listing owned plugins, applied to the current channel or selection with a preview and undo; or a per-channel slot); how you get them (the decor sources, achievements, making tracks; pick one first); owned plugins would live in the same owned list as decor with a `plugin` kind (see [decor.md](decor.md), "Other owned things"); names plain and a little wry like real plugin names, no real brands. If picked: a design note (`docs/plugins.md`) with the plugin list, the editor UI at 320 x 192 and the phone layout, acquisition, the save format and a staged plan; stage 1 could be transpose, chord stamp and echo with undo.

## NPCs
*2026-11-07.* You can acquire certain items that are intelligent, like a roomba or a dog. They do their own thing throughout the day. One challenge is how to make sure they're not in the way. An idea that comes to mind immediately is just an option to move them. **Marc, 2026-11-29:** another future NPC idea: a guest (a friend who visits for a while, sits on the sofa, has a cup of coffee; see issues 208 and 209 for the friend's occasion). First stage chosen in issue 213: a creature that moves on its own but is confined (a goldfish swimming in a bowl); research in docs/npcs-research.md.

## Alternate settings
*2026-11-07.* Maybe not worth doing but I wanted to note it. Could either have entirely different games based on the same engine with different config or alternate scenes/levels where you're in a different location. Getting coffee or something like that. Part of the charm of the game is that it takes place entirely in on setting, but maybe if it were rare enough it wouldn't take aaway fromt he charm?

## “Going out”
*2026-11-07.* Menu at the door to go out and do different things: meet a friend for lunch, go on a date, get coffee, go to a museum or a show. The scene doesn't switch, just the time changes and there are effects to certain stats and points or whatever.

## The game reads the issues (a meta joke for the side project)
*Marc, 2026-11-15.* Once the issue data exists (`issues.json` from issue 128's design), the game could read it at some point as a dumb meta joke for the side project: the little game inside the game reading the repo's own issues. Needs a stable, public-safe, generated file and a deadpan line or two; nothing in the issue system depends on it.

## Make the issue pages look like ours
Graduated to [issue 133](../issues/133-issue-pages-theme.md) (2026-11-15).

## Phone track editor: long press and drag painting
*Marc, 2026-11-15 (was issue 106e, optional stage 5 of the phone track editor).* A hold timer and drag on the canvas: long press on a note cycles its length, on an empty cell sets the pen; drag across the beat channel paints hits along the row (the natural phone gesture for drum rows). Dropped for now because stages 1 to 4 feel fine; needs pointer-down and move handling on the canvas, which `touch-ui.ts` only does as a tap today (`docs/track-editor-phones-design.md`, sections 3.6 and 5).

## Guitar: a pause-screen skill line
*Marc, 2026-11-15 (was issue 114c, optional).* *Graduated 2026-11-29.* Built as the SKILLS page on K (issue 219, [skills-research.md](skills-research.md) sections 4 and 5): a calm list of the skills you have started, the guitar first, with no number, bar or next level.

## Side project: one real effect
*Marc, 2026-11-15 (was issue 111f).* The little room reaching into the real one: `SideProject.effects` and one real effect, once there is an effect in mind. Options from the design (`docs/side-project-config-design.md`): a cosmetic appearance in the real room, or a tiny mood or energy tweak. Parked until Marc picks. Related: the side project could have its own title, something like "Siminal Crossing".

## Task flavor lines (parked)
*Marc, 2026-11-21 (was issue 145; dropped in issue 146).* Every task used to carry a one-line joke that the game never drew. Marc approved or rewrote the lines below and wants them kept in case they show up somewhere later; the rest were removed. Where they might show was decision d1 of issue 145: on completion, as a line under the points; under the task name in the task menu; or as a one-line dialog after the task. Each line is `task prompt: flavor line`.

- Alphabetize records: By artist. Then by mood. Then by artist again.
- Records by color: It looks great. You can no longer find anything.
- Work at the desk: Per my last email, you are doing great.
- Clean the desk: It was a pile. It is now several smaller piles.
- Choose a record: Side B is the good side.
- Make coffee: Weigh, grind, bloom, wait. You'd love this if you weren't so tired.
- Drink the coffee: What a good feeling, the rush of energy before the panic attack.
- Reheat leftovers: Burnt on the outside, ice cold in the middle, just like you like it.
- Eat dinner: Eaten while watching something you have already seen.
- Doomscroll: One more. Okay, one more. Where did forty minutes go.
- Work from the couch: How can something be so comfortable and yet so painful?
- Work in bed: Couldn't hurt to close your eyes for just a second...
- Open the fridge: Nothing new has appeared since the last check.
- Take out the trash: You're testing the physical limits of how much you can compress this trash.
- Take out the recycling: The kitchen is clear and you find what appears to be a Blockbuster gift card.
- Flatten boxes: You have been meaning to do this since spring.
- Brush teeth: Because you do have your life together.
- Take a moment: Do I have to narrate everything?
- Take a shower: If only they'd record your ideas in there. What a world it would be...

## Order takeout (idea)
*Marc, 2026-11-23.* Order takeout from the phone; it arrives a little later at the door like a package (the delivery pipe in [decor.md](decor.md), `deliver(item, delayHours)`, already puts a box by the front door), and you have the option to eat it. Things to settle when it is picked: where you order (a phone task, an ad, a menu with a fake restaurant brand: no real delivery brands), how long it takes, what the delivered thing is (a food item that Eat dinner can use instead of cooking, or a bag you open that is eaten right away), what it does to mood, energy and the `dishes` count (takeout means no cooking and maybe a container to recycle), and whether it can go cold if left at the door. Quiet-collecting rule: nothing required, no money. Related: the cook, reheat and eat-dinner tasks, the boxes and recycling work (issues 066, 070, 071).

## A larger floor plant (idea)
*Marc, 2026-11-23, while answering Q10 of issue 148.* Somewhere to put a larger plant, for example on the floor next to the sofa (a fiddle-leaf or a rubber plant type, taller than the 16x16 shelf plants). It would need a floor or tall-prop slot, its own plant variables if it is live (the L-sized work in section 9 of [decor-expansion-design.md](decor-expansion-design.md)), and a spot that blocks no task spot. Marc also notes there is already an empty pot on top of the bookshelf, which the empty-pot step (build row F) should check against the real map before drawing anything new. Not planned.

## A dress and other going-out options (idea)
*Marc, 2026-11-23, from the outfit options (issue 155).* The plum dress candidate (out C) was set aside for now: nothing in the game should make the player conform to a gender, so a dress is fine as one option among several going-out outfits, once several outfits per category are allowed (issue 156). Come back to it with that in mind, alongside other silhouettes (a long coat, a jumpsuit, a kimono-style robe).

## Put on the robe after a shower (designed, issue 165)
*Graduated 2026-11-24.* The robe occasion is built (issue 175); the in-room shower scene with bubbles and steam was designed in [shower-scene-design.md](shower-scene-design.md) (issue 165) and built in issue 177 ([tasks.md](tasks.md)).

## A red jacket outfit (idea)
*Marc, 2026-11-23, from the cardigan colour comparison (issue 156 d3).* Brick red with walnut shading, as a jacket over a tee: a classic "rebel with a red jacket" look (a casual or going-out outfit; no real person is named in the repo). Not planned; add it to the list of outfits to draw once the outfit generator exists (see issue 156, d2).

## Outfit slots that change by occasion (built, issue 175)
*Graduated 2026-11-24.* Designed in [outfit-slots-design.md](outfit-slots-design.md) (issue 164) and built in issue 175: four slots (everyday, pajamas, robe, going out), the slot list at the bookshelf, and two automatic occasions (waking and a shower). Going out waits for a way to go out.

## Drying flowers as an active choice (idea)
*Marc, 2026-11-24, answering d7 of issue 179.* For the future: cut flowers sit on the desk (or somewhere else) and drying them is an active choice that takes some time; then you collect the dried flowers and put them in the vase pot, instead of the flowers wilting and drying in place. Today's plan (issue 179 and 171) is flowers that wilt after about three game days and dry in place in the vase; this idea would replace that, so settle it before building issue 171. Also from issue 179 (d10): the window sill should eventually get its own special kind of plant (herbs? flowers?) as a follow-up.

## A towel turban as a robe-slot outfit (idea)
*Marc, 2026-11-25, choosing the towel look (issue 184).* The towel with a turban (look B on the options page of issue 184) read more like a shower cap on the player, but a turban could be a good future robe-slot outfit (a bathrobe with a hair towel, or a spa look). The candidate sprites are under `art/options/towel/` (look B); the generator has a `turban` option (issue 184). Not planned.

## More alebrije designs (idea)
*Marc, 2026-11-27.* Marc likes the alebrijes as trinkets (the owl and the cat ship; the hybrids C, D and E are on the options page of issue 167). Alebrijes are fantastical painted creatures, so the pool can grow with more of them: a quick loop is a list of one-line ideas first, Marc marks favourites, then the small sprites (and close-ups for the keepers) are drawn. Ideas so far (a creature, its parts, a painted pattern): a rooster-lizard with zigzags; a jaguar with eagle wings and dots; a dog with a snake tail and stripes; a frog-turtle with flowers; a rabbit with antlers and vines; an armadillo with wings and suns; a fish-bird with scales; a butterfly-lion with petals; a snail-rooster with spirals; an iguana with a cat's face and diamonds; a bat-dragon with stars; a goat with a fish tail and waves; a hummingbird-cat with feathers; a dragon-cat with a long tail; a coyote-owl with eyes in its wing pattern; a turtle with a cactus shell. Not planned beyond the list.

## Furniture with different numbers of slots (idea)
*Marc, 2026-11-28, not fully thought through.* In the classic role-playing game that inspired the outfit slots, different armor and weapons have different numbers of materia slots. Furniture could work the same way: different desks with different numbers of trinket slots (say a desk with shelves has an extra one), or bookshelves with different slots (more cubbies, more pots). The current plan has one fixed set of slots per piece (the desk's right corner, the nightstand, the shelf, the bookshelf's three pots and four cubbies); this would make the number and kind of slots a property of the furniture item you have placed (`slots` on the item), with the swap rule moving trinkets back to the inventory when a piece with fewer slots replaces one with more. Things to settle when it is picked: how an item says which slots it adds and where they sit in its sprite, what happens to trinkets in a slot that disappears (back to the inventory, nothing lost), how the swap list shows it, the effect on the Examine tasks and the cubby scene (issues 185, 186, 187), the interplay with the furniture replacements (issue 192: each design could have its own slots) and the quiet-collecting rule (no piece is better, only different). Builds on issues 172, 182, 185, 192.

## Alebrijes that sleep well (idea)
*Marc, 2026-11-28.* He liked the sleeping pose (the goat's asleep drafts) but it read as a sheep and the shipped goat has a raised head. Ideas for creatures that read clearly curled or lying down, no raised head: an axolotl-cat lying flat with feathery gills; a dragon-cat curled around its own tail; an armadillo-lizard curled into a patterned ball; a xolo-style hairless dog curled up with a painted coat; a bear-butterfly loaf with its wings folded like a blanket; a hedgehog with petal spines curled up; a fox with a peacock-style tail curled nose to tail; a snail-rooster tucked in its shell; a long dragon in a coil with a tiny head on its coils; a turtle with its head tucked in and a cactus shell. Next step: Marc marks favourites, then rough close-ups in a sleeping pose.

Note (issue 220): BOTANY is built and has no level reserved for drying flowers. When issue 171 builds cut flowers, make the drying task wait for a BOTANY level (a `skill: { id: "botany", level }` on the task, as the mist and the repot do) and name the level then.

## Selling drawings (art)
*Marc, 2026-11-30.* An idea for later, parked: selling the drawings you make (the ART skill, issues 256 and 258, docs/drawing-design.md). Not clear what it would imply: points are only earned and never spent in the game today (the design note checked), so selling would need a reason to exist (a small points reward, a plain line like 'SOMEONE BOUGHT IT', an online shop, or something new). The design note's decision d6 was answered 'none for now'; the options and why they do or do not fit quiet collecting (nothing required, no scarcity or pressure, no grades) are in section 9 of the note ('Selling or giving'). Giving a drawing as a gift to someone at a monthly occasion (issue 209) is a related, smaller idea.

## Painting as the interactive pixel art tool
*Marc, 2026-11-30.* For a more interactive thing to do at some ART level (docs/drawing-design.md, section 11, 'later mediums'): the painting task could be the pixel art tool planned in issues 233 and 241 to 244 (the sprite editor: a grid, the 22-colour palette, undo, zoom), brought into the game. You would paint a small picture yourself on a page with the game's palette, and it would be kept like a generated drawing (the fridge, frames). Things to settle if picked: what the saved record holds (the picture's pixels, not a seed: a small paletted bitmap, so size and sync cost matter, the decor save must stay small and device-only pictures are a privacy rule of the photo ideas), the page size (16x12, 32x24), controls on keyboard and touch, an easy start (a palette of a few colours at low ART level, more colours as you level up), whether the generator can seed a picture you then paint over, and a calm way to finish. The editor tool for Marc (dev-only, in the repo) and an in-game painting activity are different things that could share the pixel drawing code.

## Sculpting with the same tool: trinket-like sculptures
*Marc, 2026-11-30.* Similarly, sculpting (a later ART medium) could create trinket-like sculptures through the same pixel tool: you would make a small 16x16 piece (the trinket policy: art at most 10x8 inside a cell, foot on row 12) that stands on the desk, a shelf or the window sill like the trinkets (docs/trinket-display-design.md, the Examine close-up of 48x48 at 3x), kept as an ephemeral or owned item of its own. Things to settle: how a made sculpture becomes an item (a new decor kind with its pixels in the save versus a seed-generated sculpture), how many you can keep, the Examine card for your own piece, and whether the tool offers shading help (a lit side and a dithered shadow side). Builds on the painting idea above and on the ART skill (one skill, later levels unlock the mediums).
