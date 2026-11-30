import type { Controls } from "../../input/controls";
import { COLOR } from "../../render/colors";
import { drawText } from "../../render/font";
import { BaseActivity, needHost, registerActivity } from "../activity";
import { FINGERSTYLE } from "../config";
import { reducedMotionAsked } from "../reduced-motion";
import {
  allPatterns,
  closeWindows,
  fingerstyleCues,
  judgePress,
  laneGeometry,
  laneLayout,
  patternProblems,
  sessionLength,
  windowOpen,
  type Cue,
  type CueLook,
  type CueOutcome,
  type Pattern,
  type PressResult,
} from "../fingerstyle";
import { grooveSlotTime, grooveSlots, slotLength } from "../groove-timing";
import { ARROW } from "./notes";

// The fingerstyle timing game (issue 228). The guitar's loop has four empty slots a bar; the lane shows
// which arrow goes on each as it comes to the marker, and a press within the window of a slot answers it.
// Quality is the share of cues hit. A miss costs nothing: the arrow just turns dim. It makes no sound
// (the sound stage, issue 229, asks this activity what each press was) and nothing starts it yet.
//
// Its time is an injected clock (the audio clock in the game, so cues cannot drift against the loop), not
// the sum of frame times. `origin` is the clock reading at which the loop's first pluck sounds.

export interface FingerstyleOptions {
  // Seconds, like the audio clock. Must be the clock the loop is scheduled on.
  clock: () => number;
  // Whether the lane steps instead of scrolling. Read once, when the activity is made.
  reducedMotion?: boolean;
  window?: number;
}

export interface PressRecord {
  time: number; // seconds from the origin
  dir: Controls["dir"];
  result: PressResult;
}

export class FingerstyleActivity extends BaseActivity {
  cancellable = true;
  // Arrows are still being pressed as it ends (as in the notes game).
  readonly strayKeys = true;
  readonly mashesKeys = true;

  readonly cues: Cue[];
  readonly outcomes: (CueOutcome | null)[];
  readonly reduced: boolean;
  // The clock reading of the loop's first pluck; set when the task starts.
  origin: number;
  // The newest press and what it was, for the sound stage; null before any press.
  lastPress: PressRecord | null = null;
  presses = 0;

  private readonly clock: () => number;
  private readonly window: number;
  private readonly length = sessionLength();

  constructor(readonly pattern: Pattern, options: FingerstyleOptions) {
    super();
    this.clock = options.clock;
    this.window = options.window ?? FINGERSTYLE.window;
    this.reduced = options.reducedMotion ?? false;
    this.cues = fingerstyleCues(pattern);
    this.outcomes = this.cues.map(() => null);
    this.origin = this.clock();
    if (this.cues.length === 0) this.finish({ completed: true, quality: 1 });
  }

  // The loop begins when the task is announced as started, not when the activity was made.
  start(): void {
    this.origin = this.clock();
  }

  // Seconds since the origin.
  get time(): number {
    return this.clock() - this.origin;
  }

  get hits(): number {
    return this.outcomes.filter((o) => o === "hit").length;
  }

  update(_dt: number, controls: Controls): void {
    if (this.done) return;
    const t = this.time;
    // A press is judged before windows close, so a press at the last instant of a window still counts.
    const dir = controls.dirPressed;
    if (dir) {
      const result = judgePress(this.cues, this.outcomes, t, dir, this.window);
      this.lastPress = { time: t, dir, result };
      this.presses++;
    }
    closeWindows(this.cues, this.outcomes, t, this.window);
    this.progress = Math.min(1, Math.max(0, t / this.length));
    if (t >= this.length) {
      this.progress = 1;
      this.finish({ completed: true, quality: this.hits / this.cues.length });
    }
  }

  draw(ctx: CanvasRenderingContext2D, screen: { width: number; height: number }): void {
    const g = laneGeometry(screen);
    const t = this.time;
    // The panel, drawn like the notes game's box.
    ctx.fillStyle = COLOR.ink;
    ctx.fillRect(g.x, g.y, g.w, g.h);
    ctx.fillStyle = COLOR.night;
    ctx.fillRect(g.x + 1, g.y + 1, g.w - 2, g.h - 2);

    const open = windowOpen(this.cues, this.outcomes, t, this.window);
    const midY = g.y + Math.round(g.h / 2);

    if (!this.reduced) {
      // One dim dot for each pluck of the loop, a taller tick at each bar, scrolling with the cues.
      const perBar = grooveSlots();
      const first = Math.max(0, Math.floor((t - 0.5) / slotLength()));
      for (let k = first; k < first + 40; k++) {
        const x = Math.round(g.markerX + (grooveSlotTime(k) - t) * g.pxPerSecond);
        if (x < g.x + 6 || x > g.x + g.w - 6) continue;
        const bar = k % perBar === 0;
        ctx.fillStyle = bar ? COLOR.slate : COLOR.ink;
        ctx.fillRect(x, g.y + g.h - (bar ? 7 : 5), 1, bar ? 4 : 2);
      }
    }

    // The marker: a box that is steady (outlined, or filled while a window is open), never a flash.
    const mw = 16;
    const mh = g.h - 8;
    const mx = Math.round(g.markerX - mw / 2);
    const my = g.y + 4;
    const markerAt = (x: number) => {
      ctx.fillStyle = open ? COLOR.dusk : COLOR.night;
      ctx.fillRect(x, my, mw, mh);
      ctx.fillStyle = open ? COLOR.butter : COLOR.slate;
      ctx.fillRect(x, my, mw, 1);
      ctx.fillRect(x, my + mh - 1, mw, 1);
      ctx.fillRect(x, my, 1, mh);
      ctx.fillRect(x + mw - 1, my, 1, mh);
    };
    markerAt(mx);

    const colors: Record<CueLook, string> = {
      next: COLOR.butter,
      waiting: COLOR.mist,
      hit: COLOR.leaf,
      // Dim, not red: it is simply that the arrow was not played.
      missed: COLOR.slate,
    };
    // The look of a cue's arrow: bright when it is the one to play, dim when it is waiting or was missed.
    for (const lc of laneLayout(this.cues, this.outcomes, t, this.reduced, g, this.window)) {
      const cue = this.cues[lc.index];
      const gx = Math.round(lc.x - 5);
      // Under the marker the dusk fill needs a lighter arrow to stay readable.
      drawText(ctx, ARROW[cue.dir], gx, midY - 7, { color: lc.look === "waiting" && open && Math.abs(lc.x - g.markerX) < 8 ? COLOR.paper : colors[lc.look], shadow: null, scale: 2 });
    }
  }
}

// The pattern a task asks for (`pattern: "full-2"`) or, when it names none, one picked with the host's
// random numbers (so tests are deterministic): the game's own set, any one each session.
function patternFor(spec: Record<string, unknown>, item: { id: string }, random: () => number): Pattern {
  // The random pool is the game's own set; the steady test patterns are reached by id only (issue 252).
  const pool = FINGERSTYLE.patterns;
  if (spec.pattern === undefined) return pool[Math.floor(random() * pool.length)];
  const found = allPatterns().find((p) => p.id === spec.pattern);
  if (!found) throw new Error(`Task "${item.id}": fingerstyle has no pattern "${String(spec.pattern)}"`);
  return found;
}

function validate(spec: Record<string, unknown>, item: { id: string }): void {
  // Every pattern is checked, not only the one asked for, since any may be drawn.
  for (const p of allPatterns()) {
    const problems = patternProblems(p);
    if (problems.length) throw new Error(`Task "${item.id}": fingerstyle ${problems[0]}`);
  }
  if (spec.pattern !== undefined) patternFor(spec, item, () => 0);
}

registerActivity(
  "fingerstyle",
  (spec, item, host) => {
    const h = needHost(host, `Task "${item.id}"`);
    const fallback = () => (typeof performance !== "undefined" ? performance.now() : Date.now()) / 1000;
    return new FingerstyleActivity(patternFor(spec, item, () => h.random()), {
      clock: () => (h.audioNow ? h.audioNow() : fallback()),
      reducedMotion: reducedMotionAsked(),
    });
  },
  validate,
);
