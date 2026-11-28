import { describe, expect, it } from "vitest";
import { ENCOUNTERS } from "./config";
import { unsupportedChars } from "../render/font";
import { Decor, fits } from "./decor";
import { ALEBRIJE_ITEMS, DECOR_DATA, DECOR_SLOTS, NOTE_MAX, TASK_NAME_MAX, closeName } from "./decor-data";
import { CHECKPOINTS } from "./delivery-checkpoints";
import { itemPool } from "./encounter-draw";
import { LADDER, tierOf } from "./encounter-ladder";

// Issue 201: nine more alebrijes as trinkets (dog, peacock, goat, bat dragon, lion, leaf rabbit, jackalope, frog turtle, rooster lizard).

const NAMES = ["dog", "peacock", "goat", "bat-dragon", "lion", "rabbit-leaf", "rabbit-antler", "frog-turtle", "rooster-lizard"];
const IDS = NAMES.map((n) => `trinket-alebrije-${n}`);
const sprites = import.meta.glob("/art/src/*.sprite", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const grid = (name: string) => (sprites[`/art/src/${name}.sprite`] ?? "").split("\n").filter((l) => /^[.0-9a-m]+$/.test(l));
const slot = DECOR_SLOTS.find((s) => s.id === "trinket-desk")!;

describe("the nine new alebrijes", () => {
  it("are nine trinket items for the desk slot, gifts from a package with no gift day", () => {
    expect(ALEBRIJE_ITEMS.map((i) => i.id)).toEqual(IDS);
    const fresh = new Decor();
    for (const id of IDS) {
      const item = DECOR_DATA.items.find((i) => i.id === id)!;
      expect(item, id).toMatchObject({ kind: "trinket", how: "gift", from: "A PACKAGE", w: 16, h: 16, sprite: id });
      expect(fits(slot, item)).toBe(true);
      expect(fresh.owns(id)).toBe(false);
      expect(CHECKPOINTS.some((c) => [c.item].flat().includes(id)), `${id} has a gift day`).toBe(false);
    }
    expect(DECOR_DATA.items.filter((i) => i.kind === "trinket" && i.id.startsWith("trinket-alebrije"))).toHaveLength(15);
  });

  it("have a plain capitals name the font can draw, a short Examine word and a deadpan note within 80 letters", () => {
    for (const id of IDS) {
      const item = DECOR_DATA.items.find((i) => i.id === id)!;
      expect(unsupportedChars(item.name), id).toEqual([]);
      expect(item.name, id).toBe(item.name.toUpperCase());
      expect(item.taskName!.length, id).toBeLessThanOrEqual(17);
      expect(item.taskName!.length, id).toBeLessThanOrEqual(TASK_NAME_MAX);
      expect(item.note!.length, id).toBeLessThanOrEqual(NOTE_MAX);
      expect(item.note, id).toBe(item.note!.toUpperCase());
      expect(unsupportedChars(item.note!), id).toEqual([]);
    }
    expect(new Set(IDS.map((id) => DECOR_DATA.items.find((i) => i.id === id)!.name)).size).toBe(9);
  });

  it("each have a 48x48 close-up and a small sprite inside the box (at most 10x8, the foot on row 12), palette only", () => {
    for (const id of IDS) {
      const close = grid(closeName(id));
      expect(close, id).toHaveLength(48);
      for (const r of close) expect(r).toMatch(/^[.0-9a-m]{48}$/);
      expect(close.join("").replace(/\./g, "").length, `${id} close-up is nearly empty`).toBeGreaterThan(600);
      const small = grid(id);
      expect(small, id).toHaveLength(16);
      const opaque = small.flatMap((r, y) => [...r].flatMap((c, x) => (c === "." ? [] : [{ x, y }])));
      const xs = opaque.map((o) => o.x), ys = opaque.map((o) => o.y);
      expect(Math.min(...xs), id).toBeGreaterThanOrEqual(3);
      expect(Math.max(...xs), id).toBeLessThanOrEqual(12);
      expect(Math.min(...ys), id).toBeGreaterThanOrEqual(5);
      expect(Math.max(...ys), id).toBe(12);
      expect(Math.max(...xs) - Math.min(...xs) + 1, id).toBeGreaterThanOrEqual(5);
    }
  });

  it("are in the Odds and Ends Shop pool and on the ladder after the cat, the peacock and the bat dragon hard", () => {
    const pool = itemPool(DECOR_DATA.items).map((i) => i.id);
    expect(ENCOUNTERS.pool.kinds).toContain("trinket");
    const order = LADDER.map(([id]) => id);
    for (const id of IDS) {
      expect(pool, id).toContain(id);
      expect(order.indexOf(id), id).toBeGreaterThan(order.indexOf("trinket-alebrije-cat"));
    }
    expect(tierOf("trinket-alebrije-peacock")).toBe("hard");
    expect(tierOf("trinket-alebrije-bat-dragon")).toBe("hard");
  });

  it("show up on the THINGS page once owned, each with its name, its note and its small sprite", () => {
    const decor = new Decor();
    expect(decor.entries().some((e) => IDS.includes(e.item.id))).toBe(false);
    for (const id of IDS) decor.own(id);
    const entries = decor.entries();
    for (const id of IDS) {
      const e = entries.find((x) => x.item.id === id)!;
      expect(e, id).toBeDefined();
      expect(e.from).toBe("FROM: A PACKAGE");
      expect(e.item.sprite).toBe(id);
      expect(e.item.note!.length).toBeGreaterThan(0);
    }
  });
});
