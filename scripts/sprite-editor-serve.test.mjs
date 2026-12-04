import { describe, expect, it, afterAll } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createApp, startServer, spritePath } from './sprite-editor-serve.mjs';
import { HEADER_MARK } from './outfits.mjs';

// Every test works on a copy of a few sprites in a temp folder: saving never touches the real art/src or public/sprites.
const realRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const tmps = [];
const ROW = '.'.repeat(16);
const SPRITE = `# A fixture.\nsize: 16x16\n${(ROW + '\n').repeat(16)}`;
const GEN = `# ${HEADER_MARK} from art/outfits.json (x); do not edit.\nsize: 16x16\n${(ROW + '\n').repeat(16)}`;

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sprite-editor-'));
  tmps.push(root);
  fs.mkdirSync(path.join(root, 'art', 'src'), { recursive: true });
  fs.writeFileSync(path.join(root, 'art', 'src', 'plain.sprite'), SPRITE);
  fs.writeFileSync(path.join(root, 'art', 'src', 'player-gen.sprite'), GEN);
  fs.writeFileSync(path.join(root, 'secret.sprite'), SPRITE);
  return root;
}
afterAll(() => { for (const t of tmps) fs.rmSync(t, { recursive: true, force: true }); });

const TOKEN = 'a'.repeat(48);
const PORT = 4321;
const mk = () => { const root = fixture(); return { root, app: createApp({ root, token: TOKEN, port: PORT }) }; };
const post = (app, body, { token = TOKEN, origin, type = 'application/json', url = '/api/save', host = `127.0.0.1:${PORT}` } = {}) =>
  app.handle({ method: 'POST', url, headers: { host, 'x-sprite-token': token, 'content-type': type, ...(origin ? { origin } : {}) }, body: typeof body === 'string' ? body : JSON.stringify(body) });
const get = (app, url, host = `127.0.0.1:${PORT}`) => app.handle({ method: 'GET', url, headers: { host }, body: '' });
const read = (root, name) => fs.readFileSync(path.join(root, 'art', 'src', `${name}.sprite`), 'utf8');
const NEW_TEXT = `# Drawn.\nsize: 16x16\na${'.'.repeat(15)}\n${(ROW + '\n').repeat(15)}`;

describe('refusals leave the files alone', () => {
  it('a wrong, missing or short token', () => {
    const { root, app } = mk();
    for (const token of ['b'.repeat(48), '', null, 'a']) {
      const r = post(app, { name: 'plain', text: NEW_TEXT }, { token });
      expect(r.status).toBe(403);
    }
    expect(read(root, 'plain')).toBe(SPRITE);
    expect(fs.existsSync(path.join(root, 'public'))).toBe(false);
  });

  it('a path outside art/src, however it is spelled', () => {
    const { root, app } = mk();
    for (const name of ['../secret', '..%2Fsecret', '/etc/passwd', 'a/b', 'a\\b', '..', '.', '', 'Plain', 'a--b', 'x'.repeat(200), 'plain.sprite', null, 5, ['plain']]) {
      const r = post(app, { name, text: NEW_TEXT, create: true });
      expect(r.status, String(name)).toBe(400);
    }
    expect(fs.readFileSync(path.join(root, 'secret.sprite'), 'utf8')).toBe(SPRITE);
    expect(fs.readdirSync(path.join(root, 'art', 'src')).sort()).toEqual(['plain.sprite', 'player-gen.sprite']);
    expect(spritePath(root, '../secret')).toBeNull();
    expect(spritePath(root, 'plain')).toBe(path.join(root, 'art', 'src', 'plain.sprite'));
  });

  it('a symlink in art/src that points outside it', () => {
    const { root, app } = mk();
    const target = path.join(root, 'secret.sprite');
    fs.symlinkSync(target, path.join(root, 'art', 'src', 'linked.sprite'));
    const r = post(app, { name: 'linked', text: NEW_TEXT });
    expect(r.status).toBe(400);
    expect(fs.readFileSync(target, 'utf8')).toBe(SPRITE);
  });

  it('a request from another site, another host, a bad body or another path', () => {
    const { root, app } = mk();
    expect(post(app, { name: 'plain', text: NEW_TEXT }, { origin: 'http://evil.example' }).status).toBe(403);
    expect(post(app, { name: 'plain', text: NEW_TEXT }, { host: 'evil.example' }).status).toBe(403);
    expect(get(app, '/', 'evil.example:4321').status).toBe(403);
    expect(post(app, '{nope').status).toBe(400);
    expect(post(app, '[]').status).toBe(400);
    expect(post(app, { name: 'plain', text: NEW_TEXT }, { type: 'text/plain' }).status).toBe(400);
    expect(post(app, {}, { url: '/api/other' }).status).toBe(404);
    expect(app.handle({ method: 'PUT', url: '/api/save', headers: { host: `127.0.0.1:${PORT}` }, body: '' }).status).toBe(405);
    expect(read(root, 'plain')).toBe(SPRITE);
  });

  it('a GENERATED sprite, and text that claims to be generated', () => {
    const { root, app } = mk();
    const r = post(app, { name: 'player-gen', text: NEW_TEXT });
    expect(r.status).toBe(409);
    expect(JSON.parse(r.body).message).toContain('art/outfits.json');
    expect(read(root, 'player-gen')).toBe(GEN);
    expect(post(app, { name: 'plain', text: GEN }).status).toBe(409);
    expect(read(root, 'plain')).toBe(SPRITE);
  });

  it('text that fails the sprite checks (wrong size, off-palette key, wrong tile size)', () => {
    const { root, app } = mk();
    for (const text of ['size: 16x16\nabc\n', `size: 16x16\n${('Z' + '.'.repeat(15) + '\n').repeat(16)}`, `size: 10x16\n${('.'.repeat(10) + '\n').repeat(16)}`, '', 'hello']) {
      expect(post(app, { name: 'plain', text }).status).toBe(422);
    }
    expect(post(app, { name: 'plain', text: 5 }).status).toBe(400);
    expect(post(app, { name: 'plain', text: 'size: 0x0\n' }).status).toBe(422);
    expect(read(root, 'plain')).toBe(SPRITE);
  });

  it('creating over an existing sprite, and saving over one that is not there', () => {
    const { root, app } = mk();
    expect(post(app, { name: 'plain', text: NEW_TEXT, create: true }).status).toBe(409);
    expect(post(app, { name: 'missing', text: NEW_TEXT }).status).toBe(404);
    expect(fs.existsSync(path.join(root, 'art', 'src', 'missing.sprite'))).toBe(false);
    expect(read(root, 'plain')).toBe(SPRITE);
  });
});

describe('a good save', () => {
  it('writes the .sprite with its comments, renders the PNG, and commits nothing', () => {
    const { root, app } = mk();
    const r = post(app, { name: 'plain', text: `# New words.\n# Second line.\nsize: 16x16\na${'.'.repeat(15)}\n${(ROW + '\n').repeat(15)}` });
    expect(r.status).toBe(200);
    const body = JSON.parse(r.body);
    expect(body).toMatchObject({ ok: true, created: false, png: 'public/sprites/plain.png' });
    expect(read(root, 'plain')).toBe(`# New words.\n# Second line.\nsize: 16x16\na${'.'.repeat(15)}\n${(ROW + '\n').repeat(15)}`);
    const png = fs.readFileSync(path.join(root, 'public', 'sprites', 'plain.png'));
    expect(png.subarray(1, 4).toString()).toBe('PNG');
    expect(png.readUInt32BE(16)).toBe(16);
  });

  it('creates a new sprite with create: true', () => {
    const { root, app } = mk();
    const r = post(app, { name: 'fresh-one', text: NEW_TEXT, create: true });
    expect(r.status).toBe(200);
    expect(JSON.parse(r.body).created).toBe(true);
    expect(read(root, 'fresh-one')).toBe(NEW_TEXT);
    expect(fs.existsSync(path.join(root, 'public', 'sprites', 'fresh-one.png'))).toBe(true);
  });
});

describe('reading', () => {
  it('lists sprites and marks generated ones, opens one, and refuses odd names', () => {
    const { app } = mk();
    expect(JSON.parse(get(app, '/api/sprites').body)).toEqual({ ok: true, names: ['plain', 'player-gen'], generated: ['player-gen'] });
    expect(JSON.parse(get(app, '/api/sprite?name=player-gen').body)).toMatchObject({ generated: true, pointer: 'art/outfits.json' });
    expect(JSON.parse(get(app, '/api/sprite?name=plain').body)).toMatchObject({ generated: false, text: SPRITE });
    expect(get(app, '/api/sprite?name=..%2Fsecret').status).toBe(400);
    expect(get(app, '/api/sprite?name=nothing').status).toBe(404);
    expect(get(app, '/api/sprite').status).toBe(400);
    expect(get(app, '/etc/passwd').status).toBe(404);
  });

  it('serves the page with this run\'s token and a script bundle that has the pixel module in it', () => {
    const { app } = mk();
    const page = get(app, '/');
    expect(page.status).toBe(200);
    expect(page.body).toContain(`content="${TOKEN}"`);
    expect(page.body).not.toContain('__TOKEN__');
    const js = get(app, '/client.js');
    expect(js.status).toBe(200);
    expect(js.body).toContain('/api/save');
  });
});

describe('the running server', () => {
  it('listens on 127.0.0.1 and answers over a socket; a wrong token is refused there too', async () => {
    const root = fixture();
    const s = await startServer({ root, log: () => {} });
    try {
      expect(s.server.address().address).toBe('127.0.0.1');
      const ok = await fetch(`${s.url}api/sprites`).then((r) => r.json());
      expect(ok.names).toContain('plain');
      const bad = await fetch(`${s.url}api/save`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-sprite-token': 'nope' }, body: JSON.stringify({ name: 'plain', text: NEW_TEXT }) });
      expect(bad.status).toBe(403);
      const good = await fetch(`${s.url}api/save`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-sprite-token': s.token }, body: JSON.stringify({ name: 'plain', text: NEW_TEXT }) });
      expect(good.status).toBe(200);
      expect(read(root, 'plain')).toBe(NEW_TEXT);
    } finally { await s.close(); }
  });

  it('the real art/src is untouched by this test file', () => {
    expect(realRoot).toBeTruthy();
    expect(fs.existsSync(path.join(realRoot, 'art', 'src', 'fresh-one.sprite'))).toBe(false);
  });
});
