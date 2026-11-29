import type { HourWindow } from "./time-of-day/hours";
import { inWindow } from "./time-of-day/hours";

// A living thing that stays in its decor item (issue 215, docs/npcs-research.md section 3, "confined, moving"): a fish in a bowl.
// Where it is, which way it faces, which frame it shows and whether a bubble is rising are pure functions of game time, like the
// candle's `flickerAt`, so nothing is saved, nothing needs catching up, and a loaded game finds the fish somewhere it could be.
// No needs, no care, no death: it only moves.

export interface Swimmer {
  // The layer drawn under the fish: the bowl with no fish in it. The item's own `sprite` is the bowl with the fish resting at `still`
  // (every still place shows that one, and so does the room with reduced motion).
  under: string;
  // The sheet the frames are cut from (drawRegion), and the size of one frame.
  sheet: string;
  frame: { w: number; h: number };
  // Sheet positions: `right` is the first frame facing right (the frames are `step` pixels apart along x: swim A, swim B, turn),
  // `left` the same facing left; `bubble` is the one-pixel bubble.
  right: { x: number; y: number };
  left: { x: number; y: number };
  step: number;
  bubble: { x: number; y: number };
  // Where the fish's top left may be, in the item's 16x16 cell (inclusive). Every sampled frame stays inside this box, and the box is
  // inside the glass.
  swim: { x0: number; y0: number; x1: number; y1: number };
  // The fixed pose of the still sprite and of reduced motion (the fish's top left, facing right, swim A).
  still: { x: number; y: number };
  // Differs from one swimmer to the next.
  seed: number;
  // Hours of the clock when it drifts to the bottom and lazes. It keeps wagging, slowly.
  rest: HourWindow;
}

// Real seconds of play per game hour (config CLOCK.minutesPerSecond = 2: a game hour is 30 seconds).
const SECONDS_PER_HOUR = 30;
// A leg of the wander: it swims for part of it, then hangs about.
const LEG = 7;
const SWIM_PART = 0.55;
// The turn frame shows for this long at the start of a leg that faces the other way.
const TURN = 0.45;
const BUBBLE_EVERY = 11;
const BUBBLE_LIFE = 1.8;
const BUBBLE_RISE = 0.32;

export type Facing = "left" | "right";
export interface FishPose {
  // The fish's top left in the item's cell, whole pixels.
  x: number;
  y: number;
  facing: Facing;
  // 0 and 1 the tail wag, 2 the turn.
  frame: 0 | 1 | 2;
  bubble: { x: number; y: number } | null;
}

// An integer hash to 0..1, the same for the same inputs.
function unit(seed: number, k: number, salt: number): number {
  let h = (Math.imul(seed + 1, 2654435761) ^ Math.imul(k + 7919, 40503) ^ Math.imul(salt + 131, 2246822519)) >>> 0;
  h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; h = Math.imul(h, 3266489917) >>> 0; h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

const smooth = (t: number) => t * t * (3 - 2 * t);

// The fish at `hours` (the running total of game hours, `Deliveries.hours`) when the clock reads `clock` (hours since midnight).
// `reduced` is the browser's reduced-motion ask: the fixed pose, no bubble.
export function fishAt(s: Swimmer, hours: number, clock: number, reduced = false): FishPose {
  if (reduced) return { x: s.still.x, y: s.still.y, facing: "right", frame: 0, bubble: null };
  const body = bodyAt(s, hours, clock);
  const resting = body.resting;
  const t = Math.max(hours, 0) * SECONDS_PER_HOUR;
  const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);
  // A bubble now and then, from the mouth of the fish where it was when the bubble started; it rises a pixel at a time to the water's top.
  let bubble: FishPose["bubble"] = null;
  if (!resting) {
    const n = Math.floor(t / BUBBLE_EVERY);
    const born = t - n * BUBBLE_EVERY;
    if (born < BUBBLE_LIFE && n > 0) {
      const at = bodyAt(s, (n * BUBBLE_EVERY) / SECONDS_PER_HOUR, clock - (t - n * BUBBLE_EVERY) / SECONDS_PER_HOUR);
      const rise = Math.floor(born / BUBBLE_RISE);
      const bx = clamp(at.x + (at.facing === "right" ? s.frame.w : -1), s.swim.x0, s.swim.x1 + s.frame.w - 1);
      const by = at.y - rise;
      if (by >= s.swim.y0) bubble = { x: bx, y: by };
    }
  }
  return { x: body.x, y: body.y, facing: body.facing, frame: body.frame, bubble };
}

function bodyAt(s: Swimmer, hours: number, clock: number): Omit<FishPose, "bubble"> & { resting: boolean } {
  const t = Math.max(hours, 0) * SECONDS_PER_HOUR;
  const k = Math.floor(t / LEG);
  const u = t - k * LEG; // seconds into this leg
  const target = (leg: number) => {
    // Whether it rests is read at the start of the leg, so it never jumps inside one.
    // Rounded to a thousandth of an hour, so float noise on a window edge cannot flip it between two frames.
    const clockThen = Math.round((clock - (t - leg * LEG) / SECONDS_PER_HOUR) * 1000) / 1000;
    const resting = inWindow(clockThen, s.rest);
    const w = s.swim.x1 - s.swim.x0, h = s.swim.y1 - s.swim.y0;
    return {
      x: s.swim.x0 + unit(s.seed, leg, 1) * w,
      y: resting ? s.swim.y1 - unit(s.seed, leg, 2) * Math.min(1, h) : s.swim.y0 + unit(s.seed, leg, 2) * h,
      resting,
    };
  };
  const from = target(k - 1), to = target(k);
  const p = smooth(Math.min(u / (LEG * SWIM_PART), 1));
  const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);
  const x = clamp(Math.round(from.x + (to.x - from.x) * p), s.swim.x0, s.swim.x1);
  const y = clamp(Math.round(from.y + (to.y - from.y) * p), s.swim.y0, s.swim.y1);
  const faceOf = (a: { x: number }, b: { x: number }, leg: number): Facing => (Math.abs(b.x - a.x) < 0.5 ? (unit(s.seed, leg, 3) < 0.5 ? "left" : "right") : b.x > a.x ? "right" : "left");
  const before = target(k - 2);
  const facing = faceOf(from, to, k);
  const turning = u < TURN && facing !== faceOf(before, from, k - 1);
  const swimming = u < LEG * SWIM_PART;
  const rate = to.resting ? 0.8 : swimming ? 3 : 1.4;
  const frame = turning ? 2 : ((Math.floor(t * rate) % 2) as 0 | 1);

  return { x, y, facing, frame, resting: to.resting };
}

// The sheet region of the fish's frame, for drawRegion.
export function frameRegion(s: Swimmer, pose: FishPose): { x: number; y: number; w: number; h: number } {
  const o = pose.facing === "right" ? s.right : s.left;
  return { x: o.x + pose.frame * s.step, y: o.y, w: s.frame.w, h: s.frame.h };
}
