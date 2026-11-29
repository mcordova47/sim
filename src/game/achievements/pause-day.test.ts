import { afterEach, describe, expect, it, vi } from "vitest";
import { NO_INPUT } from "../../input/controls";
import { drawText, textWidth } from "../../render/font";
import { setTouchHints } from "../../render/hints";
import { APARTMENT } from "../apartment";
import { DESKTOP_VIEW, setView } from "../config";
import { skipDaysFromSearch } from "../decor-dev";
import { Game } from "../game";
import { ApartmentState } from "../state";
import { STATE_VARS } from "../state-vars";
import { ACHIEVEMENTS, type Achievement } from "./data";
import { LEGEND_TEXT, drawList, headerParts, type ListView } from "./draw";
import { AchievementsFeature, type KeyEventLike, type Listenable } from "./feature";
import { FakeStorage } from "./fake-storage";

vi.mock("../../render/font", async (original) => ({ ...(await original<typeof import("../../render/font")>()), drawText: vi.fn() }));

// Issue 211: the pause screen's header says what game day it is, as `DAY n`: the count the occasions use (0 on
// the first morning), never a date or a countdown, drawn from the delivery clock with nothing new saved.

class FakeTarget<E> implements Listenable<E> {
  listeners = new Map<string, ((e: E) => void)[]>();
  addEventListener(type: string, fn: (e: E) => void) {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), fn]);
  }
  fire(type: string, e: E) {
    for (const fn of this.listeners.get(type) ?? []) fn(e);
  }
}

function setup(search = "") {
  const keys = new FakeTarget<KeyEventLike>();
  const game = new Game(APARTMENT.rooms[APARTMENT.start], { rooms: APARTMENT.rooms, state: new ApartmentState(STATE_VARS) });
  const storage = new FakeStorage();
  const feature = new AchievementsFeature(game, { storage, keys });
  if (search) skipDaysFromSearch(game.deliveries, search);
  return { game, feature, storage, press: (code: string) => keys.fire("keydown", { code }) };
}

const listView = (f: AchievementsFeature) => (f as unknown as { view(): ListView }).view();

function headerTexts(view: ListView): Array<{ text: string; x: number; y: number }> {
  vi.mocked(drawText).mockClear();
  const ctx = { fillRect: () => {}, fillStyle: "" } as unknown as CanvasRenderingContext2D;
  drawList(ctx, view);
  return vi.mocked(drawText).mock.calls.map((c) => ({ text: String(c[1]), x: Number(c[2]), y: Number(c[3]) })).filter((t) => t.y === 5);
}

function make(n: number): Achievement[] {
  return Array.from({ length: n }, (_, i) => ({ id: `t${i}`, name: `TEST ${i}`, description: "D", when: { tasks: ["x"] } }));
}

afterEach(() => {
  setTouchHints(false);
  setView(DESKTOP_VIEW);
});

describe("the day on the pause screen", () => {
  it("is DAY 0 on the first morning and follows ?days=N exactly", () => {
    for (const [search, text] of [["", "DAY 0"], ["?days=1", "DAY 1"], ["?days=37", "DAY 37"], ["?days=365", "DAY 365"]] as const) {
      const { feature, press } = setup(search);
      press("KeyL");
      expect(headerTexts(listView(feature)).map((t) => t.text), search).toContain(text);
    }
  });

  it("is the same day the occasions use (the delivery clock's day)", () => {
    const { game, feature } = setup("?days=69");
    expect(listView(feature).day).toBe(Math.floor(game.deliveries.hours / 24));
  });

  it("does not move while the pause screen is open, and stores nothing new", () => {
    const { game, feature, storage, press } = setup("?days=37");
    const saved = () => JSON.stringify([...storage.data.keys()]);
    press("KeyL");
    game.update(1 / 60, NO_INPUT);
    const before = saved();
    const hours = game.deliveries.hours;
    for (let i = 0; i < 600; i++) game.update(1 / 60, NO_INPUT);
    expect(game.deliveries.hours).toBe(hours);
    expect(listView(feature).day).toBe(37);
    headerTexts(listView(feature));
    expect(saved()).toBe(before);
  });

  it("is shown on the touch layout too, with no new button for it", () => {
    const { feature, press } = setup("?days=37");
    setTouchHints(true);
    press("KeyL");
    const v = listView(feature);
    expect(v.touch).toBe(true);
    expect(headerTexts(v).map((t) => t.text)).toContain("DAY 37");
  });

  it("is plain text: no month, no date, no countdown or 'days until'", () => {
    const { feature, press } = setup("?days=37");
    press("KeyL");
    const all = headerTexts(listView(feature)).map((t) => t.text).join(" ");
    expect(all).not.toMatch(/JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC|UNTIL|LEFT|TO GO|\d+\/\d+\/\d+/);
  });

  it("is left out when the view gives no day, so the old screen is unchanged", () => {
    const t = headerTexts({ achievements: ACHIEVEMENTS, unlocked: () => false, cursor: 0, message: null }).map((x) => x.text);
    expect(t.some((x) => x.startsWith("DAY"))).toBe(false);
  });

  it("never runs into the legend, with a three-digit day, with and without the desktop page label", () => {
    const sprites = { has: () => true, draw: () => {} } as unknown as ListView["sprites"];
    for (const n of [26, 27, 60]) {
      for (const day of [0, 37, 365, 9999]) {
        const items = headerTexts({ achievements: make(n), unlocked: (id) => id.endsWith("1"), cursor: 0, message: null, day, sprites });
        const legendLeft = items.find((t) => t.text === LEGEND_TEXT)!.x - 11;
        const left = items.filter((t) => t.text !== LEGEND_TEXT);
        const end = Math.max(...left.map((t) => t.x + textWidth(t.text)));
        expect(end, `${n} achievements, day ${day}`).toBeLessThan(legendLeft);
        expect(left.map((t) => t.text)).toContain(`DAY ${day}`);
      }
    }
  });

  it("uses the short page label only when the long one would not fit", () => {
    const base = { achievements: make(27), unlocked: () => false, cursor: 0, message: null, sprites: { has: () => true } as unknown as ListView["sprites"] };
    expect(headerParts({ ...base }).page).toBe("PAGE 1/2");
    expect(headerParts({ ...base, day: 37 }).page).toBe("1/2");
  });
});
