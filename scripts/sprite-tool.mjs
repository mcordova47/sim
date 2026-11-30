// Sprite converter and checker (issue 241, stage 1 of docs/pixel-art-tool-research.md).
// .sprite <-> indexed PNG, a palette-lock check, and palette files (.ase, .gpl, a swatch strip PNG) for editors. Dev tooling only: nothing here
// is imported by the game. Run through `npm run tools -- sprite <command>`.
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from "node:fs";
import { inflateSync, deflateSync } from "node:zlib";
import { join, basename, resolve } from "node:path";
import { root, parseSprite, encodePng, rasterize, colors, paletteData, TILE, TRANSPARENT } from "./sprite-lib.mjs";
import { HEADER_MARK } from "./outfits.mjs";

export const srcDir = join(root, "art", "src");
export const editDir = join(root, "art", "edit");
export const gplPath = join(root, "art", "palette.gpl");
export const asePath = join(root, "art", "palette.ase");
export const stripPath = join(root, "art", "palette-strip.png");
export const stripTxtPath = join(root, "art", "palette-strip.txt");

// PNG files, with a plain message for a path that does not exist.
const readPng = (path) => {
  const full = resolve(path);
  if (!existsSync(full)) throw new Error(`no such file: ${path}`);
  return readFileSync(full);
};

const hex = (rgb) => "#" + rgb.map((v) => v.toString(16).padStart(2, "0")).join("");
const keyByHex = new Map([...colors].map(([k, rgb]) => [hex(rgb), k]));
const keys = [...colors.keys()];

// --- Sprite text -----------------------------------------------------------

export const isGenerated = (text) =>
  text.split(/\r?\n/).some((l) => l.startsWith("#") && l.includes(HEADER_MARK));

// The comment lines a sprite file carries before its "size:" line.
export const leadingComments = (text) => {
  const out = [];
  for (const l of text.split(/\r?\n/)) {
    if (!l.startsWith("#")) break;
    out.push(l);
  }
  return out;
};

export const serializeSprite = ({ width, height, rows }, comments = []) =>
  [...comments, `size: ${width}x${height}`, ...rows].join("\n") + "\n";

// --- PNG decoding (8-bit grey, grey+alpha, RGB, RGBA; 1/2/4/8-bit palette; not interlaced) -------------------

export function decodePng(buf) {
  if (buf.length < 8 || buf.readUInt32BE(0) !== 0x89504e47) throw new Error("not a PNG file");
  let pos = 8, ihdr = null, plte = null, trns = null;
  const idat = [];
  while (pos + 8 <= buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString("ascii", pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === "IHDR") ihdr = data;
    else if (type === "PLTE") plte = data;
    else if (type === "tRNS") trns = data;
    else if (type === "IDAT") idat.push(data);
    else if (type === "IEND") break;
    pos += 12 + len;
  }
  if (!ihdr) throw new Error("PNG has no header");
  const width = ihdr.readUInt32BE(0), height = ihdr.readUInt32BE(4);
  const depth = ihdr[8], ctype = ihdr[9];
  if (ihdr[12] !== 0) throw new Error("interlaced PNGs are not supported; export without interlacing");
  const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[ctype];
  if (!channels) throw new Error(`unsupported PNG colour type ${ctype}`);
  if (depth === 16) throw new Error("16-bit PNGs are not supported; export as 8-bit");
  if (depth !== 8 && ctype !== 3) throw new Error(`unsupported bit depth ${depth}`);
  const bpp = Math.max(1, (channels * depth) / 8);
  const stride = Math.ceil((width * channels * depth) / 8);
  const raw = inflateSync(Buffer.concat(idat));
  const px = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const f = raw[y * (stride + 1)];
    const src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? px[y * stride + i - bpp] : 0;
      const b = y ? px[(y - 1) * stride + i] : 0;
      const c = y && i >= bpp ? px[(y - 1) * stride + i - bpp] : 0;
      let v = src[i];
      if (f === 1) v += a;
      else if (f === 2) v += b;
      else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) {
        const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      } else if (f !== 0) throw new Error(`bad PNG filter ${f}`);
      px[y * stride + i] = v & 255;
    }
  }
  const rgba = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const o = (y * width + x) * 4, r = y * stride;
      let rgb, a = 255;
      if (ctype === 3) {
        const bit = x * depth, idx = (px[r + (bit >> 3)] >> (8 - depth - (bit & 7))) & ((1 << depth) - 1);
        if (!plte || idx * 3 + 2 >= plte.length) throw new Error("PNG pixel refers to a missing palette entry");
        rgb = [plte[idx * 3], plte[idx * 3 + 1], plte[idx * 3 + 2]];
        if (trns && idx < trns.length) a = trns[idx];
      } else if (ctype === 0) rgb = [px[r + x], px[r + x], px[r + x]];
      else if (ctype === 4) { rgb = [px[r + x * 2], px[r + x * 2], px[r + x * 2]]; a = px[r + x * 2 + 1]; }
      else if (ctype === 2) rgb = [px[r + x * 3], px[r + x * 3 + 1], px[r + x * 3 + 2]];
      else { rgb = [px[r + x * 4], px[r + x * 4 + 1], px[r + x * 4 + 2]]; a = px[r + x * 4 + 3]; }
      rgba.set([...rgb, a], o);
    }
  }
  return { width, height, rgba };
}

// --- Indexed PNG encoding: palette entry 0 is transparent, 1..22 are the game's colours in palette.json order ---

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
};

export function encodeIndexedPng({ width, height, rows }) {
  const index = new Map([[TRANSPARENT, 0], ...keys.map((k, i) => [k, i + 1])]);
  const raw = Buffer.alloc((width + 1) * height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) raw[y * (width + 1) + 1 + x] = index.get(rows[y][x]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr.set([8, 3, 0, 0, 0], 8); // 8-bit, indexed
  const plte = Buffer.from([0, 0, 0, ...keys.flatMap((k) => colors.get(k))]);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr), chunk("PLTE", plte), chunk("tRNS", Buffer.from([0])),
    chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0)),
  ]);
}

// --- Checking pixels --------------------------------------------------------

// Turns decoded pixels into palette keys and lists every problem with its position (1-based column and row,
// as the .sprite file counts them). `expect` is an optional {width, height} the image must match.
export function pixelsToRows({ width, height, rgba }, name, expect) {
  const problems = [];
  const isIcon = name.startsWith("icon-");
  if (expect && (expect.width !== width || expect.height !== height)) {
    problems.push(`wrong size: ${width}x${height}, the sprite is ${expect.width}x${expect.height}`);
  } else if (!isIcon && (width % TILE || height % TILE)) {
    problems.push(`wrong size: ${width}x${height} is not a multiple of the ${TILE}px tile`);
  }
  const rows = [];
  for (let y = 0; y < height; y++) {
    let row = "";
    for (let x = 0; x < width; x++) {
      const o = (y * width + x) * 4, a = rgba[o + 3];
      const h = hex([rgba[o], rgba[o + 1], rgba[o + 2]]);
      if (a === 0) row += TRANSPARENT;
      else if (a !== 255) { row += "?"; problems.push(`col ${x + 1}, row ${y + 1}: semi-transparent (alpha ${a}, ${h})`); }
      else if (keyByHex.has(h)) row += keyByHex.get(h);
      else { row += "?"; problems.push(`col ${x + 1}, row ${y + 1}: off-palette ${h}${nearest(rgba, o)}`); }
    }
    rows.push(row);
  }
  return { width, height, rows, problems };
}

function nearest(rgba, o) {
  let best = null, bd = Infinity;
  for (const [k, rgb] of colors) {
    const d = rgb.reduce((s, v, i) => s + (v - rgba[o + i]) ** 2, 0);
    if (d < bd) { bd = d; best = k; }
  }
  return ` (nearest: ${paletteData.colors[best].name} ${paletteData.colors[best].hex})`;
}

// --- Palette file -----------------------------------------------------------

export function gplText() {
  const lines = ["GIMP Palette", "Name: Simagotchi", "Columns: 11", "# Generated by `npm run tools -- sprite palette` from art/palette.json. Do not edit by hand."];
  for (const k of keys) {
    const rgb = colors.get(k);
    lines.push(`${rgb.map((v) => String(v).padStart(3)).join(" ")}\t${paletteData.colors[k].name}`);
  }
  return lines.join("\n") + "\n";
}

// --- Commands ---------------------------------------------------------------

const spriteFile = (name) => join(srcDir, `${name}.sprite`);
const nameOf = (arg) => basename(arg).replace(/\.(sprite|png)$/, "");
const allNames = () => readdirSync(srcDir).filter((f) => f.endsWith(".sprite")).map((f) => f.replace(/\.sprite$/, "")).sort();

const lev = (a, b) => {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
};

// Close matches for a name that is not a sprite: names containing it (or contained in it), then the nearest by edit distance.
export function suggest(name, names, max = 6) {
  const sub = names.filter((n) => n.includes(name) || name.includes(n));
  const near = names.filter((n) => !sub.includes(n) && lev(name, n) <= Math.max(2, Math.floor(name.length / 3)))
    .sort((a, b) => lev(name, a) - lev(name, b));
  return [...sub, ...near].slice(0, max);
}

export const unknownMessage = (name, names = allNames()) => {
  const close = suggest(name, names);
  return `no sprite called ${name} in art/src.${close.length ? ` Did you mean: ${close.join(", ")}?` : ""} List names with: npm run tools -- sprite list [part of a name]`;
};

export function listNames(filter, names = allNames()) {
  return filter ? names.filter((n) => n.includes(filter)) : names;
}

function cmdList(filter) {
  const found = listNames(filter);
  for (const n of found) console.log(n);
  console.log(`${found.length} sprite(s)${filter ? ` containing "${filter}"` : ""}.`);
  return found.length ? 0 : 1;
}

function show(problems, limit = 30) {
  for (const p of problems.slice(0, limit)) console.log(`    ${p}`);
  if (problems.length > limit) console.log(`    ...and ${problems.length - limit} more`);
}

// Checks one .sprite (by name) or one PNG (by path). Returns the number of problems.
export function checkOne(arg, log = console.log) {
  if (/\.png$/i.test(arg)) {
    const name = nameOf(arg);
    const sprite = existsSync(spriteFile(name)) ? parseSprite(`${name}.sprite`, readFileSync(spriteFile(name), "utf8")) : null;
    const { problems } = pixelsToRows(decodePng(readPng(arg)), name, sprite && !sprite.errors.length ? sprite : null);
    log(problems.length ? `${arg}: ${problems.length} problem(s)` : `${arg}: ok (${name})`);
    if (problems.length) show(problems);
    return problems.length;
  }
  const name = nameOf(arg);
  const file = spriteFile(name);
  if (!existsSync(file)) { log(unknownMessage(name)); return 1; }
  const errors = parseSprite(`${name}.sprite`, readFileSync(file, "utf8")).errors;
  if (errors.length) { log(`${name}: ${errors.length} problem(s)`); show(errors); }
  return errors.length;
}

function cmdCheck(target) {
  if (!target) throw new Error("usage: sprite check <name | file.png | all>");
  if (target !== "all") return checkOne(target) ? 1 : (/\.png$/i.test(target) ? 0 : (console.log(`${target}: ok`), 0));
  const names = allNames();
  let bad = 0;
  for (const n of names) bad += checkOne(n) ? 1 : 0;
  const generated = names.filter((n) => isGenerated(readFileSync(spriteFile(n), "utf8"))).length;
  console.log(`${names.length} sprites checked, ${bad} with problems (${generated} generated, read-only).`);
  return bad ? 1 : 0;
}

function cmdToPng(name, out) {
  if (!name) throw new Error("usage: sprite to-png <name> [out.png]");
  name = nameOf(name);
  if (!existsSync(spriteFile(name))) throw new Error(unknownMessage(name));
  const text = readFileSync(spriteFile(name), "utf8");
  const parsed = parseSprite(`${name}.sprite`, text);
  if (parsed.errors.length) { show(parsed.errors); throw new Error(`${name} has problems; fix them first`); }
  if (!out) { mkdirSync(editDir, { recursive: true }); out = join(editDir, `${name}.png`); }
  writeFileSync(resolve(out), encodeIndexedPng(parsed));
  console.log(`wrote ${out} (${parsed.width}x${parsed.height}, indexed, ${keys.length} colours + transparent)`);
  if (isGenerated(text)) console.log("note: this sprite is GENERATED (art/outfits.json); from-png will refuse to write it back.");
  return 0;
}

function cmdFromPng(png, name, { dryRun = false, isNew = false } = {}) {
  if (!png) throw new Error("usage: sprite from-png <file.png> [name]");
  readPng(png); // fail early, plainly, if the file is missing
  name = name ? nameOf(name) : nameOf(png);
  const file = spriteFile(name);
  const existing = existsSync(file) ? readFileSync(file, "utf8") : null;
  if (existing && isGenerated(existing)) throw new Error(`${name} is GENERATED (see art/outfits.json); change the data and run npm run sprites instead. Nothing written.`);
  if (!existing && !isNew) {
    const c = suggest(name, allNames());
    console.log(`no sprite called ${name} in art/src, so nothing was written.${c.length ? ` Did you mean: ${c.join(", ")}?` : ""}`);
    console.log(`To create ${name} as a new sprite, add --new: npm run tools -- sprite from-png ${png} ${name} --new`);
    return 1;
  }
  const old = existing ? parseSprite(`${name}.sprite`, existing) : null;
  const result = pixelsToRows(decodePng(readPng(png)), name, old && !old.errors.length ? old : null);
  if (result.problems.length) {
    console.log(`${png}: ${result.problems.length} problem(s), nothing written`);
    show(result.problems);
    return 1;
  }
  const parsed = parseSprite(`${name}.sprite`, serializeSprite(result));
  if (parsed.errors.length) { show(parsed.errors); console.log("nothing written"); return 1; }
  const text = serializeSprite(result, existing ? leadingComments(existing) : []);
  if (dryRun) return 0;
  if (existing === text) console.log(`${name}: no change`);
  else {
    writeFileSync(file, text);
    console.log(`${existing ? "updated" : "created"} art/src/${name}.sprite${existing ? " (kept its # comment lines)" : ""}. Run npm run sprites to render it.`);
  }
  return 0;
}

// Adobe Swatch Exchange (what Affinity imports): "ASEF", version 1.0, a block count, then one colour entry per
// colour: block type 0x0001, block length, name (u16 length in UTF-16 units including the null, UTF-16BE, null),
// model "RGB ", three big-endian float32 in 0..1, colour type u16 (0 = global).
export function aseBytes() {
  const blocks = keys.map((k) => {
    const name = paletteData.colors[k].name;
    const nameBytes = Buffer.alloc((name.length + 1) * 2);
    for (let i = 0; i < name.length; i++) nameBytes.writeUInt16BE(name.charCodeAt(i), i * 2);
    const body = Buffer.alloc(2 + nameBytes.length + 4 + 12 + 2);
    let o = body.writeUInt16BE(name.length + 1, 0);
    o += nameBytes.copy(body, o);
    o += body.write("RGB ", o, "ascii");
    for (const v of colors.get(k)) o = body.writeFloatBE(v / 255, o);
    body.writeUInt16BE(0, o);
    const head = Buffer.alloc(6);
    head.writeUInt16BE(0x0001, 0);
    head.writeUInt32BE(body.length, 2);
    return Buffer.concat([head, body]);
  });
  const file = Buffer.alloc(12);
  file.write("ASEF", 0, "ascii");
  file.writeUInt16BE(1, 4);
  file.writeUInt16BE(0, 6);
  file.writeUInt32BE(blocks.length, 8);
  return Buffer.concat([file, ...blocks]);
}

// A swatch picture to eyedrop from: 11 columns, one 16x16 square per colour in palette order, no text.
const STRIP_COLS = 11, SWATCH = 16;
export function stripPng() {
  const rowsN = Math.ceil(keys.length / STRIP_COLS), width = STRIP_COLS * SWATCH, height = rowsN * SWATCH;
  const rgba = Buffer.alloc(width * height * 4);
  keys.forEach((k, i) => {
    const x0 = (i % STRIP_COLS) * SWATCH, y0 = Math.floor(i / STRIP_COLS) * SWATCH;
    for (let y = 0; y < SWATCH; y++) for (let x = 0; x < SWATCH; x++) rgba.set([...colors.get(k), 255], ((y0 + y) * width + x0 + x) * 4);
  });
  return encodePng({ width, height, rgba });
}

export function stripText() {
  const lines = [`Order of the squares in art/palette-strip.png: left to right, top to bottom, ${STRIP_COLS} per row, each ${SWATCH}x${SWATCH} px. Generated by \`npm run tools -- sprite palette\`.`, ""];
  keys.forEach((k, i) => lines.push(`${String(i + 1).padStart(2)}. row ${Math.floor(i / STRIP_COLS) + 1}, column ${(i % STRIP_COLS) + 1}: ${paletteData.colors[k].name} ${paletteData.colors[k].hex} (key ${k})`));
  return lines.join("\n") + "\n";
}

function cmdPalette(check) {
  const outputs = [[gplPath, gplText()], [asePath, aseBytes()], [stripPath, stripPng()], [stripTxtPath, stripText()]];
  const rel = (p) => p.slice(root.length + 1);
  if (check) {
    const stale = outputs.filter(([p, d]) => !existsSync(p) || !readFileSync(p).equals(Buffer.from(d)));
    console.log(stale.length ? `out of date: ${stale.map(([p]) => rel(p)).join(", ")}; run npm run tools -- sprite palette` : "art/palette.gpl, palette.ase, palette-strip.png and palette-strip.txt are up to date");
    return stale.length ? 1 : 0;
  }
  for (const [p, d] of outputs) { writeFileSync(p, d); console.log(`wrote ${rel(p)}`); }
  return 0;
}

const HELP = `Sprite converter and checker. npm run tools -- sprite <command>

  list [part of a name]           print sprite names (all, or those containing the text)
  check <name|file.png|all>       check a sprite (palette, size) or a PNG you edited (off-palette, semi-transparent, wrong size, with positions)
  to-png <name> [out.png]         write art/edit/<name>.png, an indexed PNG with the game's 22 colours (plus transparent)
  from-png <file.png> [name] [--new]  write the PNG back into art/src/<name>.sprite, keeping its # comment lines (name defaults to the file name; --new to create a sprite that does not exist yet)
  palette [--check]               write the palette files for image editors: art/palette.ase (Affinity), art/palette.gpl, art/palette-strip.png (+ .txt)

Example, from the repo folder:
  npm run tools -- sprite list bin          (find the name: prints bin and others containing "bin")
  npm run tools -- sprite to-png bin        (writes art/edit/bin.png; open it in your editor, draw, export, save over it)
  npm run tools -- sprite from-png art/edit/bin.png   (checks it, then writes art/src/bin.sprite)`;

export function main(argv) {
  const [cmd, ...rest] = argv;
  try {
    if (cmd === "list") return cmdList(rest[0]);
    if (cmd === "check") return cmdCheck(rest[0]);
    if (cmd === "to-png") return cmdToPng(rest[0], rest[1]);
    if (cmd === "from-png") { const a = rest.filter((x) => x !== "--new"); return cmdFromPng(a[0], a[1], { isNew: rest.includes("--new") }); }
    if (cmd === "palette") return cmdPalette(rest.includes("--check"));
    console.log(HELP);
    return cmd && cmd !== "help" ? 1 : 0;
  } catch (e) {
    console.error(e.message);
    return 1;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(main(process.argv.slice(2)));
