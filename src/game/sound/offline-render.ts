import type {
  AudioContextLike,
  BufferLike,
  BufferSourceLike,
  CompressorLike,
  FilterLike,
  GainLike,
  OscillatorLike,
  ParamLike,
} from "./audio-types";
import type { Track } from "../music/track";
import { MusicPlayer } from "./music-player";
import { Synth, type Bus } from "./synth";

// A small software AudioContext that really computes the sound (issue 207), so loudness can be measured
// offline, in a test or a script, with no browser and no speaker. It covers only what `Synth` makes:
// oscillators (naive square, saw and triangle, not band-limited, so peaks may read a little different from
// a browser's), looped noise through one biquad, gain nodes with scheduled values, and the master gain.
// There is no limiter (`Synth` is built with it off). Mono. It cannot say how anything sounds.

const BLOCK = 128;

interface Event {
  type: "set" | "linear" | "exp";
  value: number;
  time: number;
}

class Param implements ParamLike {
  private events: Event[] = [];
  private cursor = 0;
  constructor(public value: number) {}
  private add(e: Event): void {
    let i = this.events.length;
    while (i > 0 && this.events[i - 1].time > e.time) i--;
    this.events.splice(i, 0, e);
  }
  setValueAtTime(value: number, time: number): void {
    this.add({ type: "set", value, time });
  }
  linearRampToValueAtTime(value: number, time: number): void {
    this.add({ type: "linear", value, time });
  }
  exponentialRampToValueAtTime(value: number, time: number): void {
    this.add({ type: "exp", value, time });
  }
  cancelScheduledValues(time: number): void {
    this.events = this.events.filter((e) => e.time < time);
  }
  // The value at `t`; calls must not go backwards in time (the cursor only moves forward).
  at(t: number): number {
    const ev = this.events;
    if (ev.length === 0) return this.value;
    let i = this.cursor;
    while (i < ev.length && ev[i].time <= t) i++;
    this.cursor = i;
    const prev = i > 0 ? ev[i - 1] : null;
    const next = i < ev.length ? ev[i] : null;
    const before = prev ? prev.value : this.value;
    if (next && next.type !== "set") {
      const t0 = prev ? prev.time : 0;
      const span = next.time - t0;
      if (span <= 0) return next.value;
      const f = Math.min(1, Math.max(0, (t - t0) / span));
      if (next.type === "linear") return before + (next.value - before) * f;
      return before > 0 && next.value > 0 ? before * Math.pow(next.value / before, f) : before;
    }
    return before;
  }
}

abstract class Node {
  inputs: Node[] = [];
  private cachedBlock = -1;
  private cached = new Float32Array(BLOCK);
  connect(to: unknown): void {
    (to as Node).inputs.push(this);
  }
  disconnect(): void {}
  // One block of output: `start` is the first sample index.
  pull(block: number, sampleRate: number): Float32Array {
    if (this.cachedBlock !== block) {
      this.cachedBlock = block;
      this.process(block, sampleRate, this.cached);
    }
    return this.cached;
  }
  protected mix(block: number, sampleRate: number, out: Float32Array): void {
    out.fill(0);
    for (const input of this.inputs) {
      const x = input.pull(block, sampleRate);
      for (let i = 0; i < BLOCK; i++) out[i] += x[i];
    }
  }
  protected abstract process(block: number, sampleRate: number, out: Float32Array): void;
}

class GainNode extends Node implements GainLike {
  gain = new Param(1);
  protected process(block: number, sr: number, out: Float32Array): void {
    this.mix(block, sr, out);
    for (let i = 0; i < BLOCK; i++) out[i] *= this.gain.at((block * BLOCK + i) / sr);
  }
}

class Sink extends Node {
  protected process(block: number, sr: number, out: Float32Array): void {
    this.mix(block, sr, out);
  }
}

class Timed extends Node {
  startAt = Infinity;
  stopAt = Infinity;
  onended: (() => void) | null = null;
  start(time = 0): void {
    this.startAt = time;
  }
  stop(time = 0): void {
    this.stopAt = Math.min(this.stopAt, time);
  }
  protected on(t: number): boolean {
    return t >= this.startAt && t < this.stopAt;
  }
  protected process(_b: number, _s: number, _o: Float32Array): void {}
}

class Osc extends Timed implements OscillatorLike {
  type = "sine";
  frequency = new Param(440);
  private phase = 0;
  protected process(block: number, sr: number, out: Float32Array): void {
    for (let i = 0; i < BLOCK; i++) {
      const t = (block * BLOCK + i) / sr;
      if (!this.on(t)) {
        out[i] = 0;
        continue;
      }
      this.phase = (this.phase + this.frequency.at(t) / sr) % 1;
      const p = this.phase;
      out[i] =
        this.type === "square" ? (p < 0.5 ? 1 : -1) : this.type === "sawtooth" ? 2 * p - 1 : this.type === "triangle" ? 4 * Math.abs(p - 0.5) - 1 : Math.sin(2 * Math.PI * p);
    }
  }
}

class Biquad extends Node implements FilterLike {
  type = "lowpass";
  frequency = new Param(350);
  Q = new Param(1);
  private x1 = 0;
  private x2 = 0;
  private y1 = 0;
  private y2 = 0;
  protected process(block: number, sr: number, out: Float32Array): void {
    const input = new Float32Array(BLOCK);
    for (const n of this.inputs) {
      const x = n.pull(block, sr);
      for (let i = 0; i < BLOCK; i++) input[i] += x[i];
    }
    const w0 = (2 * Math.PI * Math.min(this.frequency.value, sr * 0.45)) / sr;
    const q = this.Q.value;
    const alpha = Math.sin(w0) / (2 * q);
    const cos = Math.cos(w0);
    let b0: number, b1: number, b2: number;
    if (this.type === "highpass") {
      b0 = (1 + cos) / 2;
      b1 = -(1 + cos);
      b2 = b0;
    } else if (this.type === "bandpass") {
      b0 = alpha;
      b1 = 0;
      b2 = -alpha;
    } else {
      b0 = (1 - cos) / 2;
      b1 = 1 - cos;
      b2 = b0;
    }
    const a0 = 1 + alpha;
    const a1 = -2 * cos;
    const a2 = 1 - alpha;
    for (let i = 0; i < BLOCK; i++) {
      const x = input[i];
      const y = (b0 * x + b1 * this.x1 + b2 * this.x2 - a1 * this.y1 - a2 * this.y2) / a0;
      this.x2 = this.x1;
      this.x1 = x;
      this.y2 = this.y1;
      this.y1 = y;
      out[i] = y;
    }
  }
}

class BufferSrc extends Timed implements BufferSourceLike {
  buffer: BufferLike | null = null;
  loop = false;
  private pos = 0;
  protected process(block: number, sr: number, out: Float32Array): void {
    const data = this.buffer?.getChannelData(0);
    for (let i = 0; i < BLOCK; i++) {
      const t = (block * BLOCK + i) / sr;
      if (!data || !this.on(t) || (!this.loop && this.pos >= data.length)) {
        out[i] = 0;
        continue;
      }
      out[i] = data[this.pos % data.length];
      this.pos++;
    }
  }
}

class Compressor extends Node implements CompressorLike {
  threshold = new Param(-24);
  knee = new Param(30);
  ratio = new Param(12);
  attack = new Param(0.003);
  release = new Param(0.25);
  protected process(block: number, sr: number, out: Float32Array): void {
    this.mix(block, sr, out);
  }
}

export class OfflineContext implements AudioContextLike {
  currentTime = 0;
  readonly sampleRate: number;
  state = "running";
  readonly sink = new Sink();
  readonly destination = this.sink as unknown as AudioContextLike["destination"];
  constructor(sampleRate = 32000) {
    this.sampleRate = sampleRate;
  }
  resume() {
    return Promise.resolve();
  }
  createGain() {
    return new GainNode();
  }
  createOscillator() {
    return new Osc();
  }
  createBiquadFilter() {
    return new Biquad();
  }
  createDynamicsCompressor() {
    return new Compressor();
  }
  createBuffer(_channels: number, length: number): BufferLike {
    const data = new Float32Array(length);
    return { getChannelData: () => data };
  }
  createBufferSource() {
    return new BufferSrc();
  }
  // Renders the first `seconds` of what reached the speakers.
  render(seconds: number): Float32Array {
    const total = Math.ceil((seconds * this.sampleRate) / BLOCK);
    const out = new Float32Array(total * BLOCK);
    for (let b = 0; b < total; b++) out.set(this.sink.pull(b, this.sampleRate), b * BLOCK);
    return out.subarray(0, Math.floor(seconds * this.sampleRate));
  }
}

export interface Level {
  peak: number;
  peakDb: number;
  rmsDb: number;
}

const db = (x: number) => 20 * Math.log10(Math.max(x, 1e-9));

// Peak (linear, 1 is full scale) and RMS (in dBFS) of a rendered signal.
export function measure(samples: Float32Array): Level {
  let peak = 0;
  let sum = 0;
  for (const s of samples) {
    peak = Math.max(peak, Math.abs(s));
    sum += s * s;
  }
  return { peak, peakDb: db(peak), rmsDb: db(Math.sqrt(sum / Math.max(1, samples.length))) };
}

// Plays `track` on `bus` at `busLevel` for `seconds` the way the game does (a player updated once a frame
// against a `Synth`, the master at `SOUND.master`, no limiter) and returns what reached the speakers.
export function renderTrack(track: Track, bus: Bus, busLevel: number, seconds: number): Float32Array {
  const ctx = new OfflineContext();
  const synth = new Synth(ctx, seedRandom(), false);
  synth.rampBus(bus, busLevel, 0);
  const player = new MusicPlayer(bus);
  player.play(track);
  for (let t = 0; t < seconds; t += 1 / 60) {
    ctx.currentTime = t;
    player.update(synth);
  }
  ctx.currentTime = 0;
  return ctx.render(seconds);
}

// A fixed pseudo-random sequence, so the noise in drums renders the same every time.
function seedRandom(): () => number {
  let s = 12345;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
