import { afterEach, describe, expect, it, vi } from "vitest";
import { drawText, textWidth, unsupportedChars } from "../../render/font";
import { setTouchHints } from "../../render/hints";
import { APARTMENT } from "../apartment";
import { DESKTOP_VIEW, ACHIEVEMENTS_UI as UI, GUITAR_SKILL, NARROW_VIEW, setView } from "../config";
import { Game } from "../game";
import { SKILLS, settleSkill, skillLevel } from "../skills";
import { ApartmentState } from "../state";
import { STATE_VARS } from "../state-vars";
import { SKILLS_HINT, SYNC_HINT, THINGS_HINT, OUTFITS_HINT, TRANSFER_HINT, PAUSE_TOUCH, pauseButtons, drawList } from "./draw";
import { AchievementsFeature, type KeyEventLike, type Listenable } from "./feature";
import { FakeStorage } from "./fake-storage";
import { ACHIEVEMENTS } from "./data";
import { drawSkills, levelText, rowTexts, skillsButtons, skillsHint, skillsLayout, skillsRows, SKILLS_EMPTY, type SkillsRow } from "./skills-draw";
import { levelCount, levelNumber } from "../skills";
import { skillsFromSearch } from "./skills-dev";

vi.mock("../../render/font", async (original) => ({ ...(await original<typeof import("../../render/font")>()), drawText: vi.fn() }));

afterEach(() => {
  setView(DESKTOP_VIEW);
  setTouchHints(false);
});

class FakeTarget<E> implements Listenable<E> {
  listeners = new Map<string, ((e: E) => void)[]>();
  addEventListener(type: string, fn: (e: E) => void) {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), fn]);
  }
  fire(type: string, e: E) {
    for (const fn of this.listeners.get(type) ?? []) fn(e);
  }
}

function setup() {
  const keys = new FakeTarget<KeyEventLike>();
  const game = new Game(APARTMENT.rooms[APARTMENT.start], { rooms: APARTMENT.rooms, state: new ApartmentState(STATE_VARS) });
  const feature = new AchievementsFeature(game, { storage: new FakeStorage(), keys });
  const press = (code: string, extra: Partial<KeyEventLike> = {}) => keys.fire("keydown", { code, ...extra });
  return { game, feature, press };
}
const pageOf = (f: AchievementsFeature) => (f as unknown as { page: string }).page;

const ctx = { fillRect: () => {}, save: () => {}, restore: () => {}, translate: () => {} } as unknown as CanvasRenderingContext2D;
const drawn = () => vi.mocked(drawText).mock.calls.map((c) => ({ text: String(c[1]), x: Number(c[2]), y: Number(c[3]), align: (c[4] as { align?: string } | undefined)?.align }));
function render(feature: AchievementsFeature) {
  vi.mocked(drawText).mockClear();
  feature.drawHud(ctx);
  return drawn();
}
const many = (n: number): SkillsRow[] => Array.from({ length: n }, (_, i) => ({ name: "CONTEMPLATING", level: "OPEN TUNING, A PERSONALITY".slice(0, 26), line: `A LINE ${i}`.padEnd(40, "X"), number: 99, of: 99 }));

describe("the skills table and the guitar's lines", () => {
  it("every level of every skill has a name and a plain line: font-safe, no digits, a sentence, and each fits the screen", () => {
    for (const s of SKILLS) {
      expect(unsupportedChars(s.name), s.id).toEqual([]);
      for (const l of s.levels) {
        for (const text of [l.name, l.line]) {
          expect(unsupportedChars(text), text).toEqual([]);
          expect(text, text).not.toMatch(/\d/);
          expect(text, text).toBe(text.toUpperCase());
        }
        if (l.line !== "") expect(l.line, l.line).toMatch(/\.$/); // a level that unlocks nothing may have no line (ART, issue 272)
        expect(l.line, l.line).not.toMatch(/NEXT|LEVEL|UNTIL|MORE|BETTER|SKILL/);
        for (const view of [DESKTOP_VIEW, NARROW_VIEW]) {
          setView(view);
          const t = rowTexts({ name: s.name, level: l.name, line: l.line, number: 1, of: s.levels.length });
          expect(t, `${s.id} ${l.id} at ${view.width}`).toEqual({ name: s.name, level: l.name, line: l.line });
          // The number at the right never touches the name (narrow) or the level's name (wide).
          const numLeft = view.width - 6 - textWidth(levelText({ number: s.levels.length, of: s.levels.length }));
          const textEnd = view.width < 300 ? 6 + textWidth(s.name) : 96 + textWidth(l.name);
          expect(textEnd + 4, `${s.id} ${l.id} number at ${view.width}`).toBeLessThanOrEqual(numLeft);
        }
      }
    }
  });

  it("the guitar's six levels each have their own line", () => {
    expect(GUITAR_SKILL.levels).toHaveLength(6);
    expect(new Set(GUITAR_SKILL.levels.map((l) => l.line)).size).toBe(6);
  });
});

describe("the level number", () => {
  const guitar = SKILLS.find((k) => k.id === "guitar")!;
  const settled = (n: number) => settleSkill(guitar, undefined, n);
  it("is the 1-based place of the saved level, over the table's level count, for junk counts too", () => {
    expect(levelCount(guitar.levels)).toBe(6);
    const at = (n: number) => levelNumber(settled(n), guitar.levels);
    expect([0, 3, 4, 9, 10, 19, 20, 34, 35, 54, 55, 9999].map(at)).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6]);
    for (const junk of [NaN, -5, Infinity, 0.9]) expect(at(junk)).toBe(1);
    for (let n = 0; n < 100; n++) expect(guitar.levels[at(n) - 1].id).toBe(skillLevel(settled(n), guitar.levels));
  });
  it("follows the table: another level raises the ceiling and leaves the level where it is", () => {
    const more = [...guitar.levels, { id: "x", more: 8, name: "X", line: "X." }];
    expect(levelCount(more)).toBe(7);
    expect(levelNumber({ level: 6, base: 100 }, more)).toBe(6);
  });
});

describe("the SKILLS page drawing", () => {
  for (const [name, view] of [["320 x 192", DESKTOP_VIEW], ["224 x 208", NARROW_VIEW]] as const) {
    for (const n of [0, 1, SKILLS.length, 14, 40]) {
      it(`${name}, ${n} skills: nothing runs off the picture or into the footer, rows are in order and inside the list`, () => {
        setView(view);
        const skills = many(n);
        for (const cursor of [0, Math.floor(n / 2), Math.max(0, n - 1)]) {
          vi.mocked(drawText).mockClear();
          drawSkills(ctx, { skills, cursor, touch: false });
          const L = skillsLayout();
          for (const t of drawn()) {
            const w = textWidth(t.text);
            const left = t.align === "center" ? t.x - w / 2 : t.align === "right" ? t.x - w : t.x;
            expect(left, t.text).toBeGreaterThanOrEqual(0);
            expect(left + w, t.text).toBeLessThanOrEqual(view.width);
          }
          const rows = skillsRows({ skills, cursor });
          expect(rows.length).toBeLessThanOrEqual(L.perPage);
          if (n > 0) expect(rows.some((r) => r.index === cursor)).toBe(true);
          rows.forEach((r, i) => {
            if (i > 0) expect(r.index).toBe(rows[i - 1].index + 1);
            expect(r.rect.y).toBeGreaterThanOrEqual(0);
            expect(r.rect.y + r.rect.h).toBeLessThanOrEqual(L.footerTop - 1);
            expect(r.rect.x + r.rect.w).toBeLessThanOrEqual(view.width);
          });
        }
      });
    }
  }

  it("shows the level as current/ceiling and no bar, percent or next level: only the title, rows, footer and hint", () => {
    for (const view of [DESKTOP_VIEW, NARROW_VIEW]) {
      setView(view);
      vi.mocked(drawText).mockClear();
      drawSkills(ctx, { skills: [{ name: "GUITAR", level: "SEVENTHS, ON PURPOSE", line: "THE CHORDS HAVE SEVENTHS IN THEM.", number: 3, of: 6 }], cursor: 0, touch: true });
      const texts = drawn().map((t) => t.text);
      expect(texts).toEqual(["SKILLS", "BACK", "GUITAR", "3/6", "SEVENTHS, ON PURPOSE", "GUITAR", "3/6", "THE CHORDS HAVE SEVENTHS IN THEM.", skillsHint()]);
      for (const t of texts) if (t !== "3/6") expect(t).not.toMatch(/\d|\/|%|PAGE/);
    }
  });

  it("an empty page is quiet: one line, no rows, no footer", () => {
    vi.mocked(drawText).mockClear();
    drawSkills(ctx, { skills: [], cursor: 0, touch: false });
    expect(drawn().map((t) => t.text)).toEqual(["SKILLS", SKILLS_EMPTY, skillsHint()]);
    expect(skillsRows({ skills: [], cursor: 0 })).toEqual([]);
  });

  it("two-line rows on the narrow view and one-line rows on the wide one", () => {
    setView(NARROW_VIEW);
    expect(skillsLayout().rowH).toBe(20);
    setView(DESKTOP_VIEW);
    expect(skillsLayout().rowH).toBe(10);
  });

  it("the keys line fits both views, on the desktop and on touch", () => {
    for (const touch of [false, true]) {
      setTouchHints(touch);
      for (const view of [DESKTOP_VIEW, NARROW_VIEW]) expect(textWidth(skillsHint())).toBeLessThanOrEqual(view.width - 12);
    }
  });
});

describe("the SKILLS page in the pause screen", () => {
  it("K opens it from the pause list, K or Escape comes back, L closes the pause screen from it; not from the other pages", () => {
    const s = setup();
    s.press("KeyL");
    s.press("KeyK");
    expect(pageOf(s.feature)).toBe("skills");
    s.press("KeyK");
    expect(pageOf(s.feature)).toBe("list");
    s.press("KeyK");
    s.press("Escape");
    expect(pageOf(s.feature)).toBe("list");
    s.press("KeyK");
    s.press("KeyL");
    expect(s.feature.listVisible).toBe(false);
    expect(UI.skillsKey).toBe("KeyK");
    s.press("KeyL");
    s.press("KeyT");
    s.press("KeyK");
    expect(pageOf(s.feature)).toBe("transfer");
  });

  it("a fresh game lists nothing; after the first guitar session the guitar shows with its first level, with no toast", () => {
    const s = setup();
    s.press("KeyL");
    s.press("KeyK");
    expect(render(s.feature).map((t) => t.text)).toEqual(["SKILLS", SKILLS_EMPTY, skillsHint()]);
    s.feature.stats.setTaskCount("guitar", 1);
    const t = render(s.feature).map((x) => x.text);
    expect(t).toContain("GUITAR");
    expect(t).toContain(GUITAR_SKILL.levels[0].name);
    expect(t).toContain(GUITAR_SKILL.levels[0].line);
    expect(t).not.toContain(SKILLS_EMPTY);
  });

  it("the level follows the count through every threshold, and the page matches the sound's level", () => {
    const s = setup();
    s.press("KeyL");
    s.press("KeyK");
    const guitar = SKILLS.find((k) => k.id === "guitar")!;
    for (const n of [1, 3, 4, 9, 10, 19, 20, 34, 35, 54, 55, 500]) {
      s.feature.stats.setTaskCount("guitar", n);
      const want = GUITAR_SKILL.levels.find((l) => l.id === skillLevel(s.feature.stats.toJSON().skills.guitar, guitar.levels))!;
      const t = render(s.feature).map((x) => x.text);
      expect(t, `count ${n}`).toContain(want.name);
      expect(t, `count ${n}`).toContain(want.line);
      expect(t.filter((x) => x === `${GUITAR_SKILL.levels.indexOf(want) + 1}/6`), `count ${n}`).toHaveLength(2);
      for (const other of GUITAR_SKILL.levels) if (other !== want) expect(t, `count ${n}`).not.toContain(other.name);
    }
  });

  it("the page reads the save and changes nothing: opening, moving and leaving write no stats", () => {
    const s = setup();
    s.feature.stats.setTaskCount("guitar", 12);
    const before = JSON.stringify(s.feature.stats.toJSON());
    s.press("KeyL");
    s.press("KeyK");
    for (const k of ["ArrowDown", "ArrowUp", "KeyS", "KeyW", "KeyE", "Tab"]) s.press(k);
    s.press("Escape");
    expect(JSON.stringify(s.feature.stats.toJSON())).toBe(before);
  });

  it("the pause list shows the K: SKILLS hint on the desktop and a SKILLS button on touch", () => {
    const s = setup();
    s.press("KeyL");
    expect(render(s.feature).map((t) => t.text)).toContain(SKILLS_HINT);
    setTouchHints(true);
    const b = pauseButtons({ achievements: ACHIEVEMENTS, unlocked: () => false, cursor: 0, message: null, adBlocker: false, voice: "DIALOG VOICE: BEEP", touch: true });
    expect(b.map((x) => x.id)).toContain("skills");
    vi.mocked(drawText).mockClear();
    drawList(ctx, { achievements: ACHIEVEMENTS, unlocked: () => false, cursor: 0, message: null, adBlocker: false, voice: "DIALOG VOICE: BEEP", touch: true });
    expect(drawn().map((t) => t.text)).toContain("SKILLS");
    expect(drawn().map((t) => t.text)).not.toContain(SKILLS_HINT);
  });

  for (const [name, view] of [["320 x 192", DESKTOP_VIEW], ["224 x 208", NARROW_VIEW]] as const) {
    it(`touch at ${name}: the SKILLS button opens it, a row is selected by a tap, BACK returns; each hit area is the drawn rectangle`, () => {
      setView(view);
      const s = setup();
      setTouchHints(true);
      s.feature.stats.setTaskCount("guitar", 5);
      s.press("KeyL");
      const button = pauseButtons({ achievements: ACHIEVEMENTS, unlocked: () => false, cursor: 0, message: null, adBlocker: false, voice: null, touch: true }).find((b) => b.id === "skills")!;
      expect(button.rect.h).toBe(14);
      expect(button.rect.y + button.rect.h).toBeLessThan(PAUSE_TOUCH.pageTop);
      const open = s.game.tapTargets().filter((t) => t.x === button.rect.x && t.y === button.rect.y && t.w === button.rect.w && t.h === button.rect.h);
      expect(open).toHaveLength(1);
      open[0].run();
      expect(pageOf(s.feature)).toBe("skills");
      const targets = s.game.tapTargets();
      const rows = skillsRows({ skills: many(1), cursor: 0 });
      for (const r of rows) expect(targets.some((t) => t.x === r.rect.x && t.y === r.rect.y && t.w === r.rect.w && t.h === r.rect.h)).toBe(true);
      const back = skillsButtons(true)[0].rect;
      expect(back.x + back.w).toBeLessThanOrEqual(view.width);
      const target = targets.find((t) => t.x === back.x && t.y === back.y && t.w === back.w && t.h === back.h)!;
      expect(target).toBeDefined();
      target.run();
      expect(pageOf(s.feature)).toBe("list");
    });
  }

  it("with no skill started the touch page has just BACK", () => {
    const s = setup();
    setTouchHints(true);
    s.press("KeyL");
    s.press("KeyK");
    expect(s.game.tapTargets()).toHaveLength(1);
  });
});

describe("the pause screen's touch grid", () => {
  for (const [name, view] of [["320 x 192", DESKTOP_VIEW], ["224 x 208", NARROW_VIEW]] as const) {
    it(`${name}: with and without the voice and ad blocker buttons, the buttons are 14 high, inside the screen, apart, and above the page control`, () => {
      setView(view);
      for (const extra of [{ voice: "DIALOG VOICE: BEEP", adBlocker: false }, { voice: null, adBlocker: null }]) {
        const v = { achievements: ACHIEVEMENTS, unlocked: () => false, cursor: 0, message: null, touch: true, ...extra };
        const buttons = pauseButtons(v);
        expect(buttons.map((b) => b.id)).toContain("skills");
        for (const [i, a] of buttons.entries()) {
          expect(a.rect.h).toBe(14);
          expect(a.rect.x).toBeGreaterThanOrEqual(0);
          expect(a.rect.x + a.rect.w).toBeLessThanOrEqual(view.width);
          expect(a.rect.y + a.rect.h).toBeLessThan(PAUSE_TOUCH.pageTop);
          for (const b of buttons.slice(i + 1)) {
            const apart = a.rect.x + a.rect.w <= b.rect.x || b.rect.x + b.rect.w <= a.rect.x || a.rect.y + a.rect.h <= b.rect.y || b.rect.y + b.rect.h <= a.rect.y;
            expect(apart, `${a.id} ${b.id}`).toBe(true);
          }
        }
      }
    });
  }

  it("the desktop's five page hints keep gaps of 9 or more and stay inside the line", () => {
    const hints = [SYNC_HINT, THINGS_HINT, OUTFITS_HINT, SKILLS_HINT, TRANSFER_HINT];
    const gap = (308 - hints.reduce((n, h) => n + textWidth(h), 0)) / 4;
    expect(gap).toBeGreaterThanOrEqual(9);
    expect(TRANSFER_HINT).toBe("T: TRANSFER");
  });
});

describe("the dev shortcut ?skills=", () => {
  it("sets the skill's first task count, ignoring unknown skills and bad numbers", () => {
    expect(skillsFromSearch("?skills=guitar:12")).toEqual({ guitar: 12 });
    expect(skillsFromSearch("?skills=guitar:12.9,nope:3")).toEqual({ guitar: 12 });
    expect(skillsFromSearch("?skills=guitar:x")).toEqual({});
    expect(skillsFromSearch("?skills=guitar:-2")).toEqual({});
    expect(skillsFromSearch("?skills=guitar:")).toEqual({});
    expect(skillsFromSearch("")).toEqual({});
  });
});

describe("the SKILLS page for a save reset by issue 253", () => {
  it("shows BOTANY 1/6 on the first load of a save made by the old rule (70 waterings, level 6), and the water count is kept", () => {
    const storage = new FakeStorage();
    storage.setItem(UI.storageKey, JSON.stringify({ version: 1, unlocked: [], world: null, stats: { taskCounts: { "water-plant": 70 }, skills: { botany: { level: 6, base: null } } } }));
    const keys = new FakeTarget<KeyEventLike>();
    const game = new Game(APARTMENT.rooms[APARTMENT.start], { rooms: APARTMENT.rooms, state: new ApartmentState(STATE_VARS) });
    const feature = new AchievementsFeature(game, { storage, keys });
    keys.fire("keydown", { code: "KeyL" });
    keys.fire("keydown", { code: "KeyK" });
    expect(pageOf(feature)).toBe("skills");
    const texts = render(feature).map((t) => t.text);
    expect(texts).toContain("BOTANY");
    expect(texts).toContain("1/6");
    expect(texts).toContain("A MUG OF WATER");
    expect(feature.stats.taskCount("water-plant")).toBe(70);
  });
});
