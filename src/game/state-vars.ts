import type { StateVar } from "./state";
import { ART_PIECES } from "./art-pieces";
import { OUTFITS } from "./outfits";

// What the game tracks about the apartment and the character. Add a line to
// track something new (hunger, laundry, tidiness); tasks and objects refer to
// these ids in `requires`, `effects` and `variants`.
export const STATE_VARS: StateVar[] = [
  { id: "dishes", initial: 1, min: 0, max: 9, meaning: "Dirty dishes in the sink, a count." },
  { id: "bedMade", initial: 0, min: 0, max: 1, meaning: "1 if the bed is made, 0 if not." },
  // Issues 066 and 070. 1 and 0 keep the meaning they had in 066, so nothing saved changes: 2 is new.
  { id: "boxes", initial: 1, min: 0, max: 2, meaning: "The cardboard boxes in the kitchen: 1 a stack (the default), 0 flattened and tidy, 2 gone (taken out with the recycling). Flattening sets 0, taking out the recycling sets 2, opening a package at the front door sets 1." },
  { id: "energy", initial: 80, min: 0, max: 100, meaning: "How awake you are. Falls with time and work, sleep restores it." },
  { id: "mood", initial: 60, min: 0, max: 100, meaning: "How good you feel. Doomscrolling and work wear it down; music, food, light and art lift it. Drifts back toward the middle." },
  // Issues 088 and 094: a gag. It falls with game time (BATTERY in config.ts) and with each Doomscroll; the charge task fills it. No task or ad reads it. Saved with the rest, and a save without it starts at the initial value.
  { id: "battery", initial: 40, min: 0, max: 100, meaning: "The charge of your phone. Falls slowly with game time and a little with each Doomscroll; the charge-your-phone task fills it. No task, ad, mood or energy depends on it." },
  { id: "clock", initial: 8, min: 0, max: 24, wrap: true, meaning: "Time of day in hours since midnight (8.5 is 8:30 AM)." },
  { id: "blinds", initial: 0, min: 0, max: 1, meaning: "1 if the blinds are open, 0 if closed (both east windows follow it)." },
  { id: "plate", initial: 0, min: 0, max: 1, meaning: "1 if a dinner plate is out on the dining table (reheating or cooking puts it there, eating dinner clears it), 0 if not." },
  // Issue 153: takeout. `takeout` is set by opening the box and cleared by eating; `takeoutOrdered` is derived like `parcel`.
  { id: "takeout", initial: 0, min: 0, max: 1, meaning: "1 if a takeout meal is out on the dining table (opening the box with the meal puts it there with the plate, eating it clears both), 0 if not. Cook, reheat and eat dinner wait while it is 1." },
  { id: "takeoutOrdered", initial: 0, min: 0, max: 1, meaning: "1 from ordering takeout until the meal is taken out of the box by the door, 0 if not. Ordering sets it and the game queues the meal; it then follows the delivery queue (game.ts syncTakeout), so a save cannot disagree with it." },
  { id: "mug", initial: 0, min: 0, max: 1, meaning: "1 if a full mug of coffee is waiting to be drunk, 0 if not." },
  { id: "outfit", initial: 0, min: 0, max: OUTFITS.length - 1, meaning: "What you are wearing: an index into OUTFITS (outfits.ts; 0 everyday clothes, 1 casual, 2 out, 3 pajamas, then the outfits added since, in order). Derived from the decor slot `worn` every frame; no task writes it." },
  // The snake plant on the bookshelf (issue 063, rules in plant.ts and PLANT in config.ts).
  { id: "plantStage", initial: 1, min: 0, max: 5, meaning: "How far the plant on the shelf has grown: 0 sprout, 1 small, 2 full, 3 flowering; the pothos goes on to 4 and 5, the monstera to 4 (issue 149)." },
  { id: "plantGrowth", initial: 0, min: 0, max: 9, meaning: "Waterings that counted toward the next stage of the snake plant." },
  { id: "plantDry", initial: 12, min: 0, max: 999, meaning: "Game hours since the snake plant was last watered. Past PLANT.droopAfterHours it droops; watering fixes it." },
  // Issue 220 (BOTANY, config.ts BOTANY_SKILL). The low plant in the bowl and the pot's colour; `botanyLevel` is derived.
  { id: "bowlMist", initial: 0, min: 0, max: 24, meaning: "Game hours the low plant in the bowl still looks misted (drops on it): misting sets BOTANY_SKILL.mistHours and time runs it down to 0, when the plain look is back and the task is offered again. Nothing is due and nothing is lost." },
  { id: "potLook", initial: 0, min: 0, max: 4, wrap: true, meaning: "The plant pot's colour: 0 the pot it always had, then 1 to 3 the colours repotting gives, round to 0. Repotting steps it on; the plant in it does not matter." },
  { id: "botanyLevel", initial: 0, min: 0, max: 5, meaning: "BOTANY level minus one (0 to 5). Derived from the saved skill record every frame (game.ts syncBotany); no task sets it. The check-plant lines pick by it." },
  // Derived, never set by a task: 1 while a delivered package waits by the front door (issue 062).
  { id: "parcel", initial: 0, min: 0, max: 1, meaning: "1 while a package waits by the front door, 0 if not. Follows the delivery queue (deliveries.ts); no task sets it." },
  // Derived, never set by a task (issue 154): which thing is drawn at the door. Both "parcel" and this are 1 when only the takeout waits.
  { id: "takeoutBag", initial: 0, min: 0, max: 1, meaning: "1 while the only thing waiting by the front door is the takeout meal (no package), so the door tile draws a bag; 0 otherwise (the package box is drawn when parcel is 1 and this is 0). Follows the delivery queue (game.ts syncParcel); no task sets it." },
  // Derived, never set by a task (issue 210): how the package at the door is wrapped.
  { id: "giftLook", initial: 0, min: 0, max: 5, meaning: "How the waiting package is wrapped: 0 the cardboard box, 1 birthday, 2 summer solstice, 3 autumn equinox, 4 winter solstice, 5 spring equinox (WRAP_LOOKS in occasions.ts). Follows the delivery queue (game.ts syncParcel); no task sets it." },
  // Derived, never set by a task (issue 107): the guitar piece shows an empty stand while this is 1.
  { id: "guitarOut", initial: 0, min: 0, max: 1, meaning: "1 while the guitar is off its stand (being played), 0 if it rests on it. Follows the running guitar task (game.ts syncGuitar); no task sets it." },
  {
    id: "recordSort",
    initial: 0,
    min: 0,
    max: 4,
    wrap: true,
    meaning: "Which way the records get sorted next: 0 alphabetical, 1 by year, 2 by favorites, 3 by color, then round to 0.",
  },
  {
    id: "artPiece",
    initial: 0,
    min: 0,
    max: ART_PIECES.length,
    wrap: true,
    meaning: "Which piece of art \"Admire the art\" zooms in on next, in the order of art-pieces.ts, then round to the first.",
  },
];
