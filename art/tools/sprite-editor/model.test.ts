import { describe, expect, it } from "vitest";
// @ts-expect-error plain .mjs with no types
import { HEADER_MARK } from "../../../scripts/outfits.mjs";
import { DEFAULT_ZOOM, Editor, GENERATED_MARK, ZOOMS, cellAt, clampZoom, stepZoom } from "./model";

const SPRITE = "# A tiny thing.\nsize: 16x16\n" + Array.from({ length: 16 }, () => ".".repeat(16)).join("\n") + "\n";
const open = (text = SPRITE, name = "tiny-thing"): Editor => {
  const e = new Editor();
  expect(e.load(name, text)).toEqual({ ok: true });
  return e;
};

describe("the generated marker", () => {
  it("is the one scripts/outfits.mjs writes", () => expect(GENERATED_MARK).toBe(HEADER_MARK));
});

describe("zoom and cells", () => {
  it("clamps and steps along the list, staying at the ends", () => {
    expect(clampZoom(0)).toBe(ZOOMS[0]);
    expect(clampZoom(999)).toBe(32);
    expect(clampZoom(NaN)).toBe(DEFAULT_ZOOM);
    expect(stepZoom(1, -1)).toBe(1);
    expect(stepZoom(32, 1)).toBe(32);
    expect(stepZoom(8, 1)).toBe(12);
    expect(stepZoom(8, -1)).toBe(4);
    expect(stepZoom(10, 1)).toBe(16);
  });
  it("maps a pixel to its cell, and off the grid to null", () => {
    expect(cellAt(0, 0, 16, 8, 8)).toEqual({ x: 0, y: 0 });
    expect(cellAt(31.9, 16, 16, 8, 8)).toEqual({ x: 1, y: 1 });
    expect(cellAt(128, 0, 16, 8, 8)).toBeNull();
    expect(cellAt(-1, 5, 16, 8, 8)).toBeNull();
    expect(cellAt(NaN, 5, 16, 8, 8)).toBeNull();
    expect(cellAt(5, 5, 0, 8, 8)).toBeNull();
  });
});

describe("drawing", () => {
  it("pencil paints with the chosen colour; one drag is one undo step; redo brings it back", () => {
    const e = open();
    e.setColor(5);
    e.down(1, 1); e.move(4, 1); e.move(4, 3); e.up();
    expect(e.grid.get(1, 1)).toBe(5);
    expect(e.grid.get(3, 1)).toBe(5); // no gap in a fast drag
    expect(e.grid.get(4, 3)).toBe(5);
    expect(e.dirty).toBe(true);
    expect(e.undo()).toBe(true);
    expect(e.grid.cells.every((c) => c === 0)).toBe(true);
    expect(e.dirty).toBe(false);
    expect(e.undo()).toBe(false);
    expect(e.redo()).toBe(true);
    expect(e.grid.get(4, 3)).toBe(5);
  });
  it("erase makes cells transparent and drawing after undo clears redo", () => {
    const e = open();
    e.setColor(2); e.down(0, 0); e.up();
    e.setTool("erase"); e.down(0, 0); e.up();
    expect(e.grid.get(0, 0)).toBe(0);
    e.undo();
    expect(e.grid.get(0, 0)).toBe(2);
    e.setColor(3); e.down(7, 7); e.up();
    expect(e.history.canRedo).toBe(false);
  });
  it("fill covers the connected area in one step", () => {
    const e = open();
    e.setColor(4); e.setTool("fill"); e.down(3, 3);
    expect(e.grid.cells.every((c) => c === 4)).toBe(true);
    expect(e.history.undoDepth).toBe(1);
    e.undo();
    expect(e.grid.cells.every((c) => c === 0)).toBe(true);
  });
  it("eyedropper picks a colour and goes to pencil; on a transparent cell it goes to erase", () => {
    const e = open();
    e.setColor(9); e.down(2, 2); e.up();
    e.setColor(1); e.setTool("eyedropper");
    e.down(2, 2);
    expect(e.color).toBe(9);
    expect(e.tool).toBe("pencil");
    e.setTool("eyedropper"); e.down(5, 5);
    expect(e.tool).toBe("erase");
    expect(e.history.undoDepth).toBe(1); // picking is not an edit
  });
  it("only the 22 colours can be chosen", () => {
    const e = open();
    expect(e.setColor(0)).toBe(false);
    expect(e.setColor(23)).toBe(false);
    expect(e.setColor(1.5)).toBe(false);
    expect(e.setColor(22)).toBe(true);
    expect(e.color).toBe(22);
  });
  it("ignores a press off the grid and a drag that leaves and comes back keeps one stroke", () => {
    const e = open();
    expect(e.down(-1, 0)).toBe(false);
    e.setColor(6); e.down(0, 0); e.move(-1, -1); e.move(15, 15); e.up();
    expect(e.grid.get(15, 15)).toBe(6);
    expect(e.grid.get(3, 3)).toBe(0); // no line across the gap after leaving the grid
    expect(e.history.undoDepth).toBe(1);
  });
});

describe("the description line", () => {
  it("reads the first # line and keeps the others on save", () => {
    const e = open("# One.\n# Two.\nsize: 16x16\n" + "................\n".repeat(16));
    expect(e.description).toBe("One.");
    expect(e.setDescription("Changed\nover two lines")).toBe(true);
    expect(e.serialise().split("\n").slice(0, 3)).toEqual(["# Changed over two lines", "# Two.", "size: 16x16"]);
    e.setDescription("");
    expect(e.serialise().split("\n")[0]).toBe("# Two.");
    expect(e.dirty).toBe(true);
  });
  it("saving unchanged text gives back the file byte for byte", () => {
    expect(open().serialise()).toBe(SPRITE);
  });
});

describe("read-only generated sprites", () => {
  const gen = `# ${GENERATED_MARK} from art/outfits.json (x); do not edit.\nsize: 16x16\n${"................\n".repeat(16)}`;
  it("loads, but nothing draws, edits or undoes", () => {
    const e = open(gen, "player-x");
    expect(e.readOnly).toBe(true);
    expect(e.canDraw).toBe(false);
    expect(e.down(1, 1)).toBe(false);
    expect(e.setDescription("hi")).toBe(false);
    expect(e.dirty).toBe(false);
    expect(e.serialise()).toBe(gen);
  });
});

describe("opening and new sprites", () => {
  it("refuses bad text and keeps the open sprite", () => {
    const e = open();
    e.setColor(3); e.down(0, 0); e.up();
    const r = e.load("tiny-thing", "size: 16x16\nabc\n");
    expect(r.ok).toBe(false);
    expect(e.grid.get(0, 0)).toBe(3);
  });
  it("makes a blank sprite that is new until saved, and follows the file rules", () => {
    const e = new Editor();
    expect(e.blank("new-one", 16, 16)).toEqual({ ok: true });
    expect(e.isNew).toBe(true);
    expect(e.grid.width).toBe(16);
    e.markSaved();
    expect(e.isNew).toBe(false);
    expect(e.dirty).toBe(false);
    const bad = (n: string, w: number, h: number) => expect(new Editor().blank(n, w, h).ok).toBe(false);
    bad("Bad Name", 16, 16);
    bad("../x", 16, 16);
    bad("odd-size", 10, 16);
    bad("zero", 0, 16);
    bad("empty", 0, 0);
    bad("huge", 5000, 16);
    expect(new Editor().blank("icon-tiny", 7, 7).ok).toBe(true);
  });
});
