import { FingerstyleActivity } from "./activities/fingerstyle";
import { FINGERSTYLE, VIEW } from "./config";
import type { Game } from "./game";
import type { Interactable } from "./interactable";
import { COLOR } from "../render/colors";
import { drawText } from "../render/font";
import { allPatterns } from "./fingerstyle";
import { reducedMotionAsked } from "./reduced-motion";

// Dev shortcut (issue 228): `?fingerstyle=1` starts the fingerstyle timing game in the running game, with
// no sound, so the cue lane can be looked at and the keys tried before the task that starts it exists
// (issue 230). Arrow keys or WASD press the cues. When a run ends by itself it shows how many were hit and
// starts again after a moment; Escape ends it for good (reload to start again). `&pattern=full-1` picks a
// pattern (any of the game's otherwise; `steady-1`, `steady-2a`, `steady-2b` are the steady test patterns, issue 252); `&reduced=1` shows the stepped lane. A run pays nothing and counts for nothing.
// Dev server only (main.ts); a built game does not read it.
const DEV_TASK: Interactable = { id: "fingerstyle-dev", name: "Fingerstyle", prompt: "", duration: 0, points: 0, zones: [] };

// A run that ends quietly: no points, no cooldown, no completion event.
class DevRun extends FingerstyleActivity {
  protected override finish(result: { completed: boolean; quality?: number }): void {
    super.finish(result.completed ? { completed: false, quiet: true, quality: result.quality } : (result as { completed: false }));
  }
}

export function fingerstyleFromSearch(game: Game, search: string): boolean {
  const params = new URLSearchParams(search);
  if (params.get("fingerstyle") === null) return false;
  const wanted = params.get("pattern");
  const reduced = params.get("reduced") === "1" || reducedMotionAsked();
  const clock = () => performance.now() / 1000;
  let last: DevRun | null = null;
  let endedAt = 0;
  let stopped = false;
  const patterns = FINGERSTYLE.patterns;
  const start = () => {
    // Any pattern by id, the steady ones too (issue 252); with none named, a random one of the game's own set.
    const pattern = allPatterns().find((p) => p.id === wanted) ?? patterns[Math.floor(Math.random() * patterns.length)];
    last = new DevRun(pattern, { clock, reducedMotion: reduced });
    game.interaction.begin(DEV_TASK, last);
  };
  game.addLayer({
    name: "dev-fingerstyle",
    update() {
      if (stopped || game.interaction.busy || game.dialogOpen) return;
      if (last === null) return start();
      if (last.done && !last.result.quiet) {
        // Escape: leave it ended.
        stopped = true;
        return;
      }
      if (endedAt === 0) endedAt = clock();
      if (clock() - endedAt > 3) {
        endedAt = 0;
        start();
      }
    },
    drawHud(ctx) {
      if (last?.done && !stopped) {
        const n = last.cues.length;
        drawText(ctx, `${last.hits} OF ${n} CUES`, VIEW.width / 2, 12, { align: "center", color: COLOR.butter });
      }
    },
  });
  return true;
}

