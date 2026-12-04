// Importing this registers the built-in kinds of activity. Add a new kind by
// writing a class that extends `BaseActivity` and calling `registerActivity`
// with its name; nothing else needs to change.
import "./wait";
import "./sleep";
import "./dialog";
import "./cutscene";
import "./typing";
import "./notes";
import "./fingerstyle";
import "./make-track";
import "./swap-decor";
import "./examine";
import "./draw";
import "./sketchbook";
import "./hang-drawing";
import "./fridge-door";
import "./outfit-slots";
import "./pot-slots";
import "./pot-look";
import "./take-cutting";
import "./collect-delivery";
import "./flashcards";
import "./record-player";

export { WaitActivity } from "./wait";
export { SleepActivity } from "./sleep";
export { DialogActivity } from "./dialog";
export { CutsceneActivity, type CutsceneStep } from "./cutscene";
export { TypingActivity, SNIPPETS, isTypingKey } from "./typing";
export { NotesActivity, ARROW } from "./notes";
export { FingerstyleActivity } from "./fingerstyle";
export { MakeTrackActivity } from "./make-track";
export { SwapDecorActivity } from "./swap-decor";
export { ExamineActivity } from "./examine";
export { DrawActivity } from "./draw";
export { SketchbookActivity } from "./sketchbook";
export { HangDrawingActivity } from "./hang-drawing";
export { FridgeDoorActivity } from "./fridge-door";
export { OutfitSlotsActivity } from "./outfit-slots";
export { PotSlotsActivity } from "./pot-slots";
export { PotLookActivity } from "./pot-look";
export { FlashcardsActivity } from "./flashcards";
