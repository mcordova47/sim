import { describe, expect, it } from "vitest";
import { NO_INPUT } from "../input/controls";
import { APARTMENT } from "./apartment";
import { Game } from "./game";
import { taskSpots } from "./plan-checks";
import { STATE_VARS } from "./state-vars";
import { TASKS } from "./tasks";

// Issue 216: a plate already on the table is eaten without a clean plate, however many dishes are piled up.

const dt = 1 / 60;
const rooms = APARTMENT.rooms;
const press = { ...NO_INPUT, interactPressed: true };
const newGame = () => new Game(rooms.main, { rooms, random: () => 0.5 });
const item = (id: string) => Object.values(rooms).flatMap((r) => r.interactables).find((i) => i.id === id)!;
// The main room offering only this task, so the table does not ask which one.
function onlyGame(id: string): Game {
  const main = { ...rooms.main, interactables: rooms.main.interactables.filter((i) => i.id === id) };
  return new Game(main, { rooms: { ...rooms, main }, random: () => 0.5 });
}
const set = (g: Game, vars: Record<string, number>) => g.state.applyEffects(Object.entries(vars).map(([v, n]) => ({ var: v, set: n })));
const TABLE_TASKS = ["eat-dinner", "eat-takeout", "drink-coffee", "cook", "reheat"];

function run(game: Game, id: string) {
  const spot = taskSpots(rooms.main).find((s) => s.id === id)!;
  game.player.placeAt(spot.stand.col, spot.stand.row, spot.face);
  game.update(dt, NO_INPUT);
  game.update(dt, press);
  for (let i = 0; i < 60 * 30 && game.interaction.busy; i++) game.update(dt, game.dialogOpen && i % 20 === 0 ? press : NO_INPUT);
}

describe("Eat dinner with a plate out and dirty dishes", () => {
  it.each([0, 8, 9])("a plate on the table is eatable with %i dirty dishes", (dishes) => {
    const game = onlyGame("eat-dinner");
    set(game, { plate: 1, dishes });
    expect(game.interaction.canStart(item("eat-dinner")), game.interaction.unavailableReason(item("eat-dinner")) ?? "").toBe(true);
    run(game, "eat-dinner");
    expect(game.state.get("plate")).toBe(0);
    const max = STATE_VARS.find((v) => v.id === "dishes")!.max;
    expect(game.state.get("dishes")).toBe(Math.min(max, dishes + 2)); // still adds dishes, clamped to the limit
    expect(game.state.get("dishes")).toBeLessThanOrEqual(max);
  });

  it("still needs food on the table and no takeout waiting", () => {
    const game = newGame();
    set(game, { plate: 0, dishes: 9 });
    expect(game.interaction.unavailableReason(item("eat-dinner"))).toBe("NO FOOD ON THE TABLE");
    set(game, { plate: 1, takeout: 1 });
    expect(game.interaction.unavailableReason(item("eat-dinner"))).toBe("TAKEOUT IS WAITING");
  });

  it("Cook and Reheat still refuse with no clean plates", () => {
    const game = newGame();
    set(game, { plate: 0, dishes: 9 });
    for (const id of ["cook", "reheat"]) expect(game.interaction.unavailableReason(item(id)), id).toBe("NO CLEAN PLATES");
  });

  it("washing up stays available and the sink is not broken after eating at the limit", () => {
    const game = onlyGame("eat-dinner");
    set(game, { plate: 1, dishes: 9 });
    run(game, "eat-dinner");
    expect(game.state.get("dishes")).toBe(9);
    expect(game.interaction.canStart(item("dishes"))).toBe(true);
    const sink = new Game(rooms.main, { rooms, random: () => 0.5 });
    set(sink, { dishes: 9 });
    expect(sink.interaction.canStart(item("dishes"))).toBe(true);
  });

  // No state with food out where nothing at the table lets it be eaten or cleared.
  it.each([8, 9])("with food out and %i dirty dishes, some task lets it be eaten (all combinations)", (dishes) => {
    for (const plate of [0, 1]) for (const takeout of [0, 1]) for (const mug of [0, 1]) {
      if (takeout && !plate) continue; // takeout always comes with the plate
      const game = newGame();
      set(game, { plate, takeout, mug, dishes });
      const offered = TABLE_TASKS.filter((id) => TASKS.some((t) => t.id === id) && item(id) && game.interaction.canStart(item(id)));
      if (plate) expect(offered.some((id) => id === "eat-dinner" || id === "eat-takeout"), `plate ${plate} takeout ${takeout} mug ${mug}: ${offered}`).toBe(true);
    }
  });
});
