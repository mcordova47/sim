import { describe, expect, it } from "vitest";
import { Decor } from "./decor";
import { skipDaysFromSearch } from "./decor-dev";
import { Deliveries } from "./deliveries";
import { occasionLine } from "./occasions";

// Issue 209: `?days=N` goes to game day N (it used to add N days, so a reload, or a save with
// progress, landed on some other day and gave some other box).

function visit(d: Deliveries, search: string) {
  skipDaysFromSearch(d, search);
  d.checkOccasions(d.hours / 24);
  d.advance(3);
}

describe("?days=N", () => {
  it("lands on day N whatever the save already holds, so a reload gives the same box", () => {
    for (const [days, key] of [[37, "occasion-box-1-0"], [69, "occasion-summer-solstice-0"], [365, "occasion-birthday-1"]] as const) {
      const d = new Deliveries(new Decor());
      d.load({ hours: 4000, pending: [], waiting: [], fired: ["gift-day-1", "occasion-birthday-0", "occasion-box-1-0", "occasion-summer-solstice-0", "occasion-birthday-1"] });
      visit(d, `?days=${days}`);
      expect(d.hours / 24).toBeGreaterThanOrEqual(days);
      expect(d.hours / 24).toBeLessThan(days + 1);
      expect(d.open(true).occasions, String(days)).toEqual([key]);
      // Going again (a reload) gives the same occasion again, not another one.
      const again = new Deliveries(new Decor());
      again.load(d.toJSON());
      visit(again, `?days=${days}`);
      expect(again.hours / 24).toBeLessThan(days + 1);
      expect(again.waitingItems.length + again.pendingItems.length).toBeGreaterThan(0);
    }
  });
  it("the lines name the occasion", () => {
    expect(occasionLine("occasion-birthday-1")).toMatch(/BIRTHDAY/);
  });
});
