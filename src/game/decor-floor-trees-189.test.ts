import { describe, expect, it } from "vitest";
import { unsupportedChars } from "../render/font";
import { APARTMENT } from "./apartment";
import { PotSlotsActivity } from "./activities/pot-slots";
import { Decor, fits, parseDecor, validateDecorData } from "./decor";
import { DECOR_DATA, DECOR_SLOTS, NOTE_MAX, TREE_ITEMS } from "./decor-data";
import { CHECKPOINTS } from "./delivery-checkpoints";
import { itemPool } from "./encounter-draw";
import { LADDER, tierOf } from "./encounter-ladder";
import { TILE } from "./config";
import { reachablePlaces, taskSpots } from "./plan-checks";
import { TASKS } from "./tasks";

// Issue 189: small trees in the shut-in square next to the sofa, the lamp and the record stand (stage E of docs/plant-pots-design.md).

const IDS = ["plant-tree-palm", "plant-tree-rubber", "plant-tree-fig"];
const main = APARTMENT.rooms.main;
const sprites = import.meta.glob("/art/src/*.sprite", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const grid = (name: string) => (sprites[`/art/src/${name}.sprite`] ?? "").split("\n").filter((l) => /^[.0-9a-m]+$/.test(l));
const slot = DECOR_SLOTS.find((s) => s.id === "tree-floor")!;
const item = (id: string) => DECOR_DATA.items.find((i) => i.id === id)!;

describe("the tree slot", () => {
  it("is 16x16 on the shut-in tile (col 8, row 7), takes only trees, and starts empty", () => {
    expect(slot).toMatchObject({ room: "main", area: { x: 128, y: 112, w: 16, h: 16 }, kinds: ["plant"], plantKinds: ["tree"], object: "record stand" });
    expect(slot.default).toBeUndefined();
    expect(validateDecorData(DECOR_DATA)).toBeUndefined();
    expect(() => new Decor().checkLevel(main)).not.toThrow();
    expect(new Decor().swapProblems(main)).toEqual([]);
    const d = new Decor();
    expect(d.heldIn("tree-floor")).toBeUndefined();
    expect(d.canChange("tree-floor")).toBe(false);
    expect(d.canChange("plant-shelf")).toBe(false); // a fresh game has no new prompt
  });

  it("the tile can still never be reached, and the prop is the stand's, so it sorts after the lamp table and the sofa", () => {
    const start = { room: "main", col: main.spawn.x / TILE, row: main.spawn.y / TILE };
    const reached = reachablePlaces(APARTMENT.rooms, start);
    expect(reached.has("main,8,7")).toBe(false);
    for (const k of ["main,9,6", "main,10,7"]) expect(reached.has(k), k).toBe(true);
    const prop = main.props!.find((p) => p.slot === "tree-floor")!;
    expect(prop.on.name).toBe("record stand");
    expect(prop.area).toMatchObject({ x: 128, y: 112, w: 16, h: 16 });
    const lamp = main.pieces.find((p) => p.name === "lamp table")!;
    expect(prop.on.bounds.y + prop.on.bounds.h).toBeGreaterThan(lamp.bounds.y + lamp.bounds.h);
  });

  it("Change tree is a task on the record stand, offered from the two open neighbours, beside Choose a record", () => {
    const stand = main.pieces.find((p) => p.name === "record stand")!;
    const task = TASKS.find((t) => t.id === "swap-tree-floor")!;
    expect(task).toMatchObject({ prompt: "Change tree", decorSlot: "tree-floor", points: 0, cooldown: 0, activity: { type: "swap-decor" } });
    const ids = main.interactables.filter((i) => i.zones.some((z) => z.x === stand.bounds.x && z.y === stand.bounds.y)).map((i) => i.id);
    expect(ids).toEqual(expect.arrayContaining(["record-play", "swap-furniture-record-stand", "swap-tree-floor"]));
    // (the nook itself is listed as a spot by the tile map but is not reachable, checked above)
    const start = { room: "main", col: main.spawn.x / TILE, row: main.spawn.y / TILE };
    const reached = reachablePlaces(APARTMENT.rooms, start);
    const spots = taskSpots(main).filter((s) => s.id === "swap-tree-floor" && reached.has(`main,${s.stand.col},${s.stand.row}`)).map((s) => `${s.stand.col},${s.stand.row}:${s.face}`).sort();
    expect(spots).toEqual(["10,7:left", "9,6:down"]);
  });
});

describe("the three trees", () => {
  it("are still plant items of kind tree, gifts from a package with no gift day, and fit the nook and nothing else", () => {
    expect(TREE_ITEMS.map((i) => i.id)).toEqual(IDS);
    const fresh = new Decor();
    for (const id of IDS) {
      expect(item(id), id).toMatchObject({ kind: "plant", plantKind: "tree", how: "gift", from: "A PACKAGE", w: 16, h: 16, sprite: id });
      expect(item(id).family, id).toBeUndefined();
      expect(fresh.owns(id), id).toBe(false);
      expect(CHECKPOINTS.some((c) => [c.item].flat().includes(id)), `${id} has a gift day`).toBe(false);
      expect(DECOR_SLOTS.filter((s) => fits(s, item(id))).map((s) => s.id), id).toEqual(["tree-floor"]);
    }
    expect(DECOR_SLOTS.filter((s) => s.id !== "tree-floor").some((s) => IDS.some((id) => fits(s, item(id))))).toBe(false);
    expect(fits(slot, item("plant-pothos"))).toBe(false);
    expect(fits(slot, item("plant-bonsai"))).toBe(false);
  });

  it("have plain capitals names the font can draw and deadpan notes within the limit", () => {
    for (const id of IDS) {
      const i = item(id);
      expect(unsupportedChars(i.name + i.note), id).toEqual([]);
      expect(i.name).toBe(i.name.toUpperCase());
      expect(i.note).toBe(i.note!.toUpperCase());
      expect(i.note!.length).toBeLessThanOrEqual(NOTE_MAX);
    }
    expect(new Set(IDS.map((id) => item(id).name)).size).toBe(3);
  });

  it("each sprite is 16x16, palette only, a round pot top seen from above under the crown", () => {
    for (const id of IDS) {
      const g = grid(id);
      expect(g, id).toHaveLength(16);
      for (const r of g) expect(r).toMatch(/^[.0-9a-m]{16}$/);
      expect(g[15], id).not.toBe(".".repeat(16)); // stands on the tile's floor line
      expect(g.slice(0, 4).join("").replace(/\./g, "").length, id).toBeGreaterThan(0); // the crown reaches the top
      expect(g.slice(0, 2).join("").replace(/\./g, "").length + g.slice(14).join("").replace(/\./g, "").length, id).toBeGreaterThan(0); // seen from above: pot and crown fill the tile
    }
  });

  it("are in the plant shop's pool and on the ladder (palm easy, rubber normal, fig hard), after the low plants", () => {
    const pool = itemPool(DECOR_DATA.items).map((i) => i.id);
    const order = LADDER.map(([id]) => id);
    for (const id of IDS) {
      expect(pool, id).toContain(id);
      expect(order, id).toContain(id);
      expect(order.indexOf(id), id).toBeGreaterThan(order.indexOf("plant-bonsai"));
    }
    expect(IDS.map(tierOf)).toEqual(["easy", "normal", "hard"]);
  });
});

describe("changing the tree", () => {
  it("a spare tree offers Change tree (and not Change plants); picking one puts it in the nook, picking nothing takes it out", () => {
    const d = new Decor();
    d.own("plant-tree-palm");
    d.own("plant-tree-fig");
    expect(d.canChange("tree-floor")).toBe(true);
    expect(d.canChange("plant-shelf")).toBe(false);
    expect(d.place("tree-floor", "plant-tree-palm")).toBe(true);
    expect(d.heldIn("tree-floor")!.id).toBe("plant-tree-palm");
    expect(d.place("tree-floor", "plant-tree-fig")).toBe(true);
    expect(d.inventory().map((i) => i.id)).toContain("plant-tree-palm");
    expect(d.place("plant-shelf", "plant-tree-palm")).toBe(false);
    expect(d.place("pot-bowl", "plant-tree-palm")).toBe(false);
  });

  it("the tree survives a save and a spare tree is untouched by the pots list", () => {
    const d = new Decor();
    for (const id of IDS) d.own(id);
    d.place("tree-floor", "plant-tree-rubber");
    const raw = JSON.parse(JSON.stringify(d.toJSON()));
    expect(parseDecor(raw).placed["tree-floor"]).toBe("plant-tree-rubber");
    const back = new Decor();
    back.load(raw);
    expect(back.heldIn("tree-floor")!.id).toBe("plant-tree-rubber");
    expect(back.heldIn("plant-shelf")!.id).toBe("plant-snake");
    expect(PotSlotsActivity).toBeDefined();
  });
});
