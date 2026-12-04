// Sprite editor server (issue 242, stage 2 of docs/pixel-art-tool-research.md). A small local server for the dev-only sprite editor page:
//
//   npm run tools -- sprite-editor                 serve the editor on 127.0.0.1 and open the browser
//   npm run tools -- sprite-editor --no-open       same, without opening a browser
//   npm run tools -- sprite-editor --root <dir>    serve another checkout (the tests use copies)
//
// Safety, in short: it listens on 127.0.0.1 only; every write needs this run's token (which only the page it serves carries) and a same-site
// Origin; it writes only art/src/<kebab-name>.sprite (the name is checked, the resolved path must sit inside art/src, symlinks included) and the
// matching public/sprites/<name>.png; GENERATED sprites are refused (change art/outfits.json instead); the text must pass the same checks as
// `npm run sprites`; it never commits and never pushes. The page and its script exist only here: vite.config.ts and the build know nothing of them.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { buildSync } from 'esbuild';
import { parseSprite, rasterize, encodePng } from './sprite-lib.mjs';
import { serializeSprite, isGenerated } from './sprite-tool.mjs';
import { HEADER_MARK } from './outfits.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const MAX_BODY = 200000;
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const CSP = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; form-action 'none'; base-uri 'none'";
const POINTER = 'art/outfits.json';

const tokenOk = (given, token) => {
  if (typeof given !== 'string') return false;
  const a = Buffer.from(given);
  const b = Buffer.from(token);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

/** The path of a sprite inside art/src, or null when the name is not a plain kebab-case name or the path would leave art/src. */
export function spritePath(root, name) {
  if (typeof name !== 'string' || name.length > 80 || !NAME.test(name)) return null;
  const dir = path.resolve(root, 'art', 'src');
  const file = path.resolve(dir, `${name}.sprite`);
  if (path.dirname(file) !== dir) return null;
  // A symlink in art/src must not carry a write somewhere else.
  try {
    const real = fs.realpathSync(file);
    if (path.dirname(real) !== fs.realpathSync(dir)) return null;
  } catch { /* the file does not exist yet: fine */ }
  return file;
}

// The page's script, bundled once per server run from the editor's TypeScript and the game's pixel module (esbuild comes with vite).
let bundled = null;
function clientJs() {
  if (!bundled) {
    const r = buildSync({
      entryPoints: [path.join(here, '..', 'art', 'tools', 'sprite-editor', 'client.ts')],
      bundle: true, write: false, format: 'iife', target: 'es2020', minify: false, logLevel: 'silent',
    });
    bundled = r.outputFiles[0].text;
  }
  return bundled;
}
const pageHtml = (token) =>
  fs.readFileSync(path.join(here, '..', 'art', 'tools', 'sprite-editor', 'index.html'), 'utf8').replace('__TOKEN__', token);

// The refusals and the work as a function from one request to one response, so tests can call it without a socket.
export function createApp({ root, token, port }) {
  const hosts = new Set([`127.0.0.1:${port}`, `localhost:${port}`]);
  const json = (status, obj) => ({ status, type: 'application/json; charset=utf-8', body: JSON.stringify(obj) });
  const refuse = (status, message) => json(status, { ok: false, message });
  const srcDir = path.join(root, 'art', 'src');
  const outDir = path.join(root, 'public', 'sprites');

  function list() {
    const names = fs.readdirSync(srcDir).filter((f) => f.endsWith('.sprite')).map((f) => f.slice(0, -7)).sort();
    const generated = names.filter((n) => {
      try { return isGenerated(fs.readFileSync(path.join(srcDir, `${n}.sprite`), 'utf8')); } catch { return false; }
    });
    return json(200, { ok: true, names, generated });
  }

  function open(name) {
    const file = spritePath(root, name);
    if (!file) return refuse(400, 'That is not a sprite name (lowercase letters, digits and single hyphens).');
    if (!fs.existsSync(file)) return refuse(404, `There is no sprite called ${name} in art/src.`);
    const text = fs.readFileSync(file, 'utf8');
    return json(200, { ok: true, name, text, generated: isGenerated(text), pointer: POINTER });
  }

  function save(body) {
    const { name, text } = body;
    const file = spritePath(root, name);
    if (!file) return refuse(400, 'That is not a sprite name inside art/src (lowercase letters, digits and single hyphens), so nothing was saved.');
    if (typeof text !== 'string' || text.length > MAX_BODY - 1000) return refuse(400, 'There is no sprite text to save, so nothing was saved.');
    if (text.includes(HEADER_MARK)) return refuse(409, `That text claims to be a generated sprite, so nothing was saved. Generated sprites come from ${POINTER}.`);
    const exists = fs.existsSync(file);
    if (exists && isGenerated(fs.readFileSync(file, 'utf8'))) {
      return refuse(409, `${name} is a GENERATED sprite, so nothing was saved. Change ${POINTER} and run npm run sprites instead.`);
    }
    if (body.create === true && exists) return refuse(409, `There is already a sprite called ${name}, so nothing was saved. Pick another name or open that one.`);
    if (body.create !== true && !exists) return refuse(404, `There is no sprite called ${name} to save over, so nothing was saved.`);
    const parsed = parseSprite(`${name}.sprite`, text);
    if (parsed.errors.length) return refuse(422, `${parsed.errors[0]} (${parsed.errors.length} problem${parsed.errors.length === 1 ? '' : 's'}), so nothing was saved.`);
    if (!(parsed.width >= 1 && parsed.height >= 1)) return refuse(422, `${name}: the size must be at least 1 x 1, so nothing was saved.`);
    const comments = text.split(/\r?\n/).filter((l) => l.startsWith('#'));
    const out = serializeSprite(parsed, comments);
    // Render first (it cannot fail on text that parsed), then write both files.
    const png = encodePng(rasterize(parsed));
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(file, out);
    fs.writeFileSync(path.join(outDir, `${name}.png`), png);
    return json(200, { ok: true, name, created: !exists, png: `public/sprites/${name}.png`, message: `Saved art/src/${name}.sprite and re-rendered public/sprites/${name}.png. Nothing was committed.` });
  }

  // req: { method, url, headers, body (string) } -> { status, type, body }
  function handle(req) {
    const host = String(req.headers.host || '').toLowerCase();
    if (!hosts.has(host)) return { status: 403, type: 'text/plain; charset=utf-8', body: 'This server only answers on 127.0.0.1.' };
    const url = new URL(req.url, 'http://127.0.0.1');
    const p = url.pathname;
    if (req.method === 'POST') {
      const origin = req.headers.origin;
      if (origin && origin !== `http://${host}`) return refuse(403, 'That request came from another site, so nothing was changed.');
      if (!tokenOk(req.headers['x-sprite-token'], token)) return refuse(403, 'This page is not allowed to save (its key is missing or from an older run). Reload the page and try again.');
      if (p !== '/api/save') return refuse(404, 'There is nothing here.');
      if (!String(req.headers['content-type'] || '').startsWith('application/json')) return refuse(400, 'That request was not understood, so nothing was saved.');
      let body;
      try { body = JSON.parse(req.body || ''); } catch { return refuse(400, 'That request was not understood, so nothing was saved.'); }
      if (!body || typeof body !== 'object' || Array.isArray(body)) return refuse(400, 'That request was not understood, so nothing was saved.');
      return save(body);
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return { status: 405, type: 'text/plain; charset=utf-8', body: 'Not allowed.' };
    if (p === '/') return { status: 200, type: 'text/html; charset=utf-8', body: pageHtml(token) };
    if (p === '/client.js') return { status: 200, type: 'text/javascript; charset=utf-8', body: clientJs() };
    if (p === '/api/sprites') return list();
    if (p === '/api/sprite') return open(url.searchParams.get('name'));
    return { status: 404, type: 'text/plain; charset=utf-8', body: 'There is no such page.' };
  }
  return { handle };
}

export function startServer({ root, port = 0, open = false, log = console.log } = {}) {
  const token = crypto.randomBytes(24).toString('hex');
  return new Promise((resolve, reject) => {
    let app;
    const server = http.createServer((req, res) => {
      const chunks = [];
      let size = 0;
      let dead = false;
      req.on('data', (c) => {
        size += c.length;
        if (size > MAX_BODY && !dead) { dead = true; res.writeHead(413).end('Too large.'); req.destroy(); return; }
        chunks.push(c);
      });
      req.on('end', () => {
        if (dead) return;
        let out;
        try { out = app.handle({ method: req.method, url: req.url || '/', headers: req.headers, body: Buffer.concat(chunks).toString('utf8') }); } catch (e) {
          out = { status: 500, type: 'text/plain; charset=utf-8', body: 'Something went wrong on the server, and nothing was saved.' };
          log(`error: ${e.stack || e.message}`);
        }
        res.writeHead(out.status, {
          'content-type': out.type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff',
          'referrer-policy': 'no-referrer', 'content-security-policy': CSP,
        });
        res.end(req.method === 'HEAD' ? undefined : out.body);
      });
    });
    server.on('error', reject);
    server.listen(port, '127.0.0.1', () => {
      const actual = server.address().port;
      app = createApp({ root, token, port: actual });
      const url = `http://127.0.0.1:${actual}/`;
      log(`Sprite editor at ${url} (this computer only). Press Ctrl+C to stop.`);
      log('Saving writes art/src/<name>.sprite and re-renders public/sprites/<name>.png. Nothing is committed or pushed.');
      if (open) {
        const cmd = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'cmd' : 'xdg-open';
        const args = process.platform === 'win32' ? ['/c', 'start', '', url] : [url];
        try { spawn(cmd, args, { stdio: 'ignore', detached: true }).on('error', () => {}).unref(); } catch { /* the address is printed above */ }
      }
      resolve({ server, url, port: actual, token, close: () => new Promise((r) => server.close(r)) });
    });
  });
}

function main(argv) {
  const flag = (k) => argv.indexOf(`--${k}`);
  const root = flag('root') >= 0 ? path.resolve(argv[flag('root') + 1]) : path.resolve(here, '..');
  return startServer({ root, open: flag('no-open') < 0 })
    .catch((e) => { console.error(e.message); process.exitCode = 1; });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
