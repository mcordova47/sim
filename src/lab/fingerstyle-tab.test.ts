import { describe, expect, it } from "vitest";
import { FINGERSTYLE, GUITAR_SKILL } from "../game/config";
import { allPatterns, fingerstyleCues } from "../game/fingerstyle";
import { melodyNote } from "../game/groove-timing";
import { grooveBar } from "../game/sound/guitar-skill";
import { fingerFor, legendRows, MAX_FRET, noteName, patternsDoc, tabsFor, patternTab, shapeOf, tabProblems, TUNING } from "./fingerstyle-tab";

describe("fingerstyle tab", () => {
  it("maps every voicing to the open-position chords the comments name", () => {
    expect(tabProblems()).toEqual([]);
    expect(shapeOf("E")).toBe("0 2 2 1 0 0");
    expect(shapeOf("A")).toBe("x 0 2 2 2 0");
    expect(shapeOf("F#m")).toBe("2 4 4 2 2 2");
    expect(shapeOf("D")).toBe("x 0 0 2 3 2");
  });

  it("names notes", () => {
    expect(noteName(0)).toBe("A4");
    expect(noteName(-5)).toBe("E4");
    expect(noteName(-29)).toBe("E2");
    expect(noteName(-9)).toBe("C4");
    expect(noteName(-10)).toBe("B3");
  });

  it("chooses the lowest fret, the higher string on a tie", () => {
    expect(fingerFor(-5)).toEqual({ string: 1, fret: 0 });
    expect(fingerFor(-10)).toEqual({ string: 2, fret: 0 });
    expect(fingerFor(-24)).toEqual({ string: 5, fret: 0 });
    expect(fingerFor(-15)).toEqual({ string: 4, fret: 4 }); // F#3 is D string fret 4 (G string would be -1)
    expect(() => fingerFor(60)).toThrow();
  });

  it("puts every arrow of every pattern on a valid string and fret that sounds the note melodyNote gives", () => {
    for (const p of FINGERSTYLE.patterns) {
      for (const c of fingerstyleCues(p)) {
        const f = fingerFor(melodyNote(c.chord, c.dir));
        expect(f.fret).toBeGreaterThanOrEqual(0);
        expect(f.fret).toBeLessThanOrEqual(MAX_FRET);
        expect(TUNING[f.string] + f.fret).toBe(c.note);
      }
    }
    for (const r of legendRows()) expect(r.fret).toBeLessThanOrEqual(MAX_FRET);
  });

  it("puts every loop note on the string and fret its voicing says", () => {
    for (let bar = 0; bar < 9; bar++)
      for (const n of grooveBar(bar)) {
        const fret = n.semis - TUNING[n.string];
        expect(fret).toBeGreaterThanOrEqual(0);
        expect(fret).toBeLessThanOrEqual(4);
      }
  });

  it("prints every pattern without error, with 9 bars and every cue", () => {
    for (const p of FINGERSTYLE.patterns) {
      const text = patternTab(p);
      expect(text).toContain(`Pattern ${p.id}`);
      expect(text.match(/^chord /gm)?.length).toBe(1 + 2 * 2);
      const arrows = (text.match(/[←→↑↓]/g) ?? []).length;
      expect(arrows).toBe(fingerstyleCues(p).length);
    }
  });

  it("matches the snapshot for a fixed pattern", () => {
    const p = FINGERSTYLE.patterns.find((q) => q.id === "sparse-1")!;
    // Compare with the data the pattern carries, so the snapshot only changes when the game's data does.
    expect(GUITAR_SKILL.groove.progression).toEqual(["A", "E", "F#m", "D"]);
    expect(patternTab(p).split("\n").slice(0, 25).join("\n").trimEnd()).toMatchInlineSnapshot(`
      "Pattern sparse-1  (arrows by bar: .LU. .RD. .UL. .DR.)

      Lead-in (the loop alone), session bar 0:
      chord A (loop alone)
      pluck 1 2 3 4 1 2 3 4 1 2 3 4 1 2 3 4
      e    |--------------------------------|
      B    |--------------------------------|
      G    |--2-----------2---2-----------2-|
      D    |----2-------2-------2-------2---|
      A    |0-------0-------0-------0-------|
      E    |--------------------------------|

      Pass 1, bars 1 to 2 of 4, session bars 1 and 2:
      chord E                                F#m
      pluck 1 2 3 4 1 2 3 4 1 2 3 4 1 2 3 4  1 2 3 4 1 2 3 4 1 2 3 4 1 2 3 4
      slot            S2          S3                   S2          S3
      arrow           ←           ↑                    →           ↓
      note            B3          G#4                  A4          E4
      e    |----------------------4---------|----------5-----------0---------|
      B    |----------0---------------------|--------------------------------|
      G    |--1-----------1---1-----------1-|--2-----------2---2-----------2-|
      D    |--------------------------------|--------------------------------|
      A    |----2-------2-------2-------2---|----4-------4-------4-------4---|
      E    |0-------0-------0-------0-------|2-------2-------2-------2-------|"
    `);
  });

  it("prints a tab for every id of allPatterns (the steady ones too) and for all, and an unknown id lists them", () => {
    for (const p of allPatterns()) {
      const out = tabsFor(p.id);
      expect(out.ok, p.id).toBe(true);
      if (out.ok) expect(out.text).toContain(`Pattern ${p.id} `);
    }
    expect(allPatterns().map((p) => p.id)).toEqual(expect.arrayContaining(["steady-1", "steady-2a", "steady-2b"]));
    const all = tabsFor("all");
    expect(all.ok && all.text.match(/^Pattern /gm)?.length).toBe(allPatterns().length);
    const bad = tabsFor("nope");
    expect(bad.ok).toBe(false);
    if (!bad.ok) for (const id of ["full-4", "steady-1", "steady-2a", "steady-2b"]) expect(bad.error).toContain(id);
  });

  it("has a tab in the doc for every pattern, the steady ones too", () => {
    const doc = patternsDoc();
    for (const p of allPatterns()) expect(doc).toContain(`## ${p.id}\n\n\`\`\`\nPattern ${p.id} `);
  });

  it("keeps docs/fingerstyle-patterns.md the script's output", async () => {
    // @ts-ignore node module, test only
    const fs = await import("node:fs");
    const file = fs.readFileSync(new URL("../../docs/fingerstyle-patterns.md", import.meta.url), "utf8") as string;
    expect(file).toBe(patternsDoc());
  });
});
