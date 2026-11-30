import { BATTERY, CLOCK, ENERGY, MOOD, PLANT } from "./config";

// One thing about the apartment or the character that tasks can read and
// change. The list lives in state-vars.ts; adding a variable is a data change.
export interface StateVar {
  id: string;
  initial: number;
  min: number;
  max: number;
  // A one-line meaning, for whoever reads the data file.
  meaning: string;
  // Going past the end comes back round the other side (the clock) instead of stopping.
  wrap?: boolean;
}

// True when the variable is between `min` and `max`, both inclusive and both optional.
export interface Check {
  var: string;
  min?: number;
  max?: number;
}

// Something that must be true for a task to start. `reason` is what the
// prompt says when it is not, so it may only use characters the font has.
// `anyOf` is true if any one of its checks is.
export type Requirement = { reason: string } & ({ anyOf: Check[] } | Check);

// A change a finished task makes. `set` wins over `add`; either is clamped
// to the variable's range (or wrapped, for a wrapping variable).
export interface Effect {
  var: string;
  add?: number;
  set?: number;
  // Only for the clock (sleeping, issue 078): moves it on to the wake hour, which
  // is at least `atLeast` hours later and not before `notBefore` o'clock in the
  // morning (see `wakeJump`). The hours it moved are the real skip: `onClockSkip`
  // gets them, and `addSkipped` effects of the same list use them.
  wake?: { atLeast: number; notBefore: number };
  // Adds the hours the same list's `wake` effect moved the clock by (the plant's
  // soil dries for every hour that went by). Adds nothing without one.
  addSkipped?: boolean;
}

// How many hours a `wake` moves the clock on from `clock`: `atLeast`, and further
// if that would land before `notBefore` o'clock (the small hours), up to that hour.
// 22:00 wakes at 06:30 (8.5 h), 02:00 at 09:00 (7 h), 14:00 at 21:00 (7 h).
export function wakeJump(clock: number, rule: { atLeast: number; notBefore: number }): number {
  const landing = (((clock + rule.atLeast) % 24) + 24) % 24;
  return landing >= rule.notBefore ? rule.atLeast : rule.atLeast + (rule.notBefore - landing);
}

export interface StateChange {
  id: string;
  value: number;
  previous: number;
}

export class ApartmentState {
  // Called after a variable changes, once per variable, and only after every
  // change of the same moment has been applied (all of a task's effects, or
  // the clock and energy of one tick), so a listener always sees a settled
  // state. Events come in the order the variables first changed in the
  // effects list (a tick: clock, then energy). Changes from the passing of
  // time only count when the whole-number part (the floor) changes, so the
  // clock reports once per in-game hour and energy once per point rather than
  // every frame. The event carries the exact new value; to read the exact
  // time every frame, use `get("clock")`.
  onChange?: (change: StateChange) => void;
  // Told when an effect moves the clock forward (sleeping, napping), with the hours
  // skipped. Ordinary ticking does not call it. Things that run on game time use
  // it so time that is skipped still counts (issue 062 deliveries).
  onClockSkip?: (hours: number) => void;

  private readonly defs = new Map<string, StateVar>();
  private readonly values = new Map<string, number>();

  constructor(vars: StateVar[]) {
    for (const v of vars) {
      if (this.defs.has(v.id)) throw new Error(`State variable "${v.id}" is listed twice`);
      if (v.min > v.max || v.initial < v.min || v.initial > v.max) {
        throw new Error(`State variable "${v.id}" starts outside its range`);
      }
      if (v.wrap && !(v.max > v.min)) {
        throw new Error(`State variable "${v.id}" wraps but has no range to wrap around (min equals max)`);
      }
      this.defs.set(v.id, v);
      this.values.set(v.id, v.initial);
    }
  }

  has(id: string): boolean {
    return this.defs.has(id);
  }

  get(id: string): number {
    const value = this.values.get(id);
    if (value === undefined) throw new Error(`Unknown state variable "${id}"`);
    return value;
  }

  matches(check: Check): boolean {
    const value = this.get(check.var);
    return (check.min === undefined || value >= check.min) &&
      (check.max === undefined || value <= check.max);
  }

  matchesAll(checks: Check[] = []): boolean {
    return checks.every((c) => this.matches(c));
  }

  // The reason for the first requirement that is not met, or null if all are.
  unmetReason(requirements: Requirement[] = []): string | null {
    for (const r of requirements) {
      const ok = "anyOf" in r ? r.anyOf.some((c) => this.matches(c)) : this.matches(r);
      if (!ok) return r.reason;
    }
    return null;
  }

  // The ids among `ids` that are not state variables (for checking data when it loads).
  unknown(ids: Iterable<string>): string[] {
    return [...new Set(ids)].filter((id) => !this.defs.has(id));
  }

  // Applies all the effects, then announces the changes.
  applyEffects(given: Effect[] = []): void {
    for (const e of given) this.get(e.var); // an unknown name throws before anything changes
    // A `wake` is worked out from the clock as it is now, once, for the whole list.
    let skipped = 0;
    for (const e of given) if (e.wake) skipped += wakeJump(this.get(e.var), e.wake);
    const effects = given.map((e) => (e.wake ? { var: e.var, add: skipped } : e.addSkipped ? { var: e.var, add: skipped } : e));
    const changes = new Map<string, StateChange>();
    for (const e of effects) {
      this.write(e.var, e.set ?? this.get(e.var) + (e.add ?? 0), changes);
    }
    // Time that is skipped (sleep, a nap) runs the phone down too, at the gentler sleeping rate; an
    // effect list that sets the battery itself (charging) is left alone.
    if (this.has("battery") && !effects.some((e) => e.var === "battery")) {
      let hours = 0;
      for (const e of effects) if (e.var === "clock" && e.set === undefined && typeof e.add === "number" && Number.isFinite(e.add) && e.add > 0) hours += e.add;
      if (hours > 0) this.write("battery", this.get("battery") - hours * BATTERY.fallPerHour * BATTERY.sleepFactor, changes);
    }
    this.announce(changes, false);
    for (const e of effects) {
      if (e.var === "clock" && e.set === undefined && typeof e.add === "number" && Number.isFinite(e.add) && e.add > 0) this.onClockSkip?.(e.add);
    }
  }

  // Passes `dt` seconds of game time: the clock runs on, energy drains and mood
  // drifts toward the middle.
  tick(dt: number): void {
    const hours = (dt * CLOCK.minutesPerSecond) / 60;
    const changes = new Map<string, StateChange>();
    if (this.has("clock")) this.write("clock", this.get("clock") + hours, changes);
    if (this.has("energy")) this.write("energy", this.get("energy") - hours * ENERGY.fallPerHour, changes);
    if (this.has("mood")) {
      // Toward the middle, and never past it.
      const mood = this.get("mood");
      const pull = hours * MOOD.driftPerHour;
      this.write("mood", mood > MOOD.rest ? Math.max(MOOD.rest, mood - pull) : Math.min(MOOD.rest, mood + pull), changes);
    }
    // The soil dries out as time passes (issue 063).
    if (this.has("plantDry")) {
      this.write("plantDry", Math.min(PLANT.maxDryHours, this.get("plantDry") + hours), changes);
    }
    // The misted look on the low plant wears off with time (issue 220); a nap takes the same hours off and a night's sleep dries it.
    if (this.has("bowlMist")) this.write("bowlMist", this.get("bowlMist") - hours, changes);
    // The phone runs down slowly (issue 094).
    if (this.has("battery")) this.write("battery", this.get("battery") - hours * BATTERY.fallPerHour, changes);
    this.announce(changes, true);
  }

  // Variables that may not rise right now (issue 105: a plant's state while dried flowers stand in its place).
  // Lowering and setting back still work, so a swap or a dev shortcut can reset them.
  frozen?: (id: string) => boolean;

  private write(id: string, wanted: number, changes: Map<string, StateChange>): void {
    const def = this.defs.get(id);
    if (!def) throw new Error(`Unknown state variable "${id}"`);
    if (wanted > this.get(id) && this.frozen?.(id)) return;
    const span = def.max - def.min;
    const value = def.wrap
      ? def.min + ((((wanted - def.min) % span) + span) % span)
      : Math.min(def.max, Math.max(def.min, wanted));
    const previous = changes.get(id)?.previous ?? this.get(id);
    this.values.set(id, value);
    changes.set(id, { id, value, previous });
  }

  private announce(changes: Map<string, StateChange>, fromTime: boolean): void {
    for (const c of changes.values()) {
      const changed = fromTime ? Math.floor(c.value) !== Math.floor(c.previous) : c.value !== c.previous;
      if (changed) this.onChange?.(c);
    }
  }
}

// "7:30 AM" for a time given in hours since midnight.
// The HUD's clock: the hour and minute with no AM or PM (the time-of-day icon says which), "9:40".
export function formatClockShort(hours: number): string {
  const total = Math.floor(hours * 60) % (24 * 60);
  const h = Math.floor(total / 60);
  return `${h % 12 === 0 ? 12 : h % 12}:${String(total % 60).padStart(2, "0")}`;
}

export function formatClock(hours: number): string {
  const total = Math.floor(hours * 60) % (24 * 60);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}
