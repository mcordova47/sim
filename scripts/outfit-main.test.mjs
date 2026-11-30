import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { root } from "./sprite-lib.mjs";
import { OUTFITS } from "../src/game/outfits";

// Issue 200: every outfit's `main` colour (the orb in the OUTFITS page's slot socket) is a palette name, is in step with
// art/outfits.json for the generated and pose-only outfits, and matches the sprite for the hand-drawn ones.
const palette = JSON.parse(readFileSync(join(root, "art", "palette.json"), "utf8")).colors;
const nameOf = (letter) => palette[letter]?.name;
const names = Object.values(palette).map((c) => c.name);
const data = JSON.parse(readFileSync(join(root, "art", "outfits.json"), "utf8"));
const byId = new Map([...data.outfits, ...data.poseOnly].map((d) => [d.id, d]));

// The hand-drawn outfits (no generated sprite): their idle-down sprite's most common torso colour (rows 7 to 11, not
// the outline `1` or skin `a`) must be the `main`, except where listed here with the reason.
const HAND_DRAWN = ["home", "casual", "out", "pajamas"];
const EXCEPTIONS = {}; // id: "reason the main differs from the sprite's dominant torso colour"

const dominant = (prefix) => {
  const rows = readFileSync(join(root, "art", "src", `${prefix}-idle-down.sprite`), "utf8").split("\n").filter((l) => /^[.0-9a-m]{16}$/.test(l)).slice(7, 12);
  const n = {};
  for (const c of rows.join("")) if (c !== "." && c !== "1" && c !== "a") n[c] = (n[c] ?? 0) + 1;
  return Object.entries(n).sort((a, b) => b[1] - a[1])[0][0];
};

describe("outfit main colours (issue 200)", () => {
  it("every OUTFITS entry has a main that is a palette colour name", () => {
    for (const o of OUTFITS) {
      expect(typeof o.main, `${o.id} has no main`).toBe("string");
      expect(names, `${o.id}: main "${o.main}" is not a palette colour name`).toContain(o.main);
    }
  });
  it("matches torso.outer in art/outfits.json unless the entry gives a mainReason", () => {
    for (const o of OUTFITS) {
      const d = byId.get(o.id);
      if (!d || d.mainReason) continue;
      expect(o.main, `${o.id}: main is "${o.main}" but art/outfits.json torso.outer is "${nameOf(d.torso.outer)}"`).toBe(nameOf(d.torso.outer));
    }
  });
  it("matches the idle-down sprite's dominant torso colour for the hand-drawn outfits, or is an excepted one", () => {
    for (const id of HAND_DRAWN) {
      const o = OUTFITS.find((x) => x.id === id);
      expect(o, id).toBeDefined();
      if (EXCEPTIONS[id]) continue;
      expect(o.main, `${id}: main "${o.main}" but the sprite's torso is mostly "${nameOf(dominant(o.prefix))}"`).toBe(nameOf(dominant(o.prefix)));
    }
  });
  it("every outfit is either in art/outfits.json or listed as hand-drawn, so none escapes the sprite check", () => {
    for (const o of OUTFITS) expect(byId.has(o.id) || HAND_DRAWN.includes(o.id), o.id).toBe(true);
  });
  it("the design's 17 values", () => {
    const want = { home: "denim", casual: "fern", out: "brick", pajamas: "teal", "casual-cardigan": "fern", "casual-hoodie": "putty", "casual-denim-jacket": "denim", "out-jacket-scarf": "dusk", "out-button-up": "sky", "out-blazer": "taupe", "out-peacoat": "slate", "pajamas-striped": "sky", "pajamas-robe": "paper", towel: "sky", "casual-hoodie-blue": "sky", "casual-hoodie-green": "fern", "casual-hoodie-pink": "blush" };
    expect(Object.fromEntries(OUTFITS.map((o) => [o.id, o.main]))).toEqual(want);
  });
});
