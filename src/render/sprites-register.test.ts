import { afterEach, describe, expect, it, vi } from "vitest";
import { ExamineActivity, closeUp } from "../game/activities/examine";
import { Decor } from "../game/decor";
import { DESKTOP_VIEW, NARROW_VIEW } from "../game/config";
import { PixelGrid, hexOf, toRgba } from "../pixel";
import { Sprites } from "./sprites";

// Issue 267: a picture made at run time becomes a sprite, and the Examine card draws it (48 x 36 at 3x), with a fake canvas and a fake drawer.

afterEach(() => vi.unstubAllGlobals());

function fakeDom() {
  const put: { data: Uint8ClampedArray; w: number; h: number }[] = [];
  const canvases: { width: number; height: number }[] = [];
  vi.stubGlobal("ImageData", class { constructor(public data: Uint8ClampedArray, public width: number, public height: number) {} });
  vi.stubGlobal("document", {
    createElement: () => {
      const c = { width: 0, height: 0, getContext: () => ({ putImageData: (d: { data: Uint8ClampedArray; width: number; height: number }) => put.push({ data: d.data, w: d.width, h: d.height }) }) };
      canvases.push(c);
      return c;
    },
  });
  return { put, canvases };
}

describe("toRgba", () => {
  it("maps each index to its palette colour, 0 to clear, in row order", () => {
    const g = new PixelGrid(3, 1);
    g.set(0, 0, 1); g.set(2, 0, 22);
    const px = toRgba(g);
    expect(px).toHaveLength(12);
    const rgb = (hex: string) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16), 255];
    expect([...px.slice(0, 4)]).toEqual(rgb(hexOf(1)!));
    expect([...px.slice(4, 8)]).toEqual([0, 0, 0, 0]);
    expect([...px.slice(8, 12)]).toEqual(rgb(hexOf(22)!));
  });
  it("gives nothing for an empty grid", () => {
    expect(toRgba(new PixelGrid(0, 0))).toHaveLength(0);
  });
});

describe("Sprites.register", () => {
  it("makes has(), sizeOf() and draw() work for a registered grid, and unregister forgets it", () => {
    const { put, canvases } = fakeDom();
    const s = new Sprites();
    expect(s.has("p")).toBe(false);
    expect(s.sizeOf("p")).toBeUndefined();
    const g = new PixelGrid(48, 36);
    g.set(1, 1, 5);
    expect(s.register("p", g)).toBe(true);
    expect(canvases[0]).toMatchObject({ width: 48, height: 36 });
    expect(put[0]).toMatchObject({ w: 48, h: 36 });
    expect(put[0].data).toHaveLength(48 * 36 * 4);
    expect(s.has("p")).toBe(true);
    expect(s.sizeOf("p")).toEqual({ width: 48, height: 36 });
    const calls: unknown[][] = [];
    const ctx = { drawImage: (...a: unknown[]) => calls.push(a), save() {}, restore() {} } as unknown as CanvasRenderingContext2D;
    s.draw(ctx, "p", 10, 20);
    expect(calls[0].slice(1)).toEqual([10, 20]);
    s.drawRegion(ctx, "p", { x: 0, y: 0, w: 48, h: 36 }, { width: 144, height: 108 });
    expect(calls[1].slice(1)).toEqual([0, 0, 48, 36, 0, 0, 144, 108]);
    s.unregister("p");
    expect(s.has("p")).toBe(false);
  });
  it("registers again to replace a picture, and refuses an empty grid", () => {
    fakeDom();
    const s = new Sprites();
    expect(s.register("p", new PixelGrid(48, 36))).toBe(true);
    expect(s.register("p", new PixelGrid(48, 48))).toBe(true);
    expect(s.sizeOf("p")).toEqual({ width: 48, height: 48 });
    expect(s.register("q", new PixelGrid(0, 0))).toBe(false);
    expect(s.has("q")).toBe(false);
  });
});

describe("the Examine card with a page that is not square", () => {
  it("asks for <sprite>-close and takes its real size at 3x, falling back to 48 x 48 or the small sprite", () => {
    const size = (n: string) => (n === "x-close" ? { width: 48, height: 36 } : undefined);
    expect(closeUp(() => true, "x", size)).toEqual({ name: "x-close", w: 48, h: 36, scale: 3 });
    expect(closeUp(() => true, "y", size)).toEqual({ name: "y-close", w: 48, h: 48, scale: 3 });
    expect(closeUp(() => true, "x", () => ({ width: 90, height: 10 }))).toMatchObject({ w: 48, h: 48 });
    expect(closeUp((n) => n === "x", "x", size)).toEqual({ name: "x", w: 16, h: 16, scale: 8 });
  });

  it("draws a 48 x 36 page at 144 x 108, centred in the field, wide and narrow", () => {
    vi.stubGlobal("document", { createElement: () => ({ width: 0, height: 0, getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }) }) });
    const calls: { name: string; from: unknown; into: { width: number; height: number }; at: [number, number] }[] = [];
    let origin: [number, number] = [0, 0];
    const ctx = new Proxy({}, { get: (_t, k) => (k === "translate" ? (x: number, y: number) => (origin = [x, y]) : () => {}), set: () => true }) as unknown as CanvasRenderingContext2D;
    const drawer = {
      has: () => true,
      draw: () => {},
      sizeOf: () => ({ width: 48, height: 36 }),
      drawRegion: (_c: unknown, name: string, from: unknown, into: { width: number; height: number }) => void calls.push({ name, from, into, at: origin }),
    };
    const decor = new Decor();
    decor.own("trinket-raccoon-can");
    decor.place("trinket-desk", "trinket-raccoon-can");
    const act = new ExamineActivity("trinket-desk", decor, drawer);
    for (const view of [DESKTOP_VIEW, NARROW_VIEW]) {
      calls.length = 0;
      act.draw(ctx, view);
      expect(calls).toHaveLength(1);
      expect(calls[0].from).toEqual({ x: 0, y: 0, w: 48, h: 36 });
      expect(calls[0].into).toEqual({ width: 144, height: 108 });
    }
  });
});
