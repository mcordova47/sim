import { describe, expect, it } from "vitest";
import { NO_INPUT, type Controls } from "../input/controls";
import { FakeStorage } from "./achievements/fake-storage";
import { AchievementsFeature } from "./achievements/feature";
import { APARTMENT } from "./apartment";
import { DELIVERIES } from "./config";
import { Decor } from "./decor";
import { isTestItem } from "./decor-data";
import { CHECKPOINTS } from "./delivery-checkpoints";
import { Deliveries, parseDeliveries } from "./deliveries";
import { Game } from "./game";
import { LISTS, OCCASIONS, PLAIN_BOXES, SENDERS, YEAR_DAYS, occasionKey, occasionLine } from "./occasions";
import { taskSpots } from "./plan-checks";

// Issue 209: gifts by occasion (docs/gifts-by-occasion-design.md).

const press: Controls = { ...NO_INPUT, interactPressed: true };
const make = () => {
  const decor = new Decor();
  return { decor, d: new Deliveries(decor) };
};
const asItem = (m: { item: string | string[] }) => (typeof m.item === "string" ? [m.item] : m.item);

describe("the occasions data (stage A)", () => {
  it("has twelve occasions, in day order, inside one year, with unique ids", () => {
    expect(OCCASIONS).toHaveLength(12);
    expect(OCCASIONS.map((o) => o.day)).toEqual([...OCCASIONS.map((o) => o.day)].sort((a, b) => a - b));
    expect(OCCASIONS[0].day).toBe(0);
    for (const o of OCCASIONS) expect(o.day).toBeLessThan(YEAR_DAYS);
    expect(YEAR_DAYS).toBe(365);
    expect(new Set(OCCASIONS.map((o) => o.id)).size).toBe(12);
    expect(PLAIN_BOXES).toBe(7);
    expect(OCCASIONS.filter((o) => o.count !== 1)).toEqual([]);
  });
  it("lays the days out like a real 365-day year: sky days about a season apart, every gap 28 to 37 days but the last", () => {
    const at = (id: string) => OCCASIONS.find((o) => o.id === id)!.day;
    const [summer, autumn, winter, spring] = ["summer-solstice", "autumn-equinox", "winter-solstice", "spring-equinox"].map(at);
    const seasons = [autumn - summer, winter - autumn, spring - winter, summer + YEAR_DAYS - spring];
    for (const s of seasons) {
      expect(s).toBeGreaterThanOrEqual(88);
      expect(s).toBeLessThanOrEqual(94);
    }
    const gaps = OCCASIONS.slice(1).map((o, i) => o.day - OCCASIONS[i].day);
    for (const g of gaps) {
      expect(g).toBeGreaterThanOrEqual(28);
      expect(g).toBeLessThanOrEqual(37);
    }
    expect(YEAR_DAYS - OCCASIONS[11].day).toBe(24);
    expect(OCCASIONS.map((o) => o.day)).toEqual([0, 37, 69, 98, 129, 162, 190, 221, 252, 282, 313, 341]);
  });
  it("every listed item exists, is not a test item, none repeats across lists, and the lists plus the three achievement gifts cover all 46 old items", () => {
    const decor = new Decor();
    const listed = Object.values(LISTS).flat();
    for (const id of listed) {
      expect(decor.item(id), id).toBeDefined();
      expect(isTestItem(decor.item(id)!)).toBe(false);
    }
    expect(new Set(listed).size).toBe(listed.length);
    expect(listed).toHaveLength(43);
    const sizes = Object.fromEntries(Object.entries(LISTS).map(([k, v]) => [k, v.length]));
    expect(sizes).toEqual({ birthday: 8, monthly: 13, spring: 7, summer: 6, autumn: 3, winter: 6 });
    const achievement = CHECKPOINTS.filter((m) => m.achievement).flatMap(asItem);
    expect(achievement).toHaveLength(3);
    const old = CHECKPOINTS.flatMap(asItem);
    expect(old).toHaveLength(46);
    expect([...listed, ...achievement].sort()).toEqual([...old].sort());
    for (const o of OCCASIONS) expect(LISTS[o.list].length).toBeGreaterThan(0);
  });
  it("the day checkpoints are retired and the achievement ones are not", () => {
    for (const m of CHECKPOINTS) expect(m.retired === true, m.id).toBe(m.stat === "days");
    expect(CHECKPOINTS.filter((m) => m.retired)).toHaveLength(43);
  });
  it("names no month, date or number in any line", () => {
    const calendar = /JAN|FEB|MARCH|APRIL|MAY\b|JUNE|JULY|AUG|SEPT|OCT|NOV|DEC|\d/;
    for (const o of OCCASIONS) for (const l of [o.line, o.lineAgain]) if (l) expect(calendar.test(l), l).toBe(false);
    for (let y = 0; y < 6; y++) for (const o of OCCASIONS) expect(calendar.test(occasionLine(occasionKey(o, y)) ?? ""), o.id).toBe(false);
  });
});

describe("the lines", () => {
  const box = (n: number) => OCCASIONS.find((o) => o.box === n)!;
  it("sky days and the birthday have their line; the second birthday is different", () => {
    expect(occasionLine("occasion-birthday-0")).toMatch(/^IT IS YOUR BIRTHDAY\. /);
    expect(occasionLine("occasion-birthday-1")).toBe("IT IS YOUR BIRTHDAY AGAIN. THERE IS A BOX.");
    expect(occasionLine("occasion-summer-solstice-0")).toBe("THE LONGEST DAY OF THE YEAR. SOMEONE SENT SOMETHING LIGHT.");
    expect(occasionLine("occasion-summer-solstice-3")).toBe("THE LONGEST DAY OF THE YEAR. SOMEONE SENT SOMETHING LIGHT.");
  });
  it("the birthday and each of the four sky days always have a line that names the occasion", () => {
    const want: Record<string, RegExp> = { birthday: /BIRTHDAY/, "summer-solstice": /LONGEST DAY/, "winter-solstice": /LONGEST NIGHT/, "spring-equinox": /EQUAL/, "autumn-equinox": /EQUAL/ };
    for (const [id, re] of Object.entries(want)) for (const y of [0, 1, 7]) expect(occasionLine(`occasion-${id}-${y}`), `${id} ${y}`).toMatch(re);
  });
  it("plain boxes go mom, brother, sister, friend, partner by the running count over years", () => {
    const seq: string[] = [];
    for (let y = 0; y < 2; y++) for (let k = 1; k <= 7; k++) seq.push(occasionLine(occasionKey(box(k), y))!);
    const want = Array.from({ length: 14 }, (_, n) => `A PACKAGE FROM ${SENDERS[n % 5]}.`);
    expect(seq).toEqual(want);
    expect(seq[0]).toBe("A PACKAGE FROM YOUR MOM.");
    expect(seq[7]).toBe("A PACKAGE FROM YOUR SISTER.");
  });
  it("an unknown id has no line", () => {
    expect(occasionLine("occasion-nothing-0")).toBeUndefined();
    expect(occasionLine("gift-day-3")).toBeUndefined();
    expect(occasionLine("occasion-birthday")).toBeUndefined();
  });
});

describe("firing and the caught-up rule", () => {
  it("a fresh game fires the birthday on day 0 and queues the first Birthday item 2 hours out, once", () => {
    const { d } = make();
    d.checkOccasions(0);
    expect(d.pendingItems).toEqual([{ id: "art-robin", at: 2, occasion: "occasion-birthday-0" }]);
    d.checkOccasions(0.9);
    d.checkOccasions(20);
    expect(d.pendingItems).toHaveLength(1);
    expect(d.hasFired("occasion-birthday-0")).toBe(true);
  });
  it("each occasion fires on its day, not a day before, and gives the next unowned item of its list", () => {
    const { decor, d } = make();
    d.checkOccasions(0);
    d.advance(3);
    expect(d.collect()).toEqual(["art-robin"]);
    d.checkOccasions(36.9);
    expect(d.pendingItems).toEqual([]);
    d.checkOccasions(37);
    expect(d.pendingItems.map((p) => p.id)).toEqual(["coffee-french-press"]);
    d.advance(3);
    d.collect();
    d.checkOccasions(69);
    d.advance(3);
    d.collect();
    expect(decor.owns("outfit-casual")).toBe(true);
    for (const o of OCCASIONS) {
      d.checkOccasions(o.day);
      d.advance(3);
      d.collect();
    }
    expect(OCCASIONS.every((o) => d.hasFired(occasionKey(o, 0)))).toBe(true);
  });
  it("an old save at day 83 gets one box (the summer solstice) and no pile; the earlier ones are marked fired", () => {
    const { d } = make();
    d.load({ hours: 83 * 24, pending: [], waiting: [], fired: ["gift-day-1", "gift-day-3", "gift-day-80"] });
    d.checkOccasions(d.hours / 24);
    expect(d.pendingItems.map((p) => p.id)).toEqual(["outfit-casual"]);
    expect(d.hasFired("occasion-birthday-0")).toBe(true);
    expect(d.hasFired("occasion-box-1-0")).toBe(true);
    expect(d.hasFired("occasion-box-2-0")).toBe(false);
    expect(d.hasFired("gift-day-1")).toBe(true); // old ids stay
    d.checkOccasions(d.hours / 24);
    expect(d.pendingItems).toHaveLength(1);
  });
  it("an old save at day 40 gets the first plain box; items owned stay owned", () => {
    const { decor, d } = make();
    decor.own("art-robin");
    d.load({ hours: 40 * 24, pending: [], waiting: [], fired: ["gift-day-36"] });
    d.checkOccasions(40);
    expect(d.pendingItems.map((p) => p.id)).toEqual(["coffee-french-press"]);
    expect(decor.owns("art-robin")).toBe(true);
  });
  it("a save at day 0 gives the birthday; a save at day 400 gives the second birthday and drops year 0's ids", () => {
    const a = make();
    a.d.load({ hours: 0, pending: [], waiting: [], fired: ["gift-day-1"] });
    a.d.checkOccasions(0);
    expect(a.d.pendingItems.map((p) => p.id)).toEqual(["art-robin"]);
    const b = make();
    b.d.load({ hours: 400 * 24, pending: [], waiting: [], fired: ["gift-day-1", "occasion-birthday-0", "occasion-box-1-0"] });
    b.d.checkOccasions(400);
    expect(b.d.pendingItems).toEqual([{ id: "art-robin", at: 400 * 24 + 2, occasion: "occasion-birthday-1" }]);
    const saved = b.d.toJSON().fired;
    expect(saved).toContain("gift-day-1");
    expect(saved).toContain("occasion-birthday-1");
    expect(saved.some((id) => /-0$/.test(id))).toBe(false);
  });
  it("a jump to day 365 is the second birthday only; the next sky day comes round again", () => {
    const { d } = make();
    d.checkOccasions(365);
    expect(d.pendingItems.map((p) => p.occasion)).toEqual(["occasion-birthday-1"]);
    d.advance(3);
    d.collect();
    d.checkOccasions(365 + 69);
    expect(d.pendingItems.map((p) => p.occasion)).toEqual(["occasion-summer-solstice-1"]);
  });
  it("a box from an earlier occasion that has not arrived is withdrawn when a later occasion is reached (a jump in days)", () => {
    const { d } = make();
    d.checkOccasions(0);
    expect(d.pendingItems.map((p) => p.id)).toEqual(["art-robin"]);
    d.advance(37 * 24);
    d.checkOccasions(37);
    expect(d.pendingItems.map((p) => p.id)).toEqual(["coffee-french-press"]);
    // One already at the door stays.
    const e = make().d;
    e.checkOccasions(0);
    e.advance(2);
    e.checkOccasions(37);
    expect(e.waitingItems).toEqual(["art-robin"]);
    expect(e.pendingItems.map((p) => p.id)).toEqual(["coffee-french-press"]);
  });
  it("an empty list gives nothing, quietly, and still fires", () => {
    const { decor, d } = make();
    for (const id of LISTS.autumn) decor.own(id);
    d.checkOccasions(162);
    expect(d.pendingItems).toEqual([]);
    expect(d.hasFired("occasion-autumn-equinox-0")).toBe(true);
  });
  it("a full queue holds the latest occasion back and it fires later", () => {
    const cap = DELIVERIES as { maxQueued: number };
    const saved = cap.maxQueued;
    try {
      const { d } = make();
      cap.maxQueued = 1;
      expect(d.deliver("art-test-barn", 100)).toBe(true);
      d.checkOccasions(37);
      expect(d.hasFired("occasion-box-1-0")).toBe(false);
      expect(d.hasFired("occasion-birthday-0")).toBe(true);
      cap.maxQueued = 5;
      d.checkOccasions(37);
      expect(d.hasFired("occasion-box-1-0")).toBe(true);
      expect(d.pendingItems.map((p) => p.id)).toContain("coffee-french-press");
    } finally {
      cap.maxQueued = saved;
    }
  });
  it("ignores bad day numbers", () => {
    const { d } = make();
    d.checkOccasions(NaN);
    d.checkOccasions(-3);
    d.checkOccasions(Infinity);
    expect(d.pendingItems).toEqual([]);
  });
});

describe("the occasion id travels with the box", () => {
  it("is on the pending entry, then the waiting entry, and open() returns it once", () => {
    const { d } = make();
    d.checkOccasions(0);
    d.advance(2);
    expect(d.waitingItems).toEqual(["art-robin"]);
    expect(d.toJSON().waitingFrom).toEqual({ "art-robin": "occasion-birthday-0" });
    expect(d.open(true)).toEqual({ items: ["art-robin"], meal: false, occasions: ["occasion-birthday-0"] });
    expect(d.toJSON().waitingFrom).toBeUndefined();
  });
  it("survives a save and load, and an old save without the field loads as before", () => {
    const { d } = make();
    d.checkOccasions(0);
    const mid = JSON.parse(JSON.stringify(d.toJSON()));
    const again = make().d;
    again.load(mid);
    again.advance(2);
    expect(again.open(true).occasions).toEqual(["occasion-birthday-0"]);
    expect(parseDeliveries({ hours: 5, pending: [{ id: "art-robin", at: 7 }], waiting: ["art-canoes"], fired: [] })).toEqual({ hours: 5, pending: [{ id: "art-robin", at: 7 }], waiting: ["art-canoes"], fired: [] });
    expect(parseDeliveries({ hours: 1, pending: [{ id: "art-robin", at: 7, occasion: 5 }], waiting: ["a"], waitingFrom: { a: 3, b: "occasion-box-1-0" }, fired: [] })).toEqual({ hours: 1, pending: [{ id: "art-robin", at: 7 }], waiting: ["a"], fired: [] });
  });
  it("a gift from another source says no occasion line", () => {
    const { d } = make();
    d.deliver("art-canoes", 0);
    expect(d.open(true)).toEqual({ items: ["art-canoes"], meal: false });
  });
});

describe("opening the box in a real Game", () => {
  function newGame() {
    const game = new Game(APARTMENT.rooms.main, { rooms: APARTMENT.rooms, random: () => 0.5 });
    const feature = new AchievementsFeature(game, { storage: new FakeStorage(), keys: undefined });
    return { game, feature };
  }
  // Opens the box and returns the text of each dialog page, in order.
  function pages(game: Game): string[] {
    const spot = taskSpots(APARTMENT.rooms.main).find((s) => s.id === "collect-delivery")!;
    game.player.placeAt(spot.stand.col, spot.stand.row, spot.face);
    game.update(1 / 60, NO_INPUT);
    game.update(1 / 60, press);
    const seen: string[] = [];
    for (let i = 0; i < 600 && (game.dialogOpen || i < 6); i++) {
      const node = (game as unknown as { dialog: { node?: { text?: string } } }).dialog?.node;
      if (node?.text && seen[seen.length - 1] !== node.text) seen.push(node.text);
      game.update(1 / 60, i % 8 === 7 ? press : NO_INPUT);
    }
    return seen;
  }
  it("the birthday: the line, then OPENED", () => {
    const { game } = newGame();
    for (let t = 0; t < 70; t += 0.5) game.update(0.5, NO_INPUT);
    expect(game.deliveries.waitingItems).toEqual(["art-robin"]);
    const seen = pages(game);
    expect(seen).toHaveLength(2);
    expect(seen[0]).toMatch(/^IT IS YOUR BIRTHDAY/);
    expect(seen[1]).toBe("OPENED: ROBIN PRINT");
  });
  it("a plain box: the sender line, then OPENED", () => {
    const { game } = newGame();
    for (let t = 0; t < 70; t += 0.5) game.update(0.5, NO_INPUT);
    pages(game);
    game.deliveries.checkOccasions(37);
    game.deliveries.advance(2.1);
    expect(pages(game)).toEqual(["A PACKAGE FROM YOUR MOM.", "OPENED: FRENCH PRESS"]);
  });
});
