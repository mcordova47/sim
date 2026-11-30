import { ENCOUNTERS } from "./config";

// The ladder (issue 183, docs/random-encounters.md section 16): every real decor item a random ad can sell, in the
// order the encounters hand them out. The window is the next few items along the ladder that you do not own yet,
// so only a handful are ever in play. It is data, for Marc to reorder: move a line to move an item.
//
// The order is woven (issue 255), not the old gift-day order (gifts are monthly occasions now, occasions.ts, and
// do not read this list). The window is the next 5 items you lack, so the kinds are spread out along the whole list:
// no kind runs more than 2 in a row today (a test allows 3), each kind is laid at evenly spaced places from near the
// start to near the end, so none is used up early. Within a kind the small, easy things come first and the big or
// special ones (the famous paintings, the sofas, the dramatic furniture, the big rugs) later. Items that are not
// gifts and the old gifts are mixed freely, and Marc's alternate hoodies (outfit-casual-hoodie-blue, -green, -pink)
// are outfits like the others, each separated from its siblings by other kinds. To change it: move a line, then
// run encounter-ladder.test.ts, which checks the spread. An item that is missing from this list is not lost: it is
// placed at the very end, and a test fails loudly until someone puts it here (encounter-ladder.test.ts), so a new
// item is never forgotten. Empty pots, vases and bowls (the `empty` flag, issue 182) are never obtainable and never
// in the ladder.
//
// Difficulty (issue 183 d6): the second word of a line, how often buying it falls through after you choose to
// buy: "easy" about 1 try in 10, "normal" (the default, left out) about 1 in 5, "hard" about 2 in 5. The numbers
// are `ENCOUNTERS.failure.chance`. Big or special things are hard, common small things are easy.
export type Tier = "easy" | "normal" | "hard";
export type LadderEntry = readonly [id: string, tier?: Tier];

export const LADDER: readonly LadderEntry[] = [
  ["art-concert-poster", "easy"],
  ["lamp-warm", "easy"],
  ["plant-dried", "easy"],
  ["trinket-finger-skateboard", "easy"],
  ["outfit-casual", "easy"],
  ["trinket-alebrije-frog-turtle", "easy"],
  ["plant-pothos", "easy"],
  ["instrument-harmonica", "easy"],
  ["coffee-french-press", "easy"],
  ["art-robin"],
  ["rug-striped"],
  ["trinket-telescope"],
  ["outfit-pajamas", "easy"],
  ["furniture-record-stand-crate", "easy"],
  ["plant-spider", "easy"],
  ["trinket-goose-egg"],
  ["furniture-record-stand-wire", "easy"],
  ["outfit-casual-hoodie", "easy"],
  ["furniture-record-stand-cabinet"],
  ["rug-bed-field"],
  ["trinket-worry-doll"],
  ["furniture-record-stand-lidded"],
  ["plant-succulent", "easy"],
  ["art-snow-wagon"],
  ["outfit-out"],
  ["furniture-nightstand-crates", "easy"],
  ["trinket-alebrije-spiral-snake", "easy"],
  ["coffee-drip-machine"],
  ["furniture-desk-white", "easy"],
  ["plant-cactus", "easy"],
  ["rug-shag"],
  ["furniture-nightstand-midcentury"],
  ["trinket-raccoon-can"],
  ["outfit-casual-cardigan"],
  ["furniture-desk-walnut"],
  ["art-serenity-now"],
  ["trinket-alebrije-dog"],
  ["furniture-nightstand-cane"],
  ["plant-pampas"],
  ["outfit-casual-hoodie-blue", "easy"],
  ["furniture-desk-teal"],
  ["rug-bed-braid"],
  ["trinket-alebrije-rooster-lizard"],
  ["furniture-record-stand-suitcase-pink", "hard"],
  ["coffee-pod-machine"],
  ["furniture-record-stand-suitcase-teal", "hard"],
  ["outfit-casual-hoodie-green", "easy"],
  ["plant-monstera"],
  ["trinket-alebrije-goat"],
  ["lamp-candle", "easy"],
  ["art-canoes"],
  ["furniture-bookshelf-white", "easy"],
  ["rug-bed-geometric"],
  ["furniture-bookshelf-walnut"],
  ["trinket-alebrije-rabbit-leaf"],
  ["outfit-casual-denim-jacket"],
  ["instrument-jaw-harp"],
  ["plant-lavender"],
  ["furniture-bookshelf-dusk"],
  ["trinket-alebrije", "hard"],
  ["furniture-nightstand-trunk", "hard"],
  ["outfit-casual-hoodie-pink", "easy"],
  ["furniture-desk-pine", "hard"],
  ["coffee-percolator"],
  ["art-water-lilies"],
  ["rug-jute"],
  ["trinket-alebrije-coil-dragon"],
  ["plant-eucalyptus"],
  ["furniture-sofa-fern-velvet", "easy"],
  ["furniture-sofa-linen-slate", "easy"],
  ["trinket-alebrije-cat", "hard"],
  ["outfit-out-jacket-scarf"],
  ["furniture-sofa-linen-putty", "easy"],
  ["plant-moss"],
  ["furniture-sofa-chesterfield-blue"],
  ["rug-bed-cotton"],
  ["trinket-goldfish-bowl"],
  ["outfit-out-button-up"],
  ["art-sunflowers"],
  ["furniture-sofa-chesterfield-plum"],
  ["trinket-alebrije-lion", "hard"],
  ["furniture-sofa-chesterfield-brick"],
  ["plant-tree-palm", "easy"],
  ["coffee-moka-pot"],
  ["furniture-sofa-linen-striped"],
  ["outfit-out-blazer"],
  ["rug-kilim", "hard"],
  ["trinket-alebrije-rabbit-antler", "hard"],
  ["furniture-sofa-daybed-blue"],
  ["plant-tree-rubber"],
  ["furniture-sofa-daybed-brick"],
  ["trinket-alebrije-peacock", "hard"],
  ["art-great-wave", "hard"],
  ["outfit-pajamas-striped"],
  ["furniture-bookshelf-frame", "hard"],
  ["furniture-sofa-plaid-velvet", "hard"],
  ["rug-medallion", "hard"],
  ["trinket-alebrije-bat-dragon", "hard"],
  ["plant-bonsai", "hard"],
  ["furniture-sofa-chesterfield-cord", "hard"],
  ["outfit-pajamas-robe"],
  ["coffee-briki"],
  ["trinket-alebrije-dragon-cat", "hard"],
  ["furniture-sofa-chesterfield-piped", "hard"],
  ["lamp-stool-lamp"],
  ["instrument-kalimba", "hard"],
  ["art-starry-night", "hard"],
  ["furniture-sofa-daybed-floral", "hard"],
  ["plant-tree-fig", "hard"],
  ["outfit-out-peacoat", "hard"],
  ["rug-bed-vintage", "hard"],
  ["trinket-alebrije-xolo-wolf", "hard"],
  ["furniture-sofa-analyst-slate", "hard"],
];

const rank = new Map(LADDER.map(([id], i) => [id, i]));
const tiers = new Map(LADDER.map(([id, tier]) => [id, tier ?? "normal"] as const));

// Items in ladder order. An item the ladder does not list goes after all that it does, in the order given.
export function ladderOrder<T extends { id: string }>(items: readonly T[]): T[] {
  const at = (i: T) => rank.get(i.id) ?? Number.MAX_SAFE_INTEGER;
  return items.map((item, i) => ({ item, i })).sort((a, b) => at(a.item) - at(b.item) || a.i - b.i).map((x) => x.item);
}

// The difficulty of an item: its tier, normal for an item the ladder does not list.
export const tierOf = (id: string): Tier => tiers.get(id) ?? "normal";

// The chance that buying this item fails once you choose to buy.
export const failChanceOf = (id: string): number => failChanceOfTier(tierOf(id));
export const failChanceOfTier = (tier: Tier): number => ENCOUNTERS.failure.chance[tier];
