import { describe, expect, it } from "vitest";
import { unsupportedChars } from "../render/font";
import { APARTMENT } from "./apartment";
import { Decor, fits, validateDecorData } from "./decor";
import { DECOR_DATA, DECOR_ITEMS, DECOR_SLOTS, FURNITURE_ITEMS, GIFT_ITEMS, NOTE_MAX } from "./decor-data";
import { POSES } from "./poses";
import { taskSpots } from "./plan-checks";
import { itemPool, drawLineAd } from "./encounter-draw";
import { LINES } from "./encounter-lines";
import { CHECKPOINTS } from "./delivery-checkpoints";
const sources = import.meta.glob("/art/src/*.sprite", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const spriteFiles = import.meta.glob("/public/sprites/*.png", { query: "?url" });
import { TASKS } from "./tasks";

// Issue 192: the nightstand, the desk, the sofa and the cube bookshelf are furniture slots like the record stand (issue 172). Each piece keeps its
// sprite and object name (poses, task spots, props and emitters find it by those) and its footprint; the current piece is the owned default. No
// replacement design ships yet: Marc picks from the options page first, so only the not-obtainable placeholders exist.

const main = APARTMENT.rooms.main;
const PIECES = [
  { slot: "furniture-nightstand", sprite: "nightstand", name: "nightstand", old: "furniture-nightstand-old", test: "furniture-test-nightstand", rect: { x: 224, y: 16, w: 48, h: 16 }, prompt: "Change nightstand", task: "charge-phone" },
  { slot: "furniture-desk", sprite: "desk", name: "standing desk", old: "furniture-desk-old", test: "furniture-test-desk", rect: { x: 96, y: 16, w: 64, h: 32 }, prompt: "Change desk", task: "work" },
  { slot: "furniture-sofa", sprite: "sofa-td", name: "sofa", old: "furniture-sofa-old", test: "furniture-test-sofa", rect: { x: 32, y: 80, w: 96, h: 32 }, prompt: "Change sofa", task: "doomscroll" },
  { slot: "furniture-bookshelf", sprite: "bookshelf", name: "cube bookshelf", old: "furniture-bookshelf-old", test: "furniture-test-bookshelf", rect: { x: 160, y: 16, w: 16, h: 64 }, prompt: "Change bookshelf", task: "water-plant" },
] as const;

describe.each(PIECES)("the $name furniture slot", (p) => {
  const slot = DECOR_SLOTS.find((s) => s.id === p.slot)!;
  const piece = () => main.pieces.find((q) => q.sprite === p.sprite)!;

  it("is where the piece is, on the piece with its name and sprite, with the current piece as the owned default", () => {
    expect(slot).toMatchObject({ room: "main", area: p.rect, kinds: ["furniture"], object: p.name, default: p.old });
    expect(piece().bounds).toMatchObject(p.rect);
    expect(piece().name).toBe(p.name);
    expect(() => validateDecorData(DECOR_DATA)).not.toThrow();
    expect(() => new Decor().checkLevel(main)).not.toThrow();
    expect(new Decor().swapProblems(main)).toEqual([]);
    const old = DECOR_ITEMS.find((i) => i.id === p.old)!;
    expect(old).toMatchObject({ kind: "furniture", sprite: p.sprite, how: "start", w: p.rect.w, h: p.rect.h });
    expect(fits(slot, old)).toBe(true);
    expect(old.note!.length).toBeLessThanOrEqual(NOTE_MAX);
    expect(unsupportedChars(old.note! + old.name)).toEqual([]);
    const d = new Decor();
    expect(d.heldIn(p.slot)?.id).toBe(old.id);
    expect(d.owns(old.id)).toBe(true);
    expect(d.canChange(p.slot)).toBe(false); // a fresh game has no new prompt
    expect(d.canBeEmpty(p.slot)).toBe(false);
  });

  it(`is changed with '${p.prompt}' at the piece, and keeps its task spots`, () => {
    expect(TASKS.find((t) => t.id === `swap-${p.slot}`)).toMatchObject({ prompt: p.prompt, name: p.prompt });
    expect(p.prompt).not.toMatch(/\bthe\b/i);
    const spots = taskSpots(main);
    expect(spots.some((s) => s.id === `swap-${p.slot}`)).toBe(true);
    expect(spots.some((s) => s.id === p.task)).toBe(true);
    expect(main.interactables.find((i) => i.id === `swap-${p.slot}`)).toBeTruthy();
  });

  it("swaps a placeholder in, the old piece goes to the inventory and comes back, and the piece keeps its sprite name", () => {
    const t = DECOR_DATA.items.find((i) => i.id === p.test)!;
    expect(t.tags).toContain("test");
    expect(t.name).toMatch(/^TEST /);
    expect(t.slots).toEqual([p.slot]);
    expect(fits(slot, t)).toBe(true);
    expect(new Decor().owns(t.id)).toBe(false);
    const d = new Decor();
    d.own(t.id);
    expect(d.canChange(p.slot)).toBe(true);
    d.place(p.slot, t.id);
    expect(d.heldIn(p.slot)?.id).toBe(t.id);
    expect(d.inventory().map((i) => i.id)).toContain(p.old);
    const again = new Decor();
    again.load(JSON.parse(JSON.stringify(d.toJSON())));
    expect(again.heldIn(p.slot)?.id).toBe(t.id);
    d.place(p.slot, p.old);
    expect(d.inventory().map((i) => i.id)).not.toContain(p.old);
    expect(piece().sprite).toBe(p.sprite);
  });
});

describe("the four pieces and what finds them", () => {
  it("every pose that draws its own piece still finds it by sprite name, inside its bounds", () => {
    const find = (sprite: string) => main.pieces.find((q) => q.sprite === sprite)!;
    for (const [pose, sprite] of [["type-desk", "desk"], ["sit-sofa", "sofa-td"], ["read-sofa", "sofa-td"]] as const) {
      const def = POSES[pose];
      expect(def.on).toBe(sprite);
      const b = find(sprite).bounds;
      expect(def.at.x + def.size.w).toBeLessThanOrEqual(b.w);
      expect(def.at.x).toBeGreaterThanOrEqual(0);
    }
  });

  it("the phone, the pots and the desk trinket stay on their pieces at their places", () => {
    const props = main.props ?? [];
    const onPiece = (q: { on: { sprite?: string } } | undefined) => q?.on.sprite;
    const phone = props.find((q) => q.name === "phone charger")!;
    expect(onPiece(phone)).toBe("nightstand");
    expect(phone.area).toMatchObject({ x: 224 + 18, y: 16 });
    for (const slot of ["pot-vase", "pot-bowl", "plant-shelf"]) expect(onPiece(props.find((q) => q.slot === slot)), slot).toBe("bookshelf");
    expect(onPiece(props.find((q) => q.slot === "trinket-desk"))).toBe("desk");
  });

  it("the nightstands, the desks and the sofas ship (Marc's picks, d1, d2 and d6): 8 + 14 + 4 items (all four bookshelves too, d4), no new gift", () => {
    const ids = FURNITURE_ITEMS.map((i) => i.id).filter((i) => !i.startsWith("furniture-record-stand"));
    expect(ids.filter((i) => !i.startsWith("furniture-sofa-") && !i.startsWith("furniture-bookshelf-"))).toEqual([
      "furniture-nightstand-crates", "furniture-nightstand-midcentury", "furniture-nightstand-cane", "furniture-nightstand-trunk",
      "furniture-desk-white", "furniture-desk-walnut", "furniture-desk-teal", "furniture-desk-pine",
    ]);
    expect(GIFT_ITEMS.some((i) => i.kind === "furniture")).toBe(false);
    expect(ids.filter((i) => i.startsWith("furniture-sofa-"))).toHaveLength(14);
    expect(ids.filter((i) => i.startsWith("furniture-bookshelf-"))).toEqual(["furniture-bookshelf-white", "furniture-bookshelf-walnut", "furniture-bookshelf-frame", "furniture-bookshelf-dusk"]);
  });
});

const SHIPPED = FURNITURE_ITEMS.filter((i) => i.slots?.some((s) => s === "furniture-nightstand" || s === "furniture-desk" || s === "furniture-sofa" || s === "furniture-bookshelf"));

describe("the shipped nightstands, desks, sofas and bookshelves", () => {
  it.each(SHIPPED)("$id is a real item of the slot's exact size with its own sprite, a note and a source", (item) => {
    const slot = DECOR_SLOTS.find((s) => s.id === item.slots![0])!;
    expect(item).toMatchObject({ kind: "furniture", from: "A PACKAGE", w: slot.area.w, h: slot.area.h });
    expect(fits(slot, item)).toBe(true);
    expect(item.note!.length).toBeLessThanOrEqual(NOTE_MAX);
    expect(unsupportedChars(item.name + item.note!)).toEqual([]);
    expect(item.tags).toBeUndefined();
    const src = sources[`/art/src/${item.sprite}.sprite`];
    expect(src, item.sprite).toBeTruthy();
    expect(src.includes(`size: ${item.w}x${item.h}`), item.sprite).toBe(true);
    expect(`/public/sprites/${item.sprite}.png` in spriteFiles, item.sprite).toBe(true);
    expect(JSON.stringify(CHECKPOINTS).includes(item.id)).toBe(false);
    expect(GIFT_ITEMS.includes(item)).toBe(false);
  });

  it("names and sprites are all different, and nobody owns one in a fresh game", () => {
    expect(new Set(SHIPPED.map((i) => i.name)).size).toBe(26);
    expect(new Set(SHIPPED.map((i) => i.sprite)).size).toBe(26);
    expect(SHIPPED.some((i) => new Decor().owns(i.id))).toBe(false);
  });

  it("each swaps in, the old piece goes to the inventory and comes back, and the piece keeps its name, sprite name, tiles and task spots (the solids)", () => {
    const before = main.pieces.map((p) => JSON.stringify([p.name, p.sprite, p.bounds, p.tiles]));
    const spots = JSON.stringify(taskSpots(main).filter((s) => !s.id.startsWith("swap-")));
    for (const item of SHIPPED) {
      const slotId = item.slots![0];
      const old = DECOR_SLOTS.find((s) => s.id === slotId)!.default!;
      const d = new Decor();
      d.own(item.id);
      expect(d.canChange(slotId), item.id).toBe(true);
      d.place(slotId, item.id);
      expect(d.heldIn(slotId)?.id).toBe(item.id);
      expect(d.inventory().map((i) => i.id)).toContain(old);
      const again = new Decor();
      again.load(JSON.parse(JSON.stringify(d.toJSON())));
      expect(again.heldIn(slotId)?.id, item.id).toBe(item.id);
      expect(d.lookAt(slotId, {} as never)?.sprite).toBe(item.sprite);
      d.place(slotId, old);
      expect(d.inventory().map((i) => i.id)).not.toContain(old);
    }
    expect(main.pieces.map((p) => JSON.stringify([p.name, p.sprite, p.bounds, p.tiles]))).toEqual(before);
    expect(JSON.stringify(taskSpots(main).filter((s) => !s.id.startsWith("swap-")))).toBe(spots);
  });

  it("the solids do not depend on the decor: the level's solid tiles are the pieces' tiles, which a swap never changes", () => {
    const solid = new Set(main.solids.map((s) => `${s.x},${s.y}`));
    for (const sprite of ["nightstand", "desk", "sofa-td", "bookshelf"]) {
      const piece = main.pieces.find((p) => p.sprite === sprite)!;
      for (const t of piece.tiles) expect(solid.has(`${t.col * 16},${t.row * 16}`) || main.solids.some((s) => s.x <= t.col * 16 && s.y <= t.row * 16 && s.x + s.w > t.col * 16 && s.y + s.h > t.row * 16), `${sprite} ${t.col},${t.row}`).toBe(true);
    }
  });

  it("join the furniture shop and the ladder, so the shop can show every one of them", () => {
    const pool = itemPool(DECOR_DATA.items).filter((i) => i.kind === "furniture");
    for (const item of SHIPPED) expect(pool.map((i) => i.id)).toContain(item.id);
    const line = LINES.find((l) => l.kinds.includes("furniture"))!;
    expect(drawLineAd(line, { items: pool, has: () => false }, () => 0.99)).toBeTruthy();
  });
});

describe("the shipped sofas under the sit and read poses", () => {
  const sofas = SHIPPED.filter((i) => i.slots![0] === "furniture-sofa");
  const rows = (sprite: string) => sources[`/art/src/${sprite}.sprite`].split("\n").filter((l) => /^[.0-9a-m]+$/.test(l) && l.length === 96);

  it("are 14 sofas of 96x32, every one different from the others and from the old sofa", () => {
    expect(sofas).toHaveLength(14);
    const all = [...sofas.map((i) => rows(i.sprite).join("")), rows("sofa-td").join("")];
    for (const r of all) expect(r.length).toBe(96 * 32);
    expect(new Set(all).size).toBe(15);
  });

  it.each(sofas)("$id: the seat under the poses (x 49 to 77, rows 3 to 12) is plain cushion: no ink, no gap, no arm, no button (a seam is only ever at x 47 to 48)", (item) => {
    const r = rows(item.sprite);
    for (let y = 3; y <= 12; y++) for (let x = 49; x <= 77; x++) expect(r[y][x], `${item.sprite} ${x},${y}`).not.toMatch(/[1.]/);
    // The sit pose (x 61 to 76, rows 0 to 15) and the read pose (x 45 to 76) land inside the sofa's own footprint.
    expect(POSES["sit-sofa"].at.x + POSES["sit-sofa"].size.w).toBeLessThanOrEqual(96);
    expect(POSES["read-sofa"].at.x + POSES["read-sofa"].size.w).toBeLessThanOrEqual(96);
  });
});

describe("the shipped bookshelves keep the bare top for the three pots and the books and band", () => {
  const shelves = SHIPPED.filter((i) => i.slots![0] === "furniture-bookshelf");
  const rows = (name: string) => sources[`/art/src/${name}.sprite`].split("\n").filter((l) => /^[.0-9a-m]+$/.test(l) && l.length === 16);
  const old = rows("bookshelf");

  it.each(shelves)("$id is 16x64, has no ink or item on the top where the vase (0 to 15), the bowl (16 to 31) and the plant (36 to 51) sit, and keeps the books and the band", (item) => {
    const r = rows(item.sprite);
    expect(r).toHaveLength(64);
    for (const y of [...Array(26).keys()].map((k) => k + 1).concat([...Array(16).keys()].map((k) => k + 36))) {
      for (let x = 4; x <= 11; x++) expect(r[y][x], `${item.sprite} ${x},${y}`).not.toBe("1");
      expect(new Set(r[y].slice(4, 12)).size, `${item.sprite} row ${y} is one colour across the pot`).toBe(1);
    }
    // The books and the tray are what the shelf now has, wherever the old shelf had something other than oak.
    for (let y = 27; y <= 32; y++) for (let x = 2; x <= 13; x++) if (!"a9.".includes(old[y][x])) expect(r[y][x], `${item.sprite} ${x},${y}`).toBe(old[y][x]);
  });
});
