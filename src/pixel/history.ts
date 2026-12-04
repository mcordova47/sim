// Undo and redo of strokes as patches, bounded (issue 265). A stroke is one pen-down run or one fill: the caller opens it with `begin`, feeds it the
// cells each operation changed, and closes it with `end`. An empty stroke is not kept. Starting a new stroke clears the redo side. No DOM.
import { PixelGrid, type Cell } from "./grid";

export const HISTORY_LIMIT = 64;

export class History {
  private undoStack: Cell[][] = [];
  private redoStack: Cell[][] = [];
  private open: Map<number, Cell> | null = null;

  constructor(readonly limit = HISTORY_LIMIT) {}

  get canUndo(): boolean { return this.undoStack.length > 0; }
  get canRedo(): boolean { return this.redoStack.length > 0; }
  get undoDepth(): number { return this.undoStack.length; }
  get redoDepth(): number { return this.redoStack.length; }
  get inStroke(): boolean { return this.open !== null; }

  /** Opens a stroke (closing any stroke left open). */
  begin(): void {
    this.end();
    this.open = new Map();
  }

  /** Adds changed cells to the open stroke. A cell touched twice keeps its first old value and its last new value. Ignored with no open stroke. */
  record(cells: readonly (Cell | null)[]): void {
    if (!this.open) return;
    for (const c of cells) {
      if (!c) continue;
      const seen = this.open.get(c.i);
      this.open.set(c.i, seen ? { i: c.i, old: seen.old, new: c.new } : { ...c });
    }
  }

  /** Closes the stroke: kept if it changed anything (cells that ended where they began are dropped), and the redo side is cleared. */
  end(): void {
    const stroke = this.open;
    this.open = null;
    if (!stroke) return;
    const patch = [...stroke.values()].filter((c) => c.old !== c.new);
    if (!patch.length) return;
    this.undoStack.push(patch);
    if (this.undoStack.length > this.limit) this.undoStack.shift();
    this.redoStack = [];
  }

  /** One whole stroke in a call: `fn` returns the cells it changed (a fill, a rect, a clear, a flip). */
  stroke(fn: () => readonly (Cell | null)[]): void {
    this.begin();
    this.record(fn());
    this.end();
  }

  /** Undoes the last stroke on `grid`; false when there is nothing to undo. */
  undo(grid: PixelGrid): boolean {
    this.end();
    const patch = this.undoStack.pop();
    if (!patch) return false;
    grid.apply(patch, "old");
    this.redoStack.push(patch);
    return true;
  }

  redo(grid: PixelGrid): boolean {
    this.end();
    const patch = this.redoStack.pop();
    if (!patch) return false;
    grid.apply(patch, "new");
    this.undoStack.push(patch);
    return true;
  }

  /** Forgets everything (a new page, a loaded file). */
  reset(): void {
    this.undoStack = [];
    this.redoStack = [];
    this.open = null;
  }
}
