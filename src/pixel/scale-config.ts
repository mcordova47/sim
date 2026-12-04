// The numbers of the scale-down (issue 266, design section 4.1 and 7.2), kept here so they are tuned in one place.
export const SCALE = {
  /** Colour keys (art/palette.json) that count as ink: they weigh `inkWeight` tenths in the vote and the clean-up leaves them alone. */
  inkKeys: ["1", "7", "2"],
  /** The colour of the trinket's ring (key). */
  ringKey: "1",
  /** An ink pixel counts 0.8 of a plain pixel in the vote (tenths). */
  inkWeight: 8,
  /** A block this percent transparent (or more) stays transparent. */
  emptyPercent: 60,
  /** The same rule for a trinket's fill. */
  trinketEmptyPercent: 50,
  frame: { w: 16, h: 12 },
  chip: { w: 8, h: 6 },
  /** The most a trinket's fill may measure (its ring adds 2 each way: art box 10 x 8) and the least. */
  trinketFill: { w: 8, h: 6 },
  trinketFloor: 3,
  cell: 16,
  footRow: 12,
  /** The art box inside the cell: columns 3 to 12, rows 5 to 12. */
  box: { x0: 3, x1: 12, y0: 5, y1: 12 },
} as const;
