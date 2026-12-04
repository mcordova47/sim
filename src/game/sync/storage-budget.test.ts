import { describe, expect, it } from "vitest";
import { ACHIEVEMENTS } from "../achievements/data";
import { DECOR, MAKE_TRACKS as M, SKILLS, SYNC } from "../config";
import { DECOR_DATA } from "../decor-data";
import { CHECKPOINTS } from "../delivery-checkpoints";
import { ADS } from "../encounter-ads";
import { BOOK_MAX } from "../drawing/kinds";
import { gridToTrackText, emptyGrid, placeNote, keyRange, type DemoGrid } from "../music/demos";
import { parseTrack } from "../music/track";
import { STATE_VARS } from "../state-vars";
import { TASKS } from "../tasks";
import { PixelGrid } from "../../pixel/grid";
import { pack, PAINTING_SIZE, SCULPTURE_SIZE } from "../../pixel/pack";
import golden from "../../pixel/golden/mockup-expected.json";
import { normaliseDoc, type SyncDoc } from "./merge";

// Issue 274, docs/storage-budget.md: how big the save and the sync document get, and a small worst-case test that fails the build when
// one goes over its budget. Everything here is deterministic (no clock, no random, no network). Set STORAGE_REPORT=1 to print the
// measurements the note quotes:  STORAGE_REPORT=1 npx vitest run src/game/sync/storage-budget.test.ts

// -- The budget (bytes of UTF-8 text; every character here is ASCII, so a character is a byte) -------------------------------
export const BUDGET = {
  // The server's body cap (netlify/lib/sync-handler.mjs maxBytes). Never plan to reach it.
  serverCap: 128 * 1024,
  // What the document may use with everything planned at its maximum: the hard line this test enforces. It is the hide-sync limit, because
  // that is the first limit a growing document meets (60,000 characters, SYNC.auto.keepaliveMaxChars), well before the server's 128 KB.
  syncDocMax: 60000,
  // The fetch keepalive limit for a hide-sync (SYNC.auto.keepaliveMaxChars): a typical document stays under it so it still goes at once.
  hideSyncMax: 60000,
  // The progress group on its own (the `life.progress.v1` text).
  progressMax: 32 * 1024,
  // The made tracks as stored on this device (`life.tracks.v1`, 12 tracks and a draft).
  tracksLocalMax: 32 * 1024,
  // The planned made pictures together (paintings, sculptures, easel pages, touch-ups).
  piecesMax: 16 * 1024,
  // Everything this game keeps in localStorage on one device, against the browser's roughly 5 million characters.
  localTotalMax: 512 * 1024,
};
// What the plan has today (docs/painting-sculpting-design.md, issues 263, 268 to 270, 273): the frames that hold a painting, the sculpture spots
// (Marc 2026-12-04: one for now) and the easel's pages. Whoever adds a frame or a spot changes these, and this test then says whether it fits.
export const PLAN = { frames: 3, sculptures: 1 };
export const DESIGN_MAX = { frames: 3, sculptures: 3 };
const BROWSER_LOCALSTORAGE_CHARS = 5 * 1024 * 1024; // the usual per-origin limit in Chrome, Firefox and Safari, counted in UTF-16 units

const bytes = (text: string) => new TextEncoder().encode(text).length;
const REPORT = (Reflect.get(globalThis, "process") as { env?: Record<string, string> } | undefined)?.env?.STORAGE_REPORT === "1";

// The size of a text after deflate (the browser's own CompressionStream, the one the save code uses).
async function deflated(text: string): Promise<number> {
  const stream = new Blob([text]).stream().pipeThrough(new CompressionStream("deflate"));
  return (await new Response(stream).arrayBuffer()).byteLength;
}
const say = (...a: unknown[]) => {
  if (REPORT) console.log(...a);
};

// -- Builders ------------------------------------------------------------------------------------------------------------

// The fullest track the editor can write: 32 steps, every step of every channel a note of one step, the longest pitch names, a 24 letter title.
function maxTrackText(n: number): string {
  const g: DemoGrid = emptyGrid(`Track number ${String(n).padStart(2, "0")} abcdefgh`.slice(0, M.nameMax));
  g.steps = M.steps.max;
  g.tempo = M.tempo.max;
  for (const ch of ["melody", "bass", "beat"] as const) {
    const { low, high } = keyRange(ch);
    for (let s = 0; s < g.steps; s++) {
      // black keys only, so every name is as long as it gets ("A#4" is longer than "A4")
      let key = ch === "beat" ? s % (high + 1) : low + ((s * 5 + n) % (high - low + 1));
      if (ch !== "beat") while (![1, 3, 6, 8, 10].includes(key % 12)) key = key < high ? key + 1 : key - 1;
      placeNote(g, ch, s, key, 1);
    }
  }
  return gridToTrackText(g);
}

// A typical track: 16 steps, a handful of notes.
function typicalTrackText(n: number): string {
  const g = emptyGrid(`Song ${n}`);
  for (let s = 0; s < g.steps; s += 2) placeNote(g, "melody", s, 60 + ((s + n) % 12), 2);
  for (let s = 0; s < g.steps; s += 4) placeNote(g, "bass", s, 36 + ((s + n) % 12), 4);
  for (let s = 0; s < g.steps; s += 2) placeNote(g, "beat", s, 0, 1);
  return gridToTrackText(g);
}

// How much of everything built so far is in the save.
interface Fill {
  achievements: number;
  tasks: number;
  taskCount: number; // each counted task's completions
  items: number;
  placed: number;
  seen: number;
  fired: number;
  book: number;
  hung: number;
  tracks: number;
  maxTracksText: boolean;
}

const FRESH: Fill = { achievements: 0, tasks: 0, taskCount: 0, items: 0, placed: 0, seen: 0, fired: 0, book: 0, hung: 0, tracks: 0, maxTracksText: false };
const MID: Fill = { achievements: 0.4, tasks: 0.6, taskCount: 25, items: 0.25, placed: 0.5, seen: 0.2, fired: 0.4, book: 6, hung: 1, tracks: 4, maxTracksText: false };
const MAX: Fill = { achievements: 1, tasks: 1, taskCount: 999999, items: 1, placed: 1, seen: 1, fired: 1, book: BOOK_MAX, hung: 16, tracks: SYNC.maxTracks, maxTracksText: true };

const take = <T>(list: readonly T[], share: number): T[] => list.slice(0, Math.ceil(list.length * share));
const ids = (list: readonly { id: string }[]) => list.map((x) => x.id);

// The raw document (before the normaliser) for a fill. `tracks` is a count of made tracks on this device (the document may carry more).
function rawDoc(f: Fill): unknown {
  const items = DECOR_DATA.items.filter((i) => !i.ephemeral).map((i) => i.id);
  const owned = take(items, f.items);
  const ownedSet = new Set(owned);
  const placed: Record<string, string> = {};
  take(DECOR_DATA.slots, f.placed).forEach((slot, i) => {
    placed[slot.id] = items[i % items.length];
  });
  const hours = f.items > 0 ? 24 * 30 : 0;
  const vars: Record<string, number> = {};
  if (f.items > 0 || f.tasks > 0) for (const v of STATE_VARS) vars[v.id] = 123456;
  const skills: Record<string, { level: number; base: number | null }> = {};
  if (f.tasks > 0) for (const s of SKILLS) skills[s.id] = { level: 10, base: 99999 };
  const mark = (i: number) => ({ s: 4000000000 - i * 123457, k: i % 9, l: 1 + (i % 6), n: 2000000000 + i });
  const book = Array.from({ length: f.book }, (_, i) => mark(i));
  const hung = Object.fromEntries(Array.from({ length: f.hung }, (_, i) => [`frame-${i + 1}`, { s: mark(i).s, k: mark(i).k, l: mark(i).l }]));
  const works = f.book > 0 || f.hung > 0 ? { book, here: { l: 10, k: [0, 1, 2, 3, 4, 5, 6, 7, 8] }, ...(f.hung > 0 ? { hung } : {}) } : undefined;
  const tracks = Array.from({ length: f.tracks }, (_, i) => ({ text: f.maxTracksText ? maxTrackText(i) : typicalTrackText(i), made: 1_800_000_000_000 + i }));
  return {
    app: SYNC.app,
    format: SYNC.format,
    device: "0123456789abcdef",
    activeAt: f.items > 0 || f.tasks > 0 ? 1_800_000_000_000 : 0,
    progress: {
      unlocked: ids(take(ACHIEVEMENTS, f.achievements)),
      stats: {
        taskCounts: Object.fromEntries(take(TASKS, f.tasks).map((t) => [t.id, f.taskCount])),
        totalPoints: f.taskCount * 100,
        bestChain: 12,
        bestAward: 500,
        bestScore: 99999,
        steps: f.taskCount * 1000,
        bumps: f.taskCount * 10,
        cancelled: f.taskCount,
        minAwards: f.taskCount,
        rooms: f.tasks > 0 ? ["main", "kitchen", "bath", "porch", "hall", "closet", "rooftop", "lobby", "street", "bookshop"] : ["main"],
        playSeconds: f.taskCount * 3600.123456,
        skills,
      },
      world: { vars, room: "main", col: 12, row: 9, facing: "down" },
      decor: { owned, placed, ...(f.seen > 0 ? { seen: take(items.filter((id) => !ownedSet.has(id)).concat(items), f.seen).slice(0, DECOR.maxSeen) } : {}) },
      deliveries: { hours, pending: [], waiting: [], fired: ids(take(CHECKPOINTS, f.fired)) },
      encounters: { last: hours, day: 30, today: 2, soon: false, seen: ids(ADS).slice(0, 8) },
      ...(works ? { works } : {}),
    },
    tracks,
  };
}

function docFor(f: Fill): SyncDoc {
  const read = normaliseDoc(rawDoc(f));
  if (!read.ok) throw new Error("the builder made an invalid document");
  return read.doc;
}

// What each device key holds, as the game would write it (the progress group exactly as `ProgressStore.save` does).
function progressText(doc: SyncDoc): string {
  const p = doc.progress;
  return JSON.stringify({ version: 1, unlocked: p.unlocked, stats: p.stats, world: p.world, decor: p.decor, deliveries: p.deliveries, encounters: p.encounters, ...(doc.activeAt > 0 && { activeAt: doc.activeAt }), ...(p.works && { works: p.works }) });
}

// `life.tracks.v1`: at most 12 own tracks (M.maxTracks) with ids, plus a draft (a full grid) and the reward.
function tracksText(doc: SyncDoc, draft: boolean): string {
  const own = doc.tracks.slice(0, M.maxTracks).map((t, i) => ({ id: `demo-${i + 1}`, text: t.text, made: t.made }));
  const grid = emptyGrid("Draft");
  grid.steps = M.steps.max;
  for (const ch of ["melody", "bass", "beat"] as const) {
    const { low } = keyRange(ch);
    for (let s = 0; s < grid.steps; s++) placeNote(grid, ch, s, low + (s % 12), 1);
  }
  return JSON.stringify({ version: 1, tracks: own, nextId: own.length + 1, ...(draft && { draft: { id: null, grid } }), reward: { cooldownLeft: 360, times: 99 } });
}

// The planned made pictures (docs/painting-sculpting-design.md 6.3, section "How many exist at most"): packed with the real packer from issue 266.
// `works.pieces` is not a saved field yet (issues 268 to 270), so this adds the planned text to the document after the normaliser; it is a model,
// and the note says so. Returns the pieces object as it would be written.
function planned(plan: { frames: number; sculptures: number } = PLAN): { pieces: Record<string, string>; touchUps: Record<string, string>; easel: Record<string, string> } {
  const paint = (w: number, h: number, i: number) => {
    const g = new PixelGrid(w, h);
    // all 23 palette symbols in a non-repeating-looking order, the worst case for any compression
    for (let k = 0; k < g.cells.length; k++) g.cells[k] = (k * 7 + i * 11 + (k >> 3) * 5) % 23;
    return pack(g);
  };
  const pieces: Record<string, string> = {};
  const touchUps: Record<string, string> = {};
  const easel: Record<string, string> = {};
  for (let i = 1; i <= plan.frames; i++) {
    pieces[`frame-${i}`] = paint(PAINTING_SIZE.w, PAINTING_SIZE.h, i);
    touchUps[`t-frame-${i}`] = paint(16, 12, i); // 160 characters
  }
  for (let i = 1; i <= plan.sculptures; i++) {
    pieces[`sculpture-${i}`] = paint(SCULPTURE_SIZE.w, SCULPTURE_SIZE.h, i + 3);
    touchUps[`t-sculpture-${i}`] = paint(16, 16, i); // 216 characters
  }
  easel.painting = paint(PAINTING_SIZE.w, PAINTING_SIZE.h, 7);
  easel.sculpture = paint(SCULPTURE_SIZE.w, SCULPTURE_SIZE.h, 8);
  return { pieces, touchUps, easel };
}

// `share` is how much of the planned set the player has made: 0 none, 1 all of it (the plan's maximum).
function withPlanned(doc: SyncDoc, share = 1, plan = PLAN): string {
  if (share <= 0) return JSON.stringify(doc);
  const p = planned(plan);
  const some = (o: Record<string, string>) => Object.fromEntries(take(Object.entries(o), share));
  const works = { ...(doc.progress.works ?? { book: [] }), pieces: some({ ...p.pieces, ...p.touchUps }), easel: some(p.easel) };
  return JSON.stringify({ ...doc, progress: { ...doc.progress, works } });
}

// -- Measurements --------------------------------------------------------------------------------------------------------

interface Sizes {
  name: string;
  progress: number;
  tracksLocal: number;
  doc: number;
  docPlanned: number;
  heldAndBackup: number;
  localTotal: number;
}

function measure(name: string, f: Fill, share: number): Sizes {
  const doc = docFor(f);
  const docText = JSON.stringify(doc);
  const progress = progressText(doc);
  const tracks = tracksText(doc, f.tracks > 0);
  const planText = withPlanned(doc, share);
  // `life.sync.v1` can hold a whole merged document (`held`) and `life.sync.backup.v1` a whole progress group (docs/sync.md 4.3).
  const syncKey = JSON.stringify({ device: doc.device, key: "a".repeat(32), held: JSON.parse(planText) });
  const backup = JSON.stringify({ progress: JSON.parse(planText).progress, activeAt: doc.activeAt });
  const sound = JSON.stringify({ muted: false, track: "demo-12", wait: 99999, voice: true, adBlocker: true });
  return {
    name,
    progress: bytes(progress),
    tracksLocal: bytes(tracks),
    doc: bytes(docText),
    docPlanned: bytes(planText),
    heldAndBackup: bytes(syncKey) + bytes(backup),
    localTotal: bytes(progress) + bytes(tracks) + bytes(syncKey) + bytes(backup) + bytes(sound),
  };
}

const cases = [measure("fresh", FRESH, 0), measure("typical mid game", MID, 0.25), measure("worst case, all planned", MAX, 1)];

describe("storage budget (issue 274)", () => {
  it("reports the measurements", () => {
    say("name".padEnd(20), "progress", "tracksLocal", "syncDoc", "docPlanned", "held+backup", "localTotal");
    for (const c of cases) say(c.name.padEnd(20), c.progress, c.tracksLocal, c.doc, c.docPlanned, c.heldAndBackup, c.localTotal);
    expect(cases.length).toBe(3);
  });

  it("reports which part of the worst document is biggest", () => {
    const d = docFor(MAX);
    const part = (v: unknown) => bytes(JSON.stringify(v));
    const p = d.progress;
    say("breakdown of the worst document today (bytes):", { tracks: part(d.tracks), stats: part(p.stats), world: part(p.world), decor: part(p.decor), "decor.owned": part(p.decor.owned), "decor.placed": part(p.decor.placed), "decor.seen": part(p.decor.seen), unlocked: part(p.unlocked), deliveries: part(p.deliveries), encounters: part(p.encounters), works: part(p.works), "taskCounts": part(p.stats.taskCounts), skills: part(p.stats.skills) });
    say("counts:", { achievements: ACHIEVEMENTS.length, tasks: TASKS.length, items: DECOR_DATA.items.length, slots: DECOR_DATA.slots.length, stateVars: STATE_VARS.length, checkpoints: CHECKPOINTS.length, skills: SKILLS.length });
    expect(part(d.tracks)).toBeGreaterThan(0);
  });

  it("the fullest track the editor can write is saved and read back, and fits the 2 KB limit", () => {
    const text = maxTrackText(1);
    say("fullest track:", bytes(text), "bytes; typical:", bytes(typicalTrackText(1)), "bytes");
    expect(bytes(text)).toBeLessThanOrEqual(M.maxTextBytes);
    expect(() => parseTrack(text, "saved track")).not.toThrow();
  });

  it("the worst case document keeps all 36 tracks (so the figure measures the cap, not a smaller number)", () => {
    expect(docFor(MAX).tracks.length).toBe(SYNC.maxTracks);
  });

  it("the worst document today, with everything planned added, stays under the document budget and the server cap", () => {
    const worst = cases[2];
    expect(worst.docPlanned).toBeLessThanOrEqual(BUDGET.syncDocMax);
    expect(BUDGET.syncDocMax).toBeLessThan(BUDGET.serverCap);
    expect(worst.docPlanned).toBeLessThan(BUDGET.serverCap);
  });

  it("the planned made pictures stay under their own budget, and are the exact packed lengths", () => {
    const p = planned();
    const total = Object.values({ ...p.pieces, ...p.touchUps, ...p.easel }).reduce((n, s) => n + s.length, 0);
    say("planned pictures:", total, "characters in", Object.keys({ ...p.pieces, ...p.touchUps, ...p.easel }).length, "pieces");
    expect(total).toBe(PLAN.frames * (1440 + 160) + PLAN.sculptures * (1920 + 216) + 1440 + 1920);
    const max = planned(DESIGN_MAX);
    say("design maximum (3 frames, 3 sculptures):", Object.values({ ...max.pieces, ...max.touchUps, ...max.easel }).reduce((n, s) => n + s.length, 0), "characters");
    expect(p.pieces["frame-1"].length).toBe(1440);
    expect(p.pieces["sculpture-1"].length).toBe(1920);
    expect(total).toBeLessThanOrEqual(BUDGET.piecesMax);
  });

  it("even a hand-made blob of 36 tracks at the 2 KB limit, with everything planned, stays under the server cap (and the note says by how much)", () => {
    const pad = (text: string) => text + "# " + "x".repeat(M.maxTextBytes - bytes(text) - 3) + "\n";
    const base = JSON.parse(withPlanned(docFor({ ...MAX, tracks: 0 })));
    const raw = { ...base, tracks: Array.from({ length: SYNC.maxTracks }, (_, i) => ({ text: pad(maxTrackText(i)), made: i })) };
    const read = normaliseDoc(raw);
    expect(read.ok).toBe(true);
    if (!read.ok) return;
    expect(read.doc.tracks.length).toBe(SYNC.maxTracks);
    const text = withPlanned(read.doc);
    say("hostile 36 x 2 KB tracks + planned:", bytes(text));
    expect(bytes(text)).toBeLessThan(BUDGET.serverCap);
  });

  it("the design maximum (3 frames and 3 sculptures) with the worst document today stays under the hide-sync limit too", () => {
    const text = withPlanned(docFor(MAX), 1, DESIGN_MAX);
    say("worst doc, design maximum:", bytes(text), "hide-sync limit:", BUDGET.hideSyncMax);
    expect(bytes(text)).toBeLessThanOrEqual(BUDGET.syncDocMax);
  });

  it("a device can hold 12 tracks at the full 2 KB (DemoStore.add on a sync arrival stores text as given); life.tracks.v1 stays under its budget", () => {
    const pad = (text: string) => text + "# " + "x".repeat(M.maxTextBytes - bytes(text) - 3) + "\n";
    const doc = docFor({ ...MAX, tracks: 0 });
    const padded = { ...doc, tracks: Array.from({ length: M.maxTracks }, (_, i) => ({ text: pad(maxTrackText(i)), made: i })) };
    const size = bytes(tracksText(padded, true));
    say("12 tracks at 2,048 bytes with a draft, life.tracks.v1:", size);
    expect(size).toBeLessThanOrEqual(BUDGET.tracksLocalMax);
  });

  it("each group stays under its budget in the worst case", () => {
    const worst = cases[2];
    expect(worst.progress).toBeLessThanOrEqual(BUDGET.progressMax);
    expect(worst.tracksLocal).toBeLessThanOrEqual(BUDGET.tracksLocalMax);
  });

  it("a typical mid-game document still goes by a hide-sync (under the keepalive limit), and a fresh one is tiny", () => {
    expect(cases[1].docPlanned).toBeLessThan(BUDGET.hideSyncMax);
    expect(cases[0].doc).toBeLessThan(2048);
  });

  it("everything this game keeps in localStorage stays well under the browser's limit", () => {
    const worst = cases[2];
    expect(worst.localTotal).toBeLessThanOrEqual(BUDGET.localTotalMax);
    expect(BUDGET.localTotalMax).toBeLessThan(BROWSER_LOCALSTORAGE_CHARS / 2);
  });

  it("measures what compression would save on the worst document (report only)", async () => {
    const text = withPlanned(docFor(MAX));
    const real = JSON.stringify(golden.pictures.map((x) => x.packed));
    const patterned = bytes(text);
    say("worst doc planned:", patterned, "deflate:", await deflated(text));
    say("7 real packed pictures:", real.length, "chars; deflate:", await deflated(real));
    say("36 fullest tracks alone:", bytes(JSON.stringify(docFor(MAX).tracks)), "deflate:", await deflated(JSON.stringify(docFor(MAX).tracks)));
    expect(await deflated(text)).toBeLessThan(patterned);
  });
});
