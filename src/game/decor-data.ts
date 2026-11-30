import type { COLOR } from "../render/colors";
import type { Rect } from "./world";
import type { Swimmer } from "./goldfish";
import { BOTANY_SKILL } from "./config";

// What can be changed in the apartment and what you can put there (issue 062,
// docs/decor.md). Like state-vars.ts this is data: adding an item is a line
// here and a sprite, adding a slot is a line here and a `slot` on the object.
// Nothing here costs anything or is ever required.

// A small, seeded, quick wander of a glow: `alpha` and `radius` are the most it
// moves each, as a fraction (0.15 is plus or minus 15 percent); `seed` makes two
// flickers differ. Steps about twelve times a second, never a strobe (see `flickerAt`).
export interface GlowFlicker {
  alpha: number;
  radius: number;
  seed: number;
}

// The most characters in a `note` (issue 143: Marc's text review rewrites run to 78; the entry box wraps a note over
// as many rows as it needs, and the grid has three rows so there is room) or a `from`.
export const NOTE_MAX = 80;
export const FROM_MAX = 30;
export const TASK_NAME_MAX = 20;
// The 48x48 close-up the Examine card shows for an item (issue 185): the item's sprite name plus "-close".
export const closeName = (sprite: string): string => `${sprite}-close`;

// `trinket`, `coffee`, `outfit` and `furniture` are for the decor expansion (docs/decor-expansion-design.md, issue 151):
// no item has one yet, so they only need their swap prompt (tasks.ts SWAP_PROMPT).
export type DecorKind = "art" | "plant" | "lamp" | "prop" | "rug" | "instrument" | "plugin" | "pantry" | "trinket" | "coffee" | "outfit" | "furniture";

// What a plant item is, so a pot takes only its own kind (issue 182, docs/plant-pots-design.md section 3): `house` for the plants
// that grow and are watered (and the empty pot), `dried` for dried arrangements (and later cut flowers) and the empty vase,
// `low` for the bowl's low plants and the empty bowl, `tree` for the floor tree, and `window` (issue 235) for the cuttings that will
// stand on the window sills (docs/window-sill-design.md; the four cuttings, issue 236). Later kinds are one more word here.
export type PlantKind = "house" | "dried" | "low" | "tree" | "window";

// A place that holds one item. `area` is where the item's sprite is drawn, in
// pixels from the room's top left; an item fits only if its size is the same.
export interface DecorSlot {
  id: string;
  room: string;
  // What a prompt calls it (capitals, digits and basic punctuation only: the font).
  name: string;
  // Where an item shown here is, in the swap list's small text ("ON THE DESK WALL"). Falls back to `name`.
  where?: string;
  area: Rect;
  kinds: DecorKind[];
  // For a slot that takes plants (issue 182): the kinds of plant it takes. Items of other kinds are not affected.
  // Left out, a slot that takes `plant` items takes any plant item (no slot is like that once every plant has a `plantKind`).
  plantKinds?: PlantKind[];
  // A short name for a row in a list of slots (the pots list, issue 182): "VASE", "BOWL", "PLANT POT". Falls back to `name`.
  label?: string;
  // A slot that is changed from another slot's task (issue 182): the bookshelf's one Change plants list covers the vase,
  // the bowl and the plant pot, so the vase and the bowl name `via: "plant-shelf"` and have no task of their own.
  // It needs `object` (where it is changed, for the inventory) and the other slot must exist.
  via?: string;
  // The item shown on a fresh game, and the fallback when a saved one is gone. Left out, the slot starts
  // EMPTY: it draws nothing, can hold nothing, and its swap list has a NOTHING row at the top (issue 151).
  // Only a slot without a default can be emptied.
  default?: string;
  // For a slot that holds a growing plant: the state variables the plant's
  // stage and dryness live in (stage belongs to the slot, not the item).
  stageVar?: string;
  dryVar?: string;
  // The variable counting waterings toward the next stage. A swapped-in plant
  // starts small, so the swap puts the stage, this and the dry count back to 0.
  growthVar?: string;
  // For a slot that can look fresher for a while (issue 247, misting the bowl): the state variable that holds the hours left. While it is
  // above 0, an item with a `misted` picture shows that one in this slot.
  mistVar?: string;
  // The map piece you stand at to change it (its name in the room's legend). The
  // swap task (`swap-<slot id>`, issue 062 stage 2) is offered there, only when
  // there is something else to put in the slot. Checked against the room at startup.
  object?: string;
  // True for a slot that is not a place on the map (the worn outfit, issue 152): nothing is drawn at `area`
  // (it is only the size items must match), so no map object or prop is expected for it.
  offMap?: boolean;
}

export interface DecorItem {
  // Starts with its kind and a dash ("art-barn", "plant-snake").
  id: string;
  name: string;
  kind: DecorKind;
  // The sprite to draw. For an item with a `family` it is the name used before
  // any rules apply (and the placeholder), such as "plant-1".
  sprite: string;
  // A set of sprites chosen by rules from state: `<family>-0..` for the stage and
  // `<family>-wilted` for drooping, as the family's rules say (FAMILIES).
  family?: string;
  // What a task about this item calls it, lowercase ("snake plant"): it replaces the task's `itemWord` in the
  // task's name (Interactable.itemWord, issue 149). Letters the font can draw, at most TASK_NAME_MAX characters.
  taskName?: string;
  // If set, the item only fits these slots (even if another has its size). The
  // barn drawing and the gold abstract fit the table and the desk wall (issue 073,
  // so they can trade places); the silkscreen is wider and fits only the bed wall.
  slots?: string[];
  // For an item of kind `plant` (issue 182): which pots take it. Required on every plant item.
  plantKind?: PlantKind;
  // An empty pot, vase or bowl (issue 182): an ordinary still item owned from the start that shows the pot with nothing in it.
  // It does not count as a spare (`Decor.canChange`), so a fresh game has no new prompt. The starting bath towel (issue 184, an outfit)
  // uses it for the same reason: an owned starting thing is not a reason to offer a change at the bookshelf.
  empty?: boolean;
  // A skill level the item waits for before it can be placed (issue 220: the pothos and the small bonsai, BOTANY). You own it from the
  // start; it stays where it is if already placed; `reason` is what the list says, plain, capitals.
  needs?: { skill: string; level: number; reason: string };
  // A second, fresher picture of a low plant (issue 247): shown in the room while the slot's `mistVar` is above 0, and nowhere else (the
  // inventory, the lists and the shop keep the plain `sprite`). Same size and footprint as `sprite`.
  misted?: string;
  // Pixels. Must equal the slot's area size to fit.
  w: number;
  h: number;
  // Placeholder colour while the art is missing.
  color?: keyof typeof COLOR;
  // The night glow this item gives (issue 069): `radius` in pixels and `alpha`
  // (the strength at full night), as the time-of-day light draws it (config.ts
  // TIME_OF_DAY.glows has the same two numbers for things that are not decor).
  // An item without `glow` gives no light, whatever its sprite or slot.
  // `flicker` (the candle) makes the light wander a little over game time, see `flickerAt`.
  glow?: { radius: number; alpha: number; flicker?: GlowFlicker };
  // A fish that swims inside the item (issue 215, goldfish.ts): the room draws `swimmer.under` and then the fish over it, at a place
  // that is a function of game time. The item's own `sprite` is the still picture (a fish resting), used everywhere that is not the room
  // and in the room with reduced motion.
  swimmer?: Swimmer;
  // One short deadpan line, capitals, at most NOTE_MAX characters (issue 109a). Shown in the
  // browsable inventory. Add one for every new real item.
  note?: string;
  // Where it came from, as the words after "FROM: " ("A PACKAGE"). It records the past and
  // never hints at how to get anything else. Without it the entry falls back to `how`.
  from?: string;
  // Where it came from, in broad terms. The inventory falls back to this when there is no `from`.
  how?: "start" | "gift" | "find" | "delivery" | "browse" | "cutting";
  // A copy you hold only while you have it (issue 236, docs/window-sill-design.md section 4): never sold or on the ladder, never in the
  // saved `owned` list (the save's `cuttings` list holds it), and gone from your things once something takes its place.
  ephemeral?: boolean;
  // For a cutting (issue 237): the id of the houseplant it is taken from. Taking one needs that plant in the plant pot, grown.
  cuttingOf?: string;
  // "test" marks an item that only exists so the swap can be tried before there
  // is a way to get anything (stage 2). Stage 4 removes them; `?own=` is the only way to get one.
  tags?: string[];
}

// How a family of sprites follows the plant's state. `stages` is how many
// stage sprites there are (0 for one that never grows: it then just uses the
// item's `sprite`), `droops` is whether a long dry spell shows `<family>-wilted`.
export interface FamilyRules {
  stages: number;
  droops: boolean;
  // Waterings that count to grow out of stage 0, 1, 2 and so on (one fewer than `stages`). Left out, the
  // family uses PLANT.wateringsToGrow, the snake plant's (issue 149).
  wateringsToGrow?: number[];
  // Stages whose sprite is bigger than the 16x16 slot (issue 149): stage -> how many pixels it reaches `up` above
  // the slot's top and `down` below its bottom, so the sprite is `up + 16 + down` high and the slot's 16 rows are the
  // ones in the middle. It is drawn as an overlay over what is around the slot: the monstera's crown reaches up over
  // the bookshelf's top, the pothos's vines hang down over the bookshelf's south face. Sprites are whole tiles, so
  // each is 0 or a multiple of 16. Such a stage also has its own drooping sprite, `<family>-wilted-<stage>`, the same
  // size. The slot and the swap still compare the 16x16 footprint.
  overhang?: Record<number, { up?: number; down?: number }>;
}

export const FAMILIES: Record<string, FamilyRules> = {
  // The snake plant: plant-0 to plant-3 and plant-wilted (issue 063).
  plant: { stages: 4, droops: true },
  // TEST: a plant that never grows or droops (like dried flowers will), drawn with its own sprite.
  "plant-test": { stages: 0, droops: false },
  // The other live houseplants (issue 147): the same four stages and the same drooping as the snake plant.
  // Issue 149: the pothos keeps growing, long after the others stop, and its vines hang down over the shelf's south
  // face; the monstera gets one more stage, a taller crown with bigger leaves. These stages are 16x32: sprites are whole tiles.
  pothos: { stages: 6, droops: true, wateringsToGrow: [2, 3, 4, 6, 8], overhang: { 4: { down: 16 }, 5: { up: 16, down: 16 } } },
  monstera: { stages: 5, droops: true, wateringsToGrow: [2, 3, 4, 7], overhang: { 4: { up: 16 } } },
  spider: { stages: 4, droops: true },
};

export const DECOR_SLOTS: DecorSlot[] = [
  { id: "art-table", where: "ON THE TABLE WALL", room: "main", name: "ART OVER THE TABLE", area: { x: 32, y: 0, w: 32, h: 16 }, kinds: ["art"], default: "art-barn", object: "dining table" },
  { id: "art-desk", where: "ON THE DESK WALL", room: "main", name: "ART OVER THE DESK", area: { x: 112, y: 0, w: 32, h: 16 }, kinds: ["art"], default: "art-abstract", object: "standing desk" },
  { id: "art-bed", where: "ON THE BED WALL", room: "main", name: "ART OVER THE BED", area: { x: 224, y: 0, w: 48, h: 16 }, kinds: ["art"], default: "art-silkscreen", object: "nightstand" },
  // The three pots on the cube bookshelf (issue 182, docs/plant-pots-design.md), north to south: the vase, the bowl and the plant pot.
  // Each takes one kind of plant. The vase and the bowl used to be baked into the bookshelf sprite; the plant pot is `plant-shelf` still
  // (so saves stay valid) and the only one that is live (the care tasks and the three variables stay on it). One Change plants list
  // (the task on `plant-shelf`) changes all three.
  { id: "pot-vase", label: "VASE", where: "IN THE VASE", room: "main", name: "VASE ON THE SHELF", area: { x: 160, y: 16, w: 16, h: 16 }, kinds: ["plant"], plantKinds: ["dried"], default: "plant-vase-dried", object: "cube bookshelf", via: "plant-shelf" },
  { id: "pot-bowl", label: "BOWL", where: "IN THE BOWL", room: "main", name: "BOWL ON THE SHELF", area: { x: 160, y: 32, w: 16, h: 16 }, kinds: ["plant"], plantKinds: ["low"], default: "plant-bowl-empty", mistVar: "bowlMist", object: "cube bookshelf", via: "plant-shelf" },
  { id: "plant-shelf", label: "PLANT POT", where: "ON THE SHELF", room: "main", name: "PLANT ON THE SHELF", area: { x: 160, y: 52, w: 16, h: 16 }, kinds: ["plant"], plantKinds: ["house"], default: "plant-snake", stageVar: "plantStage", dryVar: "plantDry", growthVar: "plantGrowth", object: "cube bookshelf" },
  { id: "lamp-sofa", where: "BY THE SOFA", room: "main", name: "LAMP BY THE SOFA", area: { x: 128, y: 96, w: 16, h: 16 }, kinds: ["lamp"], default: "lamp-table", object: "lamp table" },
  // The rugs (issue 166, step E of decor-expansion-design.md): floor props, drawn under every piece and the player. No default, so a
  // fresh game has no rug and looks the same. `rug-floor` is the living-area rug, 128x64 at tile cols 2-9, rows 3-6: it runs under
  // the front of the sofa, the desk chair and the lamp table. `rug-bed` is the bed rug, 112x48 at cols 11-17, rows 6-8: the bed lies
  // over most of it, so a band at the bed's foot and the strips beside it show. Two sizes, so each has its own slot and items.
  { id: "rug-floor", where: "ON THE FLOOR", room: "main", name: "RUG", area: { x: 32, y: 48, w: 128, h: 64 }, kinds: ["rug"], object: "sofa" },
  { id: "rug-bed", where: "UNDER THE BED", room: "main", name: "BED RUG", area: { x: 176, y: 96, w: 112, h: 48 }, kinds: ["rug"], object: "queen bed" },
  // The pantry in the kitchen (issue 072): a 16x32 stack of bins down the east wall. Nothing to swap yet (no `object`, one item); stage 4 can add upgrade items.
  { id: "pantry", where: "IN THE PANTRY", room: "kitchen", name: "PANTRY", area: { x: 176, y: 16, w: 16, h: 32 }, kinds: ["pantry"], default: "pantry-bins" },
  // The desk's right corner (issue 167): starts EMPTY (no default), so a fresh game looks the same. The left corner is kept for desk clutter (issue 042).
  { id: "trinket-desk", where: "ON THE DESK", room: "main", name: "TRINKET ON THE DESK", area: { x: 140, y: 17, w: 16, h: 16 }, kinds: ["trinket", "instrument"], object: "standing desk" },
  // What you wear (issue 152). Not drawn on the map: the player's sprites follow it (`Game.syncOutfit`). Changed at the cube bookshelf (Marc, 2026-11-24).
  { id: "worn", where: "WORN", room: "main", name: "CLOTHES", area: { x: 0, y: 0, w: 16, h: 16 }, kinds: ["outfit"], default: "outfit-home", object: "cube bookshelf", offMap: true },
  // The record stand (issue 172, the first replacement furniture): the same 16x16 on the same piece, which keeps its sprite and object
  // name so the record-play task and the notes emitter still find it. The old stand goes to the inventory when a new one is placed.
  { id: "furniture-record-stand", where: "NEXT TO THE SOFA", room: "main", name: "RECORD STAND", area: { x: 144, y: 112, w: 16, h: 16 }, kinds: ["furniture"], default: "furniture-record-stand-old", object: "record stand" },
  // The other four single-sprite furniture pieces (issue 192), the same pattern: each piece keeps its sprite and object name (poses, task spots, the
  // phone, the desk's laptop and the pots find it by those) and the solids do not change. The current piece is the owned default; a replacement is
  // an item of kind `furniture` of the same size that names the slot. Replacement designs arrive after Marc picks them from the options page.
  { id: "furniture-nightstand", where: "BY THE BED", room: "main", name: "NIGHTSTAND", area: { x: 224, y: 16, w: 48, h: 16 }, kinds: ["furniture"], default: "furniture-nightstand-old", object: "nightstand" },
  { id: "furniture-desk", where: "AT THE FAR WALL", room: "main", name: "DESK", area: { x: 96, y: 16, w: 64, h: 32 }, kinds: ["furniture"], default: "furniture-desk-old", object: "standing desk" },
  { id: "furniture-sofa", where: "AGAINST THE FRONT WALL", room: "main", name: "SOFA", area: { x: 32, y: 80, w: 96, h: 32 }, kinds: ["furniture"], default: "furniture-sofa-old", object: "sofa" },
  { id: "furniture-bookshelf", where: "IN THE MIDDLE OF THE ROOM", room: "main", name: "BOOKSHELF", area: { x: 160, y: 16, w: 16, h: 64 }, kinds: ["furniture"], default: "furniture-bookshelf-old", object: "cube bookshelf" },
  // The floor tree (issue 189, stage E of docs/plant-pots-design.md): the one floor tile you can never stand on (col 8, row 7), shut in by the
  // lamp table, the record stand and two walls. Starts EMPTY (no default), so a fresh game looks the same. A 16x16 prop on the record stand,
  // changed from the stand (Change tree, beside Choose a record); a small tree, its crown inside the tile.
  { id: "tree-floor", where: "IN THE NOOK", room: "main", name: "TREE IN THE NOOK", area: { x: 128, y: 112, w: 16, h: 16 }, kinds: ["plant"], plantKinds: ["tree"], object: "record stand" },
  // The window sills (issue 235, stage A of docs/window-sill-design.md): one place on the lower part of each east window (4 px above the half, so every item's feet, up to cell row 15, stand on the sill's top: round 4), both sharing the
  // ledge drawn into the two window sprites. Each starts EMPTY (no default), so a fresh game looks the same but for the ledge. A place takes any
  // still 16x16 thing: a trinket, a dried arrangement, a low plant (still, so far) and later a cutting (`window`). Not the four houseplants
  // (the plant pot is theirs) and not the empty vase and bowl (their `slots` keep them out). No care variables: nothing to water or forget.
  { id: "sill-window-upper", where: "ON THE UPPER SILL", room: "main", name: "UPPER WINDOW SILL", area: { x: 288, y: 60, w: 16, h: 16 }, kinds: ["plant", "trinket"], plantKinds: ["dried", "low", "window"], object: "upper window" },
  { id: "sill-window-lower", where: "ON THE LOWER SILL", room: "main", name: "LOWER WINDOW SILL", area: { x: 288, y: 108, w: 16, h: 16 }, kinds: ["plant", "trinket"], plantKinds: ["dried", "low", "window"], object: "lower window" },
  // The two coffee stations (issue 168): the pour-over cone on the dining table (today's look), and a burner on the stove that starts empty.
  // Each apparatus fits one of them (its item's `slots`). The make-coffee task is offered where an apparatus sits.
  { id: "coffee-table", where: "ON THE TABLE", room: "main", name: "COFFEE ON THE TABLE", area: { x: 62, y: 18, w: 16, h: 16 }, kinds: ["coffee"], default: "coffee-pourover", object: "dining table" },
  { id: "coffee-stove", where: "ON THE STOVE", room: "kitchen", name: "COFFEE ON THE STOVE", area: { x: 93, y: 56, w: 16, h: 16 }, kinds: ["coffee"], object: "stove" },
];

// Today's room, as items. These are the starting set: owned from the first run.
export const DECOR_ITEMS: DecorItem[] = [
  { id: "art-barn", name: "BARN DRAWING", kind: "art", sprite: "painting", w: 32, h: 16, color: "paper", how: "start", from: "ALREADY HERE", note: "A RUSTIC-LOOKING BARN. YOUR UNCLE PAINTED IT. YOU WONDER WHERE IT IS...", slots: ["art-table", "art-desk"] },
  { id: "art-abstract", name: "GOLD ABSTRACT", kind: "art", sprite: "painting-desk", w: 32, h: 16, color: "paper", how: "start", from: "ALREADY HERE", note: "DEUS EX MESSINA.", slots: ["art-table", "art-desk"] },
  { id: "art-silkscreen", name: "SILKSCREEN", kind: "art", sprite: "painting-wide", w: 48, h: 16, color: "paper", how: "start", from: "ALREADY HERE", note: "A SILKSCREEN PRINT. NUM. 1/12, WHICH YOU FEEL A STRANGE SENSE OF PRIDE ABOUT.", slots: ["art-bed"] },
  { id: "plant-snake", name: "SNAKE PLANT", kind: "plant", plantKind: "house", sprite: "plant-1", family: "plant", taskName: "snake plant", w: 16, h: 16, color: "leaf", how: "start", from: "ALREADY HERE", note: "A SNAKE PLANT. IT ASKS FOR VERY LITTLE." },
  // The three empty pots (issue 182): ordinary still items, owned from the start, that show a pot with nothing in it. `empty` keeps them
  // from counting as spares. The vase arrangement is the vase's default: the dried arrangement the bookshelf used to have baked in.
  { id: "plant-pot-empty", name: "EMPTY POT", kind: "plant", plantKind: "house", empty: true, sprite: "plant-pot-empty", w: 16, h: 16, color: "mist", how: "start", from: "ALREADY HERE", note: "SOIL AND HOPE. MOSTLY SOIL." },
  { id: "plant-vase-dried", name: "VASE ARRANGEMENT", kind: "plant", plantKind: "dried", sprite: "plant-vase-dried", w: 16, h: 16, color: "dusk", how: "start", from: "ALREADY HERE", note: "PASTEL SPRAYS IN A WHITE VASE. THEY WERE ALREADY HERE AND ALREADY DRY." },
  { id: "plant-vase-empty", name: "EMPTY VASE", kind: "plant", plantKind: "dried", empty: true, slots: ["pot-vase"], sprite: "plant-vase-empty", w: 16, h: 16, color: "paper", how: "start", from: "ALREADY HERE", note: "A VASE, MAKING ITS POINT." },
  { id: "plant-bowl-empty", name: "EMPTY BOWL", kind: "plant", plantKind: "low", empty: true, slots: ["pot-bowl"], sprite: "plant-bowl-empty", w: 16, h: 16, color: "paper", how: "start", from: "ALREADY HERE", note: "A WHITE BOWL. IT HAS NOTHING TO SAY YET." },
  { id: "lamp-table", name: "LAMP", kind: "lamp", sprite: "lamp-table", w: 16, h: 16, color: "butter", how: "start", from: "ALREADY HERE", note: "A LAMP. IT'S A GOOD LAMP, YOU THINK.", glow: { radius: 40, alpha: 0.2 } },
  { id: "outfit-home", name: "EVERYDAY CLOTHES", kind: "outfit", sprite: "player-idle-down", w: 16, h: 16, color: "dusk", how: "start", from: "ALREADY HERE", note: "THE USUAL. IT HAS WORKED SO FAR." },
  { id: "outfit-towel", name: "BATH TOWEL", kind: "outfit", empty: true, sprite: "player-towel-idle-down", w: 16, h: 16, color: "mist", how: "start", from: "ALREADY HERE", note: "BIG, SOFT AND ONLY A LITTLE DAMP." },
  { id: "pantry-bins", name: "CLEAR BINS", kind: "pantry", sprite: "pantry", w: 16, h: 32, color: "mist", how: "start", from: "ALREADY HERE", note: "YOU GUESS THESE WILL DO AS A PANTRY, FOR NOW." },
  { id: "furniture-record-stand-old", name: "RECORD STAND", kind: "furniture", sprite: "record-stand", w: 16, h: 16, color: "paper", how: "start", from: "ALREADY HERE", note: "IT HOLDS THE RECORDS. THE RECORDS HOLD YOU.", slots: ["furniture-record-stand"] },
  { id: "furniture-nightstand-old", name: "NIGHTSTAND", kind: "furniture", sprite: "nightstand", w: 48, h: 16, color: "tangerine", how: "start", from: "ALREADY HERE", note: "IT HOLDS THE PHONE AND THE DAY'S LAST THOUGHT.", slots: ["furniture-nightstand"] },
  { id: "furniture-desk-old", name: "STANDING DESK", kind: "furniture", sprite: "desk", w: 64, h: 32, color: "butter", how: "start", from: "ALREADY HERE", note: "YOU STAND AT IT ABOUT AS OFTEN AS YOU SAID YOU WOULD.", slots: ["furniture-desk"] },
  { id: "furniture-sofa-old", name: "SOFA", kind: "furniture", sprite: "sofa-td", w: 96, h: 32, color: "brick", how: "start", from: "ALREADY HERE", note: "IT HAS SEEN YOU AT YOUR BEST. AND AT THE OTHER TIMES.", slots: ["furniture-sofa"] },
  { id: "furniture-bookshelf-old", name: "CUBE BOOKSHELF", kind: "furniture", sprite: "bookshelf", w: 16, h: 64, color: "butter", how: "start", from: "ALREADY HERE", note: "A DIVIDER THAT ALSO HOLDS THINGS. IT TAKES BOTH JOBS SERIOUSLY.", slots: ["furniture-bookshelf"] },
  { id: "coffee-pourover", name: "POUR-OVER CONE", kind: "coffee", sprite: "coffee-pourover", taskName: "pour-over", slots: ["coffee-table"], w: 16, h: 16, color: "paper", how: "start", from: "ALREADY HERE", note: "THE SLOW WAY. YOU SAY IT'S FOR THE FLAVOR." },
];

// The real gifts (issue 043 stage A, docs/random-encounters.md section 3), in the
// order the checkpoints give them (delivery-checkpoints.ts). They start unowned.
// Paintings are 32x16 and fit the table and desk wall slots (the bed wall is 48x16:
// nothing wide yet); items with no slot yet are still ownable inventory.
const WALL = ["art-table", "art-desk"];
export const GIFT_ITEMS: DecorItem[] = [
  { id: "art-robin", name: "ROBIN PRINT", kind: "art", sprite: "art-robin", w: 32, h: 16, color: "paper", how: "gift", from: "A PACKAGE", note: "WHERE ARE YOU, ROBIN?", slots: WALL },
  { id: "art-concert-poster", name: "CONCERT POSTER", kind: "art", sprite: "art-concert-poster", w: 32, h: 16, color: "paper", how: "gift", from: "A PACKAGE", note: "A POSTER FROM THAT SHOW YOU JUST WENT TO.", slots: WALL },
  { id: "lamp-warm", name: "WARM LAMP", kind: "lamp", sprite: "lamp-warm", w: 16, h: 16, color: "tangerine", how: "gift", from: "A PACKAGE", note: "A LAMP, BUT WARMER.", glow: { radius: 40, alpha: 0.2 } },
  { id: "plant-dried", name: "DRIED FLOWERS", kind: "plant", plantKind: "dried", sprite: "plant-dried", w: 16, h: 16, color: "leaf", how: "gift", from: "A PACKAGE", note: "THEY LAST SO LONG IT FEELS ILLEGAL." },
  { id: "art-snow-wagon", name: "SNOW WAGON", kind: "art", sprite: "art-snow-wagon", w: 32, h: 16, color: "paper", how: "gift", from: "A PACKAGE", note: "A LANDSCAPE OF YOUR AUNT'S YARD. +5 NOSTALGIA.", slots: WALL },
  { id: "lamp-stool-lamp", name: "STOOL LAMP", kind: "lamp", sprite: "stool-lamp", w: 16, h: 16, color: "butter", how: "gift", from: "A PACKAGE", note: "A SMALL LAMP ON A STOOL. A GOOD ARRANGEMENT.", glow: { radius: 24, alpha: 0.2 } },
  { id: "art-serenity-now", name: "SERENITY NOW", kind: "art", sprite: "art-serenity-now", w: 32, h: 16, color: "paper", how: "gift", from: "A PACKAGE", note: "YOU DON'T MAKE A HABIT OF BUYING JOKE ART, BUT THE ARTIST SEEMED COOL.", slots: WALL },
  { id: "art-canoes", name: "CANOES", kind: "art", sprite: "art-canoes", w: 32, h: 16, color: "paper", how: "gift", from: "A PACKAGE", note: "JUST A COUPLE CANOES. EMPTY. HOW VERY RIMBAUD.", slots: WALL },
  // A small light that wanders a little, slowly (never a strobe).
  { id: "lamp-candle", name: "CANDLE", kind: "lamp", sprite: "lamp-candle", w: 16, h: 16, color: "butter", how: "gift", from: "A PACKAGE", note: "THE ORIGINAL LAMP.", glow: { radius: 20, alpha: 0.18, flicker: { alpha: 0.2, radius: 0.08, seed: 11 } } },
  { id: "art-great-wave", name: "GREAT WAVE", kind: "art", sprite: "art-great-wave", w: 32, h: 16, color: "paper", how: "gift", from: "A PACKAGE", note: "JUST BECAUSE IT'S IN EVERY COLLEGE DORM DOESN'T MAKE IT BAD.", slots: WALL },
  // After the first ten (the later list): owned only once something gives them.
  { id: "art-starry-night", name: "STARRY NIGHT", kind: "art", sprite: "art-starry-night", w: 32, h: 16, color: "paper", how: "gift", from: "A PACKAGE", note: "NOT YOUR FAVORITE VAN GOGH, BUT THERE IS A REASON IT'S A CLASSIC.", slots: WALL },
  { id: "art-water-lilies", name: "WATER LILIES", kind: "art", sprite: "art-water-lilies", w: 32, h: 16, color: "paper", how: "gift", from: "A PACKAGE", note: "PEOPLE TALK ABOUT CAPTURING A FLEETING MOMENT, BUT YOU JUST THINK IT'S PRETTY.", slots: WALL },
  { id: "art-sunflowers", name: "SUNFLOWERS", kind: "art", sprite: "art-sunflowers", w: 32, h: 16, color: "paper", how: "gift", from: "A PACKAGE", note: "SUNFLOWERS IN A VASE. JUST LOOK AT THOSE BRUSH STROKES.", slots: WALL },
  // Plants for the shelf (issue 147). The live ones grow and droop like the snake plant; the dried ones are still items.
  // In the order the checkpoints give them, alternating live and dried.
  { id: "plant-pothos", name: "POTHOS", kind: "plant", plantKind: "house", sprite: "pothos-1", family: "pothos", taskName: "pothos", w: 16, h: 16, color: "leaf", needs: { skill: "botany", level: BOTANY_SKILL.unlocks.pothos, reason: `TOO FUSSY UNTIL BOTANY ${BOTANY_SKILL.unlocks.pothos}` }, how: "gift", from: "A PACKAGE", note: "ITS LEAVES HAVE STARTED FOR THE FLOOR. YOU ADMIRE THE AMBITION." },
  { id: "plant-pampas", name: "PAMPAS PLUMES", kind: "plant", plantKind: "dried", sprite: "plant-pampas", w: 16, h: 16, color: "paper", how: "gift", from: "A PACKAGE", note: "THEY SHED A LITTLE. THAT IS THE WHOLE COMMITMENT." },
  { id: "plant-monstera", name: "MONSTERA", kind: "plant", plantKind: "house", sprite: "monstera-1", family: "monstera", taskName: "monstera", w: 16, h: 16, color: "leaf", how: "gift", from: "A PACKAGE", note: "THE HOLES ARE ON PURPOSE. YOU CHECKED." },
  { id: "plant-lavender", name: "LAVENDER BUNDLE", kind: "plant", plantKind: "dried", sprite: "plant-lavender", w: 16, h: 16, color: "dusk", how: "gift", from: "A PACKAGE", note: "SMELLS LIKE A DRAWER THAT HAS NEVER HAD A BAD DAY." },
  { id: "plant-spider", name: "SPIDER PLANT", kind: "plant", plantKind: "house", sprite: "spider-1", family: "spider", taskName: "spider plant", w: 16, h: 16, color: "leaf", how: "gift", from: "A PACKAGE", note: "IT KEEPS MAKING SMALLER ONES. NOBODY ASKED." },
  { id: "plant-eucalyptus", name: "EUCALYPTUS JAR", kind: "plant", plantKind: "dried", sprite: "plant-eucalyptus", w: 16, h: 16, color: "mist", how: "gift", from: "A PACKAGE", note: "STEMS IN A JAR. THE ROOM SMELLS LIKE A SPA THAT GAVE UP." },
  // Rugs (issue 166): the main set (128x64, the `rug-floor` slot) then the bed set (112x48, the `rug-bed` slot). The two sets are different
  // designs (Marc: a design is an item for one slot only). Only the first of each set has a checkpoint (delivery-checkpoints.ts); the rest
  // are items with no source yet and come through the random-encounter pool (issue 163) when it is built. An item nobody gives is simply
  // never owned; nothing needs it.
  { id: "rug-striped", name: "STRIPED RUG", kind: "rug", sprite: "rug-striped", w: 128, h: 64, color: "dusk", how: "gift", from: "A PACKAGE", note: "ONE LONG OPINION ABOUT THE FLOOR, IN BLUE AND CREAM." },
  { id: "rug-kilim", name: "KILIM RUG", kind: "rug", sprite: "rug-kilim", w: 128, h: 64, color: "brick", how: "gift", from: "A PACKAGE", note: "EVERY ZIGZAG WAS A DECISION. YOU RESPECT THE COMMITMENT." },
  { id: "rug-shag", name: "SHAG RUG", kind: "rug", sprite: "rug-shag", w: 128, h: 64, color: "tangerine", how: "gift", from: "A PACKAGE", note: "YOUR FEET HAVE OPINIONS ABOUT IT. THEY ARE GOOD ONES." },
  { id: "rug-jute", name: "JUTE RUG", kind: "rug", sprite: "rug-jute", w: 128, h: 64, color: "mist", how: "gift", from: "A PACKAGE", note: "IT SCRATCHES A LITTLE. THAT IS ITS HONESTY." },
  { id: "rug-medallion", name: "MEDALLION RUG", kind: "rug", sprite: "rug-medallion", w: 128, h: 64, color: "tangerine", how: "gift", from: "A PACKAGE", note: "THE MEDALLION IS CENTERED. YOU MEASURED, THEN FELT BETTER." },
  { id: "rug-bed-field", name: "GREEN BED RUG", kind: "rug", sprite: "rug-bed-field", w: 112, h: 48, color: "leaf", how: "gift", from: "A PACKAGE", note: "A SOFT PLACE TO START A HARD DAY, ONE FOOT AT A TIME." },
  { id: "rug-bed-braid", name: "BRAIDED BED RUG", kind: "rug", sprite: "rug-bed-braid", w: 112, h: 48, color: "brick", how: "gift", from: "A PACKAGE", note: "SOMEONE BRAIDED THIS BY HAND. YOU SLEEP NEAR IT." },
  { id: "rug-bed-geometric", name: "DIAMOND BED RUG", kind: "rug", sprite: "rug-bed-geometric", w: 112, h: 48, color: "butter", how: "gift", from: "A PACKAGE", note: "THE DIAMONDS POINT AT THE BED. THE BED ACCEPTS THIS." },
  { id: "rug-bed-cotton", name: "COTTON BED RUG", kind: "rug", sprite: "rug-bed-cotton", w: 112, h: 48, color: "paper", how: "gift", from: "A PACKAGE", note: "WASHABLE, SOFT, AND IT NEVER ASKS ABOUT YOUR PLANS." },
  { id: "rug-bed-vintage", name: "VINTAGE BED RUG", kind: "rug", sprite: "rug-bed-vintage", w: 112, h: 48, color: "mist", how: "gift", from: "A PACKAGE", note: "WORN IN THE RIGHT PLACES. YOU TRUST IT WITH YOUR FEET." },
  // Clothes (issue 152): worn from the `worn` slot, drawn as the player's idle-down sprite. The player's own outfit list is outfits.ts.
  { id: "outfit-casual", name: "CASUAL CLOTHES", kind: "outfit", sprite: "player-casual-idle-down", w: 16, h: 16, color: "dusk", how: "gift", from: "A PACKAGE", note: "SOFT PANTS. THE OTHER PANTS HAVE LOST." },
  { id: "outfit-out", name: "GOING OUT CLOTHES", kind: "outfit", sprite: "player-out-idle-down", w: 16, h: 16, color: "dusk", how: "gift", from: "A PACKAGE", note: "FOR WHEN THE PLAN INVOLVES A DOOR." },
  { id: "outfit-pajamas", name: "PAJAMAS", kind: "outfit", sprite: "player-pajamas-idle-down", w: 16, h: 16, color: "dusk", how: "gift", from: "A PACKAGE", note: "THE DAY ENDS WHEN YOU SAY SO." },
  { id: "outfit-casual-cardigan", name: "CARDIGAN AND TEE", kind: "outfit", sprite: "player-casual-cardigan-idle-down", w: 16, h: 16, color: "dusk", how: "gift", from: "A PACKAGE", note: "IT DOES UP. YOU HAVE DECIDED IT DOESN'T." },
  { id: "outfit-casual-hoodie", name: "GREY HOODIE", kind: "outfit", sprite: "player-casual-hoodie-idle-down", w: 16, h: 16, color: "dusk", how: "gift", from: "A PACKAGE", note: "A POCKET FOR EVERYTHING EXCEPT THE KEYS." },
  { id: "outfit-casual-hoodie-blue", name: "BLUE HOODIE", kind: "outfit", sprite: "player-casual-hoodie-blue-idle-down", w: 16, h: 16, color: "dusk", how: "gift", from: "A PACKAGE", note: "A POCKET FOR EVERYTHING EXCEPT THE KEYS." },
  { id: "outfit-casual-hoodie-green", name: "GREEN HOODIE", kind: "outfit", sprite: "player-casual-hoodie-green-idle-down", w: 16, h: 16, color: "dusk", how: "gift", from: "A PACKAGE", note: "A POCKET FOR EVERYTHING EXCEPT THE KEYS." },
  { id: "outfit-casual-hoodie-pink", name: "PINK HOODIE", kind: "outfit", sprite: "player-casual-hoodie-pink-idle-down", w: 16, h: 16, color: "dusk", how: "gift", from: "A PACKAGE", note: "A POCKET FOR EVERYTHING EXCEPT THE KEYS." },
  { id: "outfit-casual-denim-jacket", name: "DENIM JACKET AND TEE", kind: "outfit", sprite: "player-casual-denim-jacket-idle-down", w: 16, h: 16, color: "dusk", how: "gift", from: "A PACKAGE", note: "IT GOES WITH EVERYTHING. YOU HAVE CHECKED." },
  { id: "outfit-out-jacket-scarf", name: "JACKET AND SCARF", kind: "outfit", sprite: "player-out-jacket-scarf-idle-down", w: 16, h: 16, color: "dusk", how: "gift", from: "A PACKAGE", note: "A SCARF MAKES ANY ERRAND LOOK PLANNED." },
  { id: "outfit-out-button-up", name: "BUTTON-UP SHIRT", kind: "outfit", sprite: "player-out-button-up-idle-down", w: 16, h: 16, color: "dusk", how: "gift", from: "A PACKAGE", note: "EVERY BUTTON IS IN THE RIGHT HOLE. THIS TIME." },
  { id: "outfit-out-blazer", name: "BLAZER AND TEE", kind: "outfit", sprite: "player-out-blazer-idle-down", w: 16, h: 16, color: "dusk", how: "gift", from: "A PACKAGE", note: "IT MAKES A TEE LOOK LIKE A DECISION." },
  { id: "outfit-out-peacoat", name: "PEACOAT", kind: "outfit", sprite: "player-out-peacoat-idle-down", w: 16, h: 16, color: "dusk", how: "gift", from: "A PACKAGE", note: "WARM, AND NOBODY ASKS WHERE YOU ARE GOING." },
  { id: "outfit-pajamas-striped", name: "STRIPED PAJAMAS", kind: "outfit", sprite: "player-pajamas-striped-idle-down", w: 16, h: 16, color: "dusk", how: "gift", from: "A PACKAGE", note: "NOTHING ABOUT THESE IS URGENT." },
  { id: "outfit-pajamas-robe", name: "BATHROBE", kind: "outfit", sprite: "player-pajamas-robe-idle-down", w: 16, h: 16, color: "dusk", how: "gift", from: "A PACKAGE", note: "THE SHOWER WENT WELL. THE ROBE AGREES." },
  // Trinkets and display instruments for the desk's right corner (issue 167). Display only: nothing here is played or counted.
  { id: "trinket-alebrije", name: "ALEBRIJE OWL", kind: "trinket", sprite: "trinket-alebrije", taskName: "alebrije owl", w: 16, h: 16, color: "tangerine", how: "gift", from: "A PACKAGE", note: "A PAINTED WOODEN OWL WITH OPINIONS. IT KEEPS THEM TO ITSELF." },
  { id: "trinket-telescope", name: "LITTLE TELESCOPE", kind: "trinket", sprite: "trinket-telescope", taskName: "little telescope", w: 16, h: 16, color: "butter", how: "gift", from: "A PACKAGE", note: "FOR SMALL STARS. IT IS ALSO GOOD AT THE CEILING." },
  { id: "trinket-finger-skateboard", name: "FINGER SKATEBOARD", kind: "trinket", sprite: "trinket-finger-skateboard", taskName: "finger skateboard", w: 16, h: 16, color: "leaf", how: "gift", from: "A PACKAGE", note: "BEING AN ADULT MEANS NO ONE CAN TELL YOU WHAT TO SPEND YOUR MONEY ON." },
  { id: "trinket-goose-egg", name: "PAINTED GOOSE EGG", kind: "trinket", sprite: "trinket-goose-egg", taskName: "painted goose egg", w: 16, h: 16, color: "paper", how: "gift", from: "A PACKAGE", note: "SOMEONE PATIENT PAINTED IT. NOTHING IS HATCHING." },
  { id: "trinket-worry-doll", name: "WORRY DOLL", kind: "trinket", sprite: "trinket-worry-doll", taskName: "worry doll", w: 16, h: 16, color: "brick", how: "gift", from: "A PACKAGE", note: "A LITTLE DOLL FOR BIG WORRIES." },
  { id: "trinket-raccoon-can", name: "RACCOON IN A CAN", kind: "trinket", sprite: "trinket-raccoon-can", taskName: "raccoon in a can", w: 16, h: 16, color: "dusk", how: "gift", from: "A PACKAGE", note: "THIS GUY ALWAYS WANTS SOMETHING FROM YOU." },
  { id: "instrument-harmonica", name: "HARMONICA", kind: "instrument", sprite: "instrument-harmonica", taskName: "harmonica", w: 16, h: 16, color: "dusk", how: "gift", from: "A PACKAGE", note: "YOU DON'T HAVE TO PLAY WELL TO SOUND GOOD." },
  { id: "instrument-kalimba", name: "KALIMBA", kind: "instrument", sprite: "instrument-kalimba", taskName: "kalimba", w: 16, h: 16, color: "butter", how: "gift", from: "A PACKAGE", note: "EVERY TINE IS A NICE NOTE. IT IS HARD TO PLAY WRONG." },
  { id: "instrument-jaw-harp", name: "JAW HARP", kind: "instrument", sprite: "instrument-jaw-harp", taskName: "jaw harp", w: 16, h: 16, color: "dusk", how: "gift", from: "A PACKAGE", note: "A SPRING IN A FRAME. THE SOUND IS A SMALL BOING." },
  { id: "trinket-alebrije-cat", name: "ALEBRIJE CAT", kind: "trinket", sprite: "trinket-alebrije-cat", taskName: "alebrije cat", w: 16, h: 16, color: "tangerine", how: "gift", from: "A PACKAGE", note: "IT LOOKS LIKE IT'S UP TO SOME MISCHIEF." },
  // Coffee gear (issue 168): equal pay, only the picture and the task's name follow the apparatus. The table takes the first three, the stove the rest.
  { id: "coffee-french-press", name: "FRENCH PRESS", kind: "coffee", sprite: "coffee-french-press", taskName: "french press", slots: ["coffee-table"], w: 16, h: 16, color: "paper", how: "gift", from: "A PACKAGE", note: "YOU PRESS IT SLOWLY, LIKE SOMEONE WITH NOTHING SCHEDULED." },
  { id: "coffee-drip-machine", name: "DRIP MACHINE", kind: "coffee", sprite: "coffee-drip-machine", taskName: "drip", slots: ["coffee-table"], w: 16, h: 16, color: "paper", how: "gift", from: "A PACKAGE", note: "IT DOES THE WAITING FOR YOU. YOU WAIT ANYWAY." },
  { id: "coffee-pod-machine", name: "POD MACHINE", kind: "coffee", sprite: "coffee-pod-machine", taskName: "pod", slots: ["coffee-table"], w: 16, h: 16, color: "paper", how: "gift", from: "A PACKAGE", note: "EVERY CUP COMES IN A LITTLE CAPSULE. THE CAPSULES ADD UP." },
  { id: "coffee-percolator", name: "PERCOLATOR", kind: "coffee", sprite: "coffee-percolator", taskName: "percolator", slots: ["coffee-stove"], w: 16, h: 16, color: "dusk", how: "gift", from: "A PACKAGE", note: "IT BUBBLES IN THE LITTLE GLASS KNOB. WATCHING IS THE POINT." },
  { id: "coffee-moka-pot", name: "MOKA POT", kind: "coffee", sprite: "coffee-moka-pot", taskName: "moka", slots: ["coffee-stove"], w: 16, h: 16, color: "mist", how: "gift", from: "A PACKAGE", note: "IT SPUTTERS WHEN IT'S DONE. YOU HAVE LEARNED TO TRUST THE SPUTTER." },
  { id: "coffee-briki", name: "BRIKI", kind: "coffee", sprite: "coffee-briki", taskName: "briki", slots: ["coffee-stove"], w: 16, h: 16, color: "tangerine", how: "gift", from: "A PACKAGE", note: "A TINY POT WITH A LONG HANDLE. THE FOAM IS NOT OPTIONAL." },
];

// Replacement furniture (issue 172), kept apart from the checkpoint gifts: none has a checkpoint, they come through the random-encounter pool.
export const FURNITURE_ITEMS: DecorItem[] = [
  // Record stands (issue 172, Marc's pick: keep them all). Replacement furniture for the `furniture-record-stand` slot; no checkpoint, they come through the random-encounter pool (issue 163, `line-furniture`). The old stand stays the owned default.
  { id: "furniture-record-stand-crate", name: "RECORD CRATE", kind: "furniture", sprite: "record-stand-crate", w: 16, h: 16, color: "paper", how: "gift", from: "A PACKAGE", note: "RECORDS LIVE IN IT. THE CRATE HAS NEVER ASKED WHY.", slots: ["furniture-record-stand"] },
  { id: "furniture-record-stand-wire", name: "WIRE RECORD RACK", kind: "furniture", sprite: "record-stand-wire", w: 16, h: 16, color: "mist", how: "gift", from: "A PACKAGE", note: "YOU CAN SEE RIGHT THROUGH IT. THE RECORDS HAVE NOTHING TO HIDE.", slots: ["furniture-record-stand"] },
  { id: "furniture-record-stand-cabinet", name: "RECORD CABINET", kind: "furniture", sprite: "record-stand-cabinet", w: 16, h: 16, color: "butter", how: "gift", from: "A PACKAGE", note: "A PROPER HOME FOR THE RECORDS. THE KNOBS ARE JUST FOR LOOKS.", slots: ["furniture-record-stand"] },
  { id: "furniture-record-stand-lidded", name: "LIDDED RECORD CABINET", kind: "furniture", sprite: "record-stand-lidded", w: 16, h: 16, color: "dusk", how: "gift", from: "A PACKAGE", note: "THE LID KEEPS THE DUST OUT. THE DUST HAS NOTICED.", slots: ["furniture-record-stand"] },
  { id: "furniture-record-stand-suitcase-pink", name: "PINK SUITCASE PLAYER", kind: "furniture", sprite: "record-stand-suitcase-pink", w: 16, h: 16, color: "brick", how: "gift", from: "A PACKAGE", note: "PORTABLE, IN THEORY. THE ROOM IS ITS WHOLE TRIP.", slots: ["furniture-record-stand"] },
  { id: "furniture-record-stand-suitcase-teal", name: "TEAL SUITCASE PLAYER", kind: "furniture", sprite: "record-stand-suitcase-teal", w: 16, h: 16, color: "mist", how: "gift", from: "A PACKAGE", note: "IT KEEPS A RECORD HANDY FOR A PARTY. THERE IS NO PARTY.", slots: ["furniture-record-stand"] },
  // Nightstands (issue 192, Marc: all four). Replacement furniture for `furniture-nightstand`; no checkpoint, they come through the furniture shop.
  { id: "furniture-nightstand-crates", name: "CRATE NIGHTSTAND", kind: "furniture", sprite: "nightstand-crates", w: 48, h: 16, color: "paper", how: "gift", from: "A PACKAGE", note: "TWO CRATES AND A PLANK. THE PLANK DOES MOST OF THE WORK.", slots: ["furniture-nightstand"] },
  { id: "furniture-nightstand-midcentury", name: "TEAL NIGHTSTAND", kind: "furniture", sprite: "nightstand-midcentury", w: 48, h: 16, color: "mist", how: "gift", from: "A PACKAGE", note: "THE LEGS ARE SLIM ON PURPOSE. THE DRAWERS ARE NOT.", slots: ["furniture-nightstand"] },
  { id: "furniture-nightstand-cane", name: "CANE NIGHTSTAND", kind: "furniture", sprite: "nightstand-cane", w: 48, h: 16, color: "butter", how: "gift", from: "A PACKAGE", note: "THE WEAVE IS FOR LOOKING AT. THE DOORS STILL OPEN.", slots: ["furniture-nightstand"] },
  { id: "furniture-nightstand-trunk", name: "TRUNK NIGHTSTAND", kind: "furniture", sprite: "nightstand-trunk", w: 48, h: 16, color: "dusk", how: "gift", from: "A PACKAGE", note: "IT HAS BEEN SOMEWHERE. IT WILL NOT SAY WHERE.", slots: ["furniture-nightstand"] },
  // Desks (issue 192, Marc: all four). Each keeps the laptop where it is, both corners bare and the knee space open; the typing pose no longer carries a desk edge.
  { id: "furniture-desk-white", name: "WHITE DESK", kind: "furniture", sprite: "desk-white", w: 64, h: 32, color: "paper", how: "gift", from: "A PACKAGE", note: "IT IS SO CLEAN. GIVE IT A WEEK.", slots: ["furniture-desk"] },
  { id: "furniture-desk-walnut", name: "WALNUT DESK", kind: "furniture", sprite: "desk-walnut", w: 64, h: 32, color: "slate", how: "gift", from: "A PACKAGE", note: "DARK, HEAVY AND SERIOUS. THE LAPTOP FEELS UNDERDRESSED.", slots: ["furniture-desk"] },
  { id: "furniture-desk-teal", name: "TEAL DESK", kind: "furniture", sprite: "desk-teal", w: 64, h: 32, color: "mist", how: "gift", from: "A PACKAGE", note: "THE DRAWER HOLDS ONE GOOD PEN. IT IS NOT THERE FOR YOU.", slots: ["furniture-desk"] },
  { id: "furniture-desk-pine", name: "PINE DESK", kind: "furniture", sprite: "desk-pine", w: 64, h: 32, color: "butter", how: "gift", from: "A PACKAGE", note: "YOU CAN COUNT THE PLANKS. SOMEONE SANDED EACH ONE.", slots: ["furniture-desk"] },
  // Sofas (issue 192, Marc picked fourteen from the swatch sheet: A4, A9, B1, B2, B3, B12, B14, C5, C6, C10, D1, D3, D11 and E4). Each is the swatch promoted unchanged at 96x32.
  { id: "furniture-sofa-fern-velvet", name: "FERN VELVET SOFA", kind: "furniture", sprite: "sofa-fern-velvet", w: 96, h: 32, color: "leaf", how: "gift", from: "A PACKAGE", note: "IT IS THE COLOUR OF A HOUSEPLANT. THE HOUSEPLANTS ARE UNBOTHERED.", slots: ["furniture-sofa"] },
  { id: "furniture-sofa-plaid-velvet", name: "PLAID VELVET SOFA", kind: "furniture", sprite: "sofa-plaid-velvet", w: 96, h: 32, color: "brick", how: "gift", from: "A PACKAGE", note: "THE PLAID MATCHES NOTHING. IT DOES NOT TRY TO.", slots: ["furniture-sofa"] },
  { id: "furniture-sofa-chesterfield-blue", name: "DUSK BLUE CHESTERFIELD", kind: "furniture", sprite: "sofa-chesterfield-blue", w: 96, h: 32, color: "dusk", how: "gift", from: "A PACKAGE", note: "BUTTONED AND SERIOUS. IT SITS UP STRAIGHT FOR YOU.", slots: ["furniture-sofa"] },
  { id: "furniture-sofa-chesterfield-plum", name: "PLUM CHESTERFIELD", kind: "furniture", sprite: "sofa-chesterfield-plum", w: 96, h: 32, color: "dusk", how: "gift", from: "A PACKAGE", note: "A DEEP PLUM, WITH BUTTONS. IT FEELS LIKE A GOOD DECISION.", slots: ["furniture-sofa"] },
  { id: "furniture-sofa-chesterfield-brick", name: "BRICK CHESTERFIELD", kind: "furniture", sprite: "sofa-chesterfield-brick", w: 96, h: 32, color: "brick", how: "gift", from: "A PACKAGE", note: "BRICK RED AND BUTTONED. BOLD, AND STILL SOMEHOW PRACTICAL.", slots: ["furniture-sofa"] },
  { id: "furniture-sofa-chesterfield-cord", name: "CORDUROY CHESTERFIELD", kind: "furniture", sprite: "sofa-chesterfield-cord", w: 96, h: 32, color: "butter", how: "gift", from: "A PACKAGE", note: "THE RIBS ARE SOFT. THE BUTTONS ARE SERIOUS. IT WORKS.", slots: ["furniture-sofa"] },
  { id: "furniture-sofa-chesterfield-piped", name: "TEAL-PIPED CHESTERFIELD", kind: "furniture", sprite: "sofa-chesterfield-piped", w: 96, h: 32, color: "dusk", how: "gift", from: "A PACKAGE", note: "DUSK BLUE WITH A THIN TEAL LINE. IT ALMOST MATCHES THE DESK.", slots: ["furniture-sofa"] },
  { id: "furniture-sofa-linen-slate", name: "SLATE LINEN SOFA", kind: "furniture", sprite: "sofa-linen-slate", w: 96, h: 32, color: "slate", how: "gift", from: "A PACKAGE", note: "IT HIDES A CRUMB WELL. THAT WAS THE WHOLE POINT.", slots: ["furniture-sofa"] },
  { id: "furniture-sofa-linen-putty", name: "PUTTY LINEN SOFA", kind: "furniture", sprite: "sofa-linen-putty", w: 96, h: 32, color: "paper", how: "gift", from: "A PACKAGE", note: "IT GOES WITH EVERYTHING AND SAYS NOTHING.", slots: ["furniture-sofa"] },
  { id: "furniture-sofa-linen-striped", name: "STRIPED LINEN SOFA", kind: "furniture", sprite: "sofa-linen-striped", w: 96, h: 32, color: "mist", how: "gift", from: "A PACKAGE", note: "CREAM AND BLUE STRIPES. IT LOOKS LIKE IT HAS A SCHEDULE.", slots: ["furniture-sofa"] },
  { id: "furniture-sofa-daybed-blue", name: "BLUE DAYBED", kind: "furniture", sprite: "sofa-daybed-blue", w: 96, h: 32, color: "dusk", how: "gift", from: "A PACKAGE", note: "ONE LONG BLUE CUSHION. A NAP IS ALLOWED.", slots: ["furniture-sofa"] },
  { id: "furniture-sofa-daybed-brick", name: "BRICK DAYBED", kind: "furniture", sprite: "sofa-daybed-brick", w: 96, h: 32, color: "brick", how: "gift", from: "A PACKAGE", note: "ONE LONG RED CUSHION. IT HAS NO OPINION ABOUT NAPS.", slots: ["furniture-sofa"] },
  { id: "furniture-sofa-daybed-floral", name: "FLORAL DAYBED", kind: "furniture", sprite: "sofa-daybed-floral", w: 96, h: 32, color: "paper", how: "gift", from: "A PACKAGE", note: "SMALL FLOWERS ON A LONG CUSHION. YOU DID NOT PICK THEM.", slots: ["furniture-sofa"] },
  { id: "furniture-sofa-analyst-slate", name: "SLATE ANALYST'S COUCH", kind: "furniture", sprite: "sofa-analyst-slate", w: 96, h: 32, color: "slate", how: "gift", from: "A PACKAGE", note: "LIE BACK AND TELL IT EVERYTHING. IT TAKES NO NOTES.", slots: ["furniture-sofa"] },
  // Bookshelves (issue 192, Marc picked all four): the top stays bare for the three pot props and the books and band are kept.
  { id: "furniture-bookshelf-white", name: "WHITE BOOKSHELF", kind: "furniture", sprite: "bookshelf-white", w: 16, h: 64, color: "paper", how: "gift", from: "A PACKAGE", note: "WHITE AND SQUARE. THE BOOKS LOOK MORE SERIOUS ON IT.", slots: ["furniture-bookshelf"] },
  { id: "furniture-bookshelf-walnut", name: "WALNUT BOOKSHELF", kind: "furniture", sprite: "bookshelf-walnut", w: 16, h: 64, color: "slate", how: "gift", from: "A PACKAGE", note: "DARK WOOD AND DEEP CUBBIES. THE BOOKS APPRECIATE THE QUIET.", slots: ["furniture-bookshelf"] },
  { id: "furniture-bookshelf-frame", name: "FRAMED BOOKSHELF", kind: "furniture", sprite: "bookshelf-frame", w: 16, h: 64, color: "ink", how: "gift", from: "A PACKAGE", note: "BLACK METAL AND A WOOD TOP. A SHELF THAT MEANS BUSINESS.", slots: ["furniture-bookshelf"] },
  { id: "furniture-bookshelf-dusk", name: "DUSK BLUE BOOKSHELF", kind: "furniture", sprite: "bookshelf-dusk", w: 16, h: 64, color: "dusk", how: "gift", from: "A PACKAGE", note: "DUSK BLUE, SO THE PLANT STANDS OUT. THE PLANT KNOWS IT.", slots: ["furniture-bookshelf"] },
];

// TEST items (issue 062 stage 2): borrowed sprites, so the swap can be tried and
// reviewed before gifts and finds (stage 3) or new art (stage 4) exist. They are
// not owned by anyone; `?own=test` in the dev server gives them all. Every id
// starts with "-test-" and every name with "TEST" so they cannot be mistaken
// for real items. Stage 4 deletes this list.
export const TEST_ITEMS: DecorItem[] = [
  { id: "art-test-desk", name: "TEST GOLD ABSTRACT", kind: "art", sprite: "painting-desk", w: 32, h: 16, color: "paper", tags: ["test"] },
  { id: "art-test-barn", name: "TEST BARN DRAWING", kind: "art", sprite: "painting", w: 32, h: 16, color: "paper", tags: ["test"] },
  { id: "plant-test-grown", name: "TEST GROWN PLANT", kind: "plant", plantKind: "house", sprite: "plant-3", family: "plant-test", w: 16, h: 16, color: "leaf", tags: ["test"] },
  // The bare stool gives no light; the same stool with a small lamp on it does (issue 069).
  { id: "lamp-test-stool", name: "TEST STOOL", kind: "lamp", sprite: "stool", w: 16, h: 16, color: "butter", tags: ["test"] },
  { id: "lamp-test-stool-lamp", name: "TEST STOOL AND LAMP", kind: "lamp", sprite: "stool-lamp", w: 16, h: 16, color: "butter", tags: ["test"], glow: { radius: 24, alpha: 0.2 } },
];

// A placeholder for the slot, not obtainable (issue 172): it only lets the swap be tried; it borrows the stool's sprite. Marc picks the real stand later.
TEST_ITEMS.push({ id: "furniture-test-stand", name: "TEST RECORD STAND", kind: "furniture", sprite: "stool", w: 16, h: 16, color: "butter", tags: ["test"], slots: ["furniture-record-stand"] });

// Placeholders for the four pieces of issue 192, not obtainable: they borrow other sprites of the same size so each swap can be tried in tests and with `?own=test` in the dev server. Marc picks the real designs from the options page first.
TEST_ITEMS.push(
  { id: "furniture-test-nightstand", name: "TEST NIGHTSTAND", kind: "furniture", sprite: "painting-wide", w: 48, h: 16, color: "butter", tags: ["test"], slots: ["furniture-nightstand"] },
  { id: "furniture-test-desk", name: "TEST DESK", kind: "furniture", sprite: "table", w: 64, h: 32, color: "butter", tags: ["test"], slots: ["furniture-desk"] },
  { id: "furniture-test-sofa", name: "TEST SOFA", kind: "furniture", sprite: "sp-sofa-back", w: 96, h: 32, color: "butter", tags: ["test"], slots: ["furniture-sofa"] },
  { id: "furniture-test-bookshelf", name: "TEST BOOKSHELF", kind: "furniture", sprite: "view-bookshelf", w: 16, h: 64, color: "butter", tags: ["test"], slots: ["furniture-bookshelf"] },
);

export const isTestItem = (item: DecorItem): boolean => item.tags?.includes("test") === true;

export interface DecorData {
  slots: readonly DecorSlot[];
  items: readonly DecorItem[];
  families: Readonly<Record<string, FamilyRules>>;
}

// Nine more alebrijes (issue 201, Marc's picks from the issue 198 drafts), kept apart from the checkpoint gifts: none has a gift day, they come
// through the random-encounter pool (the Odds and Ends Shop, `line-trinkets`). Like the owl and the cat they fit the desk's trinket slot.
export const ALEBRIJE_ITEMS: DecorItem[] = [
  { id: "trinket-alebrije-dog", name: "ALEBRIJE DOG", kind: "trinket", sprite: "trinket-alebrije-dog", taskName: "alebrije dog", w: 16, h: 16, color: "tangerine", how: "gift", from: "A PACKAGE", note: "IT BOWS TO INVITE YOU. IT HAS BEEN BOWING SINCE MORNING." },
  { id: "trinket-alebrije-peacock", name: "ALEBRIJE PEACOCK", kind: "trinket", sprite: "trinket-alebrije-peacock", taskName: "alebrije peacock", w: 16, h: 16, color: "dusk", how: "gift", from: "A PACKAGE", note: "ITS TAIL IS COVERED IN EYES. IT HAS SEEN YOU PUT OFF THE DISHES." },
  { id: "trinket-alebrije-goat", name: "ALEBRIJE GOAT", kind: "trinket", sprite: "trinket-alebrije-goat", taskName: "alebrije goat", w: 16, h: 16, color: "tangerine", how: "gift", from: "A PACKAGE", note: "PART GOAT, PART FISH. IT CANNOT DECIDE WHETHER TO CLIMB OR SWIM." },
  { id: "trinket-alebrije-bat-dragon", name: "BAT DRAGON", kind: "trinket", sprite: "trinket-alebrije-bat-dragon", taskName: "bat dragon", w: 16, h: 16, color: "dusk", how: "gift", from: "A PACKAGE", note: "IT SPREADS ITS WINGS TO LOOK BIGGER. IT WORKS." },
  { id: "trinket-alebrije-lion", name: "ALEBRIJE LION", kind: "trinket", sprite: "trinket-alebrije-lion", taskName: "alebrije lion", w: 16, h: 16, color: "butter", how: "gift", from: "A PACKAGE", note: "A LION WITH BUTTERFLY WINGS. IT STEPS LIGHTLY OUT OF POLITENESS." },
  { id: "trinket-alebrije-rabbit-leaf", name: "LEAF RABBIT", kind: "trinket", sprite: "trinket-alebrije-rabbit-leaf", taskName: "leaf rabbit", w: 16, h: 16, color: "leaf", how: "gift", from: "A PACKAGE", note: "ITS EARS ARE LEAVES. IT HEARS YOU WATERING THE PLANTS." },
  { id: "trinket-alebrije-rabbit-antler", name: "JACKALOPE", kind: "trinket", sprite: "trinket-alebrije-rabbit-antler", taskName: "jackalope", w: 16, h: 16, color: "tangerine", how: "gift", from: "A PACKAGE", note: "A RABBIT WITH ANTLERS, MID-LEAP. YOU SAW NOTHING UNUSUAL." },
  { id: "trinket-alebrije-frog-turtle", name: "FROG TURTLE", kind: "trinket", sprite: "trinket-alebrije-frog-turtle", taskName: "frog turtle", w: 16, h: 16, color: "leaf", how: "gift", from: "A PACKAGE", note: "IT CARRIES A GARDEN. THE GARDEN IS NOT CONSULTED." },
  { id: "trinket-alebrije-rooster-lizard", name: "ROOSTER LIZARD", kind: "trinket", sprite: "trinket-alebrije-rooster-lizard", taskName: "rooster lizard", w: 16, h: 16, color: "leaf", how: "gift", from: "A PACKAGE", note: "IT SAW YOU. IT PRETENDED NOT TO." },
];

// Four more alebrijes (issue 204, the polished round 2 picks): two sleepers curled up, a sleeping snake and a howling wolf. No gift day either.
export const SLEEPER_ALEBRIJE_ITEMS: DecorItem[] = [
  { id: "trinket-alebrije-dragon-cat", name: "DRAGON CAT", kind: "trinket", sprite: "trinket-alebrije-dragon-cat", taskName: "dragon cat", w: 16, h: 16, color: "leaf", how: "gift", from: "A PACKAGE", note: "SHE SLEEPS CURLED AROUND HER TAIL TO KEEP THE FIRE IN." },
  { id: "trinket-alebrije-coil-dragon", name: "COIL DRAGON", kind: "trinket", sprite: "trinket-alebrije-coil-dragon", taskName: "coil dragon", w: 16, h: 16, color: "leaf", how: "gift", from: "A PACKAGE", note: "ASLEEP IN THREE RINGS. HE HAS NEVER BEEN IN A HURRY, EVEN AWAKE." },
  { id: "trinket-alebrije-spiral-snake", name: "SPIRAL SNAKE", kind: "trinket", sprite: "trinket-alebrije-spiral-snake", taskName: "spiral snake", w: 16, h: 16, color: "tangerine", how: "gift", from: "A PACKAGE", note: "SHE FELL ASLEEP COILING. NOBODY HAS ASKED WHY SHE STARTED." },
  { id: "trinket-alebrije-xolo-wolf", name: "XOLO WOLF", kind: "trinket", sprite: "trinket-alebrije-xolo-wolf", taskName: "xolo wolf", w: 16, h: 16, color: "dusk", how: "gift", from: "A PACKAGE", note: "HOWLING AT THE MOON. THE MOON HAS NOT ONCE ANSWERED." },
];

// The first living item (issue 215, docs/npcs-research.md): a goldfish in a small bowl on the desk's trinket slot. It fits the trinket box (10x8, the foot
// on row 12); the fish (3x2) swims inside the glass on a slow seeded wander of game time and drifts to the bottom from 22 to 7. No needs: nothing to feed.
// It has no gift day: it comes through the Odds and Ends Shop (the trinket pool). Cell coordinates: the bowl is cols 3 to 12, rows 5 to 12; the water
// is cols 5 to 10 (cols 4 to 11 in the middle rows), rows 6 to 10; the fish's top left stays in x 5 to 8, y 6 to 9.
export const GOLDFISH_ITEMS: DecorItem[] = [
  {
    id: "trinket-goldfish-bowl", name: "GOLDFISH BOWL", kind: "trinket", sprite: "trinket-goldfish-bowl", taskName: "goldfish bowl", w: 16, h: 16, color: "tangerine", how: "gift", from: "A PACKAGE",
    note: "ONE FISH, NO OPINIONS. IT HAS SEEN THIS CORNER OF THE DESK BEFORE.",
    swimmer: {
      under: "trinket-goldfish-bowl-empty", sheet: "trinket-goldfish-fish", frame: { w: 3, h: 2 }, right: { x: 0, y: 0 }, left: { x: 0, y: 3 }, step: 4, bubble: { x: 12, y: 0 },
      swim: { x0: 5, y0: 6, x1: 8, y1: 9 }, still: { x: 6, y: 8 }, seed: 215, rest: { from: 22, to: 7 },
    },
  },
];

// Four low plants for the bowl (issue 188, stage B of docs/plant-pots-design.md): still items of `plantKind: "low"`, so only the `pot-bowl` slot takes
// them. Like the alebrijes they have no gift day: they come through the random-encounter pool (the plant shop, `line-plants`) in the ladder's order.
// Still for now: they use none of the plant care variables; a later stage (issue 190) may make them live, very slow and never punished.
export const LOW_PLANT_ITEMS: DecorItem[] = [
  { id: "plant-moss", name: "MOSS POT", kind: "plant", plantKind: "low", sprite: "plant-moss", misted: "plant-moss-misted", w: 16, h: 16, color: "leaf", taskName: "moss", how: "gift", from: "A PACKAGE", note: "A GREEN HILL WITH ONE MUSHROOM. IT ASKS FOR NOTHING AND GETS IT." },
  { id: "plant-succulent", name: "SUCCULENT", kind: "plant", plantKind: "low", sprite: "plant-succulent", misted: "plant-succulent-misted", w: 16, h: 16, color: "leaf", taskName: "succulent", how: "gift", from: "A PACKAGE", note: "IT SAVES WATER FOR A RAINY DAY. THE DAY IS NOT SCHEDULED." },
  { id: "plant-cactus", name: "CACTUS", kind: "plant", plantKind: "low", sprite: "plant-cactus", misted: "plant-cactus-misted", w: 16, h: 16, color: "leaf", taskName: "cactus", how: "gift", from: "A PACKAGE", note: "ONE FLOWER AND A HARD LIMIT ON HUGS. YOU RESPECT BOTH." },
  { id: "plant-bonsai", name: "SMALL BONSAI", kind: "plant", plantKind: "low", sprite: "plant-bonsai", misted: "plant-bonsai-misted", w: 16, h: 16, color: "leaf", needs: { skill: "botany", level: BOTANY_SKILL.unlocks.bonsai, reason: `TOO FUSSY UNTIL BOTANY ${BOTANY_SKILL.unlocks.bonsai}` }, taskName: "bonsai", how: "gift", from: "A PACKAGE", note: "A TREE THAT AGREED TO FIT. IT STILL THINKS ABOUT THE FOREST." },
];

// Three small trees for the floor nook (issue 189): still items of `plantKind: "tree"`, so only `tree-floor` takes them; no care variable,
// no gift day (the pool and the ladder pace them).
export const TREE_ITEMS: DecorItem[] = [
  { id: "plant-tree-palm", name: "POTTED PALM", kind: "plant", plantKind: "tree", sprite: "plant-tree-palm", w: 16, h: 16, color: "leaf", how: "gift", from: "A PACKAGE", note: "IT FANS ITSELF IN THE NOOK. THE NOOK APPROVES." },
  { id: "plant-tree-rubber", name: "RUBBER PLANT", kind: "plant", plantKind: "tree", sprite: "plant-tree-rubber", w: 16, h: 16, color: "slate", how: "gift", from: "A PACKAGE", note: "SHINY AND SURE OF ITSELF. IT HAS NEVER ONCE BOUNCED." },
  { id: "plant-tree-fig", name: "FIDDLE-LEAF FIG", kind: "plant", plantKind: "tree", sprite: "plant-tree-fig", w: 16, h: 16, color: "leaf", how: "gift", from: "A PACKAGE", note: "IT DROPS A LEAF IF YOU LOOK AT IT WRONG. YOU LOOK AT IT RIGHT." },
];

// Four cuttings for the window sills (issue 236, stage B of docs/window-sill-design.md): one fixed item per houseplant, drawn with that plant's
// first look (stage 0, 16x16: a cutting starts small, issue 237), so there is no new art. Ephemeral: you hold one only while you have it, it is never sold or on the ladder,
// and replacing it (or choosing NOTHING for its place) makes it go. No source yet; the botany task (issue 237) will give one, and `?own=` holds one.
export const CUTTING_ITEMS: DecorItem[] = [
  { id: "plant-snake-cutting", cuttingOf: "plant-snake", name: "SNAKE CUTTING", kind: "plant", plantKind: "window", ephemeral: true, sprite: "plant-0", taskName: "snake cutting", w: 16, h: 16, color: "leaf", how: "cutting", from: "A CUTTING", note: "A SMALL ONE OF THE SNAKE PLANT. IT STANDS UP BY ITSELF." },
  { id: "plant-pothos-cutting", cuttingOf: "plant-pothos", name: "POTHOS CUTTING", kind: "plant", plantKind: "window", ephemeral: true, sprite: "pothos-0", taskName: "pothos cutting", w: 16, h: 16, color: "leaf", how: "cutting", from: "A CUTTING", note: "A BIT OF POTHOS IN A TINY POT. IT HAS NOT NOTICED THE MOVE." },
  { id: "plant-monstera-cutting", cuttingOf: "plant-monstera", name: "MONSTERA CUTTING", kind: "plant", plantKind: "window", ephemeral: true, sprite: "monstera-0", taskName: "monstera cutting", w: 16, h: 16, color: "leaf", how: "cutting", from: "A CUTTING", note: "A YOUNG MONSTERA. THE HOLES ARE STILL ON ORDER." },
  { id: "plant-spider-cutting", cuttingOf: "plant-spider", name: "SPIDER CUTTING", kind: "plant", plantKind: "window", ephemeral: true, sprite: "spider-0", taskName: "spider cutting", w: 16, h: 16, color: "leaf", how: "cutting", from: "A CUTTING", note: "THE SMALLER ONE THAT NOBODY ASKED FOR. NOW IT HAS A POT." },
];

export const DECOR_DATA: DecorData = { slots: DECOR_SLOTS, items: [...DECOR_ITEMS, ...GIFT_ITEMS, ...FURNITURE_ITEMS, ...ALEBRIJE_ITEMS, ...SLEEPER_ALEBRIJE_ITEMS, ...GOLDFISH_ITEMS, ...CUTTING_ITEMS, ...LOW_PLANT_ITEMS, ...TREE_ITEMS, ...TEST_ITEMS], families: FAMILIES };

// Every sprite name an item can ask for, so they are loaded before the first frame.
export function itemSprites(item: DecorItem, families: DecorData["families"] = FAMILIES): string[] {
  const rules = item.family ? families[item.family] : undefined;
  if (!item.family || !rules) return item.swimmer ? [item.sprite, item.swimmer.under, item.swimmer.sheet] : item.misted ? [item.sprite, item.misted] : [item.sprite];
  const names = new Set<string>();
  for (let i = 0; i < rules.stages; i++) names.add(`${item.family}-${i}`);
  if (rules.droops) names.add(`${item.family}-wilted`);
  for (const stage of Object.keys(rules.overhang ?? {})) if (rules.droops) names.add(`${item.family}-wilted-${stage}`);
  if (rules.stages === 0) names.add(item.sprite);
  return [...names];
}

// The wander of a flickering glow at `hours` of game time, as multipliers near 1:
// `alpha` within 1 plus or minus `flicker.alpha`, `radius` within 1 plus or minus
// `flicker.radius`. Pure: the same seed and time always give the same numbers.
// It is a sum of three sine waves (periods of about 0.4, 0.7 and 1.3 seconds of
// play, since a game hour is 30 seconds) with phases and slight speeds taken from
// the seed, read in steps of 1/12 of a second so it ticks like a small sprite
// animation instead of sliding. Each step is a fraction of the range, so it is
// lively but never a strobe.
export function flickerAt(flicker: GlowFlicker, hours: number): { alpha: number; radius: number } {
  const step = 1 / 360; // game hours in 1/12 of a second
  hours = Math.floor(hours / step) * step;
  const wave = (k: number, period: number, t: number) => {
    const phase = (((flicker.seed * 2654435761 + k * 40503) >>> 0) % 6283) / 1000;
    const speed = 1 + ((((flicker.seed + k) * 2246822519) >>> 0) % 1000) / 10000;
    return Math.sin((t / period) * Math.PI * 2 * speed + phase);
  };
  const a = (wave(1, 0.0133, hours) + wave(2, 0.0233, hours) + wave(3, 0.0433, hours)) / 3;
  const r = (wave(4, 0.0167, hours) + wave(5, 0.0267, hours) + wave(6, 0.05, hours)) / 3;
  return { alpha: 1 + flicker.alpha * a, radius: 1 + flicker.radius * r };
}

// Where a new cutting goes, first free first (issue 237): the lower sill, then the upper. When both are full it stays in your things.
export const CUTTING_PLACES = ["sill-window-lower", "sill-window-upper"];
