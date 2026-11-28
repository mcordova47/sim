import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { root } from "./sprite-lib.mjs";

// Issue 206: the eating pose draws the table's own front edge, with no bowl or bar of its own,
// so it never doubles the plate the table draws.
const sprite = (name) =>
  readFileSync(join(root, "art", "src", `${name}.sprite`), "utf8")
    .split("\n")
    .filter((l) => l && !l.startsWith("#") && !l.startsWith("size"));

describe("the eating pose", () => {
  it("draws the table's front edge in every outfit", () => {
    const table = sprite("table").slice(16, 24).map((r) => r.slice(24, 40));
    const files = ["player-eat-table"];
    for (const o of ["casual", "out", "pajamas", "towel"]) files.push(`player-${o}-eat-table`);
    for (const f of files) expect(sprite(f).slice(1, 8), f).toEqual(table.slice(1, 8));
  });
});
