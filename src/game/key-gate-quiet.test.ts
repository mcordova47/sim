import { describe, expect, it } from "vitest";
import { NO_INPUT, type Controls } from "../input/controls";
import { AchievementsFeature, type KeyEventLike, type Listenable } from "./achievements/feature";
import { FakeStorage } from "./achievements/fake-storage";
import { DIALOG } from "./config";
import { Game } from "./game";
import type { Interactable } from "./interactable";
import type { Level } from "./level";
import { parseTileMap } from "./tilemap";

// Issue 212: after a key game ends the gate must wait for a short quiet pause, not lift the
// first frame with every key up (mashing leaves gaps of a tenth of a second).

const dt = 1 / 60;
const press: Controls = { ...NO_INPUT, interactPressed: true };
const gapFrames = Math.round(0.1 / dt);

class FakeKeys implements Listenable<KeyEventLike> {
  fns: ((e: KeyEventLike) => void)[] = [];
  addEventListener(_t: string, fn: (e: KeyEventLike) => void) {
    this.fns.push(fn);
  }
  press(code: string) {
    for (const fn of this.fns) fn({ code });
  }
}

type Task = Omit<Interactable, "zones">;
const typing = (id: string): Task => ({
  id, name: "Work", prompt: "Work", duration: 1, points: 10, activity: { type: "typing", lines: 1, text: ["abc"] },
});
const notes: Task = { id: "notes", name: "Practice", prompt: "Practice", duration: 1, points: 10, activity: { type: "notes", count: 1 } };
const room = (task: Task): Level => ({
  ...parseTileMap(["#########", "#.......#", "#..@X...#", "#.......#", "#########"], { X: { tasks: [task] } }),
  facing: "right",
});

// Mash until the task ends; the last frames carry real key presses.
function mashUntilEnd(game: Game, task: Task) {
  game.update(dt, NO_INPUT);
  game.update(dt, press);
  expect(game.interaction.busy).toBe(true);
  const typed = ["KeyA", "KeyB", "KeyC"];
  for (let i = 0; i < 300 && game.interaction.busy; i++) {
    const k = task.activity!.type === "typing" ? typed[Math.min(i, 2)] : "KeyD";
    game.update(dt, { ...NO_INPUT, keys: [k], keysDown: [k] });
  }
  expect(game.interaction.busy).toBe(false);
}
const quiet = (game: Game, frames: number) => { for (let i = 0; i < frames; i++) game.update(dt, NO_INPUT); };

const cases: [string, Task][] = [
  ["typing at the desk", typing("work")],
  ["typing in bed", typing("work-bed")],
  ["typing on the sofa", typing("work-sofa")],
  ["the notes game", notes],
];

describe.each(cases)("quiet window after %s", (_name, task) => {
  it("a 100 ms gap with every key up does not let L open the list", () => {
    const game = new Game(room(task), { random: () => 0.5 });
    const keys = new FakeKeys();
    const feature = new AchievementsFeature(game, { storage: new FakeStorage(), keys, start: "main" });
    mashUntilEnd(game, task);
    quiet(game, gapFrames);
    keys.press("KeyL");
    expect(feature.listVisible).toBe(false);
  });

  it("a 100 ms gap does not let an arrow walk or E start a task", () => {
    const game = new Game(room(task), { random: () => 0.5 });
    mashUntilEnd(game, task);
    const col = game.player.col;
    quiet(game, gapFrames);
    game.update(dt, { ...NO_INPUT, dir: "left", dirPressed: "left", keysDown: ["ArrowLeft"], keys: ["ArrowLeft"] });
    for (let i = 0; i < 20; i++) game.update(dt, { ...NO_INPUT, dir: "left", keysDown: ["ArrowLeft"] });
    expect(game.player.col).toBe(col);
    expect(game.player.stepping).toBe(false);
    game.update(dt, NO_INPUT);
    game.update(dt, { ...press, keys: ["KeyE"] });
    expect(game.interaction.busy).toBe(false);
  });

  it("a deliberate press a second after the end fires at once", () => {
    const game = new Game(room(task), { random: () => 0.5 });
    const keys = new FakeKeys();
    const feature = new AchievementsFeature(game, { storage: new FakeStorage(), keys, start: "main" });
    mashUntilEnd(game, task);
    quiet(game, Math.ceil(1 / dt));
    keys.press("KeyL");
    expect(feature.listVisible).toBe(true);
  });

  it("Escape is never stray", () => {
    const game = new Game(room(task), { random: () => 0.5 });
    const keys = new FakeKeys();
    new AchievementsFeature(game, { storage: new FakeStorage(), keys, start: "main" });
    mashUntilEnd(game, task);
    expect(game.hotkeyBlocked("Escape")).toBe(false);
  });

  it("a key still being mashed after the gap restarts the quiet window", () => {
    const game = new Game(room(task), { random: () => 0.5 });
    mashUntilEnd(game, task);
    quiet(game, gapFrames);
    game.update(dt, { ...NO_INPUT, keys: ["KeyQ"], keysDown: ["KeyQ"] });
    quiet(game, gapFrames);
    expect(game.hotkeyBlocked("KeyL")).toBe(true);
    quiet(game, Math.ceil(DIALOG.gateMaxSeconds / dt));
    expect(game.hotkeyBlocked("KeyL")).toBe(false);
  });
});
