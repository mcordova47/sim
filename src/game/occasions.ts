// Gifts by occasion (issue 209, docs/gifts-by-occasion-design.md). A game year is
// 365 game days; twelve occasions each give one item from a themed list, the first
// one you do not own. Pure data: edit a day or a list here with no engine change.
// Nothing in this file is ever shown as a date: the player only meets the one line
// an occasion says when its box is opened.

export const YEAR_DAYS = 365;

export type ListName = "birthday" | "monthly" | "spring" | "summer" | "autumn" | "winter";

export interface Occasion {
  id: string;
  // Game day of the year (0 to 364, counted from the first morning) on which it is reached.
  day: number;
  // Items given: the first `count` on its list that you do not own.
  count: number;
  list: ListName;
  // Said once when the box is opened (before the OPENED lines). Missing for a plain box, whose
  // line is "A PACKAGE FROM <sender>.".
  line?: string;
  // Said instead of `line` from the second year on.
  lineAgain?: string;
  // A plain box: 1 to 7 in the year. Its sender follows the running count of plain boxes.
  box?: number;
}

export const OCCASIONS: readonly Occasion[] = [
  { id: "birthday", day: 0, count: 1, list: "birthday", line: "IT IS YOUR BIRTHDAY. NOBODY MADE A BIG DEAL OF IT. THERE WAS A BOX, THOUGH.", lineAgain: "IT IS YOUR BIRTHDAY AGAIN. THERE IS A BOX." },
  { id: "box-1", day: 37, count: 1, list: "monthly", box: 1 },
  { id: "summer-solstice", day: 69, count: 1, list: "summer", line: "THE LONGEST DAY OF THE YEAR. SOMEONE SENT SOMETHING LIGHT." },
  { id: "box-2", day: 98, count: 1, list: "monthly", box: 2 },
  { id: "box-3", day: 129, count: 1, list: "monthly", box: 3 },
  { id: "autumn-equinox", day: 162, count: 1, list: "autumn", line: "DAY AND NIGHT ARE EQUAL LENGTH AGAIN. SOMEONE SENT SOMETHING WARM." },
  { id: "box-4", day: 190, count: 1, list: "monthly", box: 4 },
  { id: "box-5", day: 221, count: 1, list: "monthly", box: 5 },
  { id: "winter-solstice", day: 252, count: 1, list: "winter", line: "THE LONGEST NIGHT OF THE YEAR. SOMEONE SENT A LIGHT." },
  { id: "box-6", day: 282, count: 1, list: "monthly", box: 6 },
  { id: "box-7", day: 313, count: 1, list: "monthly", box: 7 },
  { id: "spring-equinox", day: 341, count: 1, list: "spring", line: "DAY AND NIGHT ARE EQUAL LENGTH TODAY. SOMEONE SENT A PLANT." },
];

// Which occasions arrive wrapped (issue 210): the birthday and the four sky days, by the list they give from, in
// the order of the `giftLook` state variable (1 is the first). A plain monthly box is not here and stays cardboard.
// Each look is the sprite `present-<name>`.
export const WRAP_LOOKS: readonly ListName[] = ["birthday", "summer", "autumn", "winter", "spring"];

// The look (1 to 5) an occasion's package is wrapped in, or 0 for the cardboard box.
export const wrapLook = (o: Occasion): number => WRAP_LOOKS.indexOf(o.list) + 1;

export const PLAIN_BOXES = OCCASIONS.filter((o) => o.box !== undefined).length;

export const LISTS: Readonly<Record<ListName, readonly string[]>> = {
  birthday: ["art-robin", "art-concert-poster", "art-snow-wagon", "art-canoes", "trinket-alebrije", "trinket-worry-doll", "trinket-alebrije-cat", "art-great-wave"],
  monthly: [
    "coffee-french-press", "trinket-telescope", "instrument-harmonica", "coffee-drip-machine", "trinket-finger-skateboard", "instrument-kalimba", "coffee-pod-machine",
    "trinket-goose-egg", "instrument-jaw-harp", "coffee-percolator", "trinket-raccoon-can", "coffee-moka-pot", "coffee-briki",
  ],
  spring: ["plant-pothos", "plant-spider", "plant-monstera", "plant-lavender", "plant-pampas", "plant-eucalyptus", "rug-bed-field"],
  summer: ["outfit-casual", "outfit-out", "outfit-casual-denim-jacket", "outfit-out-button-up", "outfit-out-blazer", "rug-striped"],
  autumn: ["outfit-casual-cardigan", "outfit-casual-hoodie", "outfit-out-jacket-scarf"],
  winter: ["lamp-warm", "outfit-pajamas", "lamp-stool-lamp", "outfit-pajamas-striped", "outfit-out-peacoat", "outfit-pajamas-robe"],
};

// Plain boxes come from a relation, never a name, and in a fixed order over the whole game.
export const SENDERS = ["YOUR MOM", "YOUR BROTHER", "YOUR SISTER", "A FRIEND", "YOUR PARTNER"] as const;

// The saved id of one occasion in one year, for example `occasion-box-1-0`.
export const occasionKey = (o: Occasion, year: number): string => `occasion-${o.id}-${year}`;

const KEY = /^occasion-(.+)-(\d+)$/;

// Reads a saved occasion id back: the occasion and the year, or undefined for anything else.
export function parseOccasionKey(key: string, occasions: readonly Occasion[] = OCCASIONS): { occasion: Occasion; year: number } | undefined {
  const m = KEY.exec(key);
  if (!m) return undefined;
  const occasion = occasions.find((o) => o.id === m[1]);
  return occasion ? { occasion, year: Number(m[2]) } : undefined;
}

// The year an `occasion-...` id belongs to (any occasion name), or undefined if it is not one.
export const occasionKeyYear = (key: string): number | undefined => {
  const m = KEY.exec(key);
  return m ? Number(m[2]) : undefined;
};

// The one line said when this occasion's box is opened. Undefined for an id this build does not know.
export function occasionLine(key: string, occasions: readonly Occasion[] = OCCASIONS): string | undefined {
  const p = parseOccasionKey(key, occasions);
  if (!p) return undefined;
  const { occasion, year } = p;
  if (occasion.box !== undefined) {
    const n = year * PLAIN_BOXES + (occasion.box - 1);
    return `A PACKAGE FROM ${SENDERS[n % SENDERS.length]}.`;
  }
  return year > 0 && occasion.lineAgain !== undefined ? occasion.lineAgain : occasion.line;
}
