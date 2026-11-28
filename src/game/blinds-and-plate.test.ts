import { describe, expect, it } from "vitest";
import { NO_INPUT } from "../input/controls";
import { APARTMENT } from "./apartment";
import { pickVariant } from "./appearance";
import { Game } from "./game";
import { taskSpots } from "./plan-checks";
import { ApartmentState } from "./state";
import { STATE_VARS } from "./state-vars";
import { TASKS } from "./tasks";

// Issue 065: blinds on both east windows, and the dinner plate.

const dt = 1 / 60;
const rooms = APARTMENT.rooms;
const press = { ...NO_INPUT, interactPressed: true };
const newGame = () => new Game(rooms.main, { rooms, random: () => 0.5 });
// The main room offering only these tasks, so the table does not ask which one.
function onlyGame(...ids: string[]): Game {
  const main = { ...rooms.main, interactables: rooms.main.interactables.filter((i) => ids.includes(i.id)) };
  return new Game(main, { rooms: { ...rooms, main }, random: () => 0.5 });
}

function finish(game: Game) {
  for (let i = 0; i < 60 * 30 && game.interaction.busy; i++) game.update(dt, game.dialogOpen && i % 20 === 0 ? press : NO_INPUT);
}
function stand(game: Game, col: number, row: number, face: "up" | "down" | "left" | "right") {
  game.player.placeAt(col, row, face);
  game.update(dt, NO_INPUT);
}
// Does the task at this spot (by its target tile row) start, and which is offered?
function spotsFor(id: string, targetRows: number[]) {
  return taskSpots(rooms.main).filter((s) => s.id === id && targetRows.includes(s.target.row) && s.target.col === 18);
}
// The upper window's top tile (row 3) has the radiator to its west, so it is reached at row 4.
const UPPER = [4];
const LOWER = [6, 7];
function offeredAt(game: Game, row: number): string | undefined {
  const spot = taskSpots(rooms.main).find((s) => (s.id === "open-blinds" || s.id === "close-blinds") && s.target.row === row && s.target.col === 18);
  expect(spot, `a blinds spot at row ${row}`).toBeDefined();
  stand(game, spot!.stand.col, spot!.stand.row, spot!.face);
  return game.interaction.nearby?.id;
}
function doAt(game: Game, row: number) {
  offeredAt(game, row);
  game.update(dt, press);
  finish(game);
}
function runTask(game: Game, id: string) {
  const spot = taskSpots(rooms.main).find((s) => s.id === id)!;
  stand(game, spot.stand.col, spot.stand.row, spot.face);
  game.update(dt, press);
  finish(game);
}

describe("blinds on both windows", () => {
  it("has both east windows reachable, each with the open and close tasks", () => {
    for (const rows of [UPPER, LOWER]) {
      for (const id of ["open-blinds", "close-blinds"]) expect(spotsFor(id, rows).length, `${id} rows ${rows}`).toBeGreaterThan(0);
    }
  });

  it("each window offers exactly the task that applies now, and either one changes both", () => {
    const game = newGame();
    for (const row of [UPPER[0], LOWER[0]]) expect(offeredAt(game, row)).toBe("open-blinds");
    doAt(game, UPPER[0]);
    expect(game.state.get("blinds")).toBe(1);
    for (const row of [UPPER[0], LOWER[0]]) expect(offeredAt(game, row)).toBe("close-blinds");
    for (let i = 0; i < 20 * 60; i++) game.update(dt, NO_INPUT);
    doAt(game, LOWER[0]);
    expect(game.state.get("blinds")).toBe(0);
    for (const row of [UPPER[0], LOWER[0]]) expect(offeredAt(game, row)).toBe("open-blinds");
  });

  it("draws both windows from the one blinds state", () => {
    const windows = (rooms.main.appearances ?? []).filter((a) => a.variants.some((v) => v.sprite === "window-blinds-open"));
    expect(windows.length).toBe(2);
    const st = new ApartmentState(STATE_VARS);
    for (const w of windows) expect(pickVariant(w.variants, st)?.sprite).toBe("window-blinds-closed");
    st.applyEffects([{ var: "blinds", set: 1 }]);
    for (const w of windows) expect(pickVariant(w.variants, st)?.sprite).toBe("window-blinds-open");
  });
});

describe("the mug on the table", () => {
  const mugProp = () => rooms.main.props!.find((p) => p.sprite === "mug-table")!;
  const shown = (g: Game) => g.state.matchesAll(mugProp().when);
  it("is a prop on the table that shows only while no full mug is carried or waiting", () => {
    expect(mugProp()).toBeDefined();
    expect(mugProp().on.name).toBe("dining table");
    const game = newGame();
    expect(game.state.get("mug")).toBe(0);
    expect(shown(game)).toBe(true);
    game.state.applyEffects([{ var: "mug", set: 1 }]);
    expect(shown(game)).toBe(false);
    game.state.applyEffects([{ var: "mug", set: 0 }]);
    expect(shown(game)).toBe(true);
  });
  it("leaves the table when coffee is made and comes back when it is drunk", () => {
    const game = onlyGame("coffee", "drink-coffee");
    game.state.applyEffects([{ var: "dishes", set: 0 }]);
    expect(shown(game)).toBe(true);
    runTask(game, "coffee");
    expect(game.state.get("mug")).toBe(1);
    expect(shown(game)).toBe(false);
    for (let i = 0; i < 60 * 30; i++) game.update(dt, NO_INPUT);
    runTask(game, "drink-coffee");
    expect(game.state.get("mug")).toBe(0);
    expect(shown(game)).toBe(true);
  });
  it("stays clear of the eat-table pose (table x 24..39) and sits within the table", () => {
    const m = mugProp();
    const table = m.on.bounds;
    const left = m.area.x - table.x + 4; // the mug starts 4 px into its 16x16 cell
    expect(left).toBeGreaterThanOrEqual(40);
    expect(m.area.x + m.area.w).toBeLessThanOrEqual(table.x + table.w);
  });
});

describe("the dinner plate", () => {
  const plate = (g: Game) => g.state.get("plate");
  it("starts off, and is a saved state variable", () => {
    expect(newGame().state.get("plate")).toBe(0);
    expect(STATE_VARS.find((v) => v.id === "plate")).toMatchObject({ initial: 0, min: 0, max: 1 });
  });
  it("reheat and cook put it out, eat-dinner takes it away", () => {
    const eff = (id: string) => TASKS.find((t) => t.id === id)!.effects;
    expect(eff("reheat")).toContainEqual({ var: "plate", set: 1 });
    expect(eff("cook")).toContainEqual({ var: "plate", set: 1 });
    expect(eff("eat-dinner")).toContainEqual({ var: "plate", set: 0 });
  });
  it("works in play: reheat sets it, eating clears it, eating without one is refused (issue 206)", () => {
    const eat = onlyGame("eat-dinner");
    const item = rooms.main.interactables.find((i) => i.id === "eat-dinner")!;
    expect(eat.interaction.canStart(item)).toBe(false);
    expect(eat.interaction.unavailableReason(item)).toBe("NO FOOD ON THE TABLE");
    const energy = eat.state.get("energy");
    const dishes = eat.state.get("dishes");
    runTask(eat, "eat-dinner");
    expect(plate(eat)).toBe(0);
    expect(eat.state.get("energy")).toBeLessThanOrEqual(energy); // no meal bonus (it only drains with time)
    expect(eat.state.get("dishes")).toBe(dishes);
    const reheat = onlyGame("reheat");
    runTask(reheat, "reheat");
    expect(plate(reheat)).toBe(1);
    // Eating takes it away.
    const both = onlyGame("eat-dinner");
    both.state.applyEffects([{ var: "plate", set: 1 }]);
    runTask(both, "eat-dinner");
    expect(plate(both)).toBe(0);
  });
  it("sleeping does not clear it", () => {
    const game = newGame();
    game.state.applyEffects([{ var: "plate", set: 1 }]);
    const sleep = rooms.main.interactables.find((i) => i.id === "sleep");
    expect(sleep).toBeDefined();
    expect(TASKS.find((t) => t.id === "sleep")!.effects ?? []).not.toContainEqual(expect.objectContaining({ var: "plate" }));
    expect(game.state.get("plate")).toBe(1);
  });
  it("switches the table between table-plate and table", () => {
    const t = (rooms.main.appearances ?? []).find((a) => a.variants.some((v) => v.sprite === "table-plate"))!;
    expect(t).toBeDefined();
    const st = new ApartmentState(STATE_VARS);
    expect(pickVariant(t.variants, st)?.sprite).toBe("table");
    st.applyEffects([{ var: "plate", set: 1 }]);
    expect(pickVariant(t.variants, st)?.sprite).toBe("table-plate");
  });
  it("loads an old save with no plate as plate 0", () => {
    const st = new ApartmentState(STATE_VARS);
    st.applyEffects(Object.entries({ dishes: 3 }).map(([id, v]) => ({ var: id, set: v })));
    expect(st.get("plate")).toBe(0);
  });
});

// Issue 206: eating needs food on the table, and the eating pose adds nothing of its own to the table.
describe("eating with food on the table (issue 206)", () => {
  it("cooking or reheating puts the food out and Eat dinner is then allowed; eating clears it and it is refused again", () => {
    const game = onlyGame("reheat", "eat-dinner");
    const eat = rooms.main.interactables.find((i) => i.id === "eat-dinner")!;
    expect(game.interaction.canStart(eat)).toBe(false);
    runTask(game, "reheat");
    expect(game.state.get("plate")).toBe(1);
    expect(game.interaction.canStart(eat)).toBe(true);
    runTask(game, "eat-dinner");
    expect(game.state.get("plate")).toBe(0);
    expect(game.interaction.unavailableReason(eat)).toBe("NO FOOD ON THE TABLE");
  });

  it("Cook and Reheat are refused while a meal is out, and Eat dinner is offered (no dead end)", () => {
    const game = onlyGame("reheat", "eat-dinner");
    const everyItem = Object.values(rooms).flatMap((r) => r.interactables);
    const by = (id: string) => everyItem.find((i) => i.id === id)!;
    expect(game.interaction.canStart(by("reheat"))).toBe(true);
    expect(game.interaction.canStart(by("cook"))).toBe(true);
    game.state.applyEffects([{ var: "plate", set: 1 }]);
    for (const id of ["reheat", "cook"]) expect(game.interaction.unavailableReason(by(id)), id).toBe("FOOD ALREADY ON THE TABLE");
    expect(game.interaction.canStart(by("eat-dinner"))).toBe(true);
    // Eating clears it, so cooking is possible again.
    runTask(game, "eat-dinner");
    expect(game.interaction.canStart(by("cook"))).toBe(true);
  });
});
