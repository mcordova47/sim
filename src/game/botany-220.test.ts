import { describe, expect, it, vi } from "vitest";
import { NO_INPUT, type Controls } from "../input/controls";
import { unsupportedChars } from "../render/font";
import { spriteNames } from "../render/sprite-names";
import { PotLookActivity, POT_LOOKS, footer } from "./activities/pot-look";
import { PotSlotsActivity } from "./activities/pot-slots";
import type { ActivityHost } from "./activity";
import { APARTMENT } from "./apartment";
import { Decor } from "./decor";
import { BOTANY_SKILL, CLOCK, SKILLS } from "./config";
import { Game } from "./game";
import { taskSpots } from "./plan-checks";
import { levelNumber, mergeRecords, settleSkill, skillCount } from "./skills";
import { TASKS } from "./tasks";

// Issue 220: BOTANY. The skill counts the two watering tasks; it unlocks the mist (2) and the repot (6), and the pothos (3) and the small
// bonsai (5) wait for a level before they can be placed. No rule, point or growth speed changed.

const dt = 1 / 60;
const press: Controls = { ...NO_INPUT, interactPressed: true };
const dir = (d: "up" | "down" | "left" | "right"): Controls => ({ ...NO_INPUT, dirPressed: d, dir: d });
const rooms = APARTMENT.rooms;
const botany = SKILLS.find((s) => s.id === "botany")!;
const hoursToSeconds = (h: number) => (h * 60) / CLOCK.minutesPerSecond;
const taskById = (id: string) => TASKS.find((t) => t.id === id)!;

function gameAt(level: number): Game {
  const game = new Game(rooms.main, { rooms, random: () => 0.5 });
  game.decor.skillLevel = (id) => (id === "botany" ? level : 1);
  game.update(dt, NO_INPUT);
  return game;
}
const shelfTasks = (game: Game) => rooms.main.interactables.filter((i) => ["mist-bowl", "repot-plant"].includes(i.id) && !game.interaction.hidden?.(i)).map((i) => i.id);
function run(game: Game, id: string): void {
  const spot = taskSpots(rooms.main).find((s) => s.id === id)!;
  game.player.placeAt(spot.stand.col, spot.stand.row, spot.face);
  game.update(dt, NO_INPUT);
  const tab: Controls = { ...NO_INPUT, keys: ["Tab"], keysDown: ["Tab"] };
  for (let i = 0; i < 8 && game.interaction.nearby?.id !== id; i++) game.update(dt, tab);
  game.update(dt, press);
  for (let i = 0; i < 60 * 30 && game.interaction.busy; i++) game.update(dt, game.dialogOpen && i % 20 === 0 ? press : NO_INPUT);
}

describe("the skill", () => {
  it("is BOTANY with six levels of 0, 4, 6, 10, 15 and 20 more waterings, counting the two watering tasks and not check-plant", () => {
    expect(botany.name).toBe("BOTANY");
    expect(botany.levels.map((l) => l.more)).toEqual([0, 4, 6, 10, 15, 20]);
    expect(botany.accrues.ids).toEqual(["water-plant", "water-plant-droop"]);
    expect(skillCount(botany, { "water-plant": 3, "water-plant-droop": 2, "check-plant": 50, "mist-bowl": 9, "repot-plant": 9 })).toBe(5);
    const at = (n: number) => levelNumber(settleSkill(botany, { level: 1, base: 0, epoch: 1 }, n), botany.levels);
    expect([0, 3, 4, 9, 10, 19, 20, 34, 35, 54, 55, 500].map(at)).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6]);
  });

  it("has plain capitals names and lines the font can draw, and every task id it counts is real", () => {
    for (const l of botany.levels) for (const text of [l.name, l.line]) {
      expect(unsupportedChars(text), text).toEqual([]);
      expect(text, text).toBe(text.toUpperCase());
    }
    expect(new Set(botany.levels.map((l) => l.name)).size).toBe(6);
    for (const id of botany.accrues.ids) expect(TASKS.some((t) => t.id === id), id).toBe(true);
  });

  it("merges like every skill (the higher level wins)", () => {
    expect(mergeRecords({ botany: { level: 2, base: 4 } }, { botany: { level: 3, base: 10 } }).botany.level).toBe(3);
  });
});

describe("the misting (level 2)", () => {
  const withBowl = (level: number, plant = "plant-cactus") => {
    const game = gameAt(level);
    game.decor.own(plant);
    game.decor.place("pot-bowl", plant);
    game.update(dt, NO_INPUT);
    return game;
  };

  it("is not offered below level 2, nor with an empty bowl, and is offered with a low plant at level 2", () => {
    expect(shelfTasks(withBowl(1))).toEqual([]);
    expect(shelfTasks(gameAt(2))).toEqual([]);
    expect(shelfTasks(withBowl(2))).toEqual(["mist-bowl"]);
    expect(shelfTasks(withBowl(6))).toEqual(["mist-bowl", "repot-plant"]);
  });

  it("is worded with the plant in the bowl", () => {
    const game = withBowl(2, "plant-moss");
    expect(game.decor.taskName(taskById("mist-bowl"))).toBe("Mist moss");
    expect(game.decor.taskPrompt(taskById("mist-bowl"))).toBe("Mist moss");
  });

  it("gives the plant a misted look that wears off with time, then offers it again; nothing else changes", () => {
    const game = withBowl(2);
    const plant = ["plantStage", "plantGrowth", "plantDry"].map((v) => game.state.get(v));
    const before = game.state.get("mood");
    run(game, "mist-bowl");
    expect(game.state.get("bowlMist")).toBeCloseTo(BOTANY_SKILL.mistHours, 0);
    expect(game.state.get("mood")).toBeGreaterThan(before);
    expect(shelfTasks(game)).toEqual(["mist-bowl"]); // visible but blocked while misted
    const item = rooms.main.interactables.find((i) => i.id === "mist-bowl")!;
    expect(game.state.unmetReason(item.requires ?? [])).toBe("STILL MISTY");
    game.state.tick(hoursToSeconds(BOTANY_SKILL.mistHours + 1));
    expect(game.state.get("bowlMist")).toBe(0);
    expect(game.state.unmetReason(item.requires ?? [])).toBeNull();
    // The plant pot's care is untouched by it (only the clock moved the dry hours).
    expect(game.state.get("plantStage")).toBe(plant[0]);
    expect(game.state.get("plantGrowth")).toBe(plant[1]);
  });

  it("is drawn: each low plant has a fresher picture shown only while misted, and the plain one everywhere else", () => {
    const game = withBowl(6);
    for (const id of ["plant-moss", "plant-succulent", "plant-cactus", "plant-bonsai"]) {
      game.decor.own(id);
      game.decor.place("pot-bowl", id);
      const item = game.decor.item(id)!;
      expect(item.misted, id).toBe(`${id}-misted`);
      game.state.applyEffects([{ var: "bowlMist", set: 0 }]);
      expect(game.decor.look("pot-bowl", game.state).sprite).toBe(item.sprite);
      game.state.applyEffects([{ var: "bowlMist", set: BOTANY_SKILL.mistHours }]);
      expect(game.decor.look("pot-bowl", game.state).sprite).toBe(item.misted);
      expect(game.decor.spriteNames()).toEqual(expect.arrayContaining([item.sprite, item.misted!]));
      expect(spriteNames([rooms.main])).not.toContain("bowl-mist");
    }
  });

  it("a plant only previewed in the bowl while another is misted shows plain, and the empty bowl never looks misted", () => {
    const game = withBowl(2);
    game.decor.own("plant-moss");
    game.state.applyEffects([{ var: "bowlMist", set: 8 }]);
    expect(game.decor.look("pot-bowl", game.state).sprite).toBe("plant-cactus-misted");
    game.decor.preview("pot-bowl", "plant-moss");
    expect(game.decor.look("pot-bowl", game.state).sprite).toBe("plant-moss");
    game.decor.clearPreview();
    game.decor.place("pot-bowl", "plant-bowl-empty");
    expect(game.decor.look("pot-bowl", game.state).sprite).toBe("plant-bowl-empty");
  });

  it("a night's sleep dries it and a new plant in the bowl starts dry", () => {
    const game = withBowl(2);
    game.state.applyEffects([{ var: "bowlMist", set: 8 }]);
    game.state.applyEffects([{ var: "bowlMist", set: 0 }]);
    const d = game.decor;
    d.own("plant-succulent");
    game.state.applyEffects([{ var: "bowlMist", set: 8 }]);
    const host = { setState: (id: string, v: number) => game.state.applyEffects([{ var: id, set: v }]) } as unknown as ActivityHost;
    const a = new PotSlotsActivity("plant-shelf", d, host);
    a.update(dt, dir("down")); // bowl
    a.update(dt, dir("right"));
    a.update(dt, press);
    expect(game.state.get("bowlMist")).toBe(0);
  });
});

describe("the repotting (level 6)", () => {
  const hostFor = (game: Game) =>
    ({ setState: (id: string, v: number) => game.state.applyEffects([{ var: id, set: v }]), getState: (id: string) => game.state.get(id), decor: game.decor }) as unknown as ActivityHost;

  it("is offered only at level 6 with a live plant, and only once the soil has dried a little (a repot always does something)", () => {
    expect(shelfTasks(gameAt(5))).toEqual([]);
    const game = gameAt(6);
    expect(shelfTasks(game)).toEqual(["repot-plant"]);
    const item = rooms.main.interactables.find((i) => i.id === "repot-plant")!;
    expect(item.activity).toEqual({ type: "pot-look" });
    expect(item.cooldown).toBe(0);
    game.state.applyEffects([{ var: "plantDry", set: 0 }]);
    expect(game.state.unmetReason(item.requires ?? [])).toBe("SOIL IS FRESH");
    game.state.tick(hoursToSeconds(1));
    expect(game.state.unmetReason(item.requires ?? [])).toBeNull();
  });

  it("opens a list of the original and three colours; up and down preview the pot at once; E repots into it with fresh soil and no growth", () => {
    const game = gameAt(6);
    game.state.applyEffects([{ var: "plantDry", set: 50 }]);
    const growth = game.state.get("plantGrowth");
    const stage = game.state.get("plantStage");
    const mood = game.state.get("mood");
    const spot = taskSpots(rooms.main).find((s) => s.id === "repot-plant")!;
    game.player.placeAt(spot.stand.col, spot.stand.row, spot.face);
    game.update(dt, NO_INPUT);
    const tab: Controls = { ...NO_INPUT, keys: ["Tab"], keysDown: ["Tab"] };
    for (let i = 0; i < 8 && game.interaction.nearby?.id !== "repot-plant"; i++) game.update(dt, tab);
    game.update(dt, press);
    expect(game.interaction.active?.item.id).toBe("repot-plant");
    expect(game.interaction.active?.activity).toBeInstanceOf(PotLookActivity);
    game.update(dt, dir("down"));
    expect(game.decor.potLookPreview).toBe(1);
    expect(game.state.get("potLook")).toBe(0); // nothing is saved before E
    game.update(dt, dir("down"));
    expect(game.decor.potLookPreview).toBe(2);
    expect(game.state.get("potLook")).toBe(0);
    game.update(dt, press);
    expect(game.decor.potLookPreview).toBeNull();
    expect(game.interaction.active).toBeNull();
    expect(game.state.get("potLook")).toBe(2);
    expect(game.state.get("plantDry")).toBeLessThan(10);
    expect(game.state.get("plantGrowth")).toBe(growth);
    expect(game.state.get("plantStage")).toBe(stage);
    expect(game.state.get("mood")).toBeGreaterThan(mood);
  });

  it("Escape changes nothing: the pot and the soil stay as they were", () => {
    const game = gameAt(6);
    game.state.applyEffects([{ var: "potLook", set: 3 }, { var: "plantDry", set: 50 }]);
    const a = new PotLookActivity(hostFor(game));
    expect(a.cursor).toBe(3);
    a.update(dt, dir("up"));
    a.update(dt, dir("up"));
    expect(game.decor.potLookPreview).toBe(1);
    expect(game.state.get("potLook")).toBe(3); // the saved variable (what a save writes) is never the unconfirmed pick
    expect(game.decor.toJSON()).toEqual(new Decor().toJSON());
    a.update(dt, { ...NO_INPUT, cancelPressed: true });
    expect(game.decor.potLookPreview).toBeNull();
    expect(a.done).toBe(true);
    expect(a.result).toEqual({ completed: false, quiet: true });
    expect(game.state.get("potLook")).toBe(3);
    expect(game.state.get("plantDry")).toBe(50);
  });

  it("the list wraps and starts on the pot it is in; confirming the same pot still completes (the soil effect)", () => {
    const game = gameAt(6);
    const a = new PotLookActivity(hostFor(game));
    expect(a.cursor).toBe(0);
    a.update(dt, dir("up"));
    expect(a.cursor).toBe(POT_LOOKS.length - 1);
    a.update(dt, dir("down"));
    expect(a.cursor).toBe(0);
    a.update(dt, press);
    expect(a.result).toEqual({ completed: true });
    expect(game.state.get("potLook")).toBe(0);
  });

  it("the pots' names are plain capitals the font can draw", () => {
    for (const n of POT_LOOKS) {
      expect(unsupportedChars(n), n).toEqual([]);
      expect(n).toBe(n.toUpperCase());
    }
    expect(unsupportedChars(footer())).toEqual([]);
  });

  it("is hidden when the pot holds something still", () => {
    const game = gameAt(6);
    game.decor.place("plant-shelf", "plant-pot-empty");
    game.update(dt, NO_INPUT);
    expect(shelfTasks(game)).toEqual([]);
  });

  it("each colour has a sprite, a prop picks it by potLook, and a fresh game draws none", () => {
    const prop = rooms.main.props!.find((p) => p.slot === "prop-pot-look")!;
    const game = new Game(rooms.main, { rooms, random: () => 0.5 });
    expect(game.state.matchesAll(prop.when!)).toBe(false);
    for (const n of [1, 2, 3]) {
      game.state.applyEffects([{ var: "potLook", set: n }]);
      expect(game.state.matchesAll(prop.when!)).toBe(true);
      expect(prop.variants!.filter((v) => game.state.matchesAll(v.when!)).map((v) => v.sprite)).toEqual([`pot-look-${n}`]);
    }
    expect(spriteNames([rooms.main])).toEqual(expect.arrayContaining(["pot-look-1", "pot-look-2", "pot-look-3"]));
  });
});

describe("the harder plants (pothos from 3, small bonsai from 5)", () => {
  const decor = (level?: number) => {
    const d = new Decor();
    if (level !== undefined) d.skillLevel = () => level;
    for (const id of ["plant-pothos", "plant-bonsai"]) d.own(id);
    return d;
  };

  it("cannot be placed below their level, with a plain reason, and can at it; you own them either way", () => {
    expect(decor(2).owns("plant-pothos")).toBe(true);
    expect(decor(2).place("plant-shelf", "plant-pothos")).toBe(false);
    expect(decor(2).plan("plant-shelf", "plant-pothos")).toMatchObject({ ok: false, reason: "TOO FUSSY UNTIL BOTANY 3", locked: true });
    expect(decor(3).place("plant-shelf", "plant-pothos")).toBe(true);
    expect(decor(4).place("pot-bowl", "plant-bonsai")).toBe(false);
    expect(decor(4).plan("pot-bowl", "plant-bonsai")).toMatchObject({ ok: false, reason: "TOO FUSSY UNTIL BOTANY 5" });
    expect(decor(5).place("pot-bowl", "plant-bonsai")).toBe(true);
    expect(decor().place("pot-bowl", "plant-bonsai")).toBe(true); // nothing asks for a level in a bare Decor
  });

  it("stay placed when the level is lower (a reset, a hand-edited save): they never go away", () => {
    const d = decor(6);
    d.place("plant-shelf", "plant-pothos");
    d.place("pot-bowl", "plant-bonsai");
    d.skillLevel = () => 1;
    expect(d.heldIn("plant-shelf")!.id).toBe("plant-pothos");
    expect(d.heldIn("pot-bowl")!.id).toBe("plant-bonsai");
    expect(d.plan("plant-shelf", "plant-pothos")).toMatchObject({ ok: true });
  });

  it("show in the Change plants list with the reason in place of the keys, and E does not place them", () => {
    const d = decor(1);
    const host = { setState: vi.fn() } as unknown as ActivityHost;
    const a = new PotSlotsActivity("plant-shelf", d, host);
    a.update(dt, dir("down")); // the bowl
    a.update(dt, dir("right")); // empty bowl -> bonsai (the only other choice)
    expect(a.lockedReason).toBe("TOO FUSSY UNTIL BOTANY 5");
    a.update(dt, press);
    expect(a.done).toBe(false);
    expect(d.heldIn("pot-bowl")!.id).toBe("plant-bowl-empty");
    a.update(dt, dir("right")); // back to the empty bowl
    expect(a.lockedReason).toBeUndefined();
  });

  it("the reasons are plain capitals the font can draw", () => {
    const d = decor(1);
    for (const [slot, id] of [["plant-shelf", "plant-pothos"], ["pot-bowl", "plant-bonsai"]] as const) {
      const plan = d.plan(slot, id);
      if (plan.ok) throw new Error("expected a reason");
      expect(unsupportedChars(plan.reason)).toEqual([]);
      expect(plan.reason).toBe(plan.reason.toUpperCase());
    }
  });
});

describe("the check-plant lines", () => {
  const steps = (taskById("check-plant").activity as unknown as { steps: { pick: { var: string; scenes: { say: string }[][] }}[] }).steps;

  it("pick by the real plant stage and by the botany level, and have a line for every stage and level", () => {
    expect(steps.map((s) => s.pick.var)).toEqual(["plantStage", "botanyLevel"]);
    expect(steps[0].pick.scenes.length).toBe(6);
    expect(steps[1].pick.scenes.length).toBe(botany.levels.length);
    const lines = steps.flatMap((s) => s.pick.scenes.flat().map((x) => x.say));
    expect(new Set(lines).size).toBe(lines.length);
    for (const l of lines) {
      expect(unsupportedChars(l), l).toEqual([]);
      expect(l, l).toBe(l.toUpperCase());
    }
  });

  it("never says what is not so: no line talks about thirst, drooping or a number, and the task is only offered damp", () => {
    for (const s of steps) for (const sc of s.pick.scenes) for (const { say } of sc) expect(say).not.toMatch(/DRY|THIRST|DROOP|WILT|\d/);
    const check = rooms.main.interactables.find((i) => i.id === "check-plant")!;
    expect(check.exclusive).toBe("plant");
  });

  it("the derived level follows the skill, and the game plays the line for the level", () => {
    const game = gameAt(4);
    game.update(dt, NO_INPUT);
    expect(game.state.get("botanyLevel")).toBe(3);
    game.decor.skillLevel = () => 1;
    game.update(dt, NO_INPUT);
    expect(game.state.get("botanyLevel")).toBe(0);
  });

  it("really says the line of the plant's stage and the player's level when it runs (pothos, stages 0 to 5, levels 1 to 6)", () => {
    for (let level = 1; level <= 6; level++) {
      for (let stage = 0; stage <= 5; stage++) {
        const game = gameAt(6);
        game.decor.own("plant-pothos");
        game.decor.place("plant-shelf", "plant-pothos");
        game.decor.skillLevel = () => level;
        game.state.applyEffects([{ var: "plantStage", set: stage }, { var: "plantDry", set: 0 }]);
        game.update(dt, NO_INPUT);
        const said: string[] = [];
        const dlg = (game as unknown as { dialog: { start: (...a: unknown[]) => boolean } }).dialog;
        const start = dlg.start.bind(dlg);
        vi.spyOn(dlg, "start").mockImplementation((node: unknown, ...rest: unknown[]) => {
          said.push((node as { text: string }).text);
          return start(node, ...rest);
        });
        run(game, "check-plant");
        expect(said, `level ${level} stage ${stage}`).toEqual([steps[0].pick.scenes[stage][0].say, steps[1].pick.scenes[level - 1][0].say]);
      }
    }
  });
});
