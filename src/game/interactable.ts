import type { Effect, Requirement } from "./state";
import type { ActivitySpec } from "./activity";
import type { DialogNode } from "./dialog";
import type { HourWindow } from "./time-of-day/hours";
import type { Rect } from "./world";
import type { DecorKind } from "./decor-data";

// A task the player can do, placed in the room. Pure data: adding a task
// means adding an entry to a data file, never changing the engine.
export interface Interactable {
  id: string;
  name: string;
  // Verb phrase shown when the player is in range, e.g. "Make coffee".
  prompt: string;
  // Seconds the player is locked in place doing it. 0 completes instantly.
  duration: number;
  // Points for the first completion. Repeats and combos scale this. Every
  // completion is worth at least SCORING.minPoints, so 0 here still pays that.
  points: number;
  // Seconds before it can be done again; defaults to DEFAULT_TASK_COOLDOWN.
  cooldown?: number;
  // Tasks that share this name are variants of one thing (the mirror at
  // different hours): only the first one that can start is offered, so the
  // player never cycles through two of the same.
  exclusive?: string;
  // Must all hold for the task to start. Otherwise the prompt shows the reason.
  requires?: Requirement[];
  // Changes made to the state when the task finishes.
  effects?: Effect[];
  // Extra points on top of `points`: `perUnit` for each unit the variable
  // holds when the task finishes (before its effects change it).
  pointsBonus?: { var: string; perUnit: number };
  // Hours of the day when the task is at its best (see time-of-day/hours.ts;
  // a window may run past midnight). Finishing it then multiplies its points
  // by TIME_OF_DAY.bonusMultiplier, and its prompt says so.
  goodHours?: HourWindow[];
  // What the task is while it runs: `{ type: "typing" }`, a cutscene, and so
  // on (see activities/). Without one, it is a plain wait of `duration`
  // seconds, or the `dialog` below if there is one.
  activity?: ActivitySpec;
  // A dialog or menu that is the task ("contemplate"). Shorthand for
  // `activity: { type: "dialog" }`: the task is over, and scores, when the
  // dialog closes (and not at all if the player backs out of it).
  // It may be a function, which is called each time the task starts (the record
  // player's menu lists demos that did not exist when the game loaded).
  dialog?: DialogNode | (() => DialogNode);
  // The pose the player takes while it runs (a key of POSES in poses.ts). It
  // plays only at the piece the pose belongs to; anywhere else, or with the
  // art missing, the plain player is drawn.
  pose?: string;
  // An item shown in the player's hands while it runs (poses.ts), when no pose
  // is drawn.
  held?: string;
  // A task that changes this decor slot (issue 062). It is only offered while the
  // slot has something else to put in it, so a game with nothing to swap shows
  // nothing new. It has no points, mood or cooldown and always ends quietly.
  decorSlot?: string;
  // A task about a growing plant (issue 105): only offered (not even a prompt) while this
  // decor slot holds a live item, one whose family has stages or droops. Dried flowers or
  // anything else that stands in the slot hides it.
  liveSlot?: string;
  // A task about the apparatus in a decor slot (issue 168, the coffee stations): only offered while the slot holds
  // an item, and its `itemWord` follows that item's `taskName` like `liveSlot`'s does. No growth is involved.
  heldSlot?: string;
  // With `heldSlot` (issue 220): an empty pot, vase or bowl (`DecorItem.empty`) does not count as holding something, so a task about
  // the plant in it is not offered for nothing.
  fullSlot?: boolean;
  // Taking a cutting (issue 237): the decor slot of the plant it is taken from. Only offered while that slot holds a houseplant with a
  // cutting, grown to `BOTANY_SKILL.cuttingStage`, and you do not already hold that cutting.
  cutsSlot?: string;
  // A skill level the task waits for (issue 220): not offered, no prompt, until the skill is at this level (1-based). A game with no
  // skill records (tests, a build that left them out) offers it.
  skill?: { id: string; level: number };
  // With `heldSlot` (issue 235): only offered while the item in that slot is of one of these kinds, so a slot that takes trinkets and plants
  // (the window sills) offers Examine only for a trinket.
  heldKinds?: DecorKind[];
  // Narrows the task to the one tile of its object that holds this x (a decor slot's centre, issue 185): the prompt only
  // appears where the item is, not along the whole desk.
  zoneX?: number;
  // Item-aware task text (issue 149, P4 in docs/decor-expansion-design.md): `name` is written with the plain
  // word for the thing ("Water the plant"), and when the item in `liveSlot` has a `taskName` ("snake plant") that
  // word replaces `itemWord` ("plant") in the name shown while the task runs. An item without a `taskName` leaves
  // the plain wording. A prompt follows the same way (`Decor.taskPrompt`, issue 168); a prompt without the word stays as written.
  itemWord?: string;
  // The task of opening a delivered package (issue 062 stage 3a). Only offered
  // while a package waits, ends quietly and pays nothing.
  delivery?: boolean;
  // The look through the sketchbook (issue 261): only offered while the book holds a drawing. It pays nothing and ends quietly.
  sketchbook?: boolean;
  // The fridge door (issue 262): `hang` is only offered while the book holds a drawing that can go on the door or one is hung, `door` only while something is
  // hung on it. Both pay nothing and end quietly.
  hang?: boolean;
  door?: boolean;
  // The stand-in task of an ad encounter (issue 043 stage B). It is never in a room: the game
  // starts it after a completed task, it draws its own full-screen card, pays nothing and always ends quietly.
  encounter?: boolean;
  // The tiles of the object, as one rectangle per tile (so an L-shaped counter
  // is exactly its tiles). It is used by standing next to a tile and facing it.
  zones: Rect[];
}

// The dialog a task opens right now (calling it if it is a function).
export function dialogOf(item: Pick<Interactable, "dialog">): DialogNode | undefined {
  return typeof item.dialog === "function" ? item.dialog() : item.dialog;
}
