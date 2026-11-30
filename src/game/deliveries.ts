import { DELIVERIES } from "./config";
import type { Decor } from "./decor";
import { CHECKPOINTS } from "./delivery-checkpoints";
import { LISTS, OCCASIONS, wrapLook, YEAR_DAYS, occasionKey, occasionKeyYear, parseOccasionKey, type Occasion } from "./occasions";

// The delivery queue (issue 062 stage 3a, docs/decor.md). Anything that wants to
// give you a decor item calls `deliver(itemId, delayHours)`; some game hours
// later a package turns up by the front door, and opening it (E) adds the item
// to what you own. Nothing here is a goal: no counter is shown, nothing is
// missed forever (a package waits until you open it, and a failed delivery just
// returns false).
//
// Time is a running total of game hours, `hours`. It moves only when the game
// clock does (`Game` calls `advance` from the same place the clock ticks, so it
// stands still while a dialog or the track editor holds the clock) and when
// sleeping or napping skips hours (`State.onClockSkip`). The total is saved, so
// a reload picks up where it left off.

// The queue entry that is a meal, not a decor item (issue 153): the takeout order. It is
// not an id `decor.item` knows; `kind: "meal"` is what marks it.
export const MEAL_ID = "meal";

// An occasion's box arrives this many game hours after its day starts (one minute of play).
const OCCASION_DELAY_HOURS = 2;

export interface Pending {
  id: string;
  // Arrival time, in total game hours.
  at: number;
  // Only on the takeout meal. Missing: a decor item.
  kind?: "meal";
  // The occasion that sent it (`occasion-box-1-0`, issue 209), so opening the box can say its line.
  // Missing on every other gift and on saves from before occasions.
  occasion?: string;
}

// What is saved, as the optional `deliveries` field of the progress save.
export interface DeliverySave {
  hours: number;
  pending: Pending[];
  // Arrived and not opened yet.
  waiting: string[];
  // For waiting items sent by an occasion: item id to occasion id (issue 209). Left out when there are none.
  waitingFrom?: Record<string, string>;
  // True while a takeout meal waits in the box (issue 153). Left out when there is none,
  // so a save without a meal reads and writes as before.
  meal?: boolean;
  // Milestone ids that have already fired (each fires once).
  fired: string[];
}

// A checkpoint: the first time a number reaches `atLeast` (`stat`), or the first
// time an achievement is unlocked (`achievement`, an id from achievements/data.ts),
// deliver `item`. A list of items is "the first one you do not own"; if you own the
// item (or all of them) it gives nothing, and the checkpoint still counts as fired
// (docs/random-encounters.md section 3: only new things arrive).
export type MilestoneStat = "points" | "days" | "tasks";
export interface Milestone {
  id: string;
  stat?: MilestoneStat;
  atLeast?: number;
  achievement?: string;
  item: string | string[];
  delayHours: number;
  // Never fires (issue 209): the day gifts moved to occasions and stay only as ordering data.
  retired?: boolean;
}

// What `check` is told: the current numbers, and which achievements are unlocked.
export type MilestoneValues = Readonly<Record<MilestoneStat, number>>;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const goodId = (v: unknown): v is string => typeof v === "string" && v.length > 0 && v.length <= 64;

export const emptyDeliveries = (): DeliverySave => ({ hours: 0, pending: [], waiting: [], fired: [] });

// Reads a saved value, never throwing. Anything unusable is dropped: a bad hours
// total becomes 0, entries need a short id and a finite time, repeats are
// dropped, and the lists are cut to their caps.
export function parseDeliveries(raw: unknown): DeliverySave {
  const out = emptyDeliveries();
  if (!isRecord(raw)) return out;
  if (typeof raw.hours === "number" && Number.isFinite(raw.hours) && raw.hours >= 0) out.hours = Math.min(raw.hours, DELIVERIES.maxHours);
  const seen = new Set<string>();
  // The meal counts toward the cap, and there is at most one (waiting or on its way).
  let meals = 0;
  if (raw.meal === true) {
    out.meal = true;
    meals = 1;
  }
  const from = isRecord(raw.waitingFrom) ? raw.waitingFrom : {};
  if (Array.isArray(raw.waiting)) {
    for (const id of raw.waiting.slice(0, DELIVERIES.maxQueued)) {
      if (goodId(id) && !seen.has(id) && seen.size + meals < DELIVERIES.maxQueued) {
        seen.add(id);
        out.waiting.push(id);
        const o = from[id];
        if (goodId(o)) (out.waitingFrom ??= {})[id] = o;
      }
    }
  }
  if (Array.isArray(raw.pending)) {
    for (const p of raw.pending.slice(0, DELIVERIES.maxQueued * 2)) {
      if (seen.size + meals >= DELIVERIES.maxQueued) break;
      if (isRecord(p) && p.kind === "meal") {
        if (meals > 0 || typeof p.at !== "number" || !Number.isFinite(p.at)) continue;
        meals = 1;
        out.pending.push({ id: MEAL_ID, kind: "meal", at: Math.min(Math.max(p.at, 0), DELIVERIES.maxHours + DELIVERIES.maxDelayHours) });
        continue;
      }
      if (!isRecord(p) || !goodId(p.id) || seen.has(p.id)) continue;
      if (typeof p.at !== "number" || !Number.isFinite(p.at)) continue;
      seen.add(p.id);
      const entry: Pending = { id: p.id, at: Math.min(Math.max(p.at, 0), DELIVERIES.maxHours + DELIVERIES.maxDelayHours) };
      if (goodId(p.occasion)) entry.occasion = p.occasion;
      out.pending.push(entry);
    }
  }
  if (Array.isArray(raw.fired)) {
    const fired = new Set<string>();
    for (const id of raw.fired.slice(0, DELIVERIES.maxFired)) if (goodId(id)) fired.add(id);
    out.fired = [...fired];
  }
  return out;
}

export class Deliveries {
  // Told after anything changes (to save).
  onChange?: () => void;
  // Told when packages arrive, with the item ids (for the one plain line).
  // `meal` is true when the takeout is among what arrived (issue 153).
  onArrive?: (ids: string[], meal: boolean) => void;
  // Asked before a package arrives; false holds it back (still queued) until it is true.
  // The game uses it so a box never appears on the tile the player is standing on.
  canArrive?: () => boolean;
  // The checkpoints in use. The production list is in delivery-checkpoints.ts.
  milestones: readonly Milestone[] = CHECKPOINTS;
  // The occasions in use (issue 209). The production list is in occasions.ts.
  occasions: readonly Occasion[] = OCCASIONS;

  private total = 0;
  private pending: Pending[] = [];
  private waitingIds: string[] = [];
  private waitingFrom = new Map<string, string>();
  private waitingMeal = false;
  private fired = new Set<string>();

  constructor(private readonly decor: Decor) {}

  get hours(): number {
    return this.total;
  }

  // True while a package is waiting to be opened.
  get waiting(): boolean {
    return this.waitingIds.length > 0 || this.waitingMeal;
  }

  // True while the takeout meal waits in the box.
  get mealWaiting(): boolean {
    return this.waitingMeal;
  }

  // True from the order until the meal is taken out of the box: on its way or waiting.
  get mealOrdered(): boolean {
    return this.waitingMeal || this.pending.some((p) => p.kind === "meal");
  }

  // How the waiting package is wrapped (issue 210): 1 to 5 (`WRAP_LOOKS`) when a waiting item came from the
  // birthday or a sky day (the first such one if there are several), 0 for the cardboard box (a plain box, a
  // milestone gift, nothing waiting, or an occasion this build does not know).
  get waitingLook(): number {
    for (const id of this.waitingIds) {
      const key = this.waitingFrom.get(id);
      const p = key === undefined ? undefined : parseOccasionKey(key, this.occasions);
      const look = p === undefined ? 0 : wrapLook(p.occasion);
      if (look > 0) return look;
    }
    return 0;
  }

  get waitingItems(): readonly string[] {
    return this.waitingIds;
  }

  // The decor items on their way (the meal is not one: see `mealOrdered`).
  get pendingItems(): readonly Pending[] {
    return this.pending.filter((p) => p.kind !== "meal");
  }

  // Queues `itemId` to arrive in `delayHours` game hours (cut to 0..maxDelayHours;
  // NaN counts as 0). False, and nothing changes, for an
  // unknown item, one you already own, one already queued or waiting, or a full queue.
  deliver(itemId: string, delayHours: number, occasion?: string): boolean {
    if (!this.decor.item(itemId) || this.decor.item(itemId)?.ephemeral || this.decor.owns(itemId)) return false;
    if (this.pending.some((p) => p.id === itemId) || this.waitingIds.includes(itemId)) return false;
    if (this.queueFull()) return false;
    const delay = Number.isNaN(delayHours) ? 0 : Math.min(Math.max(delayHours, 0), DELIVERIES.maxDelayHours);
    const entry: Pending = { id: itemId, at: this.total + delay };
    if (occasion !== undefined) entry.occasion = occasion;
    this.pending.push(entry);
    // Stable by arrival time, so equal times arrive in the order they were queued.
    this.pending.sort((a, b) => a.at - b.at);
    this.arrive();
    this.onChange?.();
    return true;
  }

  // Orders the takeout meal to arrive in `delayHours` game hours (cut like `deliver`'s).
  // False, and nothing changes, if one is already on its way or waiting, or the queue is full.
  deliverMeal(delayHours: number): boolean {
    if (this.mealOrdered || this.queueFull()) return false;
    const delay = Number.isNaN(delayHours) ? 0 : Math.min(Math.max(delayHours, 0), DELIVERIES.maxDelayHours);
    this.pending.push({ id: MEAL_ID, kind: "meal", at: this.total + delay });
    this.pending.sort((a, b) => a.at - b.at);
    this.arrive();
    this.onChange?.();
    return true;
  }

  // Moves game time on by `hours` (the clock ticking, or hours skipped by sleep).
  advance(hours: number): void {
    if (!(hours > 0) || !Number.isFinite(hours)) return;
    this.total = Math.min(this.total + hours, DELIVERIES.maxHours);
    if (this.arrive()) this.onChange?.();
  }

  private arrive(): boolean {
    const now: string[] = [];
    const sent = new Map<string, string>();
    let meal = false;
    while (this.pending.length > 0 && this.pending[0].at <= this.total && (this.canArrive?.() ?? true)) {
      const p = this.pending.shift()!;
      if (p.kind === "meal") meal = true;
      else {
        now.push(p.id);
        if (p.occasion !== undefined) sent.set(p.id, p.occasion);
      }
    }
    if (now.length === 0 && !meal) return false;
    this.waitingIds.push(...now);
    for (const [id, o] of sent) this.waitingFrom.set(id, o);
    if (meal) this.waitingMeal = true;
    this.onArrive?.(now, meal);
    return true;
  }

  // Opens what is waiting: each item is added to what you own. Returns the items
  // that were added (one that cannot be added any more, because it is owned or
  // the list is full, is dropped quietly).
  // A waiting meal stays in the box (see `open` for taking it).
  collect(): string[] {
    return this.open(false).items;
  }

  // Opens the box: the items as `collect`, and, when `takeMeal` is true, the meal too
  // (`meal` says it was taken). A meal not taken stays waiting, so the game can hold it
  // while a plate is still on the table (issue 153).
  // `occasions` lists the occasion ids (once each, in order) of the items that were added,
  // so the game can say each one's line before the OPENED lines (issue 209).
  open(takeMeal: boolean): { items: string[]; meal: boolean; occasions?: string[] } {
    const ids = this.waitingIds;
    const from = this.waitingFrom;
    this.waitingIds = [];
    this.waitingFrom = new Map();
    const items = ids.filter((id) => this.decor.own(id));
    const occasions = [...new Set(items.map((id) => from.get(id)).filter((o): o is string => o !== undefined))];
    const meal = takeMeal && this.waitingMeal;
    if (meal) this.waitingMeal = false;
    if (ids.length > 0 || meal) this.onChange?.();
    return occasions.length > 0 ? { items, meal, occasions } : { items, meal };
  }

  // Fires each checkpoint whose number has been reached and that has not fired
  // before: it is remembered (even if the delivery is refused, so it never
  // retries) and calls `deliver`. `values` holds the current numbers.
  // `unlocked` says whether an achievement is unlocked (for `achievement` milestones).
  // A milestone whose item is owned, queued or unknown gives nothing and is marked
  // fired. The one case that is not fired is a full queue: it tries again later,
  // so a gift is never lost to a busy door.
  check(values: MilestoneValues, unlocked: (achievementId: string) => boolean = () => false): void {
    let changed = false;
    for (const m of this.milestones) {
      if (m.retired || this.fired.has(m.id)) continue;
      const reached = m.achievement !== undefined ? unlocked(m.achievement) : m.stat !== undefined && values[m.stat] >= (m.atLeast ?? 0);
      if (!reached) continue;
      if (this.fired.size >= DELIVERIES.maxFired) break;
      const items = typeof m.item === "string" ? [m.item] : m.item;
      const pick = items.find((id) => this.decor.item(id) !== undefined && !this.decor.owns(id));
      if (pick !== undefined && this.queueFull()) continue;
      this.fired.add(m.id);
      changed = true;
      if (pick !== undefined) this.deliver(pick, m.delayHours);
    }
    if (changed) this.onChange?.();
  }

  // Occasions (issue 209, docs/gifts-by-occasion-design.md). `days` is the game day (a fraction is fine).
  // Only this year's occasions are looked at. Of those reached and not yet fired, the latest is delivered
  // (its first `count` unowned items from its list, sent from that occasion) and every earlier one is marked
  // fired with nothing given, so a save made late, or a jump in days, gives one box and never a pile.
  // Ids of past years can never fire again, so they are dropped from the saved list. A full queue holds the
  // latest back (not fired) and tries again later, as `check` does.
  checkOccasions(days: number): void {
    if (!Number.isFinite(days) || days < 0) return;
    const day = Math.floor(days);
    const year = Math.floor(day / YEAR_DAYS);
    const inYear = day - year * YEAR_DAYS;
    let changed = false;
    for (const id of [...this.fired]) {
      const y = occasionKeyYear(id);
      if (y !== undefined && y < year) {
        this.fired.delete(id);
        changed = true;
      }
    }
    const due = this.occasions.filter((o) => o.day <= inYear && !this.fired.has(occasionKey(o, year))).sort((a, b) => a.day - b.day);
    if (due.length > 0) {
      const latest = due[due.length - 1];
      const picks = (LISTS[latest.list] ?? []).filter((id) => this.decor.item(id) !== undefined && !this.decor.owns(id)).slice(0, latest.count);
      // A box from an earlier occasion that has not arrived yet is withdrawn: only the latest occasion is delivered.
      // (Normally nothing is in that state; a jump in days, `?days=N` in the dev server, is how it happens.)
      const older = (id: string | undefined) => {
        const p = id === undefined ? undefined : parseOccasionKey(id, this.occasions);
        return p !== undefined && (p.year < year || p.occasion.day < latest.day);
      };
      const kept = this.pending.filter((p) => !older(p.occasion));
      if (kept.length !== this.pending.length) {
        this.pending = kept;
        changed = true;
      }
      const holdBack = picks.length > 0 && this.queueFull();
      for (const o of holdBack ? due.slice(0, -1) : due) {
        if (this.fired.size >= DELIVERIES.maxFired) break;
        this.fired.add(occasionKey(o, year));
        changed = true;
      }
      if (!holdBack) for (const id of picks) this.deliver(id, OCCASION_DELAY_HOURS, occasionKey(latest, year));
    }
    if (changed) this.onChange?.();
  }

  private queueFull(): boolean {
    return this.pending.length + this.waitingIds.length + (this.waitingMeal ? 1 : 0) >= DELIVERIES.maxQueued;
  }

  hasFired(id: string): boolean {
    return this.fired.has(id);
  }

  // Back to a fresh game: nothing queued, nothing fired, time at 0.
  reset(): void {
    this.load(undefined);
  }

  // Replaces everything with a saved value (tolerant, see `parseDeliveries`).
  load(raw: unknown): void {
    const s = parseDeliveries(raw);
    this.total = s.hours;
    this.pending = s.pending.sort((a, b) => a.at - b.at);
    this.waitingIds = s.waiting;
    this.waitingFrom = new Map(Object.entries(s.waitingFrom ?? {}));
    this.waitingMeal = s.meal === true;
    this.fired = new Set(s.fired);
    // What you already own cannot arrive again, and an item this build does not know would be an empty package.
    const usable = (id: string) => this.decor.item(id) !== undefined && !this.decor.item(id)?.ephemeral && !this.decor.owns(id);
    this.pending = this.pending.filter((p) => p.kind === "meal" || usable(p.id));
    this.waitingIds = this.waitingIds.filter(usable);
    this.onChange?.();
  }

  toJSON(): DeliverySave {
    const save: DeliverySave = { hours: this.total, pending: this.pending.map((p) => ({ ...p })), waiting: [...this.waitingIds], fired: [...this.fired] };
    const from = this.waitingIds.filter((id) => this.waitingFrom.has(id));
    if (from.length > 0) save.waitingFrom = Object.fromEntries(from.map((id) => [id, this.waitingFrom.get(id)!]));
    if (this.waitingMeal) save.meal = true;
    return save;
  }
}
