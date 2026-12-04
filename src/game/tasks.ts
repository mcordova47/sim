import { BATTERY, BOTANY_SKILL, CLOCK, ENERGY, MIRROR, NAP, SLEEP_WAKE } from "./config";
import { CONTEMPLATE, MIRROR_DAY, MIRROR_MORNING, MIRROR_NIGHT, MIRROR_TIRED } from "./dialog-data";
import { ART_SCENES } from "./art-pieces";
import { DECOR_SLOTS, type DecorKind } from "./decor-data";
import { REVIVE_REQUIRES, WATER_EFFECTS, WATER_REQUIRES } from "./plant";
import { SIDE_PROJECTS, sideProjectTask } from "./side-projects";
import type { Requirement } from "./state";
import type { Interactable } from "./interactable";
import type { HourWindow } from "./time-of-day/hours";
import { currentRecordMenu } from "./music/demo-library";
import { CODE_LINES, EMAIL_LINES, MIXED_LINES } from "./typing-text";

// Task content from the first version of the game: names, prompts, durations,
// points, plus (below) what the tasks do to the apartment.
// Where a task happens (which object, which tile) is not here; the floor plan
// (`apartment.ts`) names tasks by id at the objects that offer them. The
// personal task list (issue 024) will replace and extend this.
export type Task = Omit<Interactable, "zones">;

// The check-plant lines (issue 220). By stage: true of any plant that can be at it (the snake plant has four stages, the pothos six).
const CHECK_STAGE = [
  "IT IS VERY SMALL AND VERY GREEN.",
  "IT IS SMALL AND DOING FINE.",
  "IT HAS FILLED OUT.",
  "IT IS BIG FOR ITS POT.",
  "IT HAS GROWN PAST THE POT.",
  "IT HAS GROWN PAST THE SHELF.",
];
// By BOTANY level (one to six): what you do while you look. All true whatever the stage: the soil is damp (this is only offered then).
const CHECK_LEVEL = [
  "YOU POKE THE SOIL. IT IS SOIL.",
  "YOU POKE THE SOIL. IT IS THE GOOD KIND OF DAMP.",
  "THE TOP GIVES AND BELOW HOLDS. THAT IS RIGHT.",
  "YOU LOOK UNDER THE LEAVES. NOTHING IS WRONG.",
  "YOU TURN THE POT A QUARTER. IT HAS OPINIONS ABOUT LIGHT.",
  "YOU KNOW ITS HABITS NOW. TODAY IT IS FINE.",
];
const CHECK_PLANT_STEPS = [{ pick: { var: "plantStage", scenes: CHECK_STAGE.map((line) => [{ say: line }]) } },
  { pick: { var: "botanyLevel", scenes: CHECK_LEVEL.map((line) => [{ say: line }]) } }];

const CONTENT: Task[] = [
  // Bed nook
  { id: 'make-bed', name: 'Make bed', prompt: 'Make bed', duration: 3, points: 30 },
  { id: 'charge-phone', name: 'Charge your phone', prompt: 'Charge your phone', duration: 3, points: 8, cooldown: 60 },
  // Issue 153: the meal comes to the door box (the delivery queue); Eat the takeout is at the dining table.
  { id: 'order-takeout', name: 'Order takeout', prompt: 'Order takeout', duration: 3, points: 8 },
  { id: 'open-blinds', name: 'Open blinds', prompt: 'Open blinds', duration: 1, points: 10 },
  { id: 'close-blinds', name: 'Close blinds', prompt: 'Close blinds', duration: 1, points: 10 },
  // The snake plant (issue 063): one of these is offered, by how it is doing.
  // Drooping first, then thirsty, then "still damp" (plant.ts has the rules).
  // The names say "plant" and follow the plant on the shelf (`itemWord`): "Water the snake plant", "Water the pothos".
  { id: 'water-plant-droop', name: 'Water drooping plant', prompt: 'Water plant', duration: 2, points: 20,
    exclusive: 'plant', liveSlot: 'plant-shelf', itemWord: 'plant' },
  { id: 'water-plant', name: 'Water plant', prompt: 'Water plant', duration: 2, points: 20,
    exclusive: 'plant', liveSlot: 'plant-shelf', itemWord: 'plant' },
  // What it says follows the real plant and your BOTANY level (issue 220): the first line by `plantStage`, the second by `botanyLevel`
  // (derived, game.ts syncBotany). Both only state what is true: this task is only offered while the soil is damp and the plant is not
  // drooping (see below), so nothing here says otherwise. The lines are in docs/text-review.md.
  { id: 'check-plant', name: 'Check plant', prompt: 'Check plant', duration: 0, points: 2, cooldown: 60,
    exclusive: 'plant', liveSlot: 'plant-shelf', itemWord: 'plant',
    activity: { type: 'cutscene', steps: CHECK_PLANT_STEPS } },
  // BOTANY unlocks (issue 220): a spray bottle for the low plant in the bowl (level 2) and repotting the plant pot (level 6). Hidden until
  // the level, never mentioned before it. Neither counts toward BOTANY (the two watering tasks do) and neither is ever required.
  { id: 'mist-bowl', name: 'Mist plant', prompt: 'Mist plant', duration: 1, points: 6, itemWord: 'plant',
    heldSlot: 'pot-bowl', fullSlot: true, skill: { id: 'botany', level: BOTANY_SKILL.unlocks.mist } },
  { id: 'repot-plant', name: 'Repot plant', prompt: 'Repot plant', duration: 0, points: 25, itemWord: 'plant',
    liveSlot: 'plant-shelf', skill: { id: 'botany', level: BOTANY_SKILL.unlocks.repot }, activity: { type: 'pot-look' } },
  // A cutting of the plant in the pot (issue 237, level 4): arrives potted at once and goes on a free sill place. Free; nothing is used up.
  { id: 'take-cutting', name: 'Take a plant cutting', prompt: 'Take a plant cutting', duration: 2, points: 8, itemWord: 'plant',
    cutsSlot: 'plant-shelf', skill: { id: 'botany', level: BOTANY_SKILL.unlocks.cutting }, activity: { type: 'take-cutting' } },
  { id: 'sort-records', name: 'Alphabetize records', prompt: 'Alphabetize records', duration: 6, points: 60 },

  { id: 'sort-records-year', name: 'Arrange records by year', prompt: 'Records by year', duration: 6, points: 60 },
  { id: 'sort-records-fav', name: 'Rank records by favorites', prompt: 'Records by favorites', duration: 6, points: 60 },
  { id: 'sort-records-color', name: 'Arrange records by color', prompt: 'Records by color', duration: 6, points: 60 },

  // Work corner
  { id: 'work', name: 'Answer emails', prompt: 'Work at desk', duration: 8, points: 80 },
  { id: 'tidy-desk', name: 'Clean desk', prompt: 'Clean desk', duration: 4, points: 30 },
  { id: 'journal', name: 'Write in journal', prompt: 'Write in journal', duration: 5, points: 50 },
  // Draw (issue 260): at the standing desk, with the sketchbook. The activity (activities/draw.ts) runs the list, the six-second reveal and the card
  // itself; the points are the base, whatever the drawing looks like. The skill ART counts it (config.ts SKILLS).
  { id: 'draw', name: 'Draw', prompt: 'Draw', duration: 0, points: 55 },
  // Look at the sketchbook (issue 261): the same desk, next to Draw, offered once there is a drawing in the book. A look, like Examine: no points
  // (so nothing to farm and nothing to level: its id is not in the ART row), no cooldown, and it always ends quietly (activities/sketchbook.ts).
  { id: 'look-sketchbook', name: 'Look at sketchbook', prompt: 'Look at sketchbook', duration: 0, points: 0, cooldown: 0, sketchbook: true, activity: { type: 'sketchbook' } },
  // The fridge door (issue 262): from ART level 2 (the `skill` gate hides it before) a drawing from the sketchbook can go on the door (one place; it leaves the book while it hangs), and once one
  // is hung you can look at the door close up. Looks, like Examine: no points, no cooldown, always a quiet end, and neither id is in the ART row.
  { id: 'hang-drawing', name: 'Hang a drawing', prompt: 'Hang a drawing', duration: 0, points: 0, cooldown: 0, hang: true, skill: { id: 'art', level: 2 }, activity: { type: 'hang-drawing' } },
  { id: 'look-fridge-door', name: 'Look at fridge door', prompt: 'Look at fridge door', duration: 0, points: 0, cooldown: 0, door: true, activity: { type: 'fridge-door' } },
  // No cooldown (issue 068): the menu is always open to you. It pays only for a change of
  // record, at most once per MUSIC.payoutEveryMinutes (activities/record-player.ts).
  { id: 'record-play', name: 'Choose a record', prompt: 'Choose a record', duration: 2, points: 25, cooldown: 0 },
  // The track editor (issue 059): no points of its own and no cooldown, since
  // it is always open to you; saving a track pays (activities/make-track.ts).
  { id: 'make-track', name: 'Make a track', prompt: 'Make a track', duration: 0, points: 0, cooldown: 0 },

  // The real flashcards app, played through the computer (issue 026, docs/flashcards.md).
  { id: 'study-spanish', name: 'Study Spanish', prompt: 'Study Spanish', duration: 0, points: 0, cooldown: 0 },

  // Table
  // Coffee follows the apparatus (issue 168): the words "pour-over" and "stovetop" are replaced by the item's `taskName` in the name and the prompt.
  // The stove's version is only offered while a pot is on the stove (`heldSlot`); pay, time and effects are the same.
  { id: 'coffee', name: 'Make pour-over coffee', prompt: 'Make pour-over coffee', duration: 6, points: 70, itemWord: 'pour-over', heldSlot: 'coffee-table' },
  { id: 'coffee-stove', name: 'Make stovetop coffee', prompt: 'Make stovetop coffee', duration: 6, points: 70, itemWord: 'stovetop', heldSlot: 'coffee-stove' },
  { id: 'drink-coffee', name: 'Drink coffee', prompt: 'Drink coffee', duration: 3, points: 30 },
  { id: 'reheat', name: 'Reheat leftovers', prompt: 'Reheat leftovers', duration: 3, points: 25 },
  { id: 'eat-dinner', name: 'Eat dinner', prompt: 'Eat dinner', duration: 7, points: 60 },

  // Sofa
  { id: 'doomscroll', name: 'Doomscroll', prompt: 'Doomscroll', duration: 10, points: 40 },
  { id: 'work-sofa', name: 'Code from couch', prompt: 'Work from couch', duration: 8, points: 60 },
  { id: 'nap', name: 'Take a nap', prompt: 'Take a nap', duration: 5, points: 30 }, // duration = SLEEP.nap total
  { id: 'admire-art', name: 'Admire art', prompt: 'Admire art', duration: 0, points: 25 },
  { id: 'work-bed', name: 'Work in bed', prompt: 'Work in bed', duration: 8, points: 50 },
  { id: 'guitar', name: 'Play three chords', prompt: 'Play guitar', duration: 5, points: 55 },

  // Kitchen
  { id: 'fridge-stare', name: 'Stare into fridge', prompt: 'Open fridge', duration: 3, points: 30 },
  { id: 'humidifier', name: 'Refill humidifier', prompt: 'Refill humidifier', duration: 4, points: 45 },
  { id: 'take-trash', name: 'Take out trash', prompt: 'Take out trash', duration: 4, points: 50 },
  // Issues 070 and 071: done at the boxes, and only offered there when they are flat.
  { id: 'recycle-boxes', name: 'Take out recycling', prompt: 'Take out recycling', duration: 5, points: 55 },
  { id: 'cook', name: 'Cook dinner', prompt: 'Cook dinner', duration: 8, points: 90 },
  { id: 'eat-takeout', name: 'Eat takeout', prompt: 'Eat takeout', duration: 5, points: 40 },
  { id: 'dishes', name: 'Do dishes', prompt: 'Do dishes', duration: 7, points: 80 },
  { id: 'flatten-boxes', name: 'Flatten boxes', prompt: 'Flatten boxes', duration: 5, points: 45 },

  // Bath
  { id: 'brush-teeth', name: 'Brush teeth', prompt: 'Brush teeth', duration: 3, points: 30 },
  { id: 'sit', name: 'Take a moment', prompt: 'Take a moment', duration: 4, points: 20 },
  { id: 'shower', name: 'Take a shower', prompt: 'Take a shower', duration: 6, points: 70 },
];

// What tasks change in the apartment and the character (issue 021). The numbers
// are a placeholder balance, carried over from the first demo room, until the
// personal task list (issue 024) sets them.
const dirty = (n: number) => ({ var: "dishes", add: n });
const NO_CLEAN_PLATES = { var: "dishes", max: 8, reason: "NO CLEAN PLATES" };
// Issue 153: a takeout meal on the table is the plate, so no second meal goes beside it.
const NO_TAKEOUT = { var: "takeout", max: 0, reason: "TAKEOUT IS WAITING" };
// Issue 206: Eat dinner needs a meal on the table. The `plate` variable is that meal: reheating or cooking puts
// it there, and a takeout meal sets it too (Eat takeout has its own task).
// ...and Reheat and Cook are refused while a meal is already out, so a second one never doubles up.
const NO_FOOD_YET = { var: "plate", max: 0, reason: "FOOD ALREADY ON THE TABLE" };
const FOOD_ON_TABLE = { var: "plate", min: 1, reason: "NO FOOD ON THE TABLE" };

// One step of the record cycle: it is this ordering's turn when `recordSort`
// is `turn`, and doing it moves the cycle on (the variable wraps).
function sortStep(turn: number): Partial<Task> {
  return {
    cooldown: 45,
    requires: [{ var: "recordSort", min: turn, max: turn, reason: "TRY ANOTHER ORDER" }],
    effects: [{ var: "recordSort", add: 1 }],
  };
}

// A work task: typing the given lines.
function working(text: string[]): Partial<Task> {
  return {
    cooldown: 30,
    activity: { type: "typing", lines: 2, text },
    requires: [{ var: "energy", min: 10, reason: "TOO TIRED TO WORK" }],
    effects: [{ var: "energy", add: -15 }, { var: "mood", add: -5 }],
  };
}

// Issue 071: a task that already gates itself by state has no time cooldown as well, so the
// state alone says when it can be done again (docs/tasks.md has the audit).
const STATE_GATED = { cooldown: 0 };

// Making coffee, at the table or on the stove (issue 168): the same rules and the same effects.
const COFFEE: Partial<Task> = {
  ...STATE_GATED,
  requires: [NO_CLEAN_PLATES, { var: "mug", max: 0, reason: "COFFEE IS WAITING" }],
  effects: [dirty(1), { var: "mug", set: 1 }, { var: "energy", add: 2 }, { var: "mood", add: 2 }],
};

const STATE_RULES: Record<string, Partial<Task>> = {
  "make-bed": {
    ...STATE_GATED,
    requires: [{ var: "bedMade", max: 0, reason: "BED IS MADE" }],
    effects: [{ var: "bedMade", set: 1 }, { var: "mood", add: 3 }],
  },
  dishes: {
    cooldown: 45,
    requires: [{ var: "dishes", min: 1, reason: "NO DIRTY DISHES" }],
    effects: [{ var: "dishes", set: 0 }, { var: "mood", add: -2 }],
    // More dishes, more points.
    pointsBonus: { var: "dishes", perUnit: 10 },
  },
  // The boxes are a stack (1), flat (0) or gone (2) (issues 066 and 070). Opening a package at the door puts the stack back.
  "flatten-boxes": {
    ...STATE_GATED,
    requires: [{ var: "boxes", min: 1, max: 1, reason: "NO BOXES TO FLATTEN" }],
    effects: [{ var: "boxes", set: 0 }],
  },
  // Flat boxes go out with the recycling, from the boxes themselves. With a stack or no boxes
  // it is not startable (and the game hides it), so only "Flatten the boxes" shows there.
  "recycle-boxes": {
    ...STATE_GATED,
    requires: [
      { var: "boxes", max: 1, reason: "NO BOXES TO TAKE OUT" },
      { var: "boxes", max: 0, reason: "FLATTEN THE BOXES FIRST" },
    ],
    effects: [{ var: "boxes", set: 2 }, { var: "mood", add: 3 }],
  },
  // Coffee alternates: the mug is empty, so you make it; it is full, so you drink it.
  coffee: COFFEE,
  "coffee-stove": COFFEE,
  "drink-coffee": {
    ...STATE_GATED,
    requires: [{ var: "mug", min: 1, reason: "NO COFFEE MADE" }],
    effects: [{ var: "mug", set: 0 }, { var: "energy", add: 8 }, { var: "mood", add: 4 }],
  },
  // The blinds alternate: open them if they are closed, close them if open.
  "open-blinds": {
    ...STATE_GATED,
    requires: [{ var: "blinds", max: 0, reason: "BLINDS ARE OPEN" }],
    effects: [{ var: "blinds", set: 1 }, { var: "mood", add: 5 }],
  },
  "close-blinds": {
    ...STATE_GATED,
    requires: [{ var: "blinds", min: 1, reason: "BLINDS ARE CLOSED" }],
    // Closing takes the light away again, so the mood from opening is undone: going back
    // and forth is a wash and cannot be used to raise mood.
    effects: [{ var: "blinds", set: 0 }, { var: "mood", add: -5 }],
  },
  // The records cycle by themselves: each ordering waits for its turn in
  // `recordSort`, and finishing one moves it on (after color, round to alphabetical).
  "sort-records": sortStep(0),
  "sort-records-year": sortStep(1),
  "sort-records-fav": sortStep(2),
  "sort-records-color": sortStep(3),
  // The rest of the mood table (small numbers; see docs/tasks.md).
  doomscroll: { effects: [{ var: "mood", add: -8 }, { var: "battery", add: -BATTERY.doomscrollCost }] },
  // Issue 088: the phone fills up. Nothing drains it and nothing reads it, so this is all it does.
  "charge-phone": { effects: [{ var: "battery", set: 100 }] },
  journal: { effects: [{ var: "mood", add: 6 }], pointsBonus: { var: "mood", perUnit: 0.2 } },
  draw: { effects: [{ var: "mood", add: 6 }], activity: { type: "draw" } },
  shower: { effects: [{ var: "mood", add: 6 }] },
  "brush-teeth": { effects: [{ var: "mood", add: 2 }] },
  "water-plant-droop": { ...STATE_GATED, requires: REVIVE_REQUIRES, effects: [...WATER_EFFECTS, { var: "mood", add: 4 }] },
  "water-plant": { ...STATE_GATED, requires: WATER_REQUIRES, effects: [...WATER_EFFECTS, { var: "mood", add: 3 }] },
  // Offered only when the other two are not (the soil is damp), so it never lies.
  "check-plant": {},
  // The spray bottle: the low plant in the bowl gets a fresher picture for a while (`bowlMist`). Offered only while it is
  // not misted, so it never lies; the soil rules of the plant pot are not touched. Nothing is lost when the look wears off.
  "mist-bowl": { ...STATE_GATED, requires: [{ var: "bowlMist", max: 0, reason: "STILL MISTY" }], effects: [{ var: "bowlMist", set: BOTANY_SKILL.mistHours }, { var: "mood", add: 1 }] },
  // Repotting (issue 247): the pot list (activities/pot-look.ts) sets `potLook` to the pick when you confirm; the effects here are the soil
  // (the dry clock starts over, no growth counted). Offered only once the soil has dried a little, so a repot always does something: right
  // after watering or a repot the soil is fresh already and the task says so (the same idea as STILL MISTY).
  "repot-plant": { ...STATE_GATED, requires: [{ var: "plantDry", min: 0.001, reason: "SOIL IS FRESH" }], effects: [{ var: "plantDry", set: 0 }, { var: "mood", add: 3 }] },
  "take-trash": { effects: [{ var: "mood", add: 2 }] },
  sit: { effects: [{ var: "mood", add: 2 }] },
  // A gag: moves piles around and changes nothing, so it pays points and little
  // else. A long cooldown keeps it from being farmed.
  "tidy-desk": { cooldown: 90 },
  nap: {
    cooldown: 60,
    activity: { type: "sleep", kind: "nap" },
    requires: [{ var: "energy", max: NAP.below, reason: "NOT SLEEPY ENOUGH" }],
    // The bed stays as it is: this is the sofa.
    effects: [{ var: "energy", add: NAP.energy }, { var: "clock", add: NAP.hours }, { var: "plantDry", add: NAP.hours }, { var: "bowlMist", add: -NAP.hours }, { var: "mood", add: 3 }],
  },
  "admire-art": {
    cooldown: 60,
    effects: [{ var: "mood", add: 8 }, { var: "artPiece", add: 1 }],
    activity: {
      type: "cutscene",
      steps: [
        // No walk: the view is a picture of the south gallery wall. It pushes in
        // on one piece, then the next time on another (art-pieces.ts has the text).
        { view: "view-gallery-wall" },
        { pick: { var: "artPiece", scenes: ART_SCENES } },
      ],
    },
  },
  reheat: { requires: [NO_CLEAN_PLATES, NO_TAKEOUT, NO_FOOD_YET], effects: [dirty(1), { var: "plate", set: 1 }, { var: "energy", add: 8 }, { var: "mood", add: 2 }] },
  // Issue 216: the food is already plated, so eating it never needs a clean plate (only making a new one does).
  // It still adds dirty dishes; the variable clamps at its limit (9), so the sink task is unaffected.
  "eat-dinner": { requires: [NO_TAKEOUT, FOOD_ON_TABLE], effects: [dirty(2), { var: "plate", set: 0 }, { var: "energy", add: 15 }, { var: "mood", add: 6 }] },
  cook: { requires: [NO_CLEAN_PLATES, NO_TAKEOUT, NO_FOOD_YET], effects: [dirty(2), { var: "plate", set: 1 }, { var: "energy", add: 5 }, { var: "mood", add: 4 }] },
  // Issue 153. Ordering sets `takeoutOrdered` and the game queues the meal (game.ts); one at a time,
  // and not while one is on the table. Eating pays less than cooking and leaves no dishes, only a
  // box to flatten and recycle. Both are gated by state, so no cooldown.
  "order-takeout": {
    ...STATE_GATED,
    requires: [
      { var: "takeoutOrdered", max: 0, reason: "THE TAKEOUT IS ON ITS WAY" },
      { var: "takeout", max: 0, reason: "TAKEOUT IS WAITING" },
    ],
    effects: [{ var: "takeoutOrdered", set: 1 }],
  },
  "eat-takeout": {
    ...STATE_GATED,
    requires: [{ var: "takeout", min: 1, reason: "NO TAKEOUT" }],
    effects: [{ var: "takeout", set: 0 }, { var: "plate", set: 0 }, { var: "boxes", set: 1 }, { var: "energy", add: 15 }, { var: "mood", add: 5 }],
  },
  // Mash keys to type. How fast it goes decides how well the work went. What
  // is typed depends on where: emails at the desk, code on the couch, a bit of
  // both in bed.
  work: working(EMAIL_LINES),
  "work-sofa": working(CODE_LINES),
  "work-bed": working(MIXED_LINES),
  // Press the arrows that appear.
  // Playing lifts mood, and more so when you are already in a good one.
  guitar: {
    activity: { type: "notes", count: 6 },
    effects: [{ var: "mood", add: 10 }],
    pointsBonus: { var: "mood", perUnit: 0.3 },
  },
  // The record player picks the soundtrack (issue 009a): a menu of the records
  // in music/tracks, and one to stop. Choosing pays like playing guitar does and
  // lifts mood a little, but only when it is a different record from the one on and
  // the payout window is over (issue 068); every other way out ends quietly. While a
  // record plays, mood climbs more (sound feature).
  "make-track": { activity: { type: "make-track" } },
  // Pays per delivered card from inside the activity, so no points of its own.
  "study-spanish": { activity: { type: "flashcards" } },
  "record-play": {
    effects: [{ var: "mood", add: 5 }],
    activity: { type: "record-player" },
    // Built when the player presses E, so it lists demos made since the game loaded.
    dialog: currentRecordMenu,
  },
};

// Looking in the mirror (issue 041): one task per variant, all on the vanity.
// The vanity offers the first that can start, so being worn out wins, and
// otherwise the hour decides. Each has its own cooldown, which also lets the
// vanity go back to brushing teeth in between. They share an `exclusive` name,
// so when two could start (worn out in the daytime) only the first is offered
// and the choice cycle never lists the mirror twice.
const mirror = (id: string, name: string, dialog: Task["dialog"], requires: Requirement[]): Task => ({
  id, name, prompt: "Look in mirror", duration: 0, points: 15, cooldown: 60, dialog, requires, exclusive: "mirror",
});
const MIRRORS: Task[] = [
  mirror("mirror-tired", "Look in mirror", MIRROR_TIRED, [
    { var: "energy", max: MIRROR.tiredBelow, reason: "NOT WORN OUT" },
  ]),
  mirror("mirror-morning", "Look in mirror", MIRROR_MORNING, [
    { var: "clock", min: MIRROR.morningFrom, max: MIRROR.dayFrom, reason: "NOT MORNING" },
  ]),
  mirror("mirror-day", "Look in mirror", MIRROR_DAY, [
    { var: "clock", min: MIRROR.dayFrom, max: MIRROR.nightFrom, reason: "NOT DAYTIME" },
  ]),
  mirror("mirror-night", "Look in mirror", MIRROR_NIGHT, [
    {
      anyOf: [{ var: "clock", min: MIRROR.nightFrom }, { var: "clock", max: MIRROR.morningFrom }],
      reason: "NOT NIGHT",
    },
  ]),
];

// How the player looks while a task runs (issue 045): a `pose` (a scene over
// the furniture they face) and/or a `held` item. See poses.ts. A pose plays only
// at the piece it belongs to, so doomscroll sits on the sofa but not on the bed;
// `held` is what is drawn when there is no pose.
const LOOKS: Record<string, Pick<Task, "pose" | "held">> = {
  doomscroll: { pose: "sit-sofa" },
  "work-sofa": { pose: "sit-sofa", held: "laptop" },
  nap: { pose: "sit-sofa" },
  "work-bed": { held: "laptop" },
  work: { pose: "type-desk", held: "laptop" },
  "study-spanish": { pose: "type-desk", held: "laptop" },
  journal: { held: "book" },
  draw: { held: "book" },
  "look-sketchbook": { held: "book" },
  "hang-drawing": { held: "book" },
  guitar: { pose: "guitar", held: "guitar" },
  sleep: { pose: "sleep-bed" },
  shower: { pose: "shower-tub" },
  "drink-coffee": { pose: "eat-table", held: "mug" },
  "eat-dinner": { pose: "eat-table" },
  "eat-takeout": { pose: "eat-table" },
  reheat: { pose: "eat-table" },
};

// When each task is at its best (issue 009d): finishing it then pays
// TIME_OF_DAY.bonusMultiplier times the points. Hours since midnight, from up to
// (not including) to; a window with `to` before `from` runs past midnight.
// The mirror lines only exist in their own hours, so they match MIRROR.
const at = (from: number, to: number): HourWindow => ({ from, to });
const GOOD_HOURS: Record<string, HourWindow[]> = {
  "make-bed": [at(6, 11)],
  "open-blinds": [at(6, 10)],
  "close-blinds": [at(19, 24)],
  "water-plant": [at(7, 11)],
  "water-plant-droop": [at(7, 11)],
  "sort-records": [at(17, 23)],
  "sort-records-year": [at(17, 23)],
  "sort-records-fav": [at(17, 23)],
  "sort-records-color": [at(17, 23)],
  work: [at(9, 17)],
  "work-sofa": [at(9, 17)],
  "tidy-desk": [at(8, 11)],
  journal: [at(5, 8), at(20, 24)],
  "record-play": [at(17, 23)],
  coffee: [at(6, 11)],
  "coffee-stove": [at(6, 11)],
  "drink-coffee": [at(6, 11)],
  reheat: [at(12, 14), at(18, 21)],
  "eat-dinner": [at(18, 21)],
  "eat-takeout": [at(18, 21)],
  nap: [at(13, 16)],
  "admire-art": [at(15, 19)],
  draw: [at(15, 19)], // the afternoon, so it does not compete with the journal (issue 260)
  guitar: [at(17, 23)],
  "take-trash": [at(18, 22)],
  cook: [at(17, 20)],
  dishes: [at(19, 23)],
  "brush-teeth": [at(6, 9), at(21, 24)],
  shower: [at(6, 10), at(20, 23)],
  sleep: [at(22, 4)],
  "mirror-morning": [at(6, 10)],
  "mirror-night": [at(21, 24)],
  contemplate: [at(22, 3)],
};

// Changing the decor (issue 062 stage 2): one task per slot that names an object.
// It opens the swap list (activities/swap-decor.ts) and is only offered when the
// slot has something else to put in it. It pays nothing, changes no mood and has
// no cooldown: arranging your things is not a chore to score.
export const SWAP_PROMPT: Partial<Record<DecorKind, string>> = {
  art: "Change painting",
  plant: "Change plant",
  lamp: "Change lamp",
  rug: "Change rug",
  trinket: "Display trinket",
  coffee: "Change coffee gear",
  outfit: "Change clothes",
  furniture: "Change furniture",
};
export const swapTaskId = (slotId: string) => `swap-${slotId}`;
// A slot whose kind's prompt would be the same as another slot's at a neighbouring object says more (the rug under the bed).
// The bookshelf's plant task covers the vase, the bowl and the plant pot (issue 182): one list, so it is plural.
const SWAP_PROMPT_SLOT: Record<string, string> = { "rug-bed": "Change bed rug", "plant-shelf": "Change plants", "tree-floor": "Change tree", "furniture-record-stand": "Change record stand",
  "furniture-nightstand": "Change nightstand", "furniture-desk": "Change desk", "furniture-sofa": "Change sofa", "furniture-bookshelf": "Change bookshelf",
  "sill-window-upper": "Change sill", "sill-window-lower": "Change sill" };
const SWAPS: Task[] = DECOR_SLOTS.filter((s) => s.object && !s.via).map((s) => {
  const prompt = SWAP_PROMPT_SLOT[s.id] ?? SWAP_PROMPT[s.kinds[0]] ?? "Change it";
  return { id: swapTaskId(s.id), name: prompt, prompt, duration: 0, points: 0, cooldown: 0, decorSlot: s.id, activity: { type: s.kinds[0] === "outfit" ? "outfit-slots" : DECOR_SLOTS.some((o) => o.via === s.id) ? "pot-slots" : "swap-decor" } };
});

// Looking closely at a displayed trinket (issue 185, stage B of docs/trinket-display-design.md): one task per trinket
// slot, only offered while the slot holds something (`heldSlot`). It opens the close-up card (activities/examine.ts),
// pays nothing, has no cooldown and always ends quietly. Its name and prompt follow the item ("Examine alebrije owl")
// and it is only offered on the one tile of the piece that holds the slot (d6: the prompt only appears where the item is).
export const examineTaskId = (slotId: string) => `examine-${slotId}`;
const EXAMINES: Task[] = DECOR_SLOTS.filter((s) => s.object && !s.via && (s.kinds.includes("trinket") || s.kinds.includes("instrument"))).map((s) => ({
  id: examineTaskId(s.id), name: "Examine trinket", prompt: "Examine trinket", itemWord: "trinket", duration: 0, points: 0, cooldown: 0,
  // Only a trinket or an instrument is looked at: a sill (issue 235) also holds plants, which have nothing to examine.
  heldSlot: s.id, heldKinds: ["trinket", "instrument"], zoneX: s.area.x + s.area.w / 2, activity: { type: "examine" },
}));

// Opening a delivered package (issue 062 stage 3a): no points, no cooldown, a quiet end.
const COLLECT: Task = { id: "collect-delivery", name: "Open package", prompt: "Open package", duration: 0, points: 0, cooldown: 0, delivery: true, activity: { type: "collect-delivery" } };

// Tasks that need the state or a dialog, so they are not in the content list above.
const EXTRA: Task[] = [
  COLLECT,
  {
    id: "sleep",
    name: "Go to sleep",
    prompt: "Go to sleep",
    duration: 9, // = SLEEP.sleep total (fall + asleep + wake)
    points: 40,
    cooldown: 60,
    activity: { type: "sleep", kind: "sleep" },
    requires: [
      {
        anyOf: [
          { var: "energy", max: ENERGY.sleepBelow },
          { var: "clock", min: CLOCK.lateFrom },
          { var: "clock", max: CLOCK.lateUntil },
        ],
        reason: "NOT TIRED YET",
      },
    ],
    // At least seven hours go by (and never waking before 06:30), and the bed is a mess again.
    effects: [
      { var: "energy", set: 100 },
      { var: "bedMade", set: 0 },
      { var: "clock", wake: SLEEP_WAKE },
      { var: "plantDry", addSkipped: true },
      { var: "bowlMist", set: 0 },
      { var: "mood", add: 10 },
    ],
  },
  ...MIRRORS,
  ...EXAMINES,
  ...SWAPS,
  ...SIDE_PROJECTS.map(sideProjectTask),
  {
    id: "contemplate",
    name: "Contemplate",
    prompt: "Contemplate",
    duration: 0,
    points: 5,
    cooldown: 30,
    dialog: CONTEMPLATE,
  },
];

export const TASKS: Task[] = [...CONTENT.map((t) => ({ ...t, ...STATE_RULES[t.id] })), ...EXTRA].map(
  (t) => ({ ...t, ...LOOKS[t.id] }),
).map((t) => (GOOD_HOURS[t.id] ? { ...t, goodHours: GOOD_HOURS[t.id] } : t));
