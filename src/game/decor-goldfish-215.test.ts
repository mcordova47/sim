import { describe, expect, it, vi } from "vitest";
import { NO_INPUT } from "../input/controls";
import { unsupportedChars } from "../render/font";
import type { SpriteDrawer } from "../render/sprites";
import { ENCOUNTERS } from "./config";
import { APARTMENT } from "./apartment";
import { Decor, fits } from "./decor";
import { DECOR_DATA, DECOR_SLOTS, GOLDFISH_ITEMS, NOTE_MAX, TASK_NAME_MAX, closeName } from "./decor-data";
import { CHECKPOINTS } from "./delivery-checkpoints";
import { itemPool } from "./encounter-draw";
import { LADDER, tierOf } from "./encounter-ladder";
import { Game } from "./game";
import { fishAt, frameRegion } from "./goldfish";
import { examineTaskId } from "./tasks";

// Issue 215: the goldfish bowl, the first item that moves on its own (docs/npcs-research.md, "confined, moving").

const ID = "trinket-goldfish-bowl";
const item = DECOR_DATA.items.find((i) => i.id === ID)!;
const fish = item.swimmer!;
const slot = DECOR_SLOTS.find((s) => s.id === "trinket-desk")!;
const sprites = import.meta.glob("/art/src/*.sprite", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const grid = (name: string) => (sprites[`/art/src/${name}.sprite`] ?? "").split("\n").filter((l) => /^[.0-9a-m]+$/.test(l));
const SECOND = 1 / 30; // game hours in one second of play

describe("the goldfish bowl item", () => {
  it("is a trinket for the desk slot, a gift from a package with no gift day, and is not owned on a fresh game", () => {
    expect(GOLDFISH_ITEMS.map((i) => i.id)).toEqual([ID]);
    expect(item).toMatchObject({ kind: "trinket", how: "gift", from: "A PACKAGE", w: 16, h: 16, sprite: ID });
    expect(fits(slot, item)).toBe(true);
    expect(new Decor().owns(ID)).toBe(false);
    expect(CHECKPOINTS.some((c) => [c.item].flat().includes(ID))).toBe(false);
  });

  it("has a plain capitals name, a short Examine word and a deadpan note within 80 letters", () => {
    expect(unsupportedChars(item.name)).toEqual([]);
    expect(item.name).toBe(item.name.toUpperCase());
    expect(item.taskName!.length).toBeLessThanOrEqual(17);
    expect(item.taskName!.length).toBeLessThanOrEqual(TASK_NAME_MAX);
    expect(item.note!.length).toBeLessThanOrEqual(NOTE_MAX);
    expect(item.note).toBe(item.note!.toUpperCase());
    expect(unsupportedChars(item.note!)).toEqual([]);
    // Quiet collecting: nothing about feeding, care or dying.
    expect(item.note).not.toMatch(/FEED|HUNGRY|DIE|DEAD|CARE/);
  });

  it("is in the Odds and Ends Shop pool and on the ladder, normal, after the alebrijes", () => {
    expect(ENCOUNTERS.pool.kinds).toContain("trinket");
    expect(itemPool(DECOR_DATA.items).map((i) => i.id)).toContain(ID);
    const order = LADDER.map(([id]) => id);
    expect(order.indexOf(ID)).toBeGreaterThan(order.indexOf("trinket-alebrije-xolo-wolf"));
    expect(tierOf(ID)).toBe("normal");
  });

  it("owning, placing and saving it keeps nothing about the fish, and an old save loads as before", () => {
    const d = new Decor();
    expect(d.own(ID)).toBe(true);
    expect(d.canChange("trinket-desk")).toBe(true);
    expect(d.place("trinket-desk", ID)).toBe(true);
    const saved = JSON.parse(JSON.stringify(d.toJSON()));
    expect(saved.placed["trinket-desk"]).toBe(ID);
    expect(Object.keys(saved).sort()).toEqual(["owned", "placed"]);
    expect(JSON.stringify(saved.placed)).toBe(JSON.stringify({ "trinket-desk": ID }));
    const back = new Decor();
    back.load(saved);
    expect(back.shownIn("trinket-desk")?.id).toBe(ID);
    // A save written before this item existed.
    const old = new Decor();
    old.load({ owned: new Decor().toJSON().owned, placed: {} });
    expect(old.owns(ID)).toBe(false);
    expect(old.shownIn("trinket-desk")).toBeUndefined();
    // A save that places it but forgot to own it falls back to an empty slot, never throws.
    const odd = new Decor();
    expect(() => odd.load({ owned: [], placed: { "trinket-desk": ID } })).not.toThrow();
  });

  it("has a THINGS entry once owned", () => {
    const d = new Decor();
    d.own(ID);
    const e = d.entries().find((x) => x.item.id === ID)!;
    expect(e.from).toBe("FROM: A PACKAGE");
    expect(e.item.note).toBe(item.note);
  });
});

describe("the goldfish sprites", () => {
  const opaque = (rows: string[]) => rows.flatMap((r, y) => [...r].flatMap((c, x) => (c === "." ? [] : [{ x, y, c }])));
  it("the bowl and the empty bowl are inside the trinket box (cols 3 to 12, rows 5 to 12), foot on row 12, palette only", () => {
    for (const name of [ID, `${ID}-empty`]) {
      const rows = grid(name);
      expect(rows, name).toHaveLength(16);
      const px = opaque(rows);
      expect(Math.min(...px.map((p) => p.x)), name).toBeGreaterThanOrEqual(3);
      expect(Math.max(...px.map((p) => p.x)), name).toBeLessThanOrEqual(12);
      expect(Math.min(...px.map((p) => p.y)), name).toBeGreaterThanOrEqual(5);
      expect(Math.max(...px.map((p) => p.y)), name).toBe(12);
    }
  });
  it("the empty bowl has no orange in it and the still bowl has the fish at the fixed spot", () => {
    expect(opaque(grid(`${ID}-empty`)).filter((p) => "cd".includes(p.c))).toEqual([]);
    const still = opaque(grid(ID)).filter((p) => "cd".includes(p.c));
    expect(still.length).toBeGreaterThan(2);
    for (const p of still) {
      expect(p.x).toBeGreaterThanOrEqual(fish.still.x);
      expect(p.x).toBeLessThan(fish.still.x + fish.frame.w);
      expect(p.y).toBeGreaterThanOrEqual(fish.still.y);
      expect(p.y).toBeLessThan(fish.still.y + fish.frame.h);
    }
    // Everything else is the empty bowl.
    const empty = new Map(opaque(grid(`${ID}-empty`)).map((p) => [`${p.x},${p.y}`, p.c]));
    for (const p of opaque(grid(ID))) {
      if (p.x >= fish.still.x && p.x < fish.still.x + fish.frame.w && p.y >= fish.still.y && p.y < fish.still.y + fish.frame.h) continue;
      expect(empty.get(`${p.x},${p.y}`), `${p.x},${p.y}`).toBe(p.c);
    }
  });
  it("has a 48x48 close-up and a sheet with the three frames facing each way and a bubble", () => {
    const close = grid(closeName(ID));
    expect(close).toHaveLength(48);
    for (const r of close) expect(r).toMatch(/^[.0-9a-m]{48}$/);
    expect(opaque(close).length).toBeGreaterThan(600);
    const sheet = grid(fish.sheet);
    expect(sheet).toHaveLength(16);
    for (const facing of ["right", "left"] as const) {
      for (const frame of [0, 1, 2] as const) {
        const r = frameRegion(fish, { x: 0, y: 0, facing, frame, bubble: null });
        let n = 0;
        for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (sheet[y][x] !== ".") n++;
        expect(n, `${facing} ${frame}`).toBeGreaterThanOrEqual(3);
      }
    }
    expect(sheet[fish.bubble.y][fish.bubble.x]).not.toBe(".");
  });
});

// The water of the empty bowl: the cells a fish may be drawn on without leaving the glass.
const water = new Set(opaque2(grid(`${ID}-empty`)).filter((p) => "ig5".includes(p.c)).map((p) => `${p.x},${p.y}`));
function opaque2(rows: string[]) { return rows.flatMap((r, y) => [...r].flatMap((c, x) => (c === "." ? [] : [{ x, y, c }]))); }

describe("fishAt: the wander is a pure function of game time", () => {
  const clockAt = (hours: number, start = 8) => (start + hours) % 24;
  it("is the same for the same time, differs with the seed, and holds the clock-independent parts", () => {
    for (const h of [0, 0.37, 5, 123.456]) expect(fishAt(fish, h, clockAt(h))).toEqual(fishAt(fish, h, clockAt(h)));
    const other = { ...fish, seed: 216 };
    let different = 0;
    for (let i = 0; i < 200; i++) if (JSON.stringify(fishAt(other, i * 0.05, 9)) !== JSON.stringify(fishAt(fish, i * 0.05, 9))) different++;
    expect(different).toBeGreaterThan(100);
  });

  it("stays inside the glass at every sampled time over a simulated day and a week, with a legal frame and bubble", () => {
    let samples = 0, bubbles = 0, turns = 0, left = 0, right = 0;
    const seen = new Set<string>();
    for (const [days, step] of [[1, 1 / 60], [7, 0.5]] as const) {
      for (let s = 0; s < days * 24 * 30; s += step) {
        const h = s * SECOND;
        const p = fishAt(fish, h, clockAt(h));
        samples++;
        expect(p.x).toBeGreaterThanOrEqual(fish.swim.x0);
        expect(p.x).toBeLessThanOrEqual(fish.swim.x1);
        expect(p.y).toBeGreaterThanOrEqual(fish.swim.y0);
        expect(p.y).toBeLessThanOrEqual(fish.swim.y1);
        expect([0, 1, 2]).toContain(p.frame);
        // Every pixel of the fish is on water, so it never crosses the glass.
        for (let dy = 0; dy < fish.frame.h; dy++) for (let dx = 0; dx < fish.frame.w; dx++) if (!water.has(`${p.x + dx},${p.y + dy}`)) throw new Error(`fish at ${p.x},${p.y} (t=${s}s) leaves the water at ${p.x + dx},${p.y + dy}`);
        if (p.bubble) {
          bubbles++;
          expect(water.has(`${p.bubble.x},${p.bubble.y}`), `bubble ${p.bubble.x},${p.bubble.y}`).toBe(true);
        }
        if (p.frame === 2) turns++;
        if (p.facing === "left") left++; else right++;
        seen.add(`${p.x},${p.y}`);
      }
    }
    expect(samples).toBeGreaterThan(5000);
    expect(bubbles).toBeGreaterThan(20);
    expect(turns).toBeGreaterThan(20);
    expect(left).toBeGreaterThan(samples * 0.2);
    expect(right).toBeGreaterThan(samples * 0.2);
    expect(seen.size).toBeGreaterThanOrEqual(8);
  });

  it("never jumps: a frame later it is at most a pixel away", () => {
    let prev = fishAt(fish, 0, 8);
    for (let s = 1 / 60; s < 3600; s += 1 / 60) {
      const p = fishAt(fish, s * SECOND, clockAt(s * SECOND));
      expect(Math.abs(p.x - prev.x), `x at ${s}s`).toBeLessThanOrEqual(1);
      expect(Math.abs(p.y - prev.y), `y at ${s}s`).toBeLessThanOrEqual(1);
      prev = p;
    }
  });

  it("wags its tail while it swims, and the turn frame shows only when it changes the way it faces", () => {
    let prev = fishAt(fish, 0, 8);
    let wags = 0, flipsWithTurn = 0, flips = 0;
    for (let s = 1 / 60; s < 1800; s += 1 / 60) {
      const p = fishAt(fish, s * SECOND, clockAt(s * SECOND));
      if (p.frame !== prev.frame && p.frame !== 2 && prev.frame !== 2) wags++;
      if (p.facing !== prev.facing) { flips++; if (p.frame === 2 || prev.frame === 2) flipsWithTurn++; }
      prev = p;
    }
    expect(wags).toBeGreaterThan(200);
    expect(flips).toBeGreaterThan(5);
    expect(flipsWithTurn).toBe(flips);
  });

  it("drifts to the bottom at night (the clock from 22 to 7) and is higher up by day, and keeps moving", () => {
    const mean = (from: number, to: number) => {
      let sum = 0, n = 0;
      const xs = new Set<number>();
      for (let s = 0; s < 6 * 3600 * 0 + 12 * 24 * 30; s += 0.5) {
        const h = s * SECOND;
        const c = clockAt(h, 0);
        const inn = from < to ? c >= from && c < to : c >= from || c < to;
        if (!inn) continue;
        const p = fishAt(fish, h + 24 * 20, c);
        sum += p.y; n++; xs.add(p.x);
      }
      return { y: sum / n, moved: xs.size };
    };
    const night = mean(22, 7), day = mean(9, 20);
    expect(night.y).toBeGreaterThan(day.y + 0.7);
    expect(night.moved).toBeGreaterThan(1);
  });

  it("holds one clear pose at the fixed spot, with no bubble, when reduced motion is asked", () => {
    for (const h of [0, 1, 17.3, 1234.5]) {
      expect(fishAt(fish, h, clockAt(h), true)).toEqual({ x: fish.still.x, y: fish.still.y, facing: "right", frame: 0, bubble: null });
    }
    expect(fish.still.x).toBeGreaterThanOrEqual(fish.swim.x0);
    expect(fish.still.x).toBeLessThanOrEqual(fish.swim.x1);
    expect(fish.still.y).toBeGreaterThanOrEqual(fish.swim.y0);
    expect(fish.still.y).toBeLessThanOrEqual(fish.swim.y1);
  });
});

describe("the fish in the room", () => {
  function setup(reducedMotion?: () => boolean) {
    const lines: string[] = [];
    const sp: SpriteDrawer = {
      has: () => true,
      draw: (_c, name, x, y) => void lines.push(`draw ${name} ${x} ${y}`),
      drawRegion: (_c, name, from, into) => void lines.push(`region ${name} ${from.x},${from.y} ${from.w}x${from.h} ${into.width}`),
    };
    const ctx = new Proxy({}, { get: () => () => undefined, set: () => true }) as unknown as CanvasRenderingContext2D;
    vi.stubGlobal("document", { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) });
    const game = new Game(APARTMENT.rooms.main, { rooms: APARTMENT.rooms, sprites: sp, random: () => 0.5, reducedMotion });
    game.decor.own(ID);
    game.decor.place("trinket-desk", ID);
    return { game, lines, ctx };
  }
  const frame = (s: ReturnType<typeof setup>) => {
    s.lines.length = 0;
    s.game.update(1 / 60, NO_INPUT);
    s.game.render(s.ctx, 0.5);
    return s.lines.filter((l) => l.includes("goldfish"));
  };

  it("draws the empty bowl and the fish over it, and the fish moves as game time passes", () => {
    const s = setup();
    const first = frame(s);
    expect(first[0]).toBe(`draw ${fish.under} ${slot.area.x} ${slot.area.y}`);
    expect(first.some((l) => l.startsWith(`region ${fish.sheet}`))).toBe(true);
    expect(first.some((l) => l.startsWith(`draw ${ID} `))).toBe(false);
    const seen = new Set<string>();
    for (let i = 0; i < 60 * 60; i++) {
      s.game.update(1 / 60, NO_INPUT);
      if (i % 30 === 0) { s.lines.length = 0; s.game.render(s.ctx, 0.5); seen.add(s.lines.filter((l) => l.startsWith("region")).join("|")); }
    }
    expect(seen.size).toBeGreaterThan(3);
  });

  it("draws only the item's still bowl, no fish layer, with reduced motion", () => {
    const s = setup(() => true);
    for (let i = 0; i < 600; i++) {
      const l = frame(s);
      expect(l).toEqual([`draw ${ID} ${slot.area.x} ${slot.area.y}`]);
    }
  });

  it("is offered to Display and, once shown, to Examine, and costs nothing", () => {
    const s = setup();
    expect(s.game.decor.shownIn("trinket-desk")?.id).toBe(ID);
    const task = s.game.currentLevel.interactables.find((t) => t.id === examineTaskId("trinket-desk"));
    expect(task).toBeDefined();
  });
});
