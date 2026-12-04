// The game's 22 named colours, read from art/palette.json: the one source the sprite tool, the game and the tests share (issue 265).
// An index is 0 for transparent and 1 to 22 for the colours in the file's order. No DOM, no node:fs.
import data from "../../art/palette.json";

export const TRANSPARENT_KEY: string = data.transparent;
export const TILE: number = data.tile;

/** The colour keys in file order: index `i + 1` is `KEYS[i]`. */
export const KEYS: readonly string[] = Object.keys(data.colors);
export const COLOR_COUNT = KEYS.length;

const colors = data.colors as Record<string, { name: string; hex: string }>;
const indexOfKey = new Map(KEYS.map((k, i) => [k, i + 1]));

/** The index of a key (the transparent key gives 0); undefined for anything else. */
export function indexOf(key: string): number | undefined {
  return key === TRANSPARENT_KEY ? 0 : indexOfKey.get(key);
}
/** The key of an index (0 gives the transparent key); undefined when out of range. */
export function keyOf(index: number): string | undefined {
  if (index === 0) return TRANSPARENT_KEY;
  return Number.isInteger(index) ? KEYS[index - 1] : undefined;
}
export const isColor = (index: number): boolean => Number.isInteger(index) && index >= 1 && index <= COLOR_COUNT;
export const nameOf = (index: number): string | undefined => (isColor(index) ? colors[KEYS[index - 1]].name : undefined);
/** "#rrggbb" of a colour index; undefined for 0 or out of range. */
export const hexOf = (index: number): string | undefined => (isColor(index) ? colors[KEYS[index - 1]].hex : undefined);

// The painting palette by tier (docs/painting-sculpting-design.md section 3.2, issue 264 d7). Tiers are data here; the game maps an ART level to a tier.
const tier1 = ["1", "6", "4", "5", "8", "b", "c", "d", "f", "h", "i", "k"];
const tier2 = [...tier1, "3", "9", "a", "e", "g", "j"];
const tier3 = [...tier2, "2", "7", "l", "m"];
const toIndexes = (keys: string[]): readonly number[] => Object.freeze(keys.map((k) => indexOf(k) as number).sort((a, b) => a - b));

/** Colour indexes (ascending) a player has at each painting tier; the last tier is all 22. */
export const TIERS: readonly (readonly number[])[] = [tier1, tier2, tier3].map(toIndexes);

/** The indexes for a tier (1-based); a tier past the end gives the last, below 1 the first. */
export function tierColors(tier: number): readonly number[] {
  const t = Math.min(TIERS.length, Math.max(1, Math.floor(Number.isFinite(tier) ? tier : 1)));
  return TIERS[t - 1];
}
