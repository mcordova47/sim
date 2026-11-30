import { describe, expect, it } from "vitest";
import { ENCOUNTERS } from "./config";
import { DECOR_DATA } from "./decor-data";
import { itemPool } from "./encounter-draw";
import { LADDER, failChanceOf, ladderOrder, tierOf } from "./encounter-ladder";

// Issue 183: the ladder is a data list, and this is the test that fails loudly when an item is not on it.

describe("the ladder", () => {
  const pool = itemPool(DECOR_DATA.items);
  const ids = LADDER.map(([id]) => id);

  it("lists every real item the ads can sell: a new item must be placed on the ladder (add a line to LADDER in encounter-ladder.ts)", () => {
    const missing = pool.map((i) => i.id).filter((id) => !ids.includes(id));
    expect(missing, `NOT ON THE LADDER, add these to LADDER in src/game/encounter-ladder.ts: ${missing.join(", ")}`).toEqual([]);
  });

  it("lists only items that exist in the pool (no typo, no TEST item, no starting item, no empty pot), each once", () => {
    const real = new Set(pool.map((i) => i.id));
    for (const id of ids) expect(real.has(id), `${id} is not a pool item`).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toHaveLength(pool.length);
  });

  it("is woven (issue 255): no kind runs more than 3 in a row, and every kind of 8 or more items is in the first 20", () => {
    const kindOf = new Map(DECOR_DATA.items.map((i) => [i.id, i.kind]));
    const kinds = ids.map((id) => kindOf.get(id)!);
    // Longest run per kind. Furniture (32 items) needs the same limit as the rest: it is spread over the whole ladder.
    const longest = new Map<string, number>();
    for (let i = 0, run = 0; i < kinds.length; i++) {
      run = i > 0 && kinds[i] === kinds[i - 1] ? run + 1 : 1;
      longest.set(kinds[i], Math.max(longest.get(kinds[i]) ?? 0, run));
    }
    for (const [kind, run] of longest) expect(run, `${kind} runs ${run} in a row`).toBeLessThanOrEqual(3);
    const count = (k: string) => kinds.filter((x) => x === k).length;
    for (const kind of new Set(kinds)) if (count(kind) >= 8) expect(kinds.slice(0, 20), `${kind} is not in the first 20`).toContain(kind);
    // The starting window is a mix, not one kind.
    expect(new Set(kinds.slice(0, 5)).size).toBeGreaterThanOrEqual(4);
    // No kind is used up early: its last item is in the last fifth of the ladder.
    for (const kind of new Set(kinds)) expect(kinds.lastIndexOf(kind), `${kind} runs out early`).toBeGreaterThanOrEqual(Math.floor(kinds.length * 0.8));
  });

  it("puts the small things before the big in a kind: the sofas, the couch and the famous paintings come late in their kind", () => {
    const at = (id: string) => ids.indexOf(id);
    expect(at("furniture-record-stand-crate")).toBeLessThan(at("furniture-sofa-analyst-slate"));
    expect(at("furniture-sofa-fern-velvet")).toBeGreaterThan(at("furniture-bookshelf-white"));
    expect(at("art-concert-poster")).toBeLessThan(at("art-great-wave"));
    expect(at("art-robin")).toBeLessThan(at("art-starry-night"));
  });

  it("has Marc's alternate hoodies, as outfits, each with another kind between", () => {
    const alt = ["outfit-casual-hoodie-blue", "outfit-casual-hoodie-green", "outfit-casual-hoodie-pink"];
    for (const id of alt) expect(ids, id).toContain(id);
    const places = ["outfit-casual-hoodie", ...alt].map((id) => ids.indexOf(id)).sort((a, b) => a - b);
    for (let i = 1; i < places.length; i++) expect(places[i] - places[i - 1], "hoodies are neighbours").toBeGreaterThan(1);
  });

  it("puts an item that is not listed at the end, in the order given, and leaves the listed ones in ladder order", () => {
    const items = [{ id: "plant-new" }, { id: "rug-shag" }, { id: "art-robin" }, { id: "art-newer" }];
    expect(ladderOrder(items).map((i) => i.id)).toEqual(["art-robin", "rug-shag", "plant-new", "art-newer"]);
  });

  it("every item has a tier: easy, normal (the default) or hard; the unlisted are normal", () => {
    for (const [id, tier] of LADDER) expect(["easy", "normal", "hard", undefined], id).toContain(tier);
    expect(tierOf("art-robin")).toBe("normal");
    expect(tierOf("art-great-wave")).toBe("hard");
    expect(tierOf("plant-pothos")).toBe("easy");
    expect(tierOf("not-listed")).toBe("normal");
    expect(failChanceOf("plant-pothos")).toBe(ENCOUNTERS.failure.chance.easy);
    expect(failChanceOf("rug-kilim")).toBe(ENCOUNTERS.failure.chance.hard);
    expect(failChanceOf("art-robin")).toBe(0.2);
    expect(ENCOUNTERS.failure.chance).toEqual({ easy: 0.1, normal: 0.2, hard: 0.4 });
    for (const t of ["easy", "hard"] as const) expect(LADDER.some(([, tier]) => tier === t), t).toBe(true);
  });
});
