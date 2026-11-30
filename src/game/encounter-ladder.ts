import { ENCOUNTERS } from "./config";

// The ladder (issue 183, docs/random-encounters.md section 16): every real decor item a random ad can sell, in the
// order the encounters hand them out. The window is the next few items along the ladder that you do not own yet,
// so only a handful are ever in play. It is data, for Marc to reorder: move a line to move an item.
//
// It starts from the gift-day order of the checkpoints (delivery-checkpoints.ts), with the items that are not
// gifts (the other rugs and the three more paintings) woven in among their kind's neighbours. An item that is
// missing from this list is not lost: it is placed at the very end, and a test fails loudly until someone puts
// it here (encounter-ladder.test.ts), so a new item is never forgotten. Empty pots, vases and bowls (the `empty`
// flag, issue 182) are never obtainable and never in the ladder.
//
// Difficulty (issue 183 d6): the second word of a line, how often buying it falls through after you choose to
// buy: "easy" about 1 try in 10, "normal" (the default, left out) about 1 in 5, "hard" about 2 in 5. The numbers
// are `ENCOUNTERS.failure.chance`. Big or special things are hard, common small things are easy.
export type Tier = "easy" | "normal" | "hard";
export type LadderEntry = readonly [id: string, tier?: Tier];

export const LADDER: readonly LadderEntry[] = [
  // Paintings, lamps and the first plant, as the first gifts arrive.
  ["art-robin"],
  ["art-concert-poster", "easy"],
  ["lamp-warm", "easy"],
  ["plant-dried", "easy"],
  ["art-snow-wagon"],
  ["lamp-stool-lamp"],
  ["art-serenity-now"],
  ["art-canoes"],
  ["lamp-candle", "easy"],
  ["art-great-wave", "hard"],
  // The shelf plants, with the famous paintings (not gifts) between them.
  ["plant-pothos", "easy"],
  ["art-starry-night", "hard"],
  ["plant-pampas"],
  ["plant-monstera"],
  ["art-water-lilies"],
  ["plant-lavender"],
  ["plant-spider", "easy"],
  ["art-sunflowers"],
  ["plant-eucalyptus"],
  // Clothes, in the gift-day order.
  ["outfit-casual", "easy"],
  ["outfit-out"],
  ["outfit-pajamas", "easy"],
  ["outfit-casual-cardigan"],
  ["outfit-casual-hoodie", "easy"],
  ["outfit-casual-denim-jacket"],
  ["outfit-out-jacket-scarf"],
  ["outfit-out-button-up"],
  ["outfit-out-blazer"],
  ["outfit-out-peacoat", "hard"],
  ["outfit-pajamas-striped"],
  ["outfit-pajamas-robe"],
  // The two starter rugs, then trinkets, coffee gear and instruments in gift-day order, with the other eight rugs
  // (the big things, mostly hard) woven in every second or third place.
  ["rug-striped"],
  ["rug-bed-field"],
  ["trinket-alebrije", "hard"],
  ["rug-shag"],
  ["trinket-telescope"],
  ["coffee-french-press", "easy"],
  ["rug-bed-braid"],
  ["trinket-finger-skateboard", "easy"],
  ["coffee-drip-machine"],
  ["rug-kilim", "hard"],
  ["trinket-goose-egg"],
  ["coffee-pod-machine"],
  ["rug-bed-geometric"],
  ["trinket-worry-doll"],
  ["coffee-percolator"],
  ["rug-jute"],
  ["trinket-raccoon-can"],
  ["coffee-moka-pot"],
  ["rug-bed-cotton"],
  ["instrument-harmonica", "easy"],
  ["coffee-briki"],
  ["rug-medallion", "hard"],
  ["instrument-kalimba", "hard"],
  ["instrument-jaw-harp"],
  ["rug-bed-vintage", "hard"],
  ["trinket-alebrije-cat", "hard"],
  // Nine more alebrijes (issue 201), after the existing trinkets, no gift: the peacock and the bat-dragon (the big, busy ones) are hard.
  ["trinket-alebrije-dog"],
  ["trinket-alebrije-frog-turtle", "easy"],
  ["trinket-alebrije-rooster-lizard"],
  ["trinket-alebrije-goat"],
  ["trinket-alebrije-rabbit-leaf"],
  ["trinket-alebrije-lion", "hard"],
  ["trinket-alebrije-rabbit-antler", "hard"],
  ["trinket-alebrije-peacock", "hard"],
  ["trinket-alebrije-bat-dragon", "hard"],
  // Four more alebrijes (issue 204, no gift): the simple spiral snake is easy, the coil dragon normal, the dragon cat and the xolo wolf hard.
  ["trinket-alebrije-spiral-snake", "easy"],
  ["trinket-alebrije-coil-dragon"],
  ["trinket-alebrije-dragon-cat", "hard"],
  ["trinket-alebrije-xolo-wolf", "hard"],
  // The goldfish bowl (issue 215, the first living item, no gift): normal, a find but not a rare one (Marc may move it).
  ["trinket-goldfish-bowl"],
  // Four low plants for the bowl (issue 188), no gift: the plant shop. The common small ones are easy, the bonsai (a whole tree) is hard.
  ["plant-succulent", "easy"],
  ["plant-cactus", "easy"],
  ["plant-moss"],
  ["plant-bonsai", "hard"],
  // Three small trees for the floor nook (issue 189), no gift: the plant shop. The palm is a common find, the rubber plant normal, the fussy fig hard.
  ["plant-tree-palm", "easy"],
  ["plant-tree-rubber"],
  ["plant-tree-fig", "hard"],
  // The record stands (issue 172, Marc: keep them all): no gift, they come through the furniture shop.
  ["furniture-record-stand-crate", "easy"],
  ["furniture-record-stand-wire", "easy"],
  ["furniture-record-stand-cabinet"],
  ["furniture-record-stand-lidded"],
  ["furniture-record-stand-suitcase-pink", "hard"],
  ["furniture-record-stand-suitcase-teal", "hard"],
  // The nightstands and the desks (issue 192, Marc: all four of each): no gift, the furniture shop. Plain and cheap first, the odd ones last.
  ["furniture-nightstand-crates", "easy"],
  ["furniture-desk-white", "easy"],
  ["furniture-nightstand-midcentury"],
  ["furniture-desk-walnut"],
  ["furniture-nightstand-cane"],
  ["furniture-desk-teal"],
  ["furniture-nightstand-trunk", "hard"],
  ["furniture-desk-pine", "hard"],
  // The sofas (issue 192, Marc picked fourteen): plain colours easy or normal, the patterned and the couch hard.
  ["furniture-sofa-fern-velvet", "easy"],
  ["furniture-sofa-plaid-velvet", "hard"],
  ["furniture-sofa-chesterfield-blue"],
  ["furniture-sofa-chesterfield-plum"],
  ["furniture-sofa-chesterfield-brick"],
  ["furniture-sofa-chesterfield-cord", "hard"],
  ["furniture-sofa-chesterfield-piped", "hard"],
  ["furniture-sofa-linen-slate", "easy"],
  ["furniture-sofa-linen-putty", "easy"],
  ["furniture-sofa-linen-striped"],
  ["furniture-sofa-daybed-blue"],
  ["furniture-sofa-daybed-brick"],
  ["furniture-sofa-daybed-floral", "hard"],
  ["furniture-sofa-analyst-slate", "hard"],
  // The bookshelves (issue 192, Marc: all four).
  ["furniture-bookshelf-white", "easy"],
  ["furniture-bookshelf-walnut"],
  ["furniture-bookshelf-frame", "hard"],
  ["furniture-bookshelf-dusk"],
  ["outfit-casual-hoodie-blue", "easy"],
  ["outfit-casual-hoodie-green", "easy"],
  ["outfit-casual-hoodie-pink", "easy"],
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
