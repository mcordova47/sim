import { afterEach, describe, expect, it, vi } from "vitest";
import { NO_INPUT, type Controls } from "../../input/controls";
import { DESKTOP_VIEW, FINGERSTYLE, NARROW_VIEW } from "../config";
import { createActivity, hasActivity, validateActivity } from "../activity";
import type { Direction } from "../direction";
import type { Interactable } from "../interactable";
import { fingerstyleCues, sessionLength } from "../fingerstyle";
import { fakeHost } from "./fake-host";
import { FingerstyleActivity } from "./fingerstyle";
import "./index";

const dt = 1 / 60;
const press = (dir: Direction): Controls => ({ ...NO_INPUT, dir, dirPressed: dir });
const task = (activity: Interactable["activity"] = { type: "fingerstyle" }): Interactable => ({
  id: "guitar", name: "Guitar", prompt: "Guitar", duration: 0, points: 55, zones: [], activity,
});

const pattern = FINGERSTYLE.patterns.find((p) => p.id === "full-1")!;
const cues = fingerstyleCues(pattern);

// An activity on a clock the test moves.
function make(options: { reducedMotion?: boolean; p?: typeof pattern } = {}) {
  const clock = { now: 1000 };
  const a = new FingerstyleActivity(options.p ?? pattern, { clock: () => clock.now, reducedMotion: options.reducedMotion });
  a.start();
  const to = (t: number, controls: Controls = NO_INPUT) => {
    clock.now = a.origin + t;
    a.update(dt, controls);
  };
  return { a, clock, to };
}

afterEach(() => vi.unstubAllGlobals());

describe("FingerstyleActivity", () => {
  it("is registered, and cancellable", () => {
    expect(hasActivity("fingerstyle")).toBe(true);
    expect(make().a.cancellable).toBe(true);
  });

  it("takes its time from the injected clock, not from the frames it is given", () => {
    const { a, clock } = make();
    clock.now += 5;
    a.update(0, NO_INPUT); // a frame of no time at all
    expect(a.time).toBeCloseTo(5, 9);
    a.update(100, NO_INPUT); // a huge frame time changes nothing
    expect(a.time).toBeCloseTo(5, 9);
  });

  it("starts its time when the task starts, and reports where the loop's origin is", () => {
    const clock = { now: 10 };
    const a = new FingerstyleActivity(pattern, { clock: () => clock.now });
    clock.now = 42;
    a.start();
    expect(a.origin).toBe(42);
    expect(a.time).toBe(0);
  });

  it("a right press on the slot is a hit; the wrong arrow is a miss; no press is a miss", () => {
    const { a, to } = make();
    to(cues[0].time, press(cues[0].dir));
    expect(a.outcomes[0]).toBe("hit");
    expect(a.lastPress?.result).toBe("hit");
    to(cues[1].time, press(cues[1].dir === "up" ? "down" : "up"));
    expect(a.outcomes[1]).toBe("wrong");
    expect(a.lastPress?.result).toBe("wrong");
    to(cues[2].time + FINGERSTYLE.window + 0.01);
    expect(a.outcomes[2]).toBe("miss");
  });

  it("the first press in a window decides", () => {
    const { a, to } = make();
    to(cues[0].time - 0.1, press(cues[0].dir === "up" ? "down" : "up"));
    to(cues[0].time + 0.05, press(cues[0].dir));
    expect(a.outcomes[0]).toBe("wrong");
    expect(a.lastPress?.result).toBe("free");
    expect(a.presses).toBe(2);
  });

  it("a press outside every window is free play and counts for nothing", () => {
    const { a, to } = make();
    to(0.5, press("up"));
    to(cues[0].time + 0.125, press("up"));
    expect(a.lastPress?.result).toBe("free");
    expect(a.hits).toBe(0);
    expect(a.outcomes.some((o) => o === "wrong")).toBe(false);
  });

  it("does nothing during the lead-in bar", () => {
    const { a, to } = make();
    to(1);
    expect(a.done).toBe(false);
    expect(a.outcomes.every((o) => o === null)).toBe(true);
  });

  it("ends after the lead-in and two passes, with quality hits over cues", () => {
    const { a, to } = make();
    // Hit every other cue.
    cues.forEach((c) => {
      if (c.index % 2 === 0) to(c.time, press(c.dir));
      else to(c.time + 0.3);
    });
    expect(a.done).toBe(false);
    to(sessionLength() - 0.01);
    expect(a.done).toBe(false);
    to(sessionLength() + 0.001);
    expect(a.done).toBe(true);
    expect(a.result).toEqual({ completed: true, quality: 0.5 });
    expect(a.progress).toBe(1);
  });

  it("full marks for all hits, and an all-miss session still completes", () => {
    const hit = make();
    cues.forEach((c) => hit.to(c.time, press(c.dir)));
    hit.to(sessionLength() + 0.001);
    expect(hit.a.result).toEqual({ completed: true, quality: 1 });
    const none = make();
    none.to(sessionLength() + 0.001);
    expect(none.a.result).toEqual({ completed: true, quality: 0 });
  });

  it("is over at once with no cues, as the notes game is", () => {
    const empty = make({ p: { id: "x", bars: ["....", "....", "....", "...."] } });
    expect(empty.a.done).toBe(true);
    expect(empty.a.result).toEqual({ completed: true, quality: 1 });
  });

  it("can be cancelled with nothing paid, and then ignores further input", () => {
    const { a, to } = make();
    to(cues[0].time, press(cues[0].dir));
    a.cancel();
    expect(a.result).toEqual({ completed: false });
    to(cues[1].time, press(cues[1].dir));
    expect(a.outcomes[1]).toBeNull();
    expect(a.result).toEqual({ completed: false });
  });

  it("reports progress through the session", () => {
    const { a, to } = make();
    to(sessionLength() / 2);
    expect(a.progress).toBeCloseTo(0.5, 6);
  });

  it("holding a key or four keys in one frame is one press (one direction a frame)", () => {
    const { a, to } = make();
    to(cues[0].time, { ...NO_INPUT, dir: "left", dirPressed: "left", keys: ["KeyA", "KeyW", "KeyS", "KeyD"] });
    expect(a.presses).toBe(1);
    to(cues[0].time + 0.02, { ...NO_INPUT, dir: "left", dirPressed: null });
    expect(a.presses).toBe(1);
  });
});

describe("making one from a task", () => {
  it("picks a pattern with the host's random numbers, the same every time, and any can come up", () => {
    const pick = (seed: number) => {
      const f = fakeHost(seed);
      for (let i = 0; i < seed * 7; i++) f.random(); // the first draws of nearby seeds are close
      return (createActivity(task(), f.host) as FingerstyleActivity).pattern.id;
    };
    expect(pick(3)).toBe(pick(3));
    expect(new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map(pick)).size).toBeGreaterThan(3);
  });

  it("takes a named pattern, and rejects an unknown one, naming the task", () => {
    expect((createActivity(task({ type: "fingerstyle", pattern: "sparse-2" }), fakeHost().host) as FingerstyleActivity).pattern.id).toBe("sparse-2");
    expect(() => validateActivity(task({ type: "fingerstyle", pattern: "nope" }))).toThrow(/Task "guitar": fingerstyle has no pattern "nope"/);
  });

  it("validates at load: a bad pattern in the data throws a clear error naming the task", () => {
    expect(() => validateActivity(task())).not.toThrow();
    const bad = { id: "bad", bars: ["LRUD", "DULR", "RLDU", "UDRX"] };
    FINGERSTYLE.patterns.push(bad);
    try {
      expect(() => validateActivity(task())).toThrow(/Task "guitar": fingerstyle pattern "bad"/);
    } finally {
      FINGERSTYLE.patterns.pop();
    }
  });

  it("uses the host's audio clock when it has one, and reads reduced motion once", () => {
    const f = fakeHost();
    let now = 500;
    (f.host as { audioNow?: () => number }).audioNow = () => now;
    let asked = 0;
    vi.stubGlobal("matchMedia", () => ({ matches: ++asked > 0 }));
    const a = createActivity(task(), f.host) as FingerstyleActivity;
    a.start();
    now = 503;
    expect(a.time).toBe(3);
    expect(a.reduced).toBe(true);
    for (let i = 0; i < 20; i++) a.update(dt, NO_INPUT);
    expect(asked).toBe(1);
  });

  it("needs the game to run it", () => {
    expect(() => createActivity(task(), null)).toThrow(/needs the game/);
  });
});

describe("drawing", () => {
  const record = () => {
    const calls: string[] = [];
    const ctx = new Proxy({}, { get: (_t, n: string) => (...a: unknown[]) => void calls.push(`${n}(${a.join(",")})`), set: () => true }) as unknown as CanvasRenderingContext2D;
    return { ctx, calls };
  };

  it("stays inside both screens in every state, scrolling and stepped", () => {
    vi.stubGlobal("document", { createElement: () => ({ width: 0, height: 0, getContext: () => record().ctx }) });
    for (const view of [DESKTOP_VIEW, NARROW_VIEW]) {
      for (const reducedMotion of [false, true]) {
        const { a, to } = make({ reducedMotion });
        for (const t of [0, 1.5, cues[0].time - 0.05, cues[0].time, cues[3].time, cues[8].time + 0.3, 12, sessionLength() - 0.01]) {
          to(t, t === cues[3].time ? press(cues[3].dir) : NO_INPUT);
          const { ctx, calls } = record();
          a.draw(ctx, view);
          expect(calls.length).toBeGreaterThan(0);
          for (const c of calls.filter((c) => c.startsWith("fillRect"))) {
            const [x, y, w, h] = c.slice(9, -1).split(",").map(Number);
            const label = `${view.width}x${view.height} ${reducedMotion} ${t}`;
            expect(x, label).toBeGreaterThanOrEqual(0);
            expect(x + w, label).toBeLessThanOrEqual(view.width);
            expect(y, label).toBeGreaterThanOrEqual(0);
            expect(y + h, label).toBeLessThanOrEqual(view.height);
          }
        }
      }
    }
  });

  it("draws the same pictures at two times between slots when stepped, and different when scrolling", () => {
    vi.stubGlobal("document", { createElement: () => ({ width: 0, height: 0, getContext: () => record().ctx }) });
    const frame = (reduced: boolean, t: number) => {
      const { a, to } = make({ reducedMotion: reduced });
      to(t);
      const { ctx, calls } = record();
      a.draw(ctx, DESKTOP_VIEW);
      return calls.join("|");
    };
    const t1 = cues[0].time - 0.4;
    const t2 = cues[0].time - 0.35;
    expect(frame(true, t1)).toBe(frame(true, t2));
    expect(frame(false, t1)).not.toBe(frame(false, t2));
  });
});
