import { describe, expect, it } from "vitest";
import { ENCOUNTERS, SOUND } from "../config";
import { TRACKS } from "../music/records";
import { ENCOUNTER_BATTLE, SLEEP_LULLABY } from "../music/system-tracks";
import type { Track } from "../music/track";
import { measure, OfflineContext, renderTrack } from "./offline-render";
import { Synth } from "./synth";

// Issue 207: the encounter fight music was much quieter than the other music. These render the tracks
// offline (offline-render.ts: a software audio context) and compare levels, so the balance is a number
// that can be checked. Not checked here, because nothing here can listen: how loud it feels by ear.

const loop = (t: Track) => (t.beats * 60) / t.tempo;
// Two passes, so the first (the notes starting) does not decide the reading.
const level = (t: Track, bus: "music" | "encounter" | "sleep", busLevel: number) => measure(renderTrack(t, bus, busLevel, loop(t) * 2));

const records = () => TRACKS.map((t) => ({ name: `record: ${t.title}`, ...level(t, "music", SOUND.musicLevel) }));
const fight = () => level(ENCOUNTER_BATTLE!, "encounter", ENCOUNTERS.music.gain);

describe("loudness (offline)", () => {
  it("the renderer reads a known signal right", () => {
    // A square wave at gain 0.5 through the master: peak 0.5 * master, RMS the same (a square is flat).
    const ctx = new OfflineContext();
    const synth = new Synth(ctx, () => 0.5, false);
    synth.rampBus("effects", 1, 0);
    synth.voice({ wave: "square", freq: 220, length: 1, gain: 0.5, hold: 1 } as never, 0.1, {}, "effects");
    const m = measure(ctx.render(1.2));
    const expected = 0.5 * SOUND.master;
    expect(m.peak).toBeGreaterThan(expected * 0.97);
    expect(m.peak).toBeLessThan(expected * 1.03);
    expect(Math.pow(10, m.rmsDb / 20)).toBeGreaterThan(expected * 0.8 * 0.9);
  });

  it("renders the same twice", () => {
    expect(fight().rmsDb).toBe(fight().rmsDb);
  });

  it("the fight music is level with the records, within 2 dB of their average RMS", () => {
    const r = records();
    const meanPower = r.reduce((a, x) => a + Math.pow(10, x.rmsDb / 10), 0) / r.length;
    const meanDb = 10 * Math.log10(meanPower);
    const f = fight();
    console.log(`records mean rms ${meanDb.toFixed(1)} dBFS; fight rms ${f.rmsDb.toFixed(1)} dBFS`);
    expect(Math.abs(f.rmsDb - meanDb)).toBeLessThan(2);
    // And it is not the loudest thing in the game by a long way: no clipping, and room for a limiter.
    expect(f.peak).toBeLessThan(0.5);
  });

  it("prints every level", () => {
    const rows = [...records(), { name: "sleep lullaby (bus 0.55)", ...level(SLEEP_LULLABY!, "sleep", 0.55) }, { name: "ENCOUNTER FIGHT", ...fight() }];
    for (const r of rows) console.log(`${r.name.padEnd(36)} peak ${r.peak.toFixed(3)} (${r.peakDb.toFixed(1)} dBFS)  rms ${r.rmsDb.toFixed(1)} dBFS`);
  });
});
