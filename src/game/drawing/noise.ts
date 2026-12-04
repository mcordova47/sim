// The random numbers and the sine the generator uses. Nothing here calls Math.sin, Math.cos, Math.hypot or Math.pow: engines may differ in the
// last digit of those, which could flip one pixel of a drawing on another device (docs/drawing-design.md section 4.7). Addition, subtraction,
// multiplication, division, Math.imul and Math.floor are exact the same way everywhere, so a sine built from them gives the same bits in every browser.

// A small seeded random generator (mulberry32). The same seed always gives the same run of numbers.
export interface Rng {
  (): number;
  pick<T>(list: readonly T[]): T;
  range(lo: number, hi: number): number;
}

export function rng(seed: number): Rng {
  let a = seed >>> 0;
  const next = (() => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }) as Rng;
  next.pick = (list) => list[Math.floor(next() * list.length)];
  next.range = (lo, hi) => lo + next() * (hi - lo);
  return next;
}

const TAU = 6.283185307179586;
const HALF_PI = 1.5707963267948966;
const PI = 3.141592653589793;

// sin(x) from a polynomial on [-pi/2, pi/2] (error under 1e-7), after folding any x into that range. Plain double arithmetic only.
export function sin(x: number): number {
  let r = x - TAU * Math.floor(x / TAU + 0.5); // -pi .. pi
  if (r > HALF_PI) r = PI - r;
  else if (r < -HALF_PI) r = -PI - r;
  const r2 = r * r;
  return r * (1 + r2 * (-1 / 6 + r2 * (1 / 120 + r2 * (-1 / 5040 + r2 * (1 / 362880 + r2 * (-1 / 39916800 + r2 * (1 / 6227020800)))))));
}

export const cos = (x: number): number => sin(x + HALF_PI);
