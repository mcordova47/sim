// The sprite editor page (issue 242): wires the DOM to the Editor model and talks to scripts/sprite-editor-serve.mjs. Dev tooling only.
import { COLOR_COUNT, hexOf, nameOf } from "../../../src/pixel";
import { DEFAULT_ZOOM, Editor, OUTFITS_POINTER, TOOLS, cellAt, clampZoom, stepZoom, type Tool } from "./model";

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const token = document.querySelector<HTMLMetaElement>('meta[name="sprite-token"]')?.content ?? "";
const ed = new Editor();
let zoom = DEFAULT_ZOOM;
let generatedNames = new Set<string>();

const canvas = $<HTMLCanvasElement>("canvas");
const actual = $<HTMLCanvasElement>("actual");
const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
const actx = actual.getContext("2d") as CanvasRenderingContext2D;

function status(msg: string, bad = false): void {
  const el = $("status");
  el.textContent = msg;
  el.classList.toggle("bad", bad);
}

// --- drawing the grid ---
function paint(): void {
  const { grid } = ed;
  canvas.width = grid.width * zoom;
  canvas.height = grid.height * zoom;
  canvas.classList.toggle("ro", ed.readOnly);
  // a checkerboard under transparent cells, one square per cell
  for (let y = 0; y < grid.height; y++) {
    for (let x = 0; x < grid.width; x++) {
      const c = grid.get(x, y);
      ctx.fillStyle = (x + y) % 2 ? "#2b2d42" : "#24253a";
      ctx.fillRect(x * zoom, y * zoom, zoom, zoom);
      if (c) {
        ctx.fillStyle = hexOf(c) as string;
        ctx.fillRect(x * zoom, y * zoom, zoom, zoom);
      }
    }
  }
  if (zoom >= 8) {
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    for (let x = 1; x < grid.width; x++) ctx.fillRect(x * zoom, 0, 1, canvas.height);
    for (let y = 1; y < grid.height; y++) ctx.fillRect(0, y * zoom, canvas.width, 1);
    // a stronger line on each 8 px tile edge
    ctx.fillStyle = "rgba(255,255,255,0.3)";
    for (let x = 8; x < grid.width; x += 8) ctx.fillRect(x * zoom, 0, 1, canvas.height);
    for (let y = 8; y < grid.height; y += 8) ctx.fillRect(0, y * zoom, canvas.width, 1);
  }
  actual.width = grid.width;
  actual.height = grid.height;
  actx.clearRect(0, 0, grid.width, grid.height);
  for (let y = 0; y < grid.height; y++) {
    for (let x = 0; x < grid.width; x++) {
      const c = grid.get(x, y);
      if (c) { actx.fillStyle = hexOf(c) as string; actx.fillRect(x, y, 1, 1); }
    }
  }
  chrome();
}

// --- the buttons, kept in step with the model ---
function chrome(): void {
  document.querySelectorAll<HTMLButtonElement>("[data-tool]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.tool === ed.tool));
    b.disabled = !ed.canDraw;
  });
  document.querySelectorAll<HTMLButtonElement>(".sw").forEach((b) => {
    b.setAttribute("aria-pressed", String(Number(b.dataset.c) === ed.color && ed.tool !== "erase"));
    b.disabled = !ed.canDraw;
  });
  $<HTMLButtonElement>("undo").disabled = !ed.canDraw || !ed.history.canUndo;
  $<HTMLButtonElement>("redo").disabled = !ed.canDraw || !ed.history.canRedo;
  $<HTMLButtonElement>("save").disabled = !ed.canDraw || (!ed.dirty && !ed.isNew);
  $<HTMLButtonElement>("save").textContent = ed.dirty || ed.isNew ? "Save *" : "Save";
  $("zoomnum").textContent = `${zoom}x`;
  const desc = $<HTMLInputElement>("desc");
  if (document.activeElement !== desc) desc.value = ed.description;
  desc.disabled = !ed.canDraw;
  const banner = $("banner");
  banner.classList.toggle("open", ed.readOnly);
  banner.textContent = ed.readOnly ? `${ed.name} is GENERATED, so it is read-only here. To change it, edit ${OUTFITS_POINTER} and run npm run sprites.` : "";
  document.title = `${ed.dirty || ed.isNew ? "* " : ""}${ed.name ?? "Sprite editor"} (sprite editor, dev only)`;
}

function buildPalette(): void {
  const box = $("palette");
  for (let c = 1; c <= COLOR_COUNT; c++) {
    const b = document.createElement("button");
    b.className = "sw";
    b.dataset.c = String(c);
    b.style.background = hexOf(c) as string;
    b.title = `${nameOf(c)} (${hexOf(c)})`;
    b.setAttribute("aria-label", nameOf(c) as string);
    b.addEventListener("click", () => { ed.setColor(c); chrome(); });
    box.append(b);
  }
}

// --- pointer events (mouse, pen and touch alike) ---
const cellOf = (e: PointerEvent) => {
  const r = canvas.getBoundingClientRect();
  return cellAt((e.clientX - r.left) * (canvas.width / r.width), (e.clientY - r.top) * (canvas.height / r.height), zoom, ed.grid.width, ed.grid.height);
};
let dragging = false;
canvas.addEventListener("pointerdown", (e) => {
  if (e.button !== 0 && e.pointerType === "mouse") return;
  const c = cellOf(e);
  if (!c || !ed.down(c.x, c.y)) return;
  dragging = ed.history.inStroke;
  if (dragging) canvas.setPointerCapture(e.pointerId);
  e.preventDefault();
  paint();
});
canvas.addEventListener("pointermove", (e) => {
  const c = cellOf(e);
  $("hover").textContent = c ? `x ${c.x}, y ${c.y}` : "";
  if (!dragging) return;
  if (c) ed.move(c.x, c.y);
  else ed.move(-1, -1);
  paint();
});
const end = (): void => { if (dragging) { dragging = false; ed.up(); chrome(); } };
canvas.addEventListener("pointerup", end);
canvas.addEventListener("pointercancel", end);
canvas.addEventListener("pointerleave", () => { if (!dragging) $("hover").textContent = ""; });

// --- the server ---
async function api(url: string, init?: RequestInit): Promise<any> {
  const r = await fetch(url, init);
  return r.json().catch(() => ({ ok: false, message: `The server answered ${r.status}.` }));
}

async function loadList(selected?: string): Promise<void> {
  const r = await api("/api/sprites");
  if (!r.ok) return status(r.message, true);
  generatedNames = new Set<string>(r.generated);
  const sel = $<HTMLSelectElement>("files");
  sel.replaceChildren(new Option("(choose a sprite)", ""));
  for (const n of r.names as string[]) sel.append(new Option(generatedNames.has(n) ? `${n}  (generated, read-only)` : n, n));
  sel.value = selected ?? "";
}

const leave = (): boolean => !(ed.dirty || ed.isNew) || confirm("This sprite has unsaved changes. Leave without saving?");

async function openSprite(name: string): Promise<void> {
  if (!name) return;
  const r = await api(`/api/sprite?name=${encodeURIComponent(name)}`);
  if (!r.ok) return status(r.message, true);
  const l = ed.load(name, r.text);
  if (!l.ok) return status(l.errors.slice(0, 3).join(" "), true);
  status(`Opened ${name} (${ed.grid.width} x ${ed.grid.height}).${ed.readOnly ? " Read-only." : ""}`);
  paint();
}

$("files").addEventListener("change", (e) => {
  const sel = e.target as HTMLSelectElement;
  if (!leave()) { sel.value = ed.name ?? ""; return; }
  void openSprite(sel.value);
});

async function save(): Promise<void> {
  if (!ed.canDraw || !ed.name) return;
  ed.setDescription($<HTMLInputElement>("desc").value);
  const create = ed.isNew;
  const r = await api("/api/save", { method: "POST", headers: { "content-type": "application/json", "x-sprite-token": token }, body: JSON.stringify({ name: ed.name, text: ed.serialise(), create }) });
  if (!r.ok) return status(r.message, true);
  ed.markSaved();
  status(r.message);
  if (create) await loadList(ed.name);
  chrome();
}
$("save").addEventListener("click", () => void save());

$("desc").addEventListener("input", () => { ed.setDescription(($("desc") as HTMLInputElement).value); chrome(); });

// --- new sprite ---
$("new").addEventListener("click", () => { $("newbox").classList.add("open"); $("newname").focus(); });
$("newcancel").addEventListener("click", () => $("newbox").classList.remove("open"));
$("newgo").addEventListener("click", () => {
  if (!leave()) return;
  const name = ($("newname") as HTMLInputElement).value.trim();
  const r = ed.blank(name, Number(($("neww") as HTMLInputElement).value), Number(($("newh") as HTMLInputElement).value));
  if (!r.ok) return status(r.errors[0], true);
  if (generatedNames.has(name) || [...($("files") as HTMLSelectElement).options].some((o) => o.value === name)) status(`${name} already exists on disk, and saving will be refused. Pick another name.`, true);
  else status(`New sprite ${name} (${ed.grid.width} x ${ed.grid.height}). It is on disk once you save.`);
  $("newbox").classList.remove("open");
  ($("files") as HTMLSelectElement).value = "";
  paint();
});

// --- the rest of the controls ---
document.querySelectorAll<HTMLButtonElement>("[data-tool]").forEach((b) => b.addEventListener("click", () => { ed.setTool(b.dataset.tool as Tool); chrome(); }));
const doUndo = (): void => { if (ed.undo()) paint(); };
const doRedo = (): void => { if (ed.redo()) paint(); };
$("undo").addEventListener("click", doUndo);
$("redo").addEventListener("click", doRedo);
const setZoom = (z: number): void => { zoom = clampZoom(z); paint(); };
$("zoomin").addEventListener("click", () => setZoom(stepZoom(zoom, 1)));
$("zoomout").addEventListener("click", () => setZoom(stepZoom(zoom, -1)));

const KEY_TOOLS: Record<string, Tool> = { p: "pencil", e: "erase", f: "fill", i: "eyedropper" };
document.addEventListener("keydown", (e) => {
  const typing = (e.target as HTMLElement).tagName === "INPUT" || (e.target as HTMLElement).tagName === "SELECT";
  const mod = e.metaKey || e.ctrlKey;
  // In a text box Cmd or Ctrl Z and Y belong to the text; saving still works from there.
  if (typing && mod && ["z", "y"].includes(e.key.toLowerCase())) return;
  if (mod && e.key.toLowerCase() === "z") { e.preventDefault(); if (e.shiftKey) doRedo(); else doUndo(); return; }
  if (mod && e.key.toLowerCase() === "y") { e.preventDefault(); doRedo(); return; }
  if (mod && e.key.toLowerCase() === "s") { e.preventDefault(); void save(); return; }
  if (typing || mod || e.altKey) return;
  const t = KEY_TOOLS[e.key.toLowerCase()];
  if (t && TOOLS.includes(t)) { ed.setTool(t); chrome(); }
  else if (e.key === "+" || e.key === "=") setZoom(stepZoom(zoom, 1));
  else if (e.key === "-") setZoom(stepZoom(zoom, -1));
});
window.addEventListener("beforeunload", (e) => { if (ed.dirty || ed.isNew) e.preventDefault(); });

buildPalette();
void loadList().then(() => {
  const want = new URLSearchParams(location.search).get("open");
  if (want) { ($("files") as HTMLSelectElement).value = want; return openSprite(want); }
  status("Choose a sprite to open, or make a new one.");
  paint();
});
