import { describe, expect, it } from "vitest";
import { NO_INPUT, type Controls } from "../input/controls";
import { TILE } from "./config";
import { APARTMENT } from "./apartment";
import { Decor, fits } from "./decor";
import { DECOR_DATA, DECOR_SLOTS } from "./decor-data";
import { Game } from "./game";
import { taskSpots } from "./plan-checks";
import { TASKS, examineTaskId, swapTaskId } from "./tasks";

// Issue 235: stage A of docs/window-sill-design.md. Two sill places, one on the lower half of each east window.

const dt = 1 / 60;
const TAB: Controls = { ...NO_INPUT, keys: ["Tab"] };
const main = APARTMENT.rooms.main;
const SILLS = ["sill-window-upper", "sill-window-lower"] as const;
const slot = (id: string) => DECOR_SLOTS.find((s) => s.id === id)!;
const item = (id: string) => DECOR_DATA.items.find((i) => i.id === id)!;

function nearWindow(decor: Decor, task: string) {
  const game = new Game(main, { rooms: APARTMENT.rooms, decor, random: () => 0.5 });
  const spot = taskSpots(main).find((s) => s.id === task)!;
  game.player.placeAt(spot.stand.col, spot.stand.row, spot.face);
  game.update(dt, NO_INPUT);
  return game;
}
const offered = (game: Game, id: string) => {
  for (let i = 0; i < 12; i++) {
    if (game.interaction.nearby?.id === id) return true;
    game.update(dt, TAB);
    game.update(dt, NO_INPUT);
  }
  return game.interaction.nearby?.id === id;
};

describe("the two sill places", () => {
  it("are 16x16 places on the lower part of each east window (4 px above the half so feet stand on the sill), with no default", () => {
    expect(slot("sill-window-upper")).toMatchObject({ area: { x: 288, y: 60, w: 16, h: 16 }, kinds: ["plant", "trinket"], plantKinds: ["dried", "low", "window"], object: "upper window" });
    expect(slot("sill-window-lower")).toMatchObject({ area: { x: 288, y: 108, w: 16, h: 16 }, kinds: ["plant", "trinket"], plantKinds: ["dried", "low", "window"], object: "lower window" });
    for (const id of SILLS) expect(slot(id).default).toBeUndefined();
  });

  it("are drawn as props on their own windows, at the slot's place, and the data check passes", () => {
    for (const id of SILLS) {
      const prop = main.props!.find((p) => p.slot === id)!;
      expect(prop.area).toEqual(slot(id).area);
    }
    expect(() => new Decor().checkLevel(main)).not.toThrow();
    expect(new Decor().swapProblems(main)).toEqual([]);
  });

  it("make the windows two pieces of their own, each with its own Examine and Change sill", () => {
    const upper = main.pieces.find((p) => p.name === "upper window")!, lower = main.pieces.find((p) => p.name === "lower window")!;
    expect([upper.bounds, lower.bounds].map((b) => [b.x, b.y, b.w, b.h])).toEqual([[288, 48, 16, 32], [288, 96, 16, 32]]);
    expect(main.pieces.some((p) => p.name === "window and blinds")).toBe(false);
    for (const id of SILLS) {
      expect(TASKS.find((t) => t.id === swapTaskId(id))).toMatchObject({ name: "Change sill", prompt: "Change sill", points: 0, cooldown: 0, decorSlot: id, activity: { type: "swap-decor" } });
      const piece = id === "sill-window-upper" ? upper : lower;
      const tiles = new Set(Array.from({ length: piece.bounds.h / TILE }, (_, i) => piece.bounds.y + i * TILE));
      for (const t of [swapTaskId(id), examineTaskId(id)]) expect(main.interactables.find((i) => i.id === t)!.zones.every((z) => tiles.has(z.y))).toBe(true);
    }
    // The blinds tasks are on both windows and follow the one state.
    for (const w of [upper, lower]) expect(main.interactables.filter((i) => ["open-blinds", "close-blinds"].includes(i.id) && i.zones.some((z) => z.y >= w.bounds.y && z.y < w.bounds.y + w.bounds.h)).length).toBe(2);
  });

  it("start empty: a fresh game has nothing on a sill, no placement saved and no new prompt", () => {
    const fresh = new Decor();
    for (const id of SILLS) {
      expect(fresh.heldIn(id)).toBeUndefined();
      expect(fresh.canChange(id)).toBe(false);
    }
    expect(fresh.toJSON().placed).toEqual({});
    for (const id of SILLS) {
      const game = nearWindow(fresh, swapTaskId(id));
      expect(offered(game, swapTaskId(id))).toBe(false);
      expect(offered(game, examineTaskId(id))).toBe(false);
    }
  });
});

describe("what a sill takes", () => {
  const takers = (id: string) => SILLS.filter((s) => fits(slot(s), item(id)));
  it("takes trinkets, still dried arrangements and still low plants", () => {
    for (const id of ["trinket-alebrije", "trinket-goose-egg", "plant-pampas", "plant-dried", "plant-lavender", "plant-eucalyptus", "plant-vase-dried", "plant-moss", "plant-succulent", "plant-cactus", "plant-bonsai"]) {
      expect(takers(id), id).toEqual([...SILLS]);
    }
  });
  it("does not take the four houseplants, the empty vase or bowl, instruments, art or the tree", () => {
    for (const id of ["plant-snake", "plant-pothos", "plant-monstera", "plant-spider", "plant-pot-empty", "plant-vase-empty", "plant-bowl-empty"]) {
      if (item(id)) expect(takers(id), id).toEqual([]);
    }
    for (const i of DECOR_DATA.items.filter((i) => i.kind === "instrument" || i.kind === "art" || i.plantKind === "house" || i.plantKind === "tree" || i.empty)) expect(takers(i.id), i.id).toEqual([]);
  });
  it("never offers an empty pot in the change list, and keeps them in their own pots", () => {
    const d = new Decor();
    for (const s of SILLS) expect(d.choices(s).some((i) => i.empty)).toBe(false);
    expect(d.choices("pot-vase").map((i) => i.id)).toContain("plant-vase-empty");
    expect(d.choices("pot-bowl").map((i) => i.id)).toContain("plant-bowl-empty");
  });
  it("has only the four cuttings (issue 236) of the window kind, and the window kind fits the sills", () => {
    expect(DECOR_DATA.items.filter((i) => i.plantKind === "window").map((i) => i.id)).toEqual(["plant-snake-cutting", "plant-pothos-cutting", "plant-monstera-cutting", "plant-spider-cutting"]);
    expect(slot("sill-window-lower").plantKinds).toContain("window");
  });
});

describe("using a sill", () => {
  it("Change sill appears once there is a spare, on its own window only; placing and emptying work", () => {
    const d = new Decor();
    d.own("trinket-goose-egg");
    for (const s of SILLS) expect(d.canChange(s)).toBe(true);
    expect(d.place("sill-window-lower", "trinket-goose-egg")).toBe(true);
    expect(d.heldIn("sill-window-lower")?.id).toBe("trinket-goose-egg");
    expect(d.displayedAt("trinket-goose-egg")?.id).toBe("sill-window-lower");
    expect(d.place("sill-window-lower", null)).toBe(true);
    expect(d.heldIn("sill-window-lower")).toBeUndefined();
    expect(d.toJSON().placed).toEqual({});
  });

  it("holds a trinket and a dried arrangement at once and moves one between the places", () => {
    const d = new Decor();
    d.own("trinket-goose-egg"); d.own("plant-pampas");
    d.place("sill-window-upper", "plant-pampas");
    d.place("sill-window-lower", "trinket-goose-egg");
    d.place("sill-window-lower", "plant-pampas"); // moving it: the places swap
    expect(d.heldIn("sill-window-lower")?.id).toBe("plant-pampas");
    expect(d.heldIn("sill-window-upper")?.id).toBe("trinket-goose-egg");
  });

  it("survives a reload, and an old save (no sill in it) loads unchanged", () => {
    const d = new Decor();
    d.own("plant-bonsai");
    d.place("sill-window-upper", "plant-bonsai");
    const e = new Decor();
    e.load(JSON.parse(JSON.stringify(d.toJSON())));
    expect(e.heldIn("sill-window-upper")?.id).toBe("plant-bonsai");
    const old = new Decor();
    old.load({ owned: ["plant-snake", "plant-bonsai"], placed: { "pot-bowl": "plant-bonsai" } });
    expect(old.heldIn("pot-bowl")?.id).toBe("plant-bonsai");
    for (const s of SILLS) expect(old.heldIn(s)).toBeUndefined();
  });

  it("the plant on the shelf is not paused or changed by a dried arrangement on a sill, and a sill adds no frozen variable", () => {
    const d = new Decor();
    d.own("plant-pampas");
    const before = [...d.frozenVars()].sort();
    d.place("sill-window-upper", "plant-pampas");
    expect([...d.frozenVars()].sort()).toEqual(before);
  });

  it("offers Examine only for a trinket, not for a plant on the sill", () => {
    const id = "sill-window-lower";
    const withTrinket = new Decor();
    withTrinket.own("trinket-goose-egg"); withTrinket.place(id, "trinket-goose-egg");
    expect(offered(nearWindow(withTrinket, examineTaskId(id)), examineTaskId(id))).toBe(true);
    const withPlant = new Decor();
    withPlant.own("plant-pampas"); withPlant.place(id, "plant-pampas");
    const game = nearWindow(withPlant, examineTaskId(id));
    expect(offered(game, examineTaskId(id))).toBe(false);
    expect(offered(game, swapTaskId(id))).toBe(true); // still can change what is there
    const desk = new Decor();
    desk.own("trinket-goose-egg"); desk.place("trinket-desk", "trinket-goose-egg");
    expect(offered(nearWindow(desk, examineTaskId("trinket-desk")), examineTaskId("trinket-desk"))).toBe(true);
  });
});

describe("feet on the sill (round 4)", () => {
  // The sprites as drawn (design H): the sill in the window sprites is an ink outline, a top surface (x 1 to 10) and a one-row front lip (mist) above the bottom outline.
  const files = import.meta.glob("/art/src/*.sprite", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
  const rows = (name: string) => files[`/art/src/${name}.sprite`].split("\n").filter((l) => l && !l.startsWith("#") && !l.startsWith("size"));
  const lipRow = (win: string[]) => win.findIndex((r) => r.slice(1, 11) === "5555555555");

  it("every item a sill takes has its lowest drawn row on the top surface, above the front lip, in every window look", () => {
    for (const look of ["window-blinds-open", "window-blinds-closed", "window-blinds"]) {
      const lip = lipRow(rows(look));
      expect(lip, look).toBeGreaterThan(0);
      for (const [id, windowY] of [["sill-window-upper", 48], ["sill-window-lower", 96]] as const) {
        const offset = slot(id).area.y - windowY;
        for (const i of DECOR_DATA.items.filter((i) => fits(slot(id), i))) {
          const art = rows(i.sprite);
          const foot = art.map((r) => /[^.]/.test(r)).lastIndexOf(true);
          expect(offset + foot, `${i.id} on ${id} (${look})`).toBeLessThan(lip);
        }
      }
    }
  });
});

describe("design H, the framed window (issue 250)", () => {
  const files = import.meta.glob("/art/src/*.sprite", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
  const rows = (name: string) => files[`/art/src/${name}.sprite`].split("\n").filter((l) => l && !l.startsWith("#") && !l.startsWith("size"));
  const LOOKS = ["window-blinds-open", "window-blinds-closed", "window-blinds"];

  it("every look is 16x32 with the sill the full window length, a dusk jamb, a mist glass edge and an ink outline all round", () => {
    for (const look of LOOKS) {
      const r = rows(look);
      expect(r.length, look).toBe(32);
      for (const row of r) expect(row.length, look).toBe(16);
      expect(r[0], look).toBe("................");
      expect(r[1], look).toBe("1111111111111111"); // the top outline, the whole width
      expect(r[30], look).toBe("1111111111111111"); // the bottom outline
      expect(r[31], look).toBe("................");
      for (let y = 2; y <= 29; y++) {
        expect(r[y][0], `${look} row ${y}`).toBe("1"); // the sill's left outline
        expect(r[y][15], `${look} row ${y}`).toBe("1"); // the frame's outer edge
        expect(r[y].slice(1, 11).replace(/[56]/g, ""), `${look} row ${y}: only the top and the lip`).toBe("");
        expect(r[y][11], `${look} row ${y}: the jamb`).toMatch(/[16]/);
      }
    }
  });

  it("has the blinds stack at the top when open (rows 2 to 10, above the item cells) and the bar across the glass", () => {
    const open = rows("window-blinds-open");
    for (let y = 2; y <= 10; y++) expect(open[y].slice(12, 15), `open row ${y}`).toMatch(/^[a98]{3}$/);
    expect(open[11].slice(11, 16)).toBe("11111"); // the bar between the two panes
    expect(open[12].slice(12, 15)).toBe("4i5"); // glass below the bar
    const closed = rows("window-blinds-closed");
    for (let y = 2; y <= 29; y++) expect(closed[y].slice(12, 15), `closed row ${y}`).toMatch(/^[a9]{3}$/);
  });

  it("every item a sill takes stands inside the sill art: on the top surface, never on the left outline or past the glass into the ink edge", () => {
    for (const id of SILLS) {
      for (const i of DECOR_DATA.items.filter((i) => fits(slot(id), i))) {
        const cols = rows(i.sprite).flatMap((r) => [...r].flatMap((c, x) => (c === "." ? [] : [x])));
        // The four cuttings (issue 236) reuse the 16 px wide stage 2 plant art, so they reach x 0 and x 15: allowed for them only (a visual check, not a fit check).
        expect(Math.min(...cols), `${i.id} on ${id}`).toBeGreaterThanOrEqual(i.ephemeral ? 0 : 1);
        expect(Math.max(...cols), `${i.id} on ${id}`).toBeLessThanOrEqual(i.ephemeral ? 15 : 14);
      }
    }
  });

  it("covers the cuttings once they exist: every item of plantKind window fits both sills", () => {
    for (const i of DECOR_DATA.items.filter((i) => i.plantKind === "window")) expect(SILLS.filter((s) => fits(slot(s), i)), i.id).toEqual([...SILLS]);
  });
});
