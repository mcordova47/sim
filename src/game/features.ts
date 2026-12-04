import { attachAchievements } from "./achievements/feature";
import type { Game } from "./game";
import { attachParticles } from "./particles/feature";
import { levelNumber, skillById, skillLevel } from "./skills";
import type { Level } from "./sound/guitar-skill";
import { attachSound } from "./sound/feature";
import { attachTimeOfDay } from "./time-of-day/feature";

// Switches on the optional features (sound, particles, achievements, the
// day/night cycle). Each one is a module that subscribes to `game.events` and,
// if it draws, registers a layer with `game.addLayer`. Adding a feature is one
// line here, so features don't have to edit `game.ts`.
export function attachFeatures(game: Game): { unlockAudio(): void; offerPairing(key: string): void; devSetTaskCounts(counts: Record<string, number>): void } {
  // The guitar's level is the saved skill record (issue 224), which the stats keep.
  let level = (): Level => "notes";
  const sound = attachSound(game, { guitarLevel: () => level() });
  const achievements = attachAchievements(game);
  const guitar = skillById("guitar")!;
  level = () => skillLevel(achievements.stats.toJSON().skills[guitar.id], guitar.levels) as Level;
  // BOTANY (issue 220): the decor and the tasks ask for the level; without this (a bare game) nothing waits for it.
  game.decor.skillLevel = (id) => {
    const skill = skillById(id);
    return skill ? levelNumber(achievements.stats.skillRecord(id), skill.levels) : 1;
  };
  // ART (issue 260): the Draw task asks for the level.
  const art = skillById("art")!;
  game.artLevel = () => levelNumber(achievements.stats.skillRecord(art.id), art.levels);
  attachTimeOfDay(game);
  // After the time of day, so particles are drawn over its tint and stay bright at night.
  // The notes from the record player stop while the record is ducked for the night's sleep.
  attachParticles(game, {
    musicPlaying: () => sound.track !== null && !sound.muted && !((game.sleepScene?.settings.duckTo ?? 1) < 1),
  });
  // The dev music lab's encounter hook (issue 122) finds the engine here; a build drops this line.
  if (import.meta.env.DEV) (globalThis as { simSoundEngine?: unknown }).simSoundEngine = sound.engine;
  // A phone has no key press to start audio; the touch layer calls this from a real touch.
  return { unlockAudio: () => sound.engine.unlock(), offerPairing: (key) => achievements.offerPairing(key), devSetTaskCounts: (counts) => achievements.devSetTaskCounts(counts) };
}
