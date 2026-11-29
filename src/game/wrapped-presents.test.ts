import { describe, expect, it } from "vitest";
import { NO_INPUT } from "../input/controls";
import { APARTMENT } from "./apartment";
import { Game } from "./game";
import { pickVariant } from "./appearance";
import { OCCASIONS, WRAP_LOOKS, occasionKey, wrapLook } from "./occasions";
import { Deliveries } from "./deliveries";
import { Decor } from "./decor";
import { skipDaysFromSearch } from "./decor-dev";
import { STATE_VARS } from "./state-vars";
import { FakeStorage } from "./achievements/fake-storage";
import { AchievementsFeature } from "./achievements/feature";
const sources = import.meta.glob("/art/src/*.sprite", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

// Issue 210: the birthday and the four sky days arrive wrapped; plain boxes stay cardboard.

const dt = 1 / 60;
const door = () => APARTMENT.rooms.main.appearances!.find((a) => a.variants.some((v) => v.sprite === "delivery-box"))!;
const spriteAt = (game: Game) => {
  game.update(dt, NO_INPUT);
  return pickVariant(door().variants, game.state)?.sprite ?? null;
};
const newGame = () => {
  const game = new Game(APARTMENT.rooms.main, { rooms: APARTMENT.rooms, random: () => 0.5 });
  game.player.placeAt(1, 1, "down");
  // Occasions are checked by the achievements feature as the game runs.
  new AchievementsFeature(game, { storage: new FakeStorage(), keys: undefined });
  return game;
};
// Reaches a game day through the dev shortcut, and lets the box arrive.
const onDay = (day: number) => {
  const game = newGame();
  skipDaysFromSearch(game.deliveries, `?days=${day}`);
  for (let t = 0; t < 70; t += 0.5) game.update(0.5, NO_INPUT);
  game.update(dt, NO_INPUT);
  return game;
};

describe("which occasion draws which sprite (issue 210)", () => {
  const expected: Record<string, string> = {
    birthday: "present-birthday",
    "summer-solstice": "present-summer",
    "autumn-equinox": "present-autumn",
    "winter-solstice": "present-winter",
    "spring-equinox": "present-spring",
  };
  it("every occasion maps to a present or to the cardboard box", () => {
    for (const o of OCCASIONS) {
      const name = expected[o.id];
      expect(name ? WRAP_LOOKS[wrapLook(o) - 1] : undefined, o.id).toBe(name?.replace("present-", ""));
      if (!name) expect(wrapLook(o), o.id).toBe(0);
    }
  });
  it("draws each on the door tile on its day (the dev ?days=N shortcut)", () => {
    for (const [id, day] of [["birthday", 0], ["summer-solstice", 69], ["autumn-equinox", 162], ["winter-solstice", 252], ["spring-equinox", 341]] as const) {
      const game = onDay(day);
      expect(game.deliveries.waiting, id).toBe(true);
      expect(spriteAt(game), id).toBe(expected[id]);
    }
  });
  it("draws the cardboard box for the plain boxes", () => {
    for (const day of [37, 98, 129, 190, 221, 282, 313]) {
      const game = onDay(day);
      expect(game.deliveries.waiting, String(day)).toBe(true);
      expect(spriteAt(game), String(day)).toBe("delivery-box");
    }
  });
  it("the cardboard box stays for a milestone gift with no occasion, and nothing is drawn with nothing waiting", () => {
    const game = newGame();
    expect(spriteAt(game)).toBeNull();
    game.deliveries.deliver("art-test-barn", 0);
    game.update(dt, NO_INPUT);
    expect(spriteAt(game)).toBe("delivery-box");
  });
  it("a package from a save made before this change (occasion saved, no look) is wrapped, and an unknown occasion is cardboard", () => {
    const saved = { hours: 5, pending: [], waiting: ["art-robin"], waitingFrom: { "art-robin": occasionKey(OCCASIONS[0], 0) }, fired: [occasionKey(OCCASIONS[0], 0)] };
    const game = newGame();
    game.deliveries.load(saved);
    expect(spriteAt(game)).toBe("present-birthday");
    game.deliveries.load({ ...saved, waitingFrom: { "art-robin": "occasion-nonsense-0" } });
    expect(spriteAt(game)).toBe("delivery-box");
    game.deliveries.load({ ...saved, waitingFrom: undefined });
    expect(spriteAt(game)).toBe("delivery-box");
  });
  it("opening the present puts the tile back to plain floor", () => {
    const game = onDay(69);
    expect(spriteAt(game)).toBe("present-summer");
    game.deliveries.open(false);
    expect(spriteAt(game)).toBeNull();
    expect(game.state.get("giftLook")).toBe(0);
  });
  it("a wrapped one among several waiting items wins over a plain one", () => {
    const d = new Deliveries(new Decor());
    d.deliver("coffee-french-press", 0, occasionKey(OCCASIONS[1], 0));
    d.deliver("art-robin", 0, occasionKey(OCCASIONS[0], 0));
    d.advance(1);
    expect(d.waitingLook).toBe(1);
  });
  it("giftLook is a state variable covering every look", () => {
    expect(STATE_VARS.find((v) => v.id === "giftLook")).toMatchObject({ initial: 0, min: 0, max: WRAP_LOOKS.length });
  });
});

describe("the present sprites", () => {
  const names = ["birthday", "summer", "autumn", "winter", "spring"];
  const rows = (f: string) => (sources[`/${f}`] ?? "").split("\n").filter((l: string) => /^[.0-9a-m]{16}$/.test(l));
  it("are 16 by 16 palette-only, differ from each other and from the box, and keep the box's footprint", () => {
    const box = rows("art/src/delivery-box.sprite");
    const seen = new Set<string>();
    for (const n of names) {
      const f = `art/src/present-${n}.sprite`;
      expect(sources[`/${f}`], n).toBeDefined();
      const r = rows(f);
      expect(r).toHaveLength(16);
      seen.add(r.join(""));
      // Same footprint: the lowest and widest rows line up with the box (bottom outline on row 14, columns 2 to 13 or 1 to 14).
      expect(r[14]).toBe(box[14]);
      expect(r[15]).toBe(box[15]);
      expect(r.join("")).not.toBe(box.join(""));
      // A bow above the box's top row (row 2) gives the different silhouette.
      expect(r[1]).toMatch(/1/);
      expect(box[1]).toBe("................");
    }
    expect(seen.size).toBe(names.length);
  });
});
