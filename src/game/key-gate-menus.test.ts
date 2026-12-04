import { describe, expect, it } from "vitest";
import { NO_INPUT, type Controls } from "../input/controls";
import { AchievementsFeature, type KeyEventLike, type Listenable } from "./achievements/feature";
import { FakeStorage } from "./achievements/fake-storage";
import { createActivity } from "./activity";
import "./activities";
import { APARTMENT } from "./apartment";
import { DIALOG } from "./config";
import { Decor } from "./decor";
import { Game } from "./game";
import { taskSpots } from "./plan-checks";
import { TASKS } from "./tasks";
import { registeredActivityTypes } from "./activity";

// Issue 257: the quiet window of issue 212 is for key-mashing tasks only. After a menu or list
// closes, the gate is the earlier rule: it lasts only while a real key is down.

const dt = 1 / 60;
const press: Controls = { ...NO_INPUT, interactPressed: true };
const TAB: Controls = { ...NO_INPUT, keys: ["Tab"] };
const down: Controls = { ...NO_INPUT, dirPressed: "down", dir: "down", keys: ["KeyS"], keysDown: ["KeyS"] };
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

const quiet = (game: Game, frames: number) => { for (let i = 0; i < frames; i++) game.update(dt, NO_INPUT); };

function standAt(game: Game, id: string) {
  const spot = taskSpots(APARTMENT.rooms.main).find((s) => s.id === id);
  if (!spot) throw new Error(`no spot for ${id}`);
  game.player.placeAt(spot.stand.col, spot.stand.row, spot.face);
  quiet(game, Math.ceil(DIALOG.gateQuietSeconds / dt) + 2);
}

// Opens a list task, moves the highlight with a held key, and closes it with E.
function closeList(id: string, owned: string[]) {
  const decor = new Decor();
  for (const o of owned) decor.own(o);
  const game = new Game(APARTMENT.rooms.main, { rooms: APARTMENT.rooms, decor, random: () => 0.5 });
  standAt(game, id);
  for (let i = 0; i < 6 && game.interaction.nearby?.id !== id; i++) game.update(dt, TAB);
  game.update(dt, press);
  expect(game.interaction.active?.item.id).toBe(id);
  game.update(dt, down);
  game.update(dt, { ...press, keys: ["KeyE"], keysDown: ["KeyE"] });
  expect(game.interaction.busy).toBe(false);
  return game;
}

const walkLeft: Controls = { ...NO_INPUT, dir: "left", dirPressed: "left", keysDown: ["ArrowLeft"], keys: ["ArrowLeft"] };

describe("after a menu or list closes", () => {
  it("an arrow pressed after a 100 ms gap walks at once", () => {
    const game = closeList("swap-art-table", ["art-test-barn", "art-test-desk"]);
    quiet(game, gapFrames);
    const before = `${game.player.col},${game.player.row}`;
    game.update(dt, walkLeft);
    for (let i = 0; i < 20; i++) game.update(dt, { ...NO_INPUT, dir: "left", keysDown: ["ArrowLeft"] });
    expect(`${game.player.col},${game.player.row}`).not.toBe(before);
  });

  it("the key that chose the entry still does nothing while it is held, and the next press after it lifts walks", () => {
    const game = closeList("swap-art-table", ["art-test-barn", "art-test-desk"]);
    const col = game.player.col;
    // Still holding E: nothing happens.
    for (let i = 0; i < 10; i++) game.update(dt, { ...NO_INPUT, keysDown: ["KeyE"] });
    expect(game.interaction.busy).toBe(false);
    expect(game.player.col).toBe(col);
    game.update(dt, NO_INPUT);
    game.update(dt, walkLeft);
    for (let i = 0; i < 20; i++) game.update(dt, { ...NO_INPUT, dir: "left", keysDown: ["ArrowLeft"] });
    expect(game.player.col).not.toBe(col);
  });

  it("the gate still ends at once for a held key that never lifts (cap)", () => {
    const game = closeList("swap-art-table", ["art-test-barn", "art-test-desk"]);
    for (let i = 0; i < Math.ceil((DIALOG.gateMaxSeconds + 0.5) / dt); i++) game.update(dt, { ...NO_INPUT, keysDown: ["KeyQ"] });
    expect(game.hotkeyBlocked("KeyL")).toBe(false);
  });

  it("no hotkey fires from the key that chose the entry while it is down", () => {
    const game = closeList("swap-art-table", ["art-test-barn", "art-test-desk"]);
    const keys = new FakeKeys();
    const feature = new AchievementsFeature(game, { storage: new FakeStorage(), keys, start: "main" });
    game.update(dt, { ...NO_INPUT, keysDown: ["KeyL"], keys: ["KeyL"] });
    keys.press("KeyL");
    expect(feature.listVisible).toBe(false);
  });
});

// Every registered activity chooses a class; a new one must be added here.
const CLASS: Record<string, "mashing" | "menu" | "other"> = {
  typing: "mashing", notes: "mashing", fingerstyle: "mashing", flashcards: "mashing",
  "make-track": "other", // mashing only while a name is typed (the flag is a getter)
  "swap-decor": "menu", "outfit-slots": "menu", "pot-slots": "menu", "pot-look": "menu", examine: "menu", draw: "menu", sketchbook: "menu", "hang-drawing": "menu", "fridge-door": "menu", // a list, a watched page and a card: no letters, no mashing (issue 260)
  wait: "other", sleep: "other", dialog: "other", cutscene: "other", "take-cutting": "other", "collect-delivery": "other", "record-player": "other",
};

describe("every activity has a key class", () => {
  it("the table covers exactly the registered types", () => {
    expect(Object.keys(CLASS).sort()).toEqual([...registeredActivityTypes()].sort());
  });

  it("the flag matches the class, for each type a real task uses", () => {
    const game = new Game(APARTMENT.rooms.main, { rooms: APARTMENT.rooms, decor: new Decor(), random: () => 0.5 });
    const host = (game as unknown as { activityHost(): never }).activityHost();
    const seen = new Set<string>();
    for (const t of TASKS) {
      const type = (t.activity?.type as string | undefined) ?? (t.dialog ? "dialog" : "wait");
      if (seen.has(type) || !CLASS[type]) continue;
      let a;
      try { a = createActivity({ ...t, zones: [] }, host); } catch { continue; }
      seen.add(type);
      expect(!!a.mashesKeys, type).toBe(CLASS[type] === "mashing");
    }
    for (const type of ["typing", "notes", "swap-decor", "outfit-slots", "pot-slots", "pot-look"]) expect(seen.has(type), type).toBe(true);
  });
});
