// Art options browser (issue 155): builds dist-options/index.html, one self-contained page (images inlined,
// no server, no network) showing candidate sprites from art/options/ next to the current art.
// `npm run tools -- options` builds it and opens it. Candidates never touch art/src or public/sprites.
//
// Group states (issue 197). Every group in options.json may carry:
//   "state":  "open" (the default when missing: waiting for Marc to pick), "decided" (Marc picked; something is not built yet or
//             some candidates did not ship) or "shipped" (the picks are in the game). Set it when you add a group, and move it
//             to "decided" or "shipped" when Marc answers and the picks ship.
//   "picked": one plain line for the fold, what was picked or shipped ("A, the wrap, is in the game").
// and each candidate (a rug design, an outfit, a stand) may carry "picked": true (a CHOSEN badge) or "shipped": true
// (IN THE GAME badge; the older "current" on an alebrije means the same). Open groups come first, expanded, with a table of
// contents; decided and shipped groups follow in 'Gone through', one <details> line each (title, picked, candidate count);
// every candidate, picked or not, is still inside the fold. No JavaScript, no network, one self-contained file.
// OPTIONS_OUT=<dir> writes the page there instead of dist-options/, OPTIONS_CONFIG=<file> reads another data file (the test uses both).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { resolve } from "node:path";
import { root, parseSprite, rasterize, encodePng } from "./sprite-lib.mjs";
import { writeCandidates } from "./outfit-options.mjs";
import { composeMainRoom, composeBath, cropScale, load as loadFile, MAP, COLS, ROWS, T, nameOf, hasTasks, spriteOf } from "./room-compose.mjs";

const config = JSON.parse(readFileSync(process.env.OPTIONS_CONFIG ?? join(root, "art/options/options.json"), "utf8"));
const errors = [];

function load(path) {
  const file = path.split("/").pop();
  const sprite = parseSprite(file, readFileSync(join(root, path), "utf8"));
  if (sprite.errors.length) { errors.push(...sprite.errors); return null; }
  return rasterize(sprite);
}
const png = (img) => "data:image/png;base64," + encodePng(img).toString("base64");

// Compose sprites onto a floor of wood tiles (1x). placements: [{ img, x, y }] in tiles.
const floor = load("art/src/floor-wood.sprite");
function scene(tilesW, tilesH, placements) {
  const w = tilesW * 16, h = tilesH * 16, rgba = Buffer.alloc(w * h * 4);
  const blit = (img, ox, oy, opaqueOnly) => {
    for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) {
      const i = (y * img.width + x) * 4;
      if (opaqueOnly && img.rgba[i + 3] === 0) continue;
      img.rgba.copy(rgba, ((oy + y) * w + ox + x) * 4, i, i + 4);
    }
  };
  for (let ty = 0; ty < tilesH; ty++) for (let tx = 0; tx < tilesW; tx++) blit(floor, tx * 16, ty * 16, false);
  for (const p of placements) blit(p.img, p.x * 16, p.y * 16, true);
  return { width: w, height: h, rgba };
}

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const home = load("art/src/player-idle-down.sprite");
const nowOutfit = Object.fromEntries(["casual", "out", "pajamas"].map((k) => [k, load(`art/src/player-${k}-idle-down.sprite`)]));
const box = load("art/src/delivery-box.sprite");
const bagNow = load("art/options/reference/takeout-bag-154.sprite");

const badge = (c) => (c.shipped || c.current) ? ' <span class="tag">IN THE GAME</span>' : c.picked ? ' <span class="tag chosen">CHOSEN</span>' : "";
function card(group, c) {
  const img = load(`art/options/${c.file}.sprite`);
  if (!img) return "";
  let sceneImg;
  let sceneNote;
  if (group.kind === "bag") {
    sceneImg = scene(5, 2, [{ img: box, x: 0, y: 0.5 }, { img: bagNow, x: 1.5, y: 0.5 }, { img, x: 3.5, y: 0.5 }].map((p) => ({ ...p, x: Math.round(p.x * 16) / 16 })));
    sceneNote = "on the floor: the package box, the bag now, this one";
  } else {
    const row = { home, ...nowOutfit, [group.slot]: img };
    sceneImg = scene(4, 1, Object.values(row).map((im, i) => ({ img: im, x: i, y: 0 })));
    sceneNote = `in the wardrobe: everyday, casual, out, pajamas (this one in place of ${group.slot})`;
  }
  return `<figure class="card"><figcaption><b>${c.letter}</b>${badge(c)} ${esc(c.label)}</figcaption>
<div class="shots"><div><img class="big" src="${png(img)}" width="128" height="128"><small>8x</small></div>
<div><img class="small" src="${png(img)}" width="16" height="16"><small>1x</small></div></div>
<img class="scene" src="${png(sceneImg)}" width="${sceneImg.width * 3}"><small>${sceneNote} (3x)</small></figure>`;
}

// Rug layouts (issue 166): each design drawn over the real room, with the facts about where it lies.
const DOOR_TILES = [[10, 9], [11, 9]]; // the front door in the south wall
const BOX_TILE = [10, 8]; // where the package box and the takeout bag sit
function rugFacts(layout, img) {
  const { col, row, w, h } = layout.tile;
  const tiles = [];
  for (let r = row; r < row + h; r++) for (let c = col; c < col + w; c++) tiles.push([c, r]);
  const at = ([c, r]) => MAP[r]?.[c] ?? "#";
  const tucked = new Set(), walls = [], stand = [];
  for (const [c, r] of tiles) {
    const ch = at([c, r]);
    if (ch === "#" || "pqufwW12".includes(ch)) walls.push(`${c},${r}`);
    else if (ch !== "." && ch !== "@") tucked.add(nameOf[ch] ?? ch);
    else if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dc, dr]) => hasTasks[at([c + dc, r + dr])])) stand.push(`${c},${r}`);
  }
  const hitsBox = tiles.some(([c, r]) => c === BOX_TILE[0] && r === BOX_TILE[1]);
  const hitsDoor = tiles.some(([c, r]) => DOOR_TILES.some(([dc, dr]) => dc === c && dr === r));
  // How much of the rug the bed picture leaves showing (the bed and the sleeping picture are 80x96 and drawn over it).
  const bedBox = { x: 12 * T, y: 2 * T, w: 80, h: 96 };
  const bedAlpha = (name) => { const b = loadFile(name); return b; };
  const holes = (name) => {
    const b = bedAlpha(name); if (!b) return null;
    const x0 = layout.tile.col * T, y0 = layout.tile.row * T;
    let n = 0;
    for (let y = 0; y < b.height; y++) for (let x = 0; x < b.width; x++) {
      const px = bedBox.x + x, py = bedBox.y + y;
      if (px < x0 || py < y0 || px >= x0 + w * T || py >= y0 + h * T) continue;
      if (b.rgba[(y * b.width + x) * 4 + 3] === 0 && img.rgba[((py - y0) * img.width + (px - x0)) * 4 + 3] !== 0) n++;
    }
    return n;
  };
  return { tiles, tucked: [...tucked], walls, stand, hitsBox, hitsDoor, holes: layout.sleep ? Object.fromEntries(["bed-made", "bed-unmade", "player-sleep-bed", "player-sleep-bed-unmade", "sp-bed-top"].map((n) => [n, holes(n)])) : null };
}
function rugCard(layout, design) {
  const img = load(design.src);
  if (!img) return "";
  const { col, row, w, h } = layout.tile;
  const rug = { img, x: col * T, y: row * T };
  const room = composeMainRoom({ rugs: [rug], box: layout.box });
  const m = 16;
  const crop = cropScale(room, rug.x - m, rug.y - m, w * T + 2 * m, h * T + 2 * m, 8);
  const sleepCrop = layout.sleep ? cropScale(composeMainRoom({ rugs: [rug], sleep: true, player: false }), rug.x - m, rug.y - m, w * T + 2 * m, h * T + 2 * m, 8) : null;
  return `<figure class="card rug${design.shipped || design.picked ? " shipped" : ""}"><figcaption><b>${design.id}</b>${badge(design)} ${esc(design.label)}</figcaption>
<div class="scroll"><img class="room1" src="${png(room)}" width="${room.width}" height="${room.height}"></div><small>the room at 1x</small>
<div class="scroll"><img class="room8" src="${png(crop)}" width="${crop.width}" height="${crop.height}"></div><small>8x, a tile of margin around it${layout.box ? " (the package box is waiting at col 10, row 8)" : ""}</small>
${sleepCrop ? `<div class="scroll"><img class="room8" src="${png(sleepCrop)}" width="${sleepCrop.width}" height="${sleepCrop.height}"></div><small>8x, with the sleeping picture drawn over the bed</small>` : ""}</figure>`;
}
function rugSection(g) {
  const blocks = g.layouts.filter((l) => !l.out).map((l) => {
    const first = load(l.designs[0].src);
    const f = rugFacts(l, first);
    const { col, row, w, h } = l.tile;
    const facts = [
      `Footprint: ${w} x ${h} tiles (${w * T} x ${h * T} px) at cols ${col}-${col + w - 1}, rows ${row}-${row + h - 1} (x ${col * T}, y ${row * T}).`,
      `Slots: ${l.slots}`,
      f.walls.length ? `WARNING: covers wall tiles ${f.walls.join(", ")}.` : "It covers no wall tile.",
      f.tucked.length ? `Runs under: ${f.tucked.join(", ")}.` : "It runs under nothing.",
      `Package and takeout tile (col 10, row 8): ${f.hitsBox ? "COVERED" : "clear"}. Front door tiles: ${f.hitsDoor ? "COVERED" : "clear"}.`,
      f.stand.length ? `Open floor tiles beside a piece with tasks that it lies on (you can still stand and walk there, it is not solid): ${f.stand.join(" | ")}.` : "It lies on no standing tile for a task.",
      f.holes ? `Bed check: transparent pixels of each bed picture that let the rug show through (0 means the bed covers it cleanly): ${Object.entries(f.holes).map(([n, v]) => `${n} ${v}`).join(", ")}.` : "",
    ].filter(Boolean).map((t) => `<li>${esc(t)}</li>`).join("");
    return `<div class="layout"><h3><b class="L">${l.letter}</b> ${esc(l.label)}</h3><ul>${facts}</ul><div class="row">${l.designs.map((d) => rugCard(l, d)).join("")}</div></div>`;
  }).join("\n");
  return `<p>${esc(g.blurb)}</p>${blocks}`;
}

// Alebrije candidates (issue 167): each is a small in-room sprite (the trinket cell policy, at most 10x8, foot on row 12)
// shown in the desk's right corner of the real room, and a 48x48 close-up shown on a mock of the Examine card (issue 173).
function alebrijeCard(g, c) {
  const small = load(`art/options/${c.file}.sprite`);
  const close = load(`art/options/${c.close}.sprite`);
  if (!small || !close) return "";
  const room = composeMainRoom({ trinket: { img: small } });
  const crop = cropScale(room, 96, 8, 72, 44, 8);
  return `<figure class="card alebrije"><figcaption><b>${c.letter}</b>${badge(c)} ${esc(c.label)}</figcaption>
<div class="pair"><div><div class="night"><img src="${png(close)}" width="144" height="144"></div><small>close-up, 48x48 shown at 3x (candidate art, nothing ships from it yet)</small></div>
<div><div class="night sm"><img src="${png(small)}" width="128" height="128"></div><small>small, 16x16 cell shown at 8x</small></div></div>
<div class="scroll"><img src="${png(crop)}" width="${crop.width}" height="${crop.height}"></div><small>on the desk, next to the laptop, 8x</small>
<div class="scroll"><img src="${png(room)}" width="${room.width}" height="${room.height}"></div><small>the whole room at 1x</small>
<div class="exam"><div class="exam-img"><img src="${png(close)}" width="144" height="144"></div><div class="exam-txt"><b>${esc(c.name)}</b><span>FROM: A PACKAGE</span><p>${esc(c.note)}</p></div></div><small>the Examine card as the design draws it (the game draws the text in its own font)</small></figure>`;
}
function alebrijeSection(g) {
  return `<p>${esc(g.blurb)}</p><div class="row">${g.candidates.map((c) => alebrijeCard(g, c)).join("")}</div>`;
}

// Alebrije drafts (issue 198): rough 48x48 close-ups, two poses per creature. A contact sheet of all at 2x, each on the mock Examine card
// at 3x, and each reduced to the in-room box (at most 10x8, foot on cell row 12) beside the owl and cat as a silhouette check.
function reduceToCell(img) {
  let x0 = 99, y0 = 99, x1 = -1, y1 = -1;
  for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) if (img.rgba[(y * img.width + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, k = Math.min(10 / w, 8 / h);
  const tw = Math.max(1, Math.round(w * k)), th = Math.max(1, Math.round(h * k));
  const cell = { width: 16, height: 16, rgba: Buffer.alloc(16 * 16 * 4) };
  const ox = 3 + Math.floor((10 - tw) / 2), oy = 13 - th;
  for (let ty = 0; ty < th; ty++) for (let tx = 0; tx < tw; tx++) {
    const sx0 = x0 + Math.floor(tx * w / tw), sx1 = x0 + Math.max(Math.floor(tx * w / tw) + 1, Math.ceil((tx + 1) * w / tw));
    const sy0 = y0 + Math.floor(ty * h / th), sy1 = y0 + Math.max(Math.floor(ty * h / th) + 1, Math.ceil((ty + 1) * h / th));
    const count = new Map(); let total = 0, opaque = 0;
    for (let y = sy0; y < sy1; y++) for (let x = sx0; x < sx1; x++) {
      total++; const i = (y * img.width + x) * 4;
      if (!img.rgba[i + 3]) continue;
      opaque++; const key = img.rgba.readUIntBE(i, 3);
      const ink = key === 0x1a1a2e;
      count.set(key, (count.get(key) ?? 0) + (ink ? 0.4 : 1));
    }
    if (opaque * 2 < total) continue;
    const key = [...count.entries()].sort((a, b) => b[1] - a[1])[0][0];
    const o = ((oy + ty) * 16 + ox + tx) * 4;
    cell.rgba.writeUIntBE(key, o, 3); cell.rgba[o + 3] = 255;
  }
  return cell;
}
function draftsSection(g) {
  const owl = load("art/src/trinket-alebrije.sprite"), cat = load("art/src/trinket-alebrije-cat.sprite");
  const items = g.candidates.map((c) => ({ c, img: load(`art/options/${c.file}.sprite`) })).filter((i) => i.img);
  const sheet = `<div class="sheet">${items.map(({ c, img }) => `<div class="sh${c.favourite || c.picked ? " fav" : ""}"><img src="${png(img)}" width="96" height="96"><b>${esc(c.letter)}</b></div>`).join("")}</div>`;
  const silhouettes = `<div class="sil">${items.map(({ c, img }) => { const r = reduceToCell(img); const strip3 = strip([owl, cat, r], 2); return `<div class="si"><img src="${png(strip3)}" width="${strip3.width * 4}"><small><b>${esc(c.letter)}</b> owl, cat, this</small></div>`; }).join("")}</div>`;
  const cards = items.map(({ c, img }) => `<figure class="card draft"><figcaption><b>${esc(c.letter)}</b>${c.favourite ? ' <span class="tag chosen">FAVOURITE</span>' : c.picked ? ' <span class="tag chosen">CHOSEN</span>' : ""} ${esc(c.creature)}, ${esc(c.pattern)}: ${esc(c.label)}</figcaption>
<div class="exam"><div class="exam-img"><img src="${png(img)}" width="144" height="144"></div><div class="exam-txt"><b>${esc(c.name)}</b><span>FROM: A PACKAGE</span><p>${esc(c.note)}</p></div></div></figure>`).join("");
  return `<section id="${g.id}"><h2>${esc(g.title)}</h2><p>${esc(g.blurb)}</p><h3>All ${items.length} side by side (2x)</h3>${sheet}<h3>Does the silhouette survive? Each reduced to the in-room size, beside the owl and the cat (4x)</h3>${silhouettes}<h3>On the Examine card (3x)</h3><div class="row">${cards}</div></section>`;
}

// Polished alebrije close-ups (issue 198): the chosen drafts redrawn; each polished close-up on the mock Examine card at 3x with its rough draft beside it.
function polishedSection(g) {
  const items = g.candidates.map((c) => ({ c, img: load(`art/options/${c.file}.sprite`), rough: load(`art/options/${c.rough}.sprite`) })).filter((i) => i.img && i.rough);
  const sheet = `<div class="sheet">${items.map(({ c, img }) => `<div class="sh${c.favourite ? " fav" : ""}"><img src="${png(img)}" width="96" height="96"><b>${esc(c.letter)}</b></div>`).join("")}</div>`;
  const owl = load("art/src/trinket-alebrije.sprite"), cat = load("art/src/trinket-alebrije-cat.sprite");
  const sil = `<div class="sil">${items.map(({ c, img }) => { const r = reduceToCell(img); const s3 = strip([owl, cat, r], 2); return `<div class="si"><img src="${png(s3)}" width="${s3.width * 4}"><small><b>${esc(c.letter)}</b> owl, cat, this</small></div>`; }).join("")}</div>`;
  const cards = items.map(({ c, img, rough }) => `<figure class="card draft"><figcaption><b>${esc(c.letter)}</b>${c.favourite ? ' <span class="tag chosen">FAVOURITE</span>' : ""} ${esc(c.creature)}, ${esc(c.pattern)}: ${esc(c.label)}</figcaption>
<div class="pair"><div class="exam"><div class="exam-img"><img src="${png(img)}" width="144" height="144"></div><div class="exam-txt"><b>${esc(c.name)}</b><span>FROM: A PACKAGE</span><p>${esc(c.note)}</p></div></div>
<div><div class="night"><img src="${png(rough)}" width="144" height="144"></div><small>the rough draft ${esc(c.letter)}, 3x</small></div></div></figure>`).join("");
  return `<section id="${g.id}"><h2>${esc(g.title)}</h2><p>${esc(g.blurb)}</p><h3>All ${items.length} side by side (2x)</h3>${sheet}<h3>Silhouette check at the in-room size, beside the owl and the cat (4x)</h3>${sil}<h3>On the Examine card (3x), with the rough draft beside it</h3><div class="row">${cards}</div></section>`;
}

// Replacement furniture (issue 172): each candidate drawn in the real room in place of the piece, at 1x, and an 8x crop of the piece
// with its neighbours; the first card is the stand now, so the candidates can be judged beside it. The sprite name stays what the game finds.
function furnitureCard(g, c, now) {
  const img = load(c.src ?? `art/options/${c.file}.sprite`);
  if (!img) return "";
  // Issue 192: the props that sit on the piece are drawn (the phone, the pots), the player stands at the task spot (`playerAt`), and a piece
  // whose pose draws over it (the desk, the sofa) gets a second crop with that pose playing.
  const opts = { swap: { [g.piece]: img }, props: true, playerAt: g.playerAt };
  const room = composeMainRoom(opts);
  const crop = cropScale(room, g.crop.x, g.crop.y, g.crop.w, g.crop.h, 8);
  const poseCrops = (g.poses ?? (g.pose ? [g.pose] : [])).map((pose) => ({ pose, crop: cropScale(composeMainRoom({ ...opts, pose }), g.crop.x, g.crop.y, g.crop.w, g.crop.h, 8) }));
  const seen = g.seen ?? "the piece and its neighbours";
  return `<figure class="card furn${c.now ? " cur" : ""}"><figcaption><b>${esc(c.letter)}</b>${badge(c)} ${esc(c.label)}</figcaption>
<div class="shots"><div><img class="big" src="${png(img)}" width="${img.width * 8 > 640 ? img.width * 4 : img.width * 8}"><small>${img.width * 8 > 640 ? "4x" : "8x"}</small></div><div><img class="small" src="${png(img)}" width="${img.width}" height="${img.height}"><small>1x</small></div></div>
<div class="scroll"><img src="${png(crop)}" width="${crop.width}" height="${crop.height}"></div><small>in the room, 8x (${esc(seen)}${g.playerAt ? ", the player at the task spot" : ""})</small>
${poseCrops.map((p) => `<div class="scroll"><img src="${png(p.crop)}" width="${p.crop.width}" height="${p.crop.height}"></div><small>8x with the ${esc(p.pose)} pose playing over it</small>`).join("")}
<div class="scroll"><img src="${png(room)}" width="${room.width}" height="${room.height}"></div><small>the whole room at 1x</small></figure>`;
}
function furnitureSection(g) {
  const all = [{ letter: "NOW", now: true, src: g.current.src, label: g.current.label }, ...g.candidates];
  return `<p>${esc(g.blurb)}</p><div class="row">${all.map((c) => furnitureCard(g, c)).join("")}</div>`;
}

// Colour and pattern swatches (issue 192): the same forms in many colours, small (2x) over the floor so they can be compared quickly.
// A variant's name is its form letter and its number, for example B3. Candidates only, nothing here is in the game.
function swatchSection(g) {
  const forms = g.forms.map((f) => {
    const cells = f.variants.map((v) => {
      const img = load(`art/options/${v.file}.sprite`);
      if (!img) return "";
      const sc = scene(img.width / 16, img.height / 16, [{ img, x: 0, y: 0 }]);
      return `<figure class="sw"><img src="${png(sc)}" width="${sc.width * 2}" height="${sc.height * 2}"><figcaption><b>${esc(v.id)}</b> ${esc(v.label)}</figcaption></figure>`;
    }).join("");
    return `<div class="layout"><h3><b class="L">${esc(f.letter)}</b> ${esc(f.label)}</h3><div class="swgrid">${cells}</div></div>`;
  }).join("\n");
  return `<p>${esc(g.blurb)}</p>${forms}`;
}

// Starting towel (issue 184): three looks. Each is shown as the 12 walking sprites and the 5 poses (4x), standing where the shower puts the
// player (tile 3,2 facing east, issue 177) in the real bath at 1x, and as an 8x crop of the four-direction idle beside the bathrobe.
writeCandidates();
const walkNames = ["down", "up", "left", "right"].flatMap((d) => [`idle-${d}`, `walk-${d}-1`, `walk-${d}-2`]);
const poseNames = ["sit-sofa", "type-desk", "eat-table", "guitar", "read-sofa"];
function strip(imgs, gap = 1) {
  const w = imgs.reduce((a, i) => a + i.width + gap, 0) - gap, h = Math.max(...imgs.map((i) => i.height));
  const rgba = Buffer.alloc(w * h * 4);
  let ox = 0;
  for (const img of imgs) {
    for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) {
      const i = (y * img.width + x) * 4;
      if (img.rgba[i + 3]) img.rgba.copy(rgba, (y * w + ox + x) * 4, i, i + 4);
    }
    ox += img.width + gap;
  }
  return { width: w, height: h, rgba };
}
const bathrobe = (n) => load(`art/src/player-pajamas-robe-${n}.sprite`);
function towelCard(g, c) {
  const f = (n) => load(`art/options/towel/${c.prefix}-${n}.sprite`);
  const idle = ["down", "up", "left", "right"].map((d) => f(`idle-${d}`));
  const walk = walkNames.map(f);
  const poses = poseNames.map(f);
  if ([...idle, ...walk, ...poses].some((i) => !i)) return "";
  const room = composeBath({ figures: [{ img: idle[3], c: 3, r: 2 }] });
  const both = composeBath({ figures: [{ img: idle[3], c: 3, r: 2 }, { img: bathrobe("idle-right"), c: 3, r: 3 }] });
  const crop = cropScale(both, 2 * T, 1 * T, 3 * T, 4 * T, 8);
  const pair = strip([...idle, ...["down", "up", "left", "right"].map((d) => bathrobe(`idle-${d}`))], 2);
  return `<figure class="card towel"><figcaption><b>${esc(c.letter)}</b>${badge(c)} ${esc(c.label)}</figcaption>
<img src="${png(strip(walk, 1))}" width="${strip(walk, 1).width * 4}"><small>the 12 walking frames (idle, step 1, step 2 for down, up, left, right) at 4x</small>
<img src="${png(strip(poses, 2))}" width="${strip(poses, 2).width * 3}"><small>the five poses (sofa, desk, table, guitar, reading) at 3x</small>
<div class="scroll"><img src="${png(pair)}" width="${pair.width * 6}"></div><small>the four idle directions, then the bathrobe's four, at 6x</small>
<div class="scroll"><img src="${png(room)}" width="${room.width}" height="${room.height}"></div><small>the bath at 1x, where the shower leaves you (beside the tub, facing east)</small>
<div class="scroll"><img src="${png(crop)}" width="${crop.width}" height="${crop.height}"></div><small>8x: this look at the tub, the bathrobe on the tile just below it</small></figure>`;
}
function towelSection(g) {
  const robe = bathrobe("idle-right"), now = composeBath({ figures: [{ img: robe, c: 3, r: 2 }] });
  const nowCard = `<figure class="card towel cur"><figcaption><b>NOW</b> The bathrobe, for comparison (the ROBE slot after day 72).</figcaption><div class="scroll"><img src="${png(now)}" width="${now.width}" height="${now.height}"></div><small>the bath at 1x</small><div class="scroll"><img src="${png(cropScale(now, 2 * T, 1 * T, 3 * T, 3 * T, 8))}" width="${3 * T * 8}"></div><small>8x</small></figure>`;
  return `<p>${esc(g.blurb)}</p><div class="row">${nowCard}${g.candidates.map((c) => towelCard(g, c)).join("")}</div>`;
}

// Window ledge (issue 235): the two east windows share two sprites (blinds open, blinds closed), so one ledge drawn into them serves both.
// Each candidate: the open and closed window at 8x, a fresh game (the places start empty) and the likely contents (a trinket, a dried
// arrangement, a low plant) in the real room, as 8x crops of the east wall, and the whole room at 1x. `now` is the window without a ledge.
function sillCard(g, c, now) {
  const prefix = now ? g.now.prefix : c.file;
  const open = load(`art/options/${prefix}-open.sprite`), closed = load(`art/options/${prefix}-closed.sprite`);
  if (!open || !closed) return "";
  const k = g.contents;
  const part = (name) => load(`art/src/${name}.sprite`);
  const pick = (swapOpen, swapClosed, closedBlinds, sill) => composeMainRoom({ swap: closedBlinds ? { "window-blinds-closed": swapClosed } : { "window-blinds-open": swapOpen }, closed: closedBlinds, sill });
  const shot = (room) => { const cr = cropScale(room, g.crop.x, g.crop.y, g.crop.w, g.crop.h, 8); return `<div class="scroll"><img src="${png(cr)}" width="${cr.width}" height="${cr.height}"></div>`; };
  const fresh = pick(open, closed, false, null);
  // Issue 249: a `reference` candidate (Marc's example redrawn) gets no items, and `g.player` adds the player standing at the lower window.
  const rows = [
    ["a fresh game, blinds open (both places start empty)", pick(open, closed, false, null)],
    ["a fresh game, blinds closed", pick(open, closed, true, null)],
    ["a trinket on the lower sill, a dried arrangement on the upper, blinds open", pick(open, closed, false, { lower: part(k.trinket), upper: part(k.dried) })],
    ["a low plant on the lower sill, a trinket on the upper, blinds closed", pick(open, closed, true, { lower: part(k.low), upper: part(k.trinket) })],
    ["the dried arrangement in its vase (16 rows tall) on the lower sill, a low plant on the upper, blinds open", pick(open, closed, false, { lower: part(k.vase), upper: part(k.low) })],
  ];
  if (g.player) rows.push(["the player at the lower window (the tile beside the east wall), a trinket on the lower sill and a dried arrangement on the upper, blinds open, in the game's draw order", { ...composeMainRoom({ swap: { "window-blinds-open": open }, closed: false, sill: { lower: part(k.trinket), upper: part(k.dried) }, playerAt: { c: 17, r: 6, sprite: "player-idle-right" } }) }]);
  return `<figure class="card sill${now ? " cur" : ""}"><figcaption><b>${now ? "NOW" : esc(c.letter)}</b>${!now && c.shipped ? ' <span class="tag shipped">IN THE GAME</span>' : ""}${!now && c.build ? ' <span class="tag chosen">IN THE BUILD, NOT FINAL</span>' : ""} ${esc(now ? g.now.label : c.label)}</figcaption>${!now && c.why ? `<p class="differs"><b>Why:</b> ${esc(c.why)}</p>` : ""}${!now && c.differs ? `<p class="differs">${esc(c.differs)}</p>` : ""}
<div class="shots"><div><img class="big" src="${png(open)}" width="${open.width * 8}" height="${open.height * 8}"><small>blinds open, 8x</small></div><div><img class="big" src="${png(closed)}" width="${closed.width * 8}" height="${closed.height * 8}"><small>blinds closed, 8x</small></div><div><img class="small" src="${png(open)}" width="16" height="32"><small>1x</small></div></div>
${rows.map(([t, room]) => `${shot(room)}<small>${esc(t)}, 8x (the east wall: both windows)</small>`).join("")}
<div class="scroll"><img src="${png(fresh)}" width="${fresh.width}" height="${fresh.height}"></div><small>the whole room at 1x, a fresh game</small>
<div class="scroll"><img src="${png(rows[2][1])}" width="${fresh.width}" height="${fresh.height}"></div><small>the whole room at 1x with a trinket and a dried arrangement on the sills</small></figure>`;
}
// Issue 249: `g.compare` puts every look side by side first, as the east wall crop at 8x (open with items, closed with items) and the whole room at 1x.
function sillCompare(g) {
  const k = g.contents, part = (name) => load(`art/src/${name}.sprite`);
  const all = [{ letter: "NOW", prefix: g.now.prefix }, ...g.candidates.map((c) => ({ letter: c.letter, prefix: c.file }))];
  const shots = all.map((c) => {
    const open = load(`art/options/${c.prefix}-open.sprite`), closed = load(`art/options/${c.prefix}-closed.sprite`);
    const a = composeMainRoom({ swap: { "window-blinds-open": open }, sill: { lower: part(k.trinket), upper: part(k.dried) } });
    const b = composeMainRoom({ swap: { "window-blinds-closed": closed }, closed: true, sill: { lower: part(k.low), upper: part(k.trinket) } });
    const crop = (r) => { const cr = cropScale(r, g.crop.x, g.crop.y, g.crop.w, g.crop.h, 8); return `<img src="${png(cr)}" width="${cr.width}" height="${cr.height}">`; };
    return { letter: c.letter, open: crop(a), closed: crop(b), room: `<img src="${png(a)}" width="${a.width}" height="${a.height}">` };
  });
  const strip = (key, title) => `<h3>${title}</h3><div class="cmp">${shots.map((x) => `<figure><figcaption><b>${esc(x.letter)}</b></figcaption>${x[key]}</figure>`).join("")}</div>`;
  return strip("open", "Side by side at 8x, blinds open, a trinket low and a dried arrangement high") + strip("closed", "Side by side at 8x, blinds closed, a low plant low and a trinket high") + strip("room", "Side by side, the whole room at 1x (blinds open, a trinket and a dried arrangement)");
}
function sillSection(g) {
  return `<p>${esc(g.blurb)}</p>${g.compare ? sillCompare(g) : ""}<div class="row">${sillCard(g, null, true)}${g.candidates.map((c) => sillCard(g, c, false)).join("")}</div>`;
}

const bodies = config.groups.map((g) => {
  if (g.kind === "sill") return sillSection(g);
  if (g.kind === "towel") return towelSection(g);
  if (g.kind === "furniture") return furnitureSection(g);
  if (g.kind === "swatches") return swatchSection(g);
  if (g.kind === "rugs") return rugSection(g);
  if (g.kind === "alebrije") return alebrijeSection(g);
  if (g.kind === "alebrije-drafts") return draftsSection(g);
  if (g.kind === "alebrije-polished") return polishedSection(g);
  const current = g.current.map((c) => {
    const img = load(c.src);
    return img ? `<figure class="card cur"><figcaption>${esc(c.label)}</figcaption><div class="shots"><div><img class="big" src="${png(img)}" width="128" height="128"><small>8x</small></div><div><img class="small" src="${png(img)}" width="16" height="16"><small>1x</small></div></div></figure>` : "";
  }).join("");
  return `<p>${esc(g.blurb)}</p><div class="row">${current}</div><div class="row">${g.candidates.map((c) => card(g, c)).join("")}</div>`;
});

// Fold (issue 197): open groups first and expanded; decided and shipped groups into 'Gone through', one <details> each.
const stateOf = (g) => (g.state === "decided" || g.state === "shipped" ? g.state : "open");
const countOf = (g) => g.layouts ? g.layouts.filter((l) => !l.out).reduce((n, l) => n + l.designs.length, 0) : g.forms ? g.forms.reduce((n, f) => n + f.variants.length, 0) : g.candidates.length;
const items = config.groups.map((g, i) => ({ g, body: bodies[i], state: stateOf(g), count: countOf(g) }));
const openItems = items.filter((x) => x.state === "open"), doneItems = items.filter((x) => x.state !== "open");
const anchor = (g) => `g-${g.id}`;
const openSections = openItems.map(({ g, body }) => `<section id="${anchor(g)}"><h2>${esc(g.title)}</h2>${body}</section>`).join("\n");
const doneSections = doneItems.map(({ g, body, state, count }) => `<details id="${anchor(g)}" class="gone"><summary><span class="t">${esc(g.title)}</span> <span class="tag ${state}">${state === "shipped" ? "SHIPPED" : "DECIDED"}</span> <span class="p">${esc(g.picked ?? "")}</span> <span class="n">${count} candidate${count === 1 ? "" : "s"}</span></summary>${body}</details>`).join("\n");
const toc = `<nav><b>On this page</b><ul>${openItems.map(({ g }) => `<li><a href="#${anchor(g)}">${esc(g.title)}</a> (open)</li>`).join("")}${doneItems.length ? `<li><a href="#gone">Gone through</a> (${doneItems.length} groups, folded)</li>` : ""}</ul></nav>`;
const sections = `${openItems.length ? openSections : "<p>Nothing is waiting for a pick right now.</p>"}
${doneItems.length ? `<section id="gone"><h2>Gone through</h2><p>Decided or shipped. Each line unfolds to every candidate, the ones that were not picked too.</p>${doneSections}</section>` : ""}`;

if (errors.length) { console.error(errors.join("\n")); process.exit(1); }

const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(config.title)}</title>
<style>
body{margin:0;padding:24px 16px;background:#1a1a2e;color:#edf2f4;font:15px/1.45 system-ui,sans-serif}
main{max-width:1100px;margin:0 auto}h1{font-size:22px}h2{margin-top:40px;border-bottom:1px solid #3b3e5c;padding-bottom:4px}
p{color:#a9adc9;max-width:70ch}.row{display:flex;flex-wrap:wrap;gap:16px;margin:16px 0}
.card{margin:0;background:#2b2d42;border-radius:8px;padding:12px;width:300px}.card.cur{border:1px dashed #a9adc9}
figcaption{margin-bottom:8px;min-height:3em}figcaption b{display:inline-block;background:#f08a4b;color:#1a1a2e;border-radius:4px;padding:0 7px;margin-right:4px}
.shots{display:flex;gap:16px;align-items:flex-end}.shots>div{display:flex;flex-direction:column;gap:2px}
img{image-rendering:pixelated;display:block}.big,.small{background:repeating-conic-gradient(#242538 0 25%,#2b2d42 0 50%) 0 0/16px 16px}
.card.furn{width:auto;max-width:100%}.card.furn img{margin-top:6px}.card.rug{width:auto;max-width:100%}.card.shipped{border:2px solid #5fae6b}.tag{background:#5fae6b;color:#1a1a2e;border-radius:4px;padding:0 6px;font-size:12px;font-weight:700}.card.rug img{margin-top:8px}.scroll{overflow-x:auto;max-width:100%}.layout{margin:24px 0;padding:12px;border:1px solid #3b3e5c;border-radius:8px}.layout h3{margin:0 0 6px}.L{background:#f2a7c0;color:#1a1a2e;border-radius:4px;padding:0 8px;margin-right:6px}.layout ul{color:#a9adc9;margin:6px 0;padding-left:20px;max-width:90ch}
.cmp{display:flex;gap:16px;overflow-x:auto;padding-bottom:8px;align-items:flex-start}.cmp figure{margin:0;flex:none;background:#2b2d42;border-radius:8px;padding:8px}.cmp figcaption{min-height:0;margin-bottom:6px}.cmp img{margin:0}.card.sill{width:auto;max-width:100%}.card.sill .differs{margin:0 0 6px;font-size:12px;color:#f7d154;max-width:56ch}.card.sill img{margin-top:6px}.card.towel{width:auto;max-width:100%}.card.towel img{margin-top:8px}.small{background-size:2px 2px}.card.alebrije{width:auto;max-width:100%}.pair{display:flex;gap:16px;align-items:flex-end;flex-wrap:wrap}.night{background:#2b2d42;border:2px solid #1a1a2e;display:inline-block;padding:0}.night.sm{background:#b5835a}.card.alebrije img{margin-top:6px}.exam{display:flex;gap:12px;margin-top:10px;background:#edf2f4;color:#1a1a2e;border:2px solid #1a1a2e;padding:8px;max-width:520px}.exam-img{background:#2b2d42;border:2px solid #1a1a2e}.exam-txt{display:flex;flex-direction:column;gap:6px;font:12px/1.5 ui-monospace,monospace}.exam-txt span{color:#6b6f94}.exam-txt p{margin:0;color:#1a1a2e;max-width:22ch}.scene{margin-top:12px;max-width:100%;height:auto}small{color:#a9adc9;font-size:12px}.sheet{display:flex;flex-wrap:wrap;gap:4px;background:#2b2d42;padding:6px;border-radius:8px}.sh{position:relative}.sh.fav{outline:3px solid #5fae6b}.sh b,.si b{background:#f08a4b;color:#1a1a2e;border-radius:4px;padding:0 5px;font-size:12px}.sh b{position:absolute;left:2px;top:2px}.sil{display:flex;flex-wrap:wrap;gap:10px}.si{background:#b5835a;border-radius:6px;padding:6px}.card.draft{width:auto;max-width:100%}.card.draft figcaption{max-width:520px}wgrid{display:flex;flex-wrap:wrap;gap:10px}.sw{margin:0;width:192px}.sw figcaption{min-height:2.6em;margin:2px 0 0;font-size:12px}.sw img{border-radius:3px}
nav{background:#2b2d42;border-radius:8px;padding:8px 16px;margin:16px 0;max-width:70ch}nav ul{margin:4px 0 0;padding-left:20px}a{color:#f2a7c0}
details.gone{border:1px solid #3b3e5c;border-radius:8px;margin:8px 0;padding:0 12px;background:#202238}details.gone[open]{padding-bottom:12px}
summary{cursor:pointer;padding:10px 0;display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline}summary .t{font-weight:700}summary .p{color:#a9adc9;flex:1 1 30ch}summary .n{color:#a9adc9;font-size:13px}
.tag.chosen,.tag.decided{background:#f2a7c0}.tag.shipped{background:#5fae6b}
.card>img{max-width:100%;height:auto}
</style><main><h1>${esc(config.title)}</h1>
<p>Candidates to pick from when a group is open; a badge says which ones are already in the game (IN THE GAME) or were picked (CHOSEN). Each is shown large (8x) on a checkerboard, at its real size (1x), and in a small scene. For outfits only the standing-facing-down frame is drawn so far. Tell the planner the letters you like, for example "bag D, casual B, out A, pajamas C".</p>
${toc}
${sections}</main>`;

const outDir = process.env.OPTIONS_OUT ? resolve(process.env.OPTIONS_OUT) : join(root, "dist-options");
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "index.html"), html);
console.log(`wrote ${process.env.OPTIONS_OUT ? join(outDir, "index.html") : "dist-options/index.html"}`);
