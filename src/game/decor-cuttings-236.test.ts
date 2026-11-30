import { describe, expect, it } from "vitest";
import { DECOR } from "./config";
import { Decor, parseDecor } from "./decor";
import { DECOR_DATA, type DecorData } from "./decor-data";
import { Deliveries } from "./deliveries";
import { ENCOUNTERS } from "./config";
import { itemPool } from "./encounter-draw";
import { LADDER } from "./encounter-ladder";
import { emptyDoc, NOW } from "./sync/gen";
import { canon, mergeSaves, normaliseDoc, type SyncDoc } from "./sync/merge";

// Issue 236: stage B of docs/window-sill-design.md. Four fixed cutting items you hold only while you have one.

const CUTTINGS = ["plant-snake-cutting", "plant-pothos-cutting", "plant-monstera-cutting", "plant-spider-cutting"];
const UPPER = "sill-window-upper";
const LOWER = "sill-window-lower";
const fresh = () => new Decor();
const reload = (d: Decor) => {
  const next = new Decor();
  next.load(JSON.parse(JSON.stringify(d)));
  return next;
};

describe("the four cutting items", () => {
  it("are fixed, ephemeral, of the window kind, on existing stage 0 art (a cutting starts small), with a FROM line", () => {
    const items = DECOR_DATA.items.filter((i) => i.ephemeral);
    expect(items.map((i) => i.id)).toEqual(CUTTINGS);
    for (const i of items) {
      expect(i).toMatchObject({ kind: "plant", plantKind: "window", how: "cutting", w: 16, h: 16, from: "A CUTTING" });
      expect(i.sprite).toMatch(/^(plant|pothos|monstera|spider)-0$/);
      expect(i.note!.length).toBeLessThanOrEqual(80);
    }
    expect(new Decor().entries()).toEqual(expect.not.arrayContaining([expect.objectContaining({ item: expect.objectContaining({ ephemeral: true }) })]));
  });

  it("are never sold, on the ladder, in the pool, delivered or shown as a silhouette", () => {
    expect(itemPool(DECOR_DATA.items, ENCOUNTERS.pool.kinds).map((i) => i.id).filter((id) => CUTTINGS.includes(id))).toEqual([]);
    expect(LADDER.map((l) => l[0]).filter((id) => CUTTINGS.includes(id))).toEqual([]);
    const d = fresh();
    for (const id of CUTTINGS) expect(d.markSeen(id)).toBe(false);
    const del = new Deliveries(d);
    for (const id of CUTTINGS) expect(del.deliver(id, 1)).toBe(false);
  });

  it("fit only the two sills", () => {
    const d = fresh();
    d.hold("plant-pothos-cutting");
    expect(d.choices("pot-bowl").map((i) => i.id)).not.toContain("plant-pothos-cutting");
    expect(d.choices("plant-shelf").map((i) => i.id)).not.toContain("plant-pothos-cutting");
    expect(d.choices(UPPER).map((i) => i.id)).toContain("plant-pothos-cutting");
    expect(d.choices(LOWER).map((i) => i.id)).toContain("plant-pothos-cutting");
  });
});

describe("holding a cutting", () => {
  it("hold and own both take one (the ?own= shortcut), once, and it waits in your things", () => {
    const d = fresh();
    expect(d.hold("plant-pothos-cutting")).toBe(true);
    expect(d.hold("plant-pothos-cutting")).toBe(false);
    expect(d.own("plant-pothos-cutting")).toBe(false);
    expect(d.own("plant-snake-cutting")).toBe(true);
    expect(d.owns("plant-snake-cutting")).toBe(true);
    expect(d.hold("plant-snake")).toBe(false); // not ephemeral
    expect(d.hold("nope")).toBe(false);
    expect(d.inventory().map((i) => i.id)).toEqual(expect.arrayContaining(["plant-pothos-cutting", "plant-snake-cutting"]));
    expect(d.entries().some((e) => e.item.id === "plant-pothos-cutting" && e.from === "FROM: A CUTTING")).toBe(true);
  });

  it("is saved in `cuttings`, never in `owned`, and the save is the same text as before when none is held", () => {
    const d = fresh();
    const before = JSON.stringify(d);
    expect(JSON.parse(before).cuttings).toBeUndefined();
    d.hold("plant-pothos-cutting");
    d.place(LOWER, "plant-pothos-cutting");
    const saved = JSON.parse(JSON.stringify(d));
    expect(saved.cuttings).toEqual(["plant-pothos-cutting"]);
    expect(saved.owned).not.toContain("plant-pothos-cutting");
    expect(saved.placed[LOWER]).toBe("plant-pothos-cutting");
  });

  it("survives a reload, on the sill and waiting in your things", () => {
    const d = fresh();
    d.hold("plant-pothos-cutting");
    d.hold("plant-spider-cutting");
    d.place(LOWER, "plant-pothos-cutting");
    const again = reload(d);
    expect(again.heldIn(LOWER)?.id).toBe("plant-pothos-cutting");
    expect(again.owns("plant-spider-cutting")).toBe(true);
    expect(again.inventory().map((i) => i.id)).toContain("plant-spider-cutting");
    expect(JSON.stringify(again)).toBe(JSON.stringify(d));
  });

  it("an old save (no `cuttings`) loads as it did, and an ephemeral id in a raw `owned` is dropped", () => {
    const old = { owned: ["art-barn"], placed: {} };
    const parsed = parseDecor(old);
    expect(parsed.cuttings).toBeUndefined();
    expect(parsed.owned).toContain("art-barn");
    const sneaky = parseDecor({ owned: ["plant-pothos-cutting", "art-barn"], placed: { [LOWER]: "plant-pothos-cutting" } });
    expect(sneaky.owned).not.toContain("plant-pothos-cutting");
    expect(sneaky.placed[LOWER]).toBeUndefined();
    expect(sneaky.cuttings).toBeUndefined();
    const d = fresh();
    d.load({ owned: ["plant-pothos-cutting"], placed: { [UPPER]: "plant-pothos-cutting" } });
    expect(d.owns("plant-pothos-cutting")).toBe(false);
  });

  it("reads `cuttings` tolerantly: unknown, non-ephemeral, repeated and junk ids are dropped", () => {
    const parsed = parseDecor({ owned: [], placed: { [LOWER]: "plant-snake-cutting" }, cuttings: ["plant-snake-cutting", "plant-snake-cutting", "plant-snake", "nope", 5, null] });
    expect(parsed.cuttings).toEqual(["plant-snake-cutting"]);
    expect(parsed.placed[LOWER]).toBe("plant-snake-cutting");
    expect(parseDecor({ cuttings: "plant-snake-cutting" }).cuttings).toBeUndefined();
    expect(parseDecor({ cuttings: { a: 1 } }).cuttings).toBeUndefined();
    expect(parseDecor(null).cuttings).toBeUndefined();
  });

  it("an older build (which knows no cutting) reads a new save, ignores the field and drops the placement", () => {
    const d = fresh();
    d.hold("plant-pothos-cutting");
    d.place(LOWER, "plant-pothos-cutting");
    const raw = JSON.parse(JSON.stringify(d));
    const oldData: DecorData = { ...DECOR_DATA, items: DECOR_DATA.items.filter((i) => !i.ephemeral) };
    const old = new Decor(oldData);
    old.load(raw);
    expect(old.heldIn(LOWER)).toBeUndefined();
    expect(JSON.parse(JSON.stringify(old)).cuttings).toBeUndefined();
    expect(old.owns("plant-pothos-cutting")).toBe(false);
    // And the save the older build writes loads in the new one with the sill empty: nothing was lost that the parent did not keep.
    const back = fresh();
    back.load(JSON.parse(JSON.stringify(old)));
    expect(back.heldIn(LOWER)).toBeUndefined();
  });

  it("reset clears the held list", () => {
    const d = fresh();
    d.hold("plant-pothos-cutting");
    d.place(LOWER, "plant-pothos-cutting");
    d.reset();
    expect(d.owns("plant-pothos-cutting")).toBe(false);
    expect(d.holds("plant-pothos-cutting")).toBe(false);
    expect(d.heldIn(LOWER)).toBeUndefined();
    expect(JSON.parse(JSON.stringify(d)).cuttings).toBeUndefined();
  });

  it("holding is free of the owned cap", () => {
    const d = fresh();
    const cap = DECOR as { maxOwned: number };
    const was = cap.maxOwned;
    try {
      cap.maxOwned = d.entries().length;
      expect(d.hold("plant-pothos-cutting")).toBe(true);
    } finally {
      cap.maxOwned = was;
    }
  });
});

describe("the release rule", () => {
  const sill = (): Decor => {
    const d = fresh();
    d.hold("plant-pothos-cutting");
    d.own("trinket-goose-egg");
    d.place(LOWER, "plant-pothos-cutting");
    return d;
  };

  it("replacing a cutting with a trinket makes it vanish: gone from your things, the save and after a reload", () => {
    const d = sill();
    expect(d.place(LOWER, "trinket-goose-egg")).toBe(true);
    expect(d.owns("plant-pothos-cutting")).toBe(false);
    expect(d.holds("plant-pothos-cutting")).toBe(false);
    expect(d.entries().some((e) => e.item.id === "plant-pothos-cutting")).toBe(false);
    expect(d.inventory().map((i) => i.id)).not.toContain("plant-pothos-cutting");
    const saved = JSON.parse(JSON.stringify(d));
    expect(saved.cuttings).toBeUndefined();
    expect(reload(d).owns("plant-pothos-cutting")).toBe(false);
    // It can be taken again at once.
    expect(d.hold("plant-pothos-cutting")).toBe(true);
  });

  it("choosing NOTHING for its place releases it", () => {
    const d = sill();
    expect(d.place(LOWER, null)).toBe(true);
    expect(d.owns("plant-pothos-cutting")).toBe(false);
    expect(d.entries().some((e) => e.item.id === "plant-pothos-cutting")).toBe(false);
  });

  it("moving it between the two places does not release it, and swapping with another place's item does not either", () => {
    const d = sill();
    expect(d.place(UPPER, "plant-pothos-cutting")).toBe(true);
    expect(d.heldIn(UPPER)?.id).toBe("plant-pothos-cutting");
    expect(d.heldIn(LOWER)).toBeUndefined();
    expect(d.owns("plant-pothos-cutting")).toBe(true);
    d.place(LOWER, "trinket-goose-egg");
    expect(d.place(LOWER, "plant-pothos-cutting")).toBe(true); // swap: the egg goes up
    expect(d.heldIn(UPPER)?.id).toBe("trinket-goose-egg");
    expect(d.heldIn(LOWER)?.id).toBe("plant-pothos-cutting");
    expect(d.owns("plant-pothos-cutting")).toBe(true);
    expect(d.owns("trinket-goose-egg")).toBe(true);
  });

  it("a cutting waiting in your things is not displaced by anything, and a placed one stays when a different cutting arrives", () => {
    const d = sill();
    d.hold("plant-spider-cutting");
    d.place(UPPER, "plant-snake-cutting"); // not held: refused
    expect(d.heldIn(UPPER)).toBeUndefined();
    d.place("pot-bowl", null);
    expect(d.owns("plant-spider-cutting")).toBe(true);
    expect(d.owns("plant-pothos-cutting")).toBe(true);
    expect(d.place(UPPER, "plant-spider-cutting")).toBe(true);
    expect(d.place(LOWER, "plant-spider-cutting")).toBe(true); // swaps the two cuttings
    expect(d.owns("plant-pothos-cutting")).toBe(true);
    expect(d.heldIn(UPPER)?.id).toBe("plant-pothos-cutting");
  });

  it("a plain item replaced is unaffected (still owned in the inventory)", () => {
    const d = sill();
    d.place(UPPER, "trinket-goose-egg");
    d.place(UPPER, null);
    expect(d.owns("trinket-goose-egg")).toBe(true);
    expect(d.inventory().map((i) => i.id)).toContain("trinket-goose-egg");
  });
});

describe("sync", () => {
  const docWith = (decor: Record<string, unknown>, device: string, activeAt: number): SyncDoc => {
    const read = normaliseDoc({ ...emptyDoc(), device, activeAt, progress: { ...emptyDoc().progress, decor } });
    if (!read.ok) throw new Error("bad");
    return read.doc;
  };
  const held = { owned: [], placed: { [LOWER]: "plant-pothos-cutting" }, cuttings: ["plant-pothos-cutting"] };
  const none = { owned: [], placed: {} };

  it("the winner's cuttings travel, from the newer-played side, both ways, and never enter `owned`", () => {
    const a = docWith(held, "aaa", NOW - 1000);
    const b = docWith(none, "bbb", NOW - 5000);
    for (const m of [mergeSaves(a, b, NOW), mergeSaves(b, a, NOW)]) {
      expect(m.progress.decor.cuttings).toEqual(["plant-pothos-cutting"]);
      expect(m.progress.decor.owned).not.toContain("plant-pothos-cutting");
      expect(m.progress.decor.placed[LOWER]).toBe("plant-pothos-cutting");
    }
    const c = docWith(held, "aaa", NOW - 5000);
    const e = docWith(none, "bbb", NOW - 1000);
    for (const m of [mergeSaves(c, e, NOW), mergeSaves(e, c, NOW)]) {
      // The released side is newer: the cutting stays gone, the union cannot bring it back.
      expect(m.progress.decor.cuttings).toBeUndefined();
      expect(m.progress.decor.placed[LOWER]).toBeUndefined();
    }
  });

  it("two documents that differ only in `cuttings` merge the same either way (a tie, so worldText decides)", () => {
    const a = docWith({ owned: [], placed: {}, cuttings: ["plant-spider-cutting"] }, "aaa", NOW);
    const b = docWith({ owned: [], placed: {}, cuttings: ["plant-snake-cutting"] }, "aaa", NOW);
    expect(canon(mergeSaves(a, b, NOW))).toBe(canon(mergeSaves(b, a, NOW)));
  });

  it("an ephemeral id in a synced `owned` is stripped, and a merged result reloads into the game with the cutting held", () => {
    const a = docWith({ owned: ["plant-spider-cutting", "art-barn"], placed: {} }, "aaa", NOW);
    expect(a.progress.decor.owned).not.toContain("plant-spider-cutting");
    const m = mergeSaves(docWith(held, "aaa", NOW), docWith(none, "bbb", 5), NOW);
    const d = fresh();
    d.load(m.progress.decor);
    expect(d.heldIn(LOWER)?.id).toBe("plant-pothos-cutting");
  });

  it("cuttings that are not in the data table are dropped when merging", () => {
    const m = mergeSaves(docWith({ owned: [], placed: {}, cuttings: ["plant-nope-cutting"] }, "aaa", NOW), emptyDoc(), NOW);
    expect(m.progress.decor.cuttings).toBeUndefined();
  });
});
