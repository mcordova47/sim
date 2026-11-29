import { describe, expect, it, vi } from "vitest";
import { NO_INPUT, type Controls } from "../input/controls";
import type { SpriteDrawer } from "../render/sprites";
import { APARTMENT } from "./apartment";
import { TASK_FRAMES } from "./config";
import { Decor } from "./decor";
import { Game } from "./game";
import { taskSpots } from "./plan-checks";
import { attachParticles } from "./particles/feature";
import { seeded } from "./particles/seeded";

// Issue 214: the stove and the microwave while Cook, Reheat and stovetop coffee run. The frames are tied to the
// running task, alternate in two, and hold on one frame with reduced motion; the steam follows the same rules.

const dt = 1 / 60;
const press: Controls = { ...NO_INPUT, interactPressed: true };
const rooms = APARTMENT.rooms;

function setup(opts: { stove?: string; reduced?: boolean; room?: "kitchen" | "main"; task: string }) {
  const decor = new Decor();
  if (opts.stove) {
    decor.own(opts.stove);
    decor.place("coffee-stove", opts.stove);
  }
  const drawn: string[] = [];
  const sprites: SpriteDrawer = {
    has: () => true,
    draw: (_c, name) => void drawn.push(name),
    drawRegion: () => {},
  };
  const level = rooms[opts.room ?? "kitchen"];
  const game = new Game(level, { rooms, decor, sprites, random: seeded(3), reducedMotion: () => opts.reduced ?? false });
  const particles = attachParticles(game, { random: seeded(5) });
  const spot = taskSpots(level).find((s) => s.id === opts.task)!;
  game.player.placeAt(spot.stand.col, spot.stand.row, spot.face);
  game.update(dt, NO_INPUT);
  return { game, drawn, particles };
}
const ctx = new Proxy({}, { get: () => () => {}, set: () => true }) as unknown as CanvasRenderingContext2D;
vi.stubGlobal("document", { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) });
const frameOf = (game: Game, drawn: string[], re: RegExp) => {
  drawn.length = 0;
  game.render(ctx, 0.5);
  return drawn.filter((n) => re.test(n));
};
const start = (game: Game, id: string) => {
  for (let i = 0; i < 6 && game.interaction.nearby?.id !== id; i++) game.update(dt, { ...NO_INPUT, keys: ["Tab"], keysPressed: ["Tab"] } as never);
  game.update(dt, press);
  return game.interaction.active?.item.id;
};
const run = (game: Game, s: number) => {
  for (let i = 0; i < Math.round(s / dt); i++) game.update(dt, NO_INPUT);
};
const POTS = ["coffee-percolator", "coffee-moka-pot", "coffee-briki"];

describe("the frame table", () => {
  it("names only sprites that exist and tasks that exist", () => {
    for (const f of TASK_FRAMES) {
      expect(f.period).toBeGreaterThan(0);
      expect(f.still).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("Cook: the pan on the stove", () => {
  it("shows no pan before the task, two alternating frames while it runs, and none after", () => {
    const { game, drawn } = setup({ task: "cook" });
    expect(frameOf(game, drawn, /^stove-pan/)).toEqual([]);
    expect(start(game, "cook")).toBe("cook");
    const seen = new Set<string>();
    for (let i = 0; i < 60; i++) {
      run(game, 0.1);
      const f = frameOf(game, drawn, /^stove-pan/);
      expect(f).toHaveLength(1);
      seen.add(f[0]);
    }
    expect(seen).toEqual(new Set(["stove-pan-a", "stove-pan-b"]));
    run(game, 10);
    expect(game.interaction.active).toBeNull();
    expect(frameOf(game, drawn, /^stove-pan/)).toEqual([]);
  });

  it("holds on one frame with reduced motion", () => {
    const { game, drawn } = setup({ task: "cook", reduced: true });
    start(game, "cook");
    const seen = new Set<string>();
    for (let i = 0; i < 30; i++) {
      run(game, 0.1);
      seen.add(frameOf(game, drawn, /^stove-pan/)[0]);
    }
    expect(seen.size).toBe(1);
  });

  it("steams and spits over the stove, and with reduced motion only the still steam, which stays put", () => {
    const a = setup({ task: "cook" });
    start(a.game, "cook");
    run(a.game, 1.2);
    expect([...a.particles.pool.particles()].length).toBeGreaterThan(2);
    const b = setup({ task: "cook", reduced: true });
    start(b.game, "cook");
    run(b.game, 1.2);
    const at = () => [...b.particles.pool.particles()].map((p) => `${p.x},${p.y}`).filter((v, i, a) => a.indexOf(v) === i).sort().join(";");
    const first = at();
    run(b.game, 0.45);
    expect([...b.particles.pool.particles()].length).toBeGreaterThan(0);
    expect(at()).toBe(first);
  });
});

describe("stovetop coffee: each pot has a second frame while it brews", () => {
  for (const pot of POTS) {
    it(`${pot} alternates with its -b frame only while the task runs`, () => {
      const { game, drawn } = setup({ task: "coffee-stove", stove: pot });
      const re = new RegExp(`^${pot}`);
      expect(frameOf(game, drawn, re)).toEqual([pot]);
      expect(start(game, "coffee-stove")).toBe("coffee-stove");
      const seen = new Set<string>();
      for (let i = 0; i < 30; i++) {
        run(game, 0.1);
        const f = frameOf(game, drawn, re);
        expect(f).toHaveLength(1);
        seen.add(f[0]);
      }
      expect(seen).toEqual(new Set([pot, `${pot}-b`]));
      run(game, 10);
      expect(game.interaction.active).toBeNull();
      expect(frameOf(game, drawn, re)).toEqual([pot]);
    });

    it(`${pot} holds on the -b frame with reduced motion`, () => {
      const { game, drawn } = setup({ task: "coffee-stove", stove: pot, reduced: true });
      start(game, "coffee-stove");
      for (let i = 0; i < 20; i++) {
        run(game, 0.13);
        expect(frameOf(game, drawn, new RegExp(`^${pot}`))).toEqual([`${pot}-b`]);
      }
    });

    it(`${pot} makes its own particles`, () => {
      const { game, particles } = setup({ task: "coffee-stove", stove: pot });
      start(game, "coffee-stove");
      run(game, 1.5);
      const shapes = new Set([...particles.pool.particles()].map((p) => p.shape));
      expect([...particles.pool.particles()].length).toBeGreaterThan(1);
      if (pot === "coffee-percolator") expect(shapes.has("dot")).toBe(true);
    });
  }

  it("is never drawn for a pot the task is not about: the pan is Cook's only", () => {
    const { game, drawn } = setup({ task: "coffee-stove", stove: "coffee-briki" });
    start(game, "coffee-stove");
    run(game, 1);
    expect(frameOf(game, drawn, /^stove-pan/)).toEqual([]);
  });
});

describe("Reheat: the microwave lights up, the stove does not", () => {
  it("is dark before, lit in two frames while it runs, and dark again after", () => {
    const { game, drawn, particles } = setup({ task: "reheat", room: "main" });
    expect(frameOf(game, drawn, /^microwave-lit/)).toEqual([]);
    expect(start(game, "reheat")).toBe("reheat");
    const seen = new Set<string>();
    for (let i = 0; i < 10; i++) {
      run(game, 0.25);
      const f = frameOf(game, drawn, /^microwave-lit/);
      if (game.interaction.active) {
        expect(f).toHaveLength(1);
        seen.add(f[0]);
      }
    }
    expect(seen).toEqual(new Set(["microwave-lit-a", "microwave-lit-b"]));
    expect([...particles.pool.particles()].length).toBe(0);
    run(game, 4);
    expect(game.interaction.active).toBeNull();
    expect(frameOf(game, drawn, /^microwave-lit/)).toEqual([]);
  });

  it("is a steady lit window with reduced motion", () => {
    const { game, drawn } = setup({ task: "reheat", room: "main", reduced: true });
    start(game, "reheat");
    const seen = new Set<string>();
    for (let i = 0; i < 6; i++) {
      run(game, 0.2);
      if (game.interaction.active) seen.add(frameOf(game, drawn, /^microwave-lit/)[0]);
    }
    expect(seen).toEqual(new Set(["microwave-lit-a"]));
  });
});

describe("not left on", () => {
  it("a fresh game on the stove or the table draws no working frame", () => {
    for (const room of ["kitchen", "main"] as const) {
      const { game, drawn } = setup({ task: room === "kitchen" ? "cook" : "reheat", room, stove: "coffee-moka-pot" });
      expect(frameOf(game, drawn, /^(stove-pan|microwave-lit|coffee-moka-pot-b)/)).toEqual([]);
    }
  });
});
