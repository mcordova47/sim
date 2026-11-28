import { describe, expect, it } from "vitest";
import { unsupportedChars } from "../render/font";
import { APARTMENT } from "./apartment";
import { Decor, fits, validateDecorData } from "./decor";
import { DECOR_DATA, DECOR_ITEMS, DECOR_SLOTS, FURNITURE_ITEMS, GIFT_ITEMS, NOTE_MAX } from "./decor-data";
import { POSES } from "./poses";
import { taskSpots } from "./plan-checks";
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

  it("no replacement design ships yet: no furniture item for these slots beyond the old pieces and the placeholders, and no new gift", () => {
    const ids = FURNITURE_ITEMS.map((i) => i.id);
    expect(ids.filter((i) => /nightstand|desk|sofa|bookshelf/.test(i))).toEqual([]);
    expect(GIFT_ITEMS.some((i) => i.kind === "furniture")).toBe(false);
  });
});
