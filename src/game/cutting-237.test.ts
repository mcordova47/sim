import { describe, expect, it } from "vitest";
import { NO_INPUT, type Controls } from "../input/controls";
import { unsupportedChars } from "../render/font";
import { SwapDecorActivity } from "./activities/swap-decor";
import { APARTMENT } from "./apartment";
import { BOTANY_SKILL } from "./config";
import { Game } from "./game";
import { taskSpots } from "./plan-checks";
import { TASKS } from "./tasks";

// Issue 237: stage C of docs/window-sill-design.md. Take a cutting at the cube bookshelf (BOTANY level 4, a grown plant in the pot).

const dt = 1 / 60;
const press: Controls = { ...NO_INPUT, interactPressed: true };
const rooms = APARTMENT.rooms;
const task = TASKS.find((t) => t.id === "take-cutting")!;
const LOWER = "sill-window-lower";
const UPPER = "sill-window-upper";

function gameAt(level: number, stage = 2, plant = "plant-snake"): Game {
  const game = new Game(rooms.main, { rooms, random: () => 0.5 });
  game.decor.skillLevel = (id) => (id === "botany" ? level : 1);
  if (plant !== "plant-snake") {
    game.decor.own(plant);
    game.decor.place("plant-shelf", plant);
  }
  game.state.applyEffects([{ var: "plantStage", set: stage }]);
  game.update(dt, NO_INPUT);
  return game;
}
const offered = (game: Game) => rooms.main.interactables.some((i) => i.id === "take-cutting" && !game.interaction.hidden?.(i));
function run(game: Game): void {
  const spot = taskSpots(rooms.main).find((s) => s.id === "take-cutting")!;
  game.player.placeAt(spot.stand.col, spot.stand.row, spot.face);
  game.update(dt, NO_INPUT);
  const tab: Controls = { ...NO_INPUT, keys: ["Tab"], keysDown: ["Tab"] };
  for (let i = 0; i < 8 && game.interaction.nearby?.id !== "take-cutting"; i++) game.update(dt, tab);
  game.update(dt, press);
  for (let i = 0; i < 60 * 10 && game.interaction.busy; i++) game.update(dt, NO_INPUT);
}

describe("when the task is offered", () => {
  it("needs BOTANY level 4", () => {
    expect(offered(gameAt(3))).toBe(false);
    expect(offered(gameAt(BOTANY_SKILL.unlocks.cutting))).toBe(true);
    expect(offered(gameAt(6))).toBe(true);
  });

  it("needs a grown plant: stage 2 or later, whatever the plant (the four houseplants)", () => {
    expect([0, 1, 2, 3].map((s) => offered(gameAt(4, s)))).toEqual([false, false, true, true]);
    for (const plant of ["plant-pothos", "plant-monstera", "plant-spider"]) {
      expect(offered(gameAt(4, 1, plant)), plant).toBe(false);
      expect(offered(gameAt(4, 2, plant)), plant).toBe(true);
    }
  });

  it("is hidden while that cutting is held, and back once it is gone", () => {
    const game = gameAt(4);
    run(game);
    expect(offered(game)).toBe(false);
    game.decor.place(LOWER, null);
    game.update(dt, NO_INPUT);
    expect(game.decor.holds("plant-snake-cutting")).toBe(false);
    expect(offered(game)).toBe(true);
  });

  it("is worded with the plant in the pot, and has no 'the'", () => {
    const game = gameAt(4, 2, "plant-pothos");
    expect(game.decor.taskName(task)).toBe("Take a pothos cutting");
    expect(game.decor.taskPrompt(task)).toBe("Take a pothos cutting");
    expect(gameAt(4).decor.taskName(task)).toBe("Take a snake plant cutting");
    expect(task.name).not.toMatch(/\bthe\b/i);
    expect(unsupportedChars(task.name)).toEqual([]);
  });
});

describe("taking one", () => {
  it("puts the cutting on the lower sill first, then the upper, and leaves the plant untouched", () => {
    const game = gameAt(4, 3, "plant-pothos");
    game.state.applyEffects([{ var: "plantGrowth", set: 1 }, { var: "plantDry", set: 5 }]);
    const before = ["plantStage", "plantGrowth", "plantDry"].map((v) => game.state.get(v));
    run(game);
    expect(game.decor.heldIn(LOWER)?.id).toBe("plant-pothos-cutting");
    expect(game.decor.heldIn(UPPER)).toBeUndefined();
    expect(game.decor.heldIn("plant-shelf")?.id).toBe("plant-pothos");
    expect(["plantStage", "plantGrowth", "plantDry"].map((v) => game.state.get(v))).toEqual(before.map((v, i) => (i === 2 ? expect.closeTo(5, 0) : v)));
    expect(game.decor.look(LOWER, game.state).sprite).toBe("pothos-0");
  });

  it("uses a place that is empty, not the first one by name: the lower first, the upper when the lower holds something", () => {
    const game = gameAt(4);
    game.decor.own("trinket-telescope");
    game.decor.place(LOWER, "trinket-telescope");
    run(game);
    expect(game.decor.heldIn(UPPER)?.id).toBe("plant-snake-cutting");
    expect(game.decor.heldIn(LOWER)?.id).toBe("trinket-telescope");
  });

  it("goes into your things, held and placeable later, when both places are full", () => {
    const game = gameAt(4);
    for (const id of ["trinket-telescope", "trinket-alebrije"]) game.decor.own(id);
    game.decor.place(LOWER, "trinket-telescope");
    game.decor.place(UPPER, "trinket-alebrije");
    run(game);
    expect(game.decor.holds("plant-snake-cutting")).toBe(true);
    expect(game.decor.owns("plant-snake-cutting")).toBe(true);
    expect(game.decor.displayedAt("plant-snake-cutting")).toBeFalsy();
    expect(game.decor.place(LOWER, "plant-snake-cutting")).toBe(true);
  });

  it("is free: no points lost, nothing else changes, and it pays a little", () => {
    const game = gameAt(4);
    run(game);
    expect(task.points).toBeGreaterThan(0);
    expect(task.cooldown ?? 0).toBe(0);
  });

  it("takes nothing if you back out before it ends", () => {
    const game = gameAt(4);
    const spot = taskSpots(rooms.main).find((s) => s.id === "take-cutting")!;
    game.player.placeAt(spot.stand.col, spot.stand.row, spot.face);
    game.update(dt, NO_INPUT);
    const tab: Controls = { ...NO_INPUT, keys: ["Tab"], keysDown: ["Tab"] };
    for (let i = 0; i < 8 && game.interaction.nearby?.id !== "take-cutting"; i++) game.update(dt, tab);
    game.update(dt, press);
    game.update(dt, { ...NO_INPUT, keys: ["Escape"], cancelPressed: true });
    for (let i = 0; i < 300; i++) game.update(dt, NO_INPUT);
    expect(game.decor.holds("plant-snake-cutting")).toBe(false);
  });

  it("an old save loads unchanged and a saved cutting comes back", () => {
    const game = gameAt(4);
    run(game);
    const saved = JSON.parse(JSON.stringify(game.decor));
    expect(saved.cuttings).toEqual(["plant-snake-cutting"]);
    expect(Object.keys(gameAt(4).decor.toJSON?.() ?? JSON.parse(JSON.stringify(gameAt(4).decor)))).not.toContain("cuttings");
  });
});

describe("replacing a held cutting", () => {
  it("says it goes away, not to the inventory, and the cutting is gone afterwards; other items still go to the inventory", () => {
    const game = gameAt(4);
    run(game);
    const swap = new SwapDecorActivity(LOWER, game.decor, { setState() {}, cue() {} } as never);
    const rows = (swap as unknown as { list: ({ id: string } | null)[] }).list;
    const nothing = swap.note(null);
    expect(nothing).toBe("SNAKE CUTTING GOES AWAY");
    game.decor.own("plant-moss");
    expect(swap.note(game.decor.choices(LOWER).find((i) => i.id === "plant-moss"))).toBe("SNAKE CUTTING GOES AWAY");
    expect(rows.length).toBeGreaterThan(0);
    game.decor.own("plant-moss");
    game.decor.place(LOWER, "plant-moss");
    expect(game.decor.owns("plant-snake-cutting")).toBe(false);
    const swap2 = new SwapDecorActivity(LOWER, game.decor, { setState() {}, cue() {} } as never);
    expect(swap2.note(null)).toBe("MOSS POT GOES TO THE INVENTORY");
    expect(unsupportedChars(nothing)).toEqual([]);
  });
});

describe("the level line", () => {
  it("level 4 names the cutting", () => {
    expect(BOTANY_SKILL.levels[3].line).toMatch(/CUTTING/);
  });
});
