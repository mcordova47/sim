// The small facts about drawings that the save and the sync need (issues 259, docs/drawing-design.md sections 4 and 8.1).
// No generator code is here, so the saved sketchbook can be read and merged without pulling the generator in.

// The drawing generator's version (section 4.7). A look ships as version 2 beside version 1, and a mark saved at version 1 keeps drawing as
// version 1 for ever. Freeze it when the first game stage that draws ships.
export const DRAWING_VERSION = 1;

// A medium is a kind of making (section 8.1). 0 is drawing, the only one that exists, and it is left out of a saved mark.
export const MEDIUM_DRAWING = 0;
export const MEDIA: readonly number[] = [MEDIUM_DRAWING];

// The subjects, in the order of their number `k` (the order the mock-up used, so a seed gives the same colours). The numbers never change.
export const SUBJECTS = ["cat", "plant", "mug", "house", "sun", "face", "fish", "lamp", "snake"] as const;
export type Subject = (typeof SUBJECTS)[number];
// The generator's looks (1 to 6). The ART skill has ten levels that share them in pairs (art-skill.ts, issue 260): a mark keeps the look it was made with.
export const LEVELS = 6;
export const ART_LEVELS = 10;

export interface DrawSize {
  readonly w: number;
  readonly h: number;
}
// The page (the sketchbook, the card at 4x), a frame's window, and a paper on the fridge door (section 4.4).
export const PAGE: DrawSize = { w: 32, h: 24 };
export const FRAME: DrawSize = { w: 16, h: 12 };
export const PAPER: DrawSize = { w: 8, h: 6 };
export const SIZES: readonly DrawSize[] = [PAGE, FRAME, PAPER];

// The snake is drawn on the page only: the elephant cannot be read smaller (section 4.5).
export const PAGE_ONLY: readonly Subject[] = ["snake"];

// The sketchbook keeps the last 48 (section 4.6 said twelve; issue 261 decision d7 raised it after the player missed older pages: 48 marks are
// about 2 KB, far under the save and sync limits). Tossed placeholders count in it (works.ts).
export const BOOK_MAX = 48;
