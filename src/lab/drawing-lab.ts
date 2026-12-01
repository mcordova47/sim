// The dev-only drawing lab (issue 259): draws the generator's output on canvases at any seed and scale. A root page the dev server serves and a
// production build never includes (like the music lab); nothing in the game imports this.
import palette from "../../art/palette.json";
import { FRAME, isLump, make, PAGE, PAPER, SUBJECTS, type DrawSize } from "../game/drawing";

const hex = (k: string): string => (palette.colors as Record<string, { hex: string }>)[k].hex;
const el = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const GAP = 3;

function paint(ctx: CanvasRenderingContext2D, rows: string[], x0: number, y0: number): void {
  rows.forEach((row, y) => [...row].forEach((k, x) => { ctx.fillStyle = hex(k); ctx.fillRect(x0 + x, y0 + y, 1, 1); }));
}

// Sets a canvas to its native size (one canvas pixel per drawing pixel), cleared to slate; the page scales it up with CSS.
function prepare(canvas: HTMLCanvasElement, w: number, h: number, scale: number): CanvasRenderingContext2D {
  canvas.width = w;
  canvas.height = h;
  canvas.style.width = `${w * scale}px`;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  ctx.fillStyle = hex("3");
  ctx.fillRect(0, 0, w, h);
  return ctx;
}

function render(): void {
  const seed = Math.max(0, Math.min(4294967295, Math.floor(Number(el<HTMLInputElement>("seed").value) || 0)));
  const scale = Number(el<HTMLSelectElement>("scale").value);
  const subject = SUBJECTS[Number(el<HTMLSelectElement>("subject").value)];
  el("note").textContent = subject === "snake" ? (isLump(seed) ? "this seed's snake has the lump" : "this seed's snake is a plain one") : "";
  const sizes: DrawSize[] = subject === "snake" ? [PAGE] : [PAGE, FRAME, PAPER];
  const cw = PAGE.w + GAP;
  const height = sizes.reduce((t, z) => t + z.h + GAP, GAP);
  const one = prepare(el<HTMLCanvasElement>("one"), cw * 6 + GAP, height, scale);
  let y = GAP;
  for (const z of sizes) {
    for (let level = 1; level <= 6; level++) paint(one, make(0, subject, seed, level, z), GAP + (level - 1) * cw, y);
    y += z.h + GAP;
  }
  const ch = PAGE.h + GAP;
  const all = prepare(el<HTMLCanvasElement>("all"), cw * 6 + GAP, ch * SUBJECTS.length + GAP, scale);
  SUBJECTS.forEach((s, r) => { for (let level = 1; level <= 6; level++) paint(all, make(0, s, seed, level), GAP + (level - 1) * cw, GAP + r * ch); });
}

const subjectSelect = el<HTMLSelectElement>("subject");
SUBJECTS.forEach((s, i) => subjectSelect.add(new Option(s, String(i))));
for (const id of ["seed", "scale", "subject"]) el(id).addEventListener("input", render);
el("dice").addEventListener("click", () => {
  el<HTMLInputElement>("seed").value = String(Math.floor(Math.random() * 4294967296));
  render();
});
render();
