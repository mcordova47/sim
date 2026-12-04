// The dev-only picture lab (issue 267): a picture made at run time (here a sample drawn in code) is registered as a sprite and shown by the game's own
// Examine card, wide and narrow. A root page the dev server serves and a production build never includes; nothing in the game imports this.
import { PixelGrid, hexOf, toFrame, trinketFrom } from "../pixel";
import { ExamineActivity } from "../game/activities/examine";
import { DESKTOP_VIEW, NARROW_VIEW } from "../game/config";
import type { Decor } from "../game/decor";
import type { DecorItem } from "../game/decor-data";
import { Sprites } from "../render/sprites";

const el = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const INK = 1, NIGHT = 2, PAPER = 6, OAK = 8, TAN = 9, BRICK = 11, TANGERINE = 12, BUTTER = 13, FERN = 14, LEAF = 15, DENIM = 17, SKY = 18, PLUM = 19;

// A sample landscape: sky, a sun, two hills, a house; drawn big on a 48 x 36 page.
function samplePainting(): PixelGrid {
  const g = new PixelGrid(48, 36);
  g.rect(0, 0, 47, 35, SKY, true);
  g.rect(0, 0, 47, 8, DENIM, true);
  g.rect(33, 5, 41, 13, BUTTER, true);
  g.rect(0, 24, 47, 35, LEAF, true);
  for (let x = 0; x < 48; x++) g.line(x, 22 - Math.round(4 * Math.sin(x / 7)), x, 24, FERN);
  g.rect(10, 15, 22, 27, TAN, true);
  g.rect(10, 15, 22, 27, INK);
  g.rect(14, 20, 17, 27, OAK, true);
  g.rect(19, 18, 21, 20, SKY, true);
  g.line(9, 15, 16, 8, BRICK); g.line(16, 8, 23, 15, BRICK);
  g.fill(16, 12, BRICK);
  g.rect(0, 0, 47, 35, INK);
  return g;
}

// A sample sculpture: a little bird on a stand, 48 x 48, drawn big.
function sampleSculpture(): PixelGrid {
  const g = new PixelGrid(48, 48);
  g.rect(14, 38, 34, 42, OAK, true);
  g.rect(14, 38, 34, 42, INK);
  g.rect(18, 16, 32, 30, PLUM, true);
  g.rect(18, 16, 32, 30, INK);
  g.rect(14, 8, 24, 17, PLUM, true);
  g.rect(14, 8, 24, 17, INK);
  g.rect(16, 11, 17, 12, PAPER, true);
  g.rect(9, 12, 13, 14, TANGERINE, true);
  g.rect(22, 30, 23, 37, TANGERINE, true);
  g.rect(27, 30, 28, 37, TANGERINE, true);
  g.rect(30, 20, 39, 24, NIGHT, true);
  return g;
}

function view(canvas: HTMLCanvasElement, sprites: Sprites, item: DecorItem, size: { width: number; height: number }, zoom: number): void {
  canvas.width = size.width;
  canvas.height = size.height;
  canvas.style.width = `${size.width * zoom}px`;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = hexOf(4)!;
  ctx.fillRect(0, 0, size.width, size.height);
  const decor = { heldIn: () => item } as unknown as Decor;
  new ExamineActivity("lab", decor, sprites).draw(ctx, size);
}

function render(): void {
  const sculpture = el<HTMLSelectElement>("piece").value === "sculpture";
  const zoom = Number(el<HTMLSelectElement>("zoom").value);
  const sprites = new Sprites();
  const big = sculpture ? sampleSculpture() : samplePainting();
  sprites.register("lab-piece-close", big);
  const small = sculpture ? trinketFrom(big) : toFrame(big);
  if (small) sprites.register("lab-piece", small);
  const item = { id: "lab-piece", name: sculpture ? "BIRD" : "HILL HOUSE", kind: "trinket", sprite: "lab-piece", from: "YOU", note: "Made in the game, not loaded from a file." } as unknown as DecorItem;
  view(el("wide"), sprites, item, DESKTOP_VIEW, zoom);
  view(el("narrow"), sprites, item, NARROW_VIEW, zoom);
  const out = el<HTMLCanvasElement>("small");
  out.width = 20;
  out.height = 20;
  out.style.width = `${20 * zoom * 4}px`;
  const ctx = out.getContext("2d");
  if (ctx && small) {
    ctx.fillStyle = hexOf(4)!;
    ctx.fillRect(0, 0, 20, 20);
    sprites.draw(ctx, "lab-piece", 2, 2);
  }
}

el("piece").addEventListener("input", render);
el("zoom").addEventListener("input", render);
render();
