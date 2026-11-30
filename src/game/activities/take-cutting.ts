import type { Controls } from "../../input/controls";
import { BaseActivity, needHost, registerActivity, type ActivityHost } from "../activity";
import { CUTTING_PLACES } from "../decor-data";

// Take a cutting (issue 237, docs/window-sill-design.md section 4): a short wait, like watering, and then the cutting of the plant in the
// task's slot is held and put on the first free sill place (or kept in your things when both are full). The plant is not touched and
// nothing is used up. Nothing happens if you back out (Escape) before it ends.
export class TakeCuttingActivity extends BaseActivity {
  cancellable = true;
  private elapsed = 0;

  constructor(
    private readonly slotId: string,
    private readonly duration: number,
    private readonly host: ActivityHost,
  ) {
    super();
  }

  update(dt: number, _controls: Controls): void {
    if (this.done) return;
    this.elapsed += dt;
    this.progress = Math.min(1, this.elapsed / this.duration);
    if (this.elapsed < this.duration) return;
    const took = this.host.decor?.takeCutting(this.slotId, CUTTING_PLACES) ?? null;
    // A cutting that is already held (it cannot be offered then) pays nothing.
    this.finish({ completed: took !== null, quiet: took === null });
  }
}

registerActivity("take-cutting", (_spec, item, host) => new TakeCuttingActivity(item.cutsSlot!, item.duration, needHost(host, `Task "${item.id}"`)));
