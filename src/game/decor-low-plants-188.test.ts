import { describe, expect, it, vi } from "vitest";
import { NO_INPUT, type Controls } from "../input/controls";
import { unsupportedChars } from "../render/font";
import { PotSlotsActivity } from "./activities/pot-slots";
import type { ActivityHost } from "./activity";
import { Decor, fits, parseDecor, validateDecorData } from "./decor";
import { DECOR_DATA, DECOR_SLOTS, LOW_PLANT_ITEMS, NOTE_MAX } from "./decor-data";
import { CHECKPOINTS } from "./delivery-checkpoints";
import { itemPool } from "./encounter-draw";
import { LADDER, tierOf } from "./encounter-ladder";
import { ENCOUNTERS } from "./config";

// Issue 188: four low plants (moss, succulent, cactus, small bonsai) for the bowl (stage B of docs/plant-pots-design.md).

const IDS = ["plant-moss", "plant-succulent", "plant-cactus", "plant-bonsai"];
const sprites = import.meta.glob("/art/src/*.sprite", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const grid = (name: string) => (sprites[`/art/src/${name}.sprite`] ?? "").split("\n").filter((l) => /^[.0-9a-m]+$/.test(l));
const item = (id: string) => DECOR_DATA.items.find((i) => i.id === id)!;
const dir = (d: "up" | "down" | "left" | "right"): Controls => ({ ...NO_INPUT, dirPressed: d, dir: d });
const press: Controls = { ...NO_INPUT, interactPressed: true };
const dt = 1 / 60;

describe("the four low plants", () => {
  it("are still plant items of kind low, gifts from a package with no gift day", () => {
    expect(LOW_PLANT_ITEMS.map((i) => i.id)).toEqual(IDS);
    const fresh = new Decor();
    for (const id of IDS) {
      expect(item(id), id).toMatchObject({ kind: "plant", plantKind: "low", how: "gift", from: "A PACKAGE", w: 16, h: 16, sprite: id });
      expect(item(id).family, id).toBeUndefined();
      expect(item(id).slots, id).toBeUndefined();
      expect(fresh.owns(id), id).toBe(false);
      expect(CHECKPOINTS.some((c) => [c.item].flat().includes(id)), `${id} has a gift day`).toBe(false);
    }
    expect(validateDecorData(DECOR_DATA)).toBeUndefined();
  });

  it("fit the bowl and the two window sills, and nothing else (and the bowl takes nothing but low plants)", () => {
    // Issue 235: a still low plant also stands on a window sill; the empty bowl does not (its `slots` keep it in the bowl).
    for (const id of IDS) expect(DECOR_SLOTS.filter((s) => fits(s, item(id))).map((s) => s.id), id).toEqual(["pot-bowl", "sill-window-upper", "sill-window-lower"]);
    const lows = DECOR_DATA.items.filter((i) => i.plantKind === "low").map((i) => i.id).sort();
    expect(lows).toEqual([...IDS, "plant-bowl-empty"].sort());
    expect(DECOR_DATA.items.filter((i) => DECOR_SLOTS.some((s) => s.id === "pot-bowl" && fits(s, i))).map((i) => i.id).sort()).toEqual(lows);
  });

  it("have a plain capitals name the font can draw and a deadpan note within 80 letters", () => {
    for (const id of IDS) {
      const i = item(id);
      expect(unsupportedChars(i.name), id).toEqual([]);
      expect(i.name, id).toBe(i.name.toUpperCase());
      expect(i.note!.length, id).toBeLessThanOrEqual(NOTE_MAX);
      expect(i.note!.length, id).toBeLessThanOrEqual(80);
      expect(i.note, id).toBe(i.note!.toUpperCase());
      expect(unsupportedChars(i.note!), id).toEqual([]);
    }
    expect(new Set(IDS.map((id) => item(id).name)).size).toBe(4);
  });

  it("each sprite is the empty bowl with a plant above it: palette only, the bowl's pixels below the rim unchanged, the plant within the clear rows and the rim row", () => {
    const empty = grid("plant-bowl-empty");
    for (const id of IDS) {
      const g = grid(id);
      expect(g, id).toHaveLength(16);
      for (const r of g) expect(r).toMatch(/^[.0-9a-m]{16}$/);
      // From the bowl's first row under the rim (row 5) down, it is the empty bowl pixel for pixel.
      expect(g.slice(5), id).toEqual(empty.slice(5));
      // The plant is drawn in rows 0 to 4 (4 clear rows and the rim's row) and is not blank.
      const top = g.slice(0, 5).join("").replace(/\./g, "").length;
      expect(top, `${id} is nearly empty`).toBeGreaterThan(14);
      // Row 4 keeps the bowl's rim ends.
      expect(g[4].slice(4, 5) + g[4].slice(11, 12), id).toBe("11");
      // The plant uses the top rows: something sits in row 0 to 2.
      expect(g.slice(0, 3).join("").replace(/\./g, "").length, id).toBeGreaterThan(0);
    }
  });

  it("are in the plant shop's pool and on the ladder (succulent and cactus easy, the bonsai hard), after the alebrijes", () => {
    const pool = itemPool(DECOR_DATA.items).map((i) => i.id);
    expect(ENCOUNTERS.pool.kinds).toContain("plant");
    const order = LADDER.map(([id]) => id);
    for (const id of IDS) {
      expect(pool, id).toContain(id);
      expect(order, id).toContain(id);
      expect(order.indexOf(id), id).toBeGreaterThan(order.indexOf("trinket-alebrije-bat-dragon"));
    }
    expect([tierOf("plant-succulent"), tierOf("plant-cactus"), tierOf("plant-moss"), tierOf("plant-bonsai")]).toEqual(["easy", "easy", "normal", "hard"]);
  });

  it("can be put in the bowl through the Change plants list, and nowhere else; the plant pot's care variables are untouched", () => {
    const setState = vi.fn();
    const d = new Decor();
    for (const id of IDS) d.own(id);
    const a = new PotSlotsActivity("plant-shelf", d, { setState } as unknown as ActivityHost);
    a.update(dt, dir("down")); // the bowl
    for (let i = 0; i < 4; i++) {
      a.update(dt, dir("right"));
      expect(d.shownIn("pot-bowl")!.id).toBe(IDS[i]);
    }
    a.update(dt, dir("left")); // back to the cactus
    expect(d.shownIn("pot-bowl")!.id).toBe("plant-cactus");
    expect(d.shownIn("pot-vase")!.id).toBe("plant-vase-dried");
    expect(d.shownIn("plant-shelf")!.id).toBe("plant-snake");
    a.update(dt, press);
    expect(d.heldIn("pot-bowl")!.id).toBe("plant-cactus");
    expect(d.heldIn("plant-shelf")!.id).toBe("plant-snake");
    // Only the misted look of the bowl is reset (issue 220); the plant pot's care variables are untouched.
    expect(setState.mock.calls.every(([id]) => id === "bowlMist")).toBe(true);
    expect(d.place("plant-shelf", "plant-moss")).toBe(false);
    expect(d.place("pot-vase", "plant-bonsai")).toBe(false);
    expect(d.place("pot-bowl", "plant-moss")).toBe(true);
    expect(d.inventory().map((i) => i.id)).toEqual(expect.arrayContaining(["plant-cactus", "plant-bowl-empty"]));
  });

  it("a low plant in the bowl survives a save, and a spare low plant offers the list on its own", () => {
    const d = new Decor();
    d.own("plant-succulent");
    expect(d.canChange("plant-shelf")).toBe(true);
    d.place("pot-bowl", "plant-succulent");
    const raw = JSON.parse(JSON.stringify(d.toJSON()));
    expect(parseDecor(raw).placed).toEqual({ "pot-bowl": "plant-succulent" });
    const back = new Decor();
    back.load(raw);
    expect(back.heldIn("pot-bowl")!.id).toBe("plant-succulent");
  });

  it("show up on the THINGS page once owned, from a package", () => {
    const d = new Decor();
    expect(d.entries().some((e) => IDS.includes(e.item.id))).toBe(false);
    for (const id of IDS) d.own(id);
    for (const id of IDS) {
      const e = d.entries().find((x) => x.item.id === id)!;
      expect(e, id).toBeDefined();
      expect(e.from).toBe("FROM: A PACKAGE");
    }
  });
});
