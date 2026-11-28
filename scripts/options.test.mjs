import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { root } from "./sprite-lib.mjs";

// Issue 197: the options page folds decided and shipped groups into 'Gone through'; a group with no state is open.
const dir = mkdtempSync(join(tmpdir(), "options-"));
const config = JSON.parse(readFileSync(join(root, "art/options/options.json"), "utf8"));
function build(cfg, name) {
  const out = join(dir, name);
  const file = join(dir, `${name}.json`);
  writeFileSync(file, JSON.stringify(cfg));
  execFileSync("node", ["scripts/options.mjs"], { cwd: root, env: { ...process.env, OPTIONS_OUT: out, OPTIONS_CONFIG: file }, stdio: "pipe" });
  return readFileSync(join(out, "index.html"), "utf8");
}
const count = (html, re) => (html.match(re) ?? []).length;
const idOf = (g) => `id="g-${g.id}"`;

describe("options page", () => {
  const html = build(config, "real");
  it("shows every group exactly once and folds the decided ones", () => {
    for (const g of config.groups) expect(count(html, new RegExp(idOf(g).replace(/[-]/g, "\\-"), "g")), g.id).toBe(1);
    const folded = config.groups.filter((g) => g.state === "decided" || g.state === "shipped");
    expect(folded.length).toBeGreaterThan(0);
    expect(count(html, /<details /g)).toBe(folded.length);
    expect(count(html, /<details [^>]*\bopen\b/g)).toBe(0);
    for (const g of folded) expect(html).toMatch(new RegExp(`<details ${idOf(g)} class="gone"><summary>`));
    expect(html).toContain('<section id="gone">');
  });
  it("is one self-contained file: no script, no network", () => {
    expect(html).not.toMatch(/<script|https?:\/\//);
  });
  it("keeps unpicked candidates inside the fold", () => {
    const stand = html.slice(html.indexOf(`<details ${idOf({ id: "record-stand" })}`));
    expect(stand).toContain("<b>F1</b>");
  });
  it("treats a group with no state as open, expanded and before 'Gone through'", () => {
    const cfg = structuredClone(config);
    for (const g of cfg.groups) { delete g.state; }
    cfg.groups[0].state = "shipped";
    const page = build(cfg, "nostate");
    expect(count(page, /<details /g)).toBe(1);
    const gone = page.indexOf('<section id="gone">');
    for (const g of cfg.groups.slice(1)) {
      const at = page.indexOf(`<section ${idOf(g)}>`);
      expect(at, g.id).toBeGreaterThan(-1);
      expect(at, g.id).toBeLessThan(gone);
    }
  });
  it("has no 'Gone through' section when everything is open", () => {
    const cfg = structuredClone(config);
    for (const g of cfg.groups) delete g.state;
    const page = build(cfg, "allopen");
    expect(page).not.toContain("<details");
    expect(page).not.toContain('id="gone"');
  });
});
