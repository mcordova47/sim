import { describe, expect, it, vi } from "vitest";
import { readdirSync, readFileSync, mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { root, parseSprite, rasterize, encodePng } from "./sprite-lib.mjs";
import { decodePng, encodeIndexedPng, pixelsToRows, serializeSprite, leadingComments, isGenerated, gplText, gplPath, checkOne, suggest, unknownMessage, listNames, main, aseBytes, asePath, stripPng, stripPath, stripText, stripTxtPath } from "./sprite-tool.mjs";

const srcDir = join(root, "art", "src");
const files = readdirSync(srcDir).filter((f) => f.endsWith(".sprite")).sort();
const quiet = () => {};

describe("every sprite in art/src", () => {
  it("has sprites to test", () => expect(files.length).toBeGreaterThan(500));

  it("round-trips exactly through an indexed PNG and through the game's RGBA PNG, comments kept", () => {
    const bad = [];
    for (const f of files) {
      const text = readFileSync(join(srcDir, f), "utf8");
      const parsed = parseSprite(f, text);
      if (parsed.errors.length) { bad.push(`${f}: ${parsed.errors[0]}`); continue; }
      for (const png of [encodeIndexedPng(parsed), encodePng(rasterize(parsed))]) {
        const r = pixelsToRows(decodePng(png), f.replace(".sprite", ""), parsed);
        const back = serializeSprite(r, leadingComments(text));
        if (r.problems.length || back !== text) bad.push(f);
      }
    }
    expect(bad).toEqual([]);
  });

  it("is already in canonical form (comments, size line, rows) so a write-back makes no diff", () => {
    const bad = files.filter((f) => {
      const text = readFileSync(join(srcDir, f), "utf8");
      const p = parseSprite(f, text);
      return serializeSprite(p, leadingComments(text)) !== text;
    });
    expect(bad).toEqual([]);
  });

  it("passes the checker", () => {
    expect(files.filter((f) => checkOne(f, quiet))).toEqual([]);
  });

  it("has its committed PNG equal to the indexed round trip's pixels", () => {
    const bad = files.filter((f) => {
      const name = f.replace(".sprite", "");
      const a = decodePng(readFileSync(join(root, "public", "sprites", `${name}.png`)));
      const b = decodePng(encodeIndexedPng(parseSprite(f, readFileSync(join(srcDir, f), "utf8"))));
      return a.width !== b.width || a.height !== b.height || !a.rgba.equals(b.rgba);
    });
    expect(bad).toEqual([]);
  });

  it("recognises generated outfit sprites by their header", () => {
    const gen = files.filter((f) => isGenerated(readFileSync(join(srcDir, f), "utf8")));
    expect(gen.length).toBeGreaterThan(0);
    expect(gen.every((f) => f.startsWith("player-"))).toBe(true);
  });
});

describe("the checker on edited PNGs", () => {
  const bin = parseSprite("bin.sprite", readFileSync(join(srcDir, "bin.sprite"), "utf8"));
  const img = () => decodePng(encodePng(rasterize(bin)));
  const set = (i, x, y, px) => i.rgba.set(px, (y * i.width + x) * 4);

  it("reports off-palette and semi-transparent pixels with positions", () => {
    const i = img();
    set(i, 5, 4, [0x3a, 0x3e, 0x5c, 255]);
    set(i, 6, 6, [26, 26, 46, 128]);
    const p = pixelsToRows(i, "bin", bin).problems;
    expect(p).toHaveLength(2);
    expect(p[0]).toMatch(/col 6, row 5: off-palette #3a3e5c/);
    expect(p[1]).toMatch(/col 7, row 7: semi-transparent \(alpha 128/);
  });

  it("reports a wrong size, against the sprite and against the tile", () => {
    const small = { width: 8, height: 8, rgba: Buffer.alloc(8 * 8 * 4) };
    expect(pixelsToRows(small, "bin", bin).problems[0]).toMatch(/wrong size: 8x8, the sprite is 16x16/);
    expect(pixelsToRows(small, "bin", null).problems[0]).toMatch(/not a multiple/);
    expect(pixelsToRows(small, "icon-x", null).problems).toEqual([]);
  });

  it("reads its own indexed PNG with a transparent entry", () => {
    const tmp = encodeIndexedPng({ width: 2, height: 1, rows: ["1."] });
    const d = decodePng(tmp);
    expect([...d.rgba]).toEqual([26, 26, 46, 255, 0, 0, 0, 0]);
  });

  it("rejects things it cannot read", () => {
    expect(() => decodePng(Buffer.from("nope"))).toThrow(/not a PNG/);
  });
});

describe("palette.gpl", () => {
  it("is committed and matches art/palette.json", () => {
    expect(readFileSync(gplPath, "utf8")).toBe(gplText());
  });
  it("lists 22 colours", () => {
    expect(gplText().split("\n").filter((l) => /^\s*\d+ +\d+ +\d+\t/.test(l))).toHaveLength(22);
  });
});

describe("finding names", () => {
  const names = readdirSync(srcDir).filter((f) => f.endsWith(".sprite")).map((f) => f.replace(".sprite", ""));
  it("lists all names, or those containing a filter", () => {
    expect(listNames(undefined)).toHaveLength(names.length);
    expect(listNames("mug")).toEqual(expect.arrayContaining(["mug-table", "held-mug-down"]));
    expect(listNames("mug").every((n) => n.includes("mug"))).toBe(true);
    expect(listNames("zzzz")).toEqual([]);
  });
  it("suggests substring matches for a name that is not a sprite", () => {
    expect(suggest("mug", names)).toEqual(expect.arrayContaining(["mug-table"]));
    expect(unknownMessage("mug", names)).toMatch(/no sprite called mug in art\/src\. Did you mean: .*mug-table.*sprite list/);
  });
  it("suggests by edit distance for a typo", () => {
    expect(suggest("bim", names)).toContain("bin");
    expect(suggest("art-robbin", names)).toContain("art-robin");
  });
  it("says how to list names even with no close match", () => {
    expect(unknownMessage("qqqqqqqqqq", names)).toMatch(/^no sprite called qqqqqqqqqq in art\/src\. List names with: npm run tools -- sprite list/);
  });
});

// An independent small ASE reader, written from the published format and not sharing code with the writer.
function readAse(buf) {
  expect(buf.toString("latin1", 0, 4)).toBe("ASEF");
  expect([buf.readUInt16BE(4), buf.readUInt16BE(6)]).toEqual([1, 0]);
  const count = buf.readUInt32BE(8);
  let pos = 12;
  const entries = [];
  for (let b = 0; b < count; b++) {
    const type = buf.readUInt16BE(pos), len = buf.readUInt32BE(pos + 2);
    const body = buf.subarray(pos + 6, pos + 6 + len);
    expect(body.length).toBe(len);
    pos += 6 + len;
    if (type !== 0x0001) continue;
    const n = body.readUInt16BE(0);
    let name = "";
    for (let i = 0; i < n - 1; i++) name += String.fromCharCode(body.readUInt16BE(2 + i * 2));
    expect(body.readUInt16BE(2 + (n - 1) * 2)).toBe(0); // null terminator
    const o = 2 + n * 2;
    expect(body.toString("latin1", o, o + 4)).toBe("RGB ");
    const rgb = [0, 1, 2].map((i) => body.readFloatBE(o + 4 + i * 4));
    const ctype = body.readUInt16BE(o + 16);
    expect(len).toBe(o + 18);
    entries.push({ name, rgb, ctype });
  }
  expect(pos).toBe(buf.length);
  return entries;
}

describe("palette.ase", () => {
  const pal = JSON.parse(readFileSync(join(root, "art", "palette.json"), "utf8"));
  it("re-parses to the 22 palette colours in order, as float32 r/255, global type", () => {
    const entries = readAse(readFileSync(asePath));
    const want = Object.values(pal.colors);
    expect(entries).toHaveLength(22);
    entries.forEach((e, i) => {
      expect(e.name).toBe(want[i].name);
      const n = parseInt(want[i].hex.slice(1), 16);
      [(n >> 16) & 255, (n >> 8) & 255, n & 255].forEach((v, c) => expect(e.rgb[c]).toBe(Math.fround(v / 255)));
      expect(e.ctype).toBe(0);
    });
  });
  it("is committed and matches the generator", () => {
    expect(readFileSync(asePath).equals(aseBytes())).toBe(true);
  });
});

describe("palette strip", () => {
  it("is committed, matches the generator, and has each colour exactly where the text says", () => {
    expect(readFileSync(stripPath).equals(stripPng())).toBe(true);
    expect(readFileSync(stripTxtPath, "utf8")).toBe(stripText());
    const img = decodePng(readFileSync(stripPath));
    expect([img.width, img.height]).toEqual([176, 32]);
    Object.values(pal2()).forEach((c, i) => {
      const x = (i % 11) * 16 + 7, y = Math.floor(i / 11) * 16 + 9, o = (y * img.width + x) * 4;
      expect("#" + [...img.rgba.subarray(o, o + 3)].map((v) => v.toString(16).padStart(2, "0")).join("")).toBe(c.hex);
    });
  });
});
const pal2 = () => JSON.parse(readFileSync(join(root, "art", "palette.json"), "utf8")).colors;

describe("from-png refusals (nothing is written)", () => {
  const run = (...args) => {
    const out = [], err = [];
    const l = vi.spyOn(console, "log").mockImplementation((m) => out.push(m));
    const e = vi.spyOn(console, "error").mockImplementation((m) => err.push(m));
    const code = main(args);
    l.mockRestore(); e.mockRestore();
    return { code, text: [...out, ...err].join("\n") };
  };
  const bin = join(root, "art", "src", "bin.sprite");
  it("a missing PNG says no such file, not ENOENT", () => {
    const r = run("from-png", "/nonexistent/x.png", "bin");
    expect(r.code).toBe(1);
    expect(r.text).toBe("no such file: /nonexistent/x.png");
    expect(run("check", "/nonexistent/x.png").text).toMatch(/^no such file/);
  });
  it("a typo'd name does not create a sprite and lists close names; --new is needed", () => {
    const dir = mkdtempSync(join(tmpdir(), "s241-"));
    const png = join(dir, "x.png");
    writeFileSync(png, encodeIndexedPng({ width: 16, height: 16, rows: Array(16).fill(".".repeat(16)) }));
    const r = run("from-png", png, "bn");
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/no sprite called bn.*nothing was written.*Did you mean: .*bin.*--new/s);
    expect(readdirSync(srcDir).includes("bn.sprite")).toBe(false);
    expect(readFileSync(bin, "utf8")).toMatch(/^# Trash bin/);
  });
});
