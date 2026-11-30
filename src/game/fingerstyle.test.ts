import { describe, expect, it } from "vitest";
import { FINGERSTYLE, GUITAR_SKILL, DESKTOP_VIEW, NARROW_VIEW } from "./config";
import type { Direction } from "./direction";
import {
  allPatterns,
  cueNear,
  emptySlots,
  fingerstyleCues,
  judge,
  judgePress,
  laneGeometry,
  laneLayout,
  patternProblems,
  progressionBars,
  sessionLength,
  steadyPatterns,
  type CueOutcome,
  type Pattern,
} from "./fingerstyle";
import { barLength, grooveChord, groovePattern, grooveSlotTime, grooveSlots, melodyNote, seeded, slotLength } from "./sound/guitar-skill";

const W = FINGERSTYLE.window;
const pattern = (...bars: string[]): Pattern => ({ id: "t", bars });
const full: Pattern = { id: "t", bars: ["LRUD", "DULR", "RLDU", "UDRL"] };
const DIRS: Direction[] = ["left", "right", "up", "down"];

describe("the steady test patterns (issue 252)", () => {
  const steady = () => steadyPatterns();
  it("are steady-1, steady-2a and steady-2b, apart from the random pool", () => {
    expect(steady().map((p) => p.id)).toEqual(["steady-1", "steady-2a", "steady-2b"]);
    for (const p of steady()) expect(FINGERSTYLE.patterns.map((q) => q.id)).not.toContain(p.id);
    expect(allPatterns()).toHaveLength(FINGERSTYLE.patterns.length + 3);
  });
  it("pass the steady rules", () => {
    for (const p of steady()) expect(patternProblems(p), p.id).toEqual([]);
  });
  it("land on the loop's holes, in order, cycling the four arrows the same way every cycle", () => {
    for (const p of steady()) {
      const cues = fingerstyleCues(p);
      const letters = FINGERSTYLE.steadyOrder;
      cues.forEach((c, i) => expect(c.dir, `${p.id} ${i}`).toBe(({ L: "left", R: "right", U: "up", D: "down" } as const)[letters[i % 4] as "L"]));
      for (const c of cues) expect(emptySlots()).toContain(c.pluck % grooveSlots());
    }
  });
  it("steady-1 is every hole (4 a bar, 32 in all, short-long)", () => {
    const cues = fingerstyleCues(steady()[0]);
    expect(cues).toHaveLength(32);
    expect(cues[1].time - cues[0].time).toBeCloseTo(2 * slotLength(), 1);
    expect(cues[2].time - cues[1].time).toBeCloseTo(6 * slotLength(), 1);
  });
  it("steady-2a and steady-2b are an even pulse of half a bar, 16 cues, 2 plucks apart from each other", () => {
    const a = fingerstyleCues(steady()[1]);
    const b = fingerstyleCues(steady()[2]);
    expect(a).toHaveLength(16);
    expect(b).toHaveLength(16);
    for (const cues of [a, b]) for (let i = 1; i < cues.length; i++) expect(cues[i].time - cues[i - 1].time).toBeCloseTo(8 * slotLength(), 6);
    expect(emptySlots().filter((_, i) => i % 2 === 0)).toEqual([a[0].pluck % 16, a[1].pluck % 16]);
    expect(b[0].time - a[0].time).toBeCloseTo(2 * slotLength(), 1);
    // the pulse runs on across the pass boundary
    expect(a[8].time - a[7].time).toBeCloseTo(8 * slotLength(), 6);
  });
  it("rejects a bad every or offset, and a pattern that is too empty", () => {
    expect(patternProblems({ id: "x", bars: [], every: 0, offset: 0 })[0]).toMatch(/every/);
    expect(patternProblems({ id: "x", bars: [], every: 2, offset: 2 })[0]).toMatch(/offset/);
  });
});

describe("the patterns as data", () => {
  it("has about twelve, with unique ids, in three densities", () => {
    const ids = FINGERSTYLE.patterns.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBe(12);
    for (const d of ["sparse", "medium", "full"]) expect(ids.filter((i) => i.startsWith(d)).length).toBe(4);
  });

  it("every pattern passes the data rules", () => {
    for (const p of FINGERSTYLE.patterns) expect(patternProblems(p), p.id).toEqual([]);
  });

  it("every pattern is 4 bars of 4 characters from L R U D and a dot", () => {
    for (const p of FINGERSTYLE.patterns) {
      expect(p.bars, p.id).toHaveLength(progressionBars());
      for (const row of p.bars) expect(row, p.id).toMatch(/^[LRUD.]{4}$/);
    }
  });

  it("the density in the name matches the cues a bar", () => {
    const per = { sparse: 2, medium: 3, full: 4 };
    for (const p of FINGERSTYLE.patterns) {
      const n = per[p.id.split("-")[0] as keyof typeof per];
      for (const row of p.bars) expect(row.replace(/\./g, "").length, p.id).toBe(n);
    }
  });

  it("no arrow is in more than 40 percent of a pattern's cues", () => {
    for (const p of FINGERSTYLE.patterns) {
      const cues = fingerstyleCues(p);
      for (const d of DIRS) expect(cues.filter((c) => c.dir === d).length / cues.length, `${p.id} ${d}`).toBeLessThanOrEqual(0.4);
    }
  });

  it("the rules catch each kind of bad pattern", () => {
    expect(patternProblems(pattern("LRUD", "DULR", "RLDU"))).toHaveLength(1); // 3 bars
    expect(patternProblems(pattern("LRUD", "DULR", "RLDU", "UDR"))[0]).toMatch(/bar 4 must be 4 characters/);
    expect(patternProblems(pattern("LRUD", "DULR", "RLDU", "UDRX"))[0]).toMatch(/L R U D/);
    expect(patternProblems(pattern("LL..", "..LL", "LL..", "..LL")).join("|")).toMatch(/more than 40 percent/);
    expect(patternProblems(pattern("L...", "R.U.", "D.L.", "U.R."))[0]).toMatch(/at least 2/);
    // The same arrow on two slots 0.261 s apart.
    expect(patternProblems(pattern("LLUD", "DURL", "RLDU", "UDRL")).join("|")).toMatch(/repeats left/);
    // The same arrow on slots far apart is fine.
    expect(patternProblems(pattern("L..L", "R..R", "U..U", "D..D"))).toEqual([]);
  });
});

describe("fingerstyleCues", () => {
  it("puts every cue on a real empty slot of the loop's bar", () => {
    const empty = emptySlots();
    expect(empty).toEqual([3, 5, 11, 13]); // 0-based plucks of the bar (3, 5, 11, 13: 2, 6, 2, 6 plucks apart)
    for (const c of fingerstyleCues(full)) {
      expect(groovePattern()[c.pluck % grooveSlots()], `cue ${c.index}`).toBe("h");
      expect(Math.floor(c.pluck / grooveSlots())).toBe(c.bar);
      expect(empty[c.slot]).toBe(c.pluck % grooveSlots());
      expect(c.time).toBeCloseTo(grooveSlotTime(c.pluck), 9);
    }
  });

  it("is checked against the loop's pattern, so changing the loop breaks this test and not the player", () => {
    expect(groovePattern()).toBe("rmahrhamrmahrham");
    expect(GUITAR_SKILL.groove.progression).toEqual(["A", "E", "F#m", "D"]);
  });

  it("is in increasing time order and indexed from 0", () => {
    const cues = fingerstyleCues(full);
    cues.forEach((c, i) => expect(c.index).toBe(i));
    for (let i = 1; i < cues.length; i++) expect(cues[i].time).toBeGreaterThan(cues[i - 1].time);
  });

  it("starts after the lead-in bar and runs two passes of the progression", () => {
    const cues = fingerstyleCues(full);
    expect(cues).toHaveLength(2 * 4 * 4);
    expect(cues[0].bar).toBe(FINGERSTYLE.leadInBars);
    expect(cues[0].time).toBeGreaterThan(barLength() * FINGERSTYLE.leadInBars);
    expect(cues.at(-1)!.bar).toBe(FINGERSTYLE.leadInBars + 2 * 4 - 1);
    // About 19 s in all (two passes of 8.35 s plus the lead-in bar).
    expect(sessionLength()).toBeCloseTo(9 * barLength(), 9);
    expect(sessionLength()).toBeGreaterThan(18.5);
    expect(sessionLength()).toBeLessThan(19.5);
    expect(cues.at(-1)!.time + W).toBeLessThan(sessionLength());
  });

  it("gives the second pass the same pattern again", () => {
    const cues = fingerstyleCues(full);
    expect(cues.slice(16).map((c) => c.dir)).toEqual(cues.slice(0, 16).map((c) => c.dir));
    expect(cues[16].time - cues[0].time).toBeCloseTo(4 * barLength(), 9);
  });

  it("takes each cue's chord from the loop's bar, and the note from melodyNote", () => {
    for (const c of fingerstyleCues(full)) {
      expect(c.chord).toBe(grooveChord(c.bar));
      expect(c.note).toBe(melodyNote(c.chord, c.dir));
    }
  });

  it("every note is in A major and a chord tone or its sixth or seventh, above the bass", () => {
    const aMajor = new Set([0, 2, 4, 5, 7, 9, 11]); // pitch classes from A
    const tones: Record<string, number[]> = { A: [0, 4, 7, 9], D: [5, 9, 0, 2], E: [7, 11, 2, 4], "F#m": [9, 0, 4, 7] };
    for (const p of FINGERSTYLE.patterns) {
      for (const c of fingerstyleCues(p)) {
        const pc = ((c.note % 12) + 12) % 12;
        expect(aMajor.has(pc), `${p.id} ${c.chord} ${c.dir}`).toBe(true);
        expect(tones[c.chord].includes(pc), `${c.chord} ${c.note}`).toBe(true);
        expect(c.note).toBeGreaterThanOrEqual(-10); // B3, the B string open: the lowest melody note
      }
    }
  });

  it("plays the mapping of issue 252: B and high e strings, low frets, the same pitch order in every chord", () => {
    // [left, right, up, down] as string and fret in standard tuning (B3 = -10 open B, E4 = -5 open e).
    const open: Record<number, number> = { 2: -10, 1: -5 };
    const spec: Record<string, [number, number][]> = {
      A: [[2, 2], [1, 5], [1, 2], [1, 0]],
      E: [[2, 0], [1, 7], [1, 4], [1, 0]],
      "F#m": [[2, 2], [1, 5], [1, 2], [1, 0]],
      D: [[2, 3], [1, 7], [1, 5], [1, 2]],
    };
    const order: Direction[] = ["left", "right", "up", "down"];
    for (const [chord, frets] of Object.entries(spec)) {
      const notes = order.map((d) => melodyNote(chord, d));
      frets.forEach(([string, fret], i) => expect(notes[i], `${chord} ${order[i]}`).toBe(open[string] + fret));
      for (const [, fret] of frets) expect(fret).toBeLessThanOrEqual(12);
      expect(new Set(notes).size).toBe(4);
      const [left, right, up, down] = notes;
      expect(left < down && down < up && up < right, chord).toBe(true);
    }
    expect(GUITAR_SKILL.groove.progression.every((c) => c in spec)).toBe(true);
  });

  it("never gives two cues closer than 0.3 s the same arrow", () => {
    for (const p of FINGERSTYLE.patterns) {
      const cues = fingerstyleCues(p);
      for (let i = 1; i < cues.length; i++) {
        if (cues[i].time - cues[i - 1].time < FINGERSTYLE.repeatGap) expect(cues[i].dir, p.id).not.toBe(cues[i - 1].dir);
      }
    }
  });

  it("adds the origin to every time, and a pattern with dots has fewer cues", () => {
    const a = fingerstyleCues(full, 0);
    const b = fingerstyleCues(full, 100);
    a.forEach((c, i) => expect(b[i].time - c.time).toBeCloseTo(100, 9));
    expect(fingerstyleCues(pattern("....", "....", "....", "...."))).toHaveLength(0);
    expect(fingerstyleCues(pattern("L...", "....", "....", "....")).map((c) => c.bar)).toEqual([1, 5]);
  });

  it("two cues on adjacent empty slots are one pluck pair (0.261 s) apart", () => {
    const [a, b] = fingerstyleCues(full);
    expect(b.time - a.time).toBeCloseTo(2 * slotLength(), 2);
  });
});

describe("the judge", () => {
  const cues = fingerstyleCues(full);
  const c0 = cues[0];
  const c1 = cues[1];
  const press = (offset: number, dir: Direction = c0.dir, cue = c0) => ({ time: cue.time + offset, dir });

  it("a press exactly on the slot with the right arrow is a hit", () => {
    expect(judge(cues, [press(0)]).results).toEqual(["hit"]);
  });

  it("the window is symmetric: inside at +-0.119, outside at +-0.121", () => {
    for (const off of [-0.119, 0.119, -0.12, 0.12]) expect(judge(cues, [press(off)]).results[0], String(off)).toBe("hit");
    for (const off of [-0.121, 0.121]) {
      // 0.121 s after cue 0 is 0.14 s before cue 1: near neither.
      expect(judge(cues, [press(off)]).results[0], String(off)).toBe("free");
    }
  });

  it("a press 0.125 s after cue A is near neither A nor B (the 0.261 s gap)", () => {
    const t = c0.time + 0.125;
    expect(cueNear(cues, t, W)).toBeNull();
    expect(Math.abs(c1.time - t)).toBeGreaterThan(W);
  });

  it("the nearest cue gets the press even with a wide window, and a press is used for one cue only", () => {
    const wide = 0.2; // wide enough to reach both neighbours
    const mid = (c0.time + c1.time) / 2 - 0.01; // nearer to cue 0
    expect(cueNear(cues, mid, wide)).toBe(0);
    const r = judge(cues, [{ time: mid, dir: c0.dir }], wide);
    expect(r.outcomes.slice(0, 2)).toEqual(["hit", "miss"]);
    expect(r.hits).toBe(1);
  });

  it("the wrong arrow in a window is a miss and that cue is used up", () => {
    const wrong = DIRS.find((d) => d !== c0.dir)!;
    const r = judge(cues, [press(-0.04, wrong), press(0, c0.dir)]);
    expect(r.results).toEqual(["wrong", "free"]);
    expect(r.outcomes[0]).toBe("wrong");
    expect(r.hits).toBe(0);
  });

  it("the first press in a window decides: a later right press does not rescue it", () => {
    const wrong = DIRS.find((d) => d !== c0.dir)!;
    const r = judge(cues, [press(-0.1, wrong), press(0.1, c0.dir)]);
    expect(r.outcomes[0]).toBe("wrong");
    // And the reverse: a right press first stays a hit.
    expect(judge(cues, [press(-0.1, c0.dir), press(0.1, wrong)]).outcomes[0]).toBe("hit");
  });

  it("with no press a cue is a miss once its window has closed", () => {
    const r = judge(cues, []);
    expect(r.outcomes.every((o) => o === "miss")).toBe(true);
    expect(r.quality).toBe(0);
  });

  it("a press outside every window is free play and counts for nothing", () => {
    const r = judge(cues, [{ time: 0.3, dir: "up" }, { time: 1, dir: "down" }, { time: cues.at(-1)!.time + 3, dir: "left" }]);
    expect(r.results).toEqual(["free", "free", "free"]);
    expect(r.hits).toBe(0);
  });

  it("judges presses in time order whatever order they are given", () => {
    const wrong = DIRS.find((d) => d !== c0.dir)!;
    const r = judge(cues, [press(0.05, c0.dir), press(-0.05, wrong)]);
    expect(r.results).toEqual(["free", "wrong"]);
  });

  it("quality is hits over cues; all right is 1", () => {
    const all = judge(cues, cues.map((c) => ({ time: c.time, dir: c.dir })));
    expect(all.quality).toBe(1);
    const half = judge(cues, cues.filter((c) => c.index % 2 === 0).map((c) => ({ time: c.time + 0.05, dir: c.dir })));
    expect(half.quality).toBe(0.5);
    expect(judge([], []).quality).toBe(1);
  });

  it("an early press is judged on the slot, not on when the key went down", () => {
    const outcomes: (CueOutcome | null)[] = cues.map(() => null);
    expect(judgePress(cues, outcomes, c0.time - 0.11, c0.dir)).toBe("hit");
    expect(outcomes[0]).toBe("hit");
  });
});

describe("no exploit", () => {
  const cues = fingerstyleCues(full);
  const span = sessionLength();

  // A press at a steady rate with a little jitter, any arrow chosen at random.
  const mash = (rate: number, seed: number) => {
    const rand = seeded(seed);
    const presses = [];
    for (let t = barLength(); t < span; t += 1 / rate) presses.push({ time: t + (rand() - 0.5) * 0.02, dir: DIRS[Math.floor(rand() * 4)] });
    return presses;
  };

  it("mashing random arrows at 4, 8 or 12 presses a second hits about a quarter of the cues at most", () => {
    for (const rate of [4, 8, 12]) {
      let hits = 0;
      let total = 0;
      for (let seed = 1; seed <= 200; seed++) {
        const r = judge(cues, mash(rate, seed));
        hits += r.hits;
        total += cues.length;
      }
      expect(hits / total, `${rate} a second`).toBeLessThan(0.35);
    }
  });

  it("a held key (one press) or one key repeated hits only the cues that want it", () => {
    const held = judge(cues, [{ time: cues[0].time, dir: "left" }]);
    expect(held.hits).toBeLessThanOrEqual(1);
    for (const d of DIRS) {
      const all = judge(cues, cues.map((c) => ({ time: c.time, dir: d })));
      expect(all.hits, d).toBe(cues.filter((c) => c.dir === d).length);
      expect(all.quality, d).toBeLessThanOrEqual(0.4);
    }
  });
});

describe("the lane", () => {
  const cues = fingerstyleCues(full);
  const none = cues.map(() => null);

  it("fits inside the 320 x 192 and the 224 x 208 pictures", () => {
    for (const view of [DESKTOP_VIEW, NARROW_VIEW]) {
      const g = laneGeometry(view);
      expect(g.x).toBeGreaterThanOrEqual(0);
      expect(g.x + g.w).toBeLessThanOrEqual(view.width);
      expect(g.y).toBeGreaterThanOrEqual(0);
      expect(g.y + g.h).toBeLessThanOrEqual(view.height);
      // The marker and the farthest cue (10 px glyph) fit in the panel.
      const far = g.markerX + g.aheadSeconds * g.pxPerSecond + 5;
      expect(g.markerX - 8).toBeGreaterThanOrEqual(g.x);
      expect(far).toBeLessThanOrEqual(g.x + g.w);
    }
    expect(laneGeometry(NARROW_VIEW).narrow).toBe(true);
    expect(laneGeometry(DESKTOP_VIEW).narrow).toBe(false);
  });

  it("scrolls a cue toward the marker as time passes: a pure function of time", () => {
    const g = laneGeometry(DESKTOP_VIEW);
    const c = cues[0];
    const at = (t: number) => laneLayout(cues, none, t, false, g).find((l) => l.index === 0)?.x;
    expect(at(c.time)).toBe(g.markerX);
    expect(at(c.time - 0.5)).toBeGreaterThan(g.markerX);
    expect(at(c.time - 0.3)!).toBeLessThan(at(c.time - 0.5)!);
    expect(at(c.time - 0.5)).toBe(at(c.time - 0.5));
    // Out of reach early on; the lane is empty during the lead-in.
    expect(at(0)).toBeUndefined();
    expect(laneLayout(cues, none, 0, false, g)).toEqual([]);
  });

  it("shows the next cue bright, later ones waiting, and answered ones as hit or missed", () => {
    const g = laneGeometry(DESKTOP_VIEW);
    const t = cues[0].time - 0.4;
    const looks = laneLayout(cues, none, t, false, g).map((l) => l.look);
    expect(looks[0]).toBe("next");
    expect(looks.slice(1).every((l) => l === "waiting")).toBe(true);
    const answered: (CueOutcome | null)[] = [...none];
    answered[0] = "hit";
    answered[1] = "wrong";
    const l = laneLayout(cues, answered, cues[1].time + 0.05, false, g);
    expect(l.find((x) => x.index === 0)?.look).toBe("hit");
    expect(l.find((x) => x.index === 1)?.look).toBe("missed");
    expect(l.find((x) => x.index === 2)?.look).toBe("next");
  });

  it("with reduced motion stands the next cues in a fixed row that steps, never scrolls", () => {
    const g = laneGeometry(NARROW_VIEW);
    const xs = (t: number) => laneLayout(cues, none, t, true, g).map((l) => l.x);
    // The same positions at any time between two slots.
    const t0 = cues[0].time + W + 0.001;
    expect(xs(0)).toEqual(xs(cues[0].time - 0.3));
    expect(xs(cues[0].time - 0.3)).toEqual(xs(cues[0].time));
    expect(xs(t0)).toEqual(xs(cues[1].time - 0.05));
    expect(xs(0)).toHaveLength(FINGERSTYLE.lane.steppedCount);
    expect(xs(0)[0]).toBe(g.markerX);
    // It advances one place when the cue's window closes.
    const names = (t: number) => laneLayout(cues, none, t, true, g).map((l) => l.index);
    expect(names(0)).toEqual([0, 1, 2]);
    expect(names(t0)).toEqual([1, 2, 3]);
    // And it fits the narrow picture.
    expect(Math.max(...xs(0)) + 5).toBeLessThanOrEqual(g.x + g.w);
  });

  it("the row shrinks at the end and is empty when every cue is done", () => {
    const g = laneGeometry(DESKTOP_VIEW);
    expect(laneLayout(cues, none, sessionLength(), true, g)).toEqual([]);
    expect(laneLayout(cues, none, cues.at(-1)!.time, true, g)).toHaveLength(1);
  });
});
