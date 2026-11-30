# Fingerstyle: a timing game for the guitar (issue 225 research)

**Revised 2026-11-29 after Marc's answer to d1.** Marc found that the level 6 groove (a loop with the arrows' melody notes over it, in the plain notes task) did not work well without correct timing, so **the timing game takes over the groove's role**: the melody-over-a-loop lives in the timing game and the plain notes task no longer plays a groove. Sections 0, 2.1, 2.6, 2.7, 5, 6, 8 and 9 are rewritten for that; the rest (the timing numbers, the cue design, the exploit rules) is unchanged. The first version of this note (a second task at a new level 7) is kept as option 3 of decision d6.

Status: research and design only. Nothing is built, no game code changed. Written 2026-11-29 so it can be read without Claude. Open decisions are in the issue file (`issues/225-fingerstyle-research.md`, `decisions`; answer them with `npm run issues -- answer 225 d1 "..."`); section 9 lists them with a recommended default each. Numbers marked **simulated** come from a throwaway script (section 10); nothing here has been heard.

## 0. The short version

- Today the guitar's top level (level 6, "groove", name FINGERS, SOMEHOW, from 55 finished sessions) plays a looping fingerpicked pattern while the plain notes task shows random arrows; each arrow plays a melody note over the loop and is pulled onto one of the pattern's four silent slots a bar if pressed within 0.12 s before it ("snap"). The arrows are random and unrelated to the slots, so nothing asks the player to play *in time*, which is why it did not work (Marc). At level 6 today there are no chords either: the arrows play only melody notes over the loop.
- **Recommended plan (decision d6, option 1): the timing game replaces the groove, at level 6 itself, as the behaviour of the one guitar task.** At levels 1 to 5 the guitar task is the notes game exactly as today (chords per level unchanged). At level 6 the same task, same id `guitar`, same prompt, same object, runs the timing game instead: the loop plays from the start, the game shows which arrow goes on which silent slot ahead of time, and you play the melody into the gaps. No new task, no Tab cycle, no new level, no new saved field.
- Why this is the cleanest: the task id stays `guitar`, so the guitar-on-its-stand code (`syncGuitar`), the pose and held guitar, the hours table, the achievement `guitar-3`, the skill's session count (`taskCounts.guitar`), the saved record and the sync merge all need no change at all. There is no hidden-task check; the one new piece of plumbing is a skill-level member on `ActivityHost`, set from features.ts, read once when the task starts (section 2.1). The skills page stays 6/6. The migration is a no-op (section 5). Nobody loses anything: a level 6 player today hears a loop with melody notes and nothing else; they get the same loop and melody, now with a cue.
- Everyone already at level 6 (55 or more finished sessions) has the timing game the first time they next play the guitar. That is intended, because it *replaces* the groove they already had. Marc's earlier concern (not landing at the top the moment something new ships) was about a new top level; with no new level there is nothing to land on, and the alternative (taking the groove away and making level 6 players wait for the replacement) would be a loss, against quiet collecting. If Marc wants a fresh level anyway, d6 option 3 keeps it (and then d2, 25 sessions, applies; under option 1 d2 does not apply).
- Cues: a short lane of upcoming arrows scrolling toward a marker (about 40 lines to draw), with a stepped, non-scrolling version for reduced motion. One lane, one arrow at a time, because the game reads one arrow a frame.
- A hit is the right arrow within 0.12 s either side of its slot. A miss costs nothing (d3: a soft muted thunk for a wrong arrow, a right arrow a little off plays where it fell). Quality scales points exactly as the other mini-games do (0.5x to 1.5x); no new scoring.
- **Simulation finding:** the snap that exists today only forgives an arrow pressed *early*; a player who aims exactly at the slot is "late" half the time (34 to 43 percent hits). The judge must be symmetric, and a latency nudge matters (d4: 80 ms of late input takes a steady player from 98 to 74 percent).
- **Code facts that shape the build:** (1) with the groove leaving the notes task, `feature.ts`'s `playGroove` path (lines 229 and 265, `level === "groove"`), the snap (`groove.snap`, `GuitarGroove.highSlotNear`) and their tests are the part that goes, while the loop itself (`guitar-groove.ts`, `grooveBar`, `melodyNote`, the slots) is kept and is exactly what the timing game plays over. (2) The previous finding, that adding a new level id would silently turn the groove off, only matters under d6 option 3.
- Build first: the pure timing logic and the activity (nothing visible: no task starts it yet), then the sound, then the switch that makes the guitar task run it at level 6 and retires the old groove path. Sizes and ready-to-paste issues are in section 8.

## 1. How the guitar works today

### 1.1 The task, the activity, the object
- The task is `guitar` in `src/game/tasks.ts`: "Play three chords" (prompt "Play guitar"), 55 points, `activity: { type: "notes", count: 6 }`, effect mood +10, `pointsBonus` mood x 0.3. Good hours 17:00 to 23:00. It sits on the guitar piece (`src/game/apartment.ts`, the piece `guitar`, `tasks: ["guitar"]`), on a stand in the main room against the south wall by the sofa. While it runs the player takes the `guitar` pose (`src/game/poses.ts`) holding the guitar, and the state variable `guitarOut` is 1 (derived in `game.ts`, no task sets it) so the stand is drawn empty (issue 107). The instrument can be swapped (issue 195, decor slot `guitar`); a nylon-string guitar changes the voice, not the level (issue 108).
- (Only options 2 and 3 meet this.) Several tasks at one object: the player cycles with Tab/Q (Shift reverses); tasks that cannot start are left out of the cycle, and only when none can start is the first shown greyed with its reason (`docs/tasks.md`, issue 039). A new task at the guitar is therefore invisible until it can start.
- The activity is `NotesActivity` (`src/game/activities/notes.ts`, constants `NOTES` in `config.ts`): a random line of arrows (6, at most 14), each shown for `NOTES.window` 1.2 s with a 0.3 s gap and a 0.6 s lead-in. A press of the matching direction is a hit, any other press or the time running out is a miss. Quality = hits / notes, which scales the points between 0.5x and 1.5x (`ACTIVITY.minQualityFactor`, `maxQualityFactor`; `interaction.ts`). It draws a box with the arrows and a shrinking bar; it makes no sound. It is cancellable with Escape (a cancelled session pays nothing and does not count). It takes one direction per frame (`Controls.dirPressed`, the newest key; `keyboard.ts` ignores key repeat).
- The sound is made elsewhere: `SoundFeature` (`src/game/sound/feature.ts`) sees an arrow press while a `notes` activity runs and plays the note. It never asks the activity whether the press was a hit.

### 1.2 Skill levels, in the design of issues 114, 114a, 114b
`docs/guitar-skill-design.md` is the full design (read its sections 3 to 6b). Summary:
- Six levels, data in `GUITAR_SKILL.levels` (`config.ts` line 1015). Each is one more step of richness; none changes the minigame, none adds pressure.

| level | id | what the four arrows play (left, down, up, right = I, IV, V, vi) |
|---|---|---|
| 1 | notes | one note each (A major triad notes) |
| 2 | chords | A, D, E, F#m |
| 3 | sevenths | Amaj7, Dadd9, E7, F#m7 |
| 4 | open | Asus2, Dsus2, Esus4, F#m11 |
| 5 | jazz | Amaj9, D6/9, E13, F#m9 |
| 6 | groove | a loop underneath; the arrows play melody over it |

- Pitch and key are A major (`SOUND.noteKeys`: left A, right C#, up E, down the E below). A press plays exactly its own stroke (down then up alternately for chords) and nothing continues: rhythm is the player's.

### 1.3 The level 6 groove (issue 114b)
Pure functions in `src/game/sound/guitar-skill.ts`, the scheduler in `src/game/sound/guitar-groove.ts`, data in `GUITAR_SKILL.groove`.
- A Travis-style fingerpicking loop on the **music bus** at 460 plucks a minute: one pluck = 60/460 = **0.1304 s**. A bar is 16 plucks = **2.087 s**; one chord per bar; the progression is **A, E, F#m, D** (4 bars, 8.35 s, then round).
- The bar is the pattern `rmah rham rmah rham` (`groovePattern()`); letters are string roles (r thumb on the root string, a thumb on the alternate bass, m a mid-string finger, h the rest). `h` is the slot left empty for the melody. **The `h` slots are plucks 3, 5, 11 and 13 of each bar**, so they come 0.261 s, 0.783 s, 0.261 s and 0.783 s apart (average 0.522 s: the "about every 0.52 s" in `docs/ideas.md`). Odd plucks are late by `swing` 0.01 of a pluck (1.3 ms; all four `h` slots are odd).
- The melody: an arrow plays an interval above the chord's root (`melody[chord]`, order left, right, up, down: A, D, E `[0,4,7,9]`, F#m `[0,3,7,10]`, two octaves up), at gain 0.6 with a pitch tilt, in the instrument's own voice on the effects bus. It is always a note of the chord sounding.
- **Snap** (`groove.snap`, on by default): `GuitarGroove.highSlotNear(now, window)` returns the `h` slot within `window` = **0.12 s** of the press, and the note is played on that slot if it lies ahead (at most 120 ms late, never before the press) and takes that slot's bar's chord. If the slot is already past, or none is near, the note plays at once. This is the existing "hit window", but only the early half of it exists (see section 4).
- Scheduling: no timers. Each frame `update(synth)` hands the audio clock every event in the next `MUSIC.lookahead` (0.25 s); events later than `MUSIC.skipLate` (0.08 s) are skipped; a long stall jumps whole bars. The origin is the first arrow press plus `leadIn` 0.05 s. The groove stops when the notes activity ends or the game pauses. While a record plays, the record is ducked to a third (`duck`, `duckFade`).
- The sound engine: `Synth.voice(voice, start, options, bus)` places a voice at an exact audio-clock time on any bus; `Synth.play(def, options, delay)` plays an effect after a delay (the effects bus counts against `SOUND.maxVoices`, 96; the music bus does not). Voices are `SOUND.guitarStrings` (steel, nylon) with a pick tick.

### 1.4 Skills table and saved progress (issues 218, 219, 224)
- `SKILLS` in `config.ts`: `{ id: "guitar", accrues: { kind: "tasks", ids: ["guitar"] }, levels, legacyFrom: [0, 4, 10, 20, 35, 55] }`. Levels are increments: `more` = 0, 4, 6, 10, 15, 20 finished guitar sessions each.
- The skill saves `stats.skills.guitar = { level, base }` (`level` 1-based, never lowered; `base` the count when that level was reached or when the next level first appeared, null at a ceiling). Everything is in `src/game/skills.ts` (`settleSkill`, `skillProgress`, `mergeRecords`); the full model is the "Progress model" section of `docs/skills-research.md`. A level added to the end of the table "starts from now": a player at the old top gets `base` = their count when the game next loads, and needs the new row's `more` sessions from there.
- The skills page (issue 219) shows the level and its name/line, and a numeric `current/ceiling` (6/6 today); progress toward the next level is deliberately not shown (issue 224 d2).
- Dev shortcuts exist for exactly this change: `?skills=guitar:100` sets counts and `?skilladd=guitar` adds a dev-only seventh row (`src/game/achievements/skills-dev.ts`); `?guitarskill=6`, `?guitarsnap=off`, `?guitartilt=` for the sound.

### 1.5 Screen and input
- The picture is 320 x 192 game pixels at 1x on desktop (`DESKTOP_VIEW`, 20 x 12 tiles of 16) and 224 x 208 on a phone (`NARROW_VIEW`). On a phone the arrows are a touch d-pad that raises ordinary key events (`src/input/touch.ts`): `W A S D` for the four directions, so the activity sees the same `dirPressed`. Nothing carries a timestamp: a press is judged at the frame that reads it (up to 16.7 ms after the key went down, 8.3 ms on average).
- Reduced motion: `src/game/reduced-motion.ts` reads the setting; `docs/reduced-motion.md` is the audit (strong motion is replaced; small local player-caused motion is fine).

## 2. What the fingerstyle mode is

### 2.1 Name, place, start and end
_(Revised for d1. Under d6 option 1 the timing game is what the one guitar task does at level 6; the notes below describe it, and the old second-task wording survives only for options 2 and 3.)_
- **Name:** it is still the guitar task, "Play three chords" / prompt "Play guitar" (`guitar`); the activity type is `fingerstyle`. How the task picks it: the task's `activity` spec says "notes below level 6, fingerstyle from level 6" and this is the real cost of option 1, larger than a field on the spec. (i) `ActivityHost` (`activity.ts`) has no skill level and `Game` knows nothing of skills; the saved level reaches the game only as a closure built in `features.ts` after the `Game` (only the sound feature reads it today, as `guitarLevel`). So a new optional host member (a `skillLevel(id)` function, with level 1 as the test default) set from `features.ts`, the way `game.jukebox` is, read once per task start (cheaper than the per-frame `hidden` check options 2 and 3 need). (ii) The sound feature dispatches on the *spec* type: `item.activity?.type === "notes"` / `!== "notes"` at `feature.ts` lines 163, 422 and 432 (163 starts a session, 422 dispatches keys, 432 is the groove's stop test). If the level picks the activity at start, the spec type is still `notes` at level 6, so those three must test the activity that actually runs (or the task spec must name two activities by level, `notes` below 6 and `fingerstyle` from 6, resolved before the sound feature sees it). (iii) Activity validators are static, so they must accept both. (iv) The dev override `?guitarskill=6` only starts the timing game if the host honours it. Either way the name of the task may want new words at level 6 ("Play three chords" stops being true): Marc's text; a prompt that is the same at every level ("Play guitar") avoids it.
- **Where:** at the guitar's stand, the same pose and held guitar as today. Nothing keyed by task id changes (`syncGuitar` in `game.ts` line 477, the pose and hours tables in `tasks.ts` lines 317 and 354, the achievement `guitar-3`): that is the main reason for option 1.
- **Start:** E at the guitar. A lead-in of one bar (2.09 s: the loop plays alone, no cue, so you can hear where the beat is), then cues.
- **End:** after two passes of the 4-bar progression (about 17 s of play at 8.35 s a pass, plus the lead-in bar, about 19 s); the loop plays out one bar of its last chord and fades; the result is the quality (share of cues hit). Escape cancels at any time (the loop stops, notes already given to the audio clock ring out; nothing is paid or counted), like every activity.
- **Duration, points, effects:** the task has no fixed duration (the activity ends itself, like notes; the timing game is about 19 s against about 9 s for the notes game, so the same 55 points is a longer session: a number Marc can tune, the quality factor and repeat decay apply as always). Same as the guitar: 55 points, mood +10, `pointsBonus` mood x 0.3, good hours 17 to 23, repeat decay and combo as for every task. Nothing about the scoring philosophy changes; section 4.4 checks it cannot be exploited.
- **Cooldown:** the default task cooldown applies; there is nothing to farm because quality scales points only between 0.5x and 1.5x.

### 2.2 The cue: which key, and when
The loop already tells you when (the empty slot is audible as a hole in the pattern). The cue adds which arrow and a warning.
- **Lane (recommended).** A strip across the lower part of the picture: a marker at the left third, arrows drawn to its right at a position `(slotTime - now) * pxPerSecond`, scrolling left toward the marker. Using 12 px per pluck (92 px/s), the next 1.56 s (12 plucks, up to 4 cues on the closest-packed stretch, usually 3) is 144 px. On the 224-wide phone picture that is too wide beside a marker at the left third (about 5 px of margin), so the phone shows 8 plucks (96 px, 2 to 3 cues) or a smaller step per pluck; the build issue fits it. On 320 there is room to spare. The next arrow is bright, later ones dim (the notes game's colours: `butter` now, `dusk` waiting, `leaf` hit, `brick` missed is avoided: see 2.5). The arrow is the pixel font's `^ V < >` characters already used by `ARROW` in `notes.ts`, at scale 2. About 40 lines of drawing, no new art.
- **Marker tick:** a very quiet, short tick exactly on each slot (a wood tap or a closed-hand pat), on the music bus so it never counts against the voice cap. It is the "quiet tick on the approaching slot", and it doubles as a metronome for the beat the loop leaves open. Off in the settings if it annoys; judge by ear (section 11).
- **Flash:** not used (a flash on the slot is the thing reduced motion would have to remove). The lane marker brightens for the 0.24 s of the window instead, which is a steady state, not a flash.
- **Lookahead and reading time:** on desktop the arrow of a cue is visible about 1.5 s ahead (about 1 s on the phone). For two cues 0.261 s apart you read the second while playing the first; the lane shows the next two or three for that reason.
- **Several lanes ("one per finger")?** No. The game takes one direction per frame (`dirPressed` is the newest key), and the melody is one voice. Two lanes would need two simultaneous presses and a real chord of keys: more input code, harder on touch, no musical gain. Revisit only if a "double stop" is wanted.
- **Same arrow twice in a row at 0.261 s** needs a release and a second press (key repeat is ignored; on the d-pad a quick tap does it). The pattern data avoids a repeated arrow across a 0.261 s gap (a data test, section 6).

### 2.3 What "a note at the right time" means
Each cue has a slot time `t` (from the loop's origin, the same `grooveSlotTime` the sound uses) and an arrow. A press of any arrow at time `p` counts for the cue whose slot is nearest to `p`, if `|p - t| <= window` with `window = 0.12 s` (the existing snap window; the widest window that never reaches the next cue is 0.130 s, half the 0.261 s gap). It is judged once:
- the right arrow inside the window: **hit**; the note is laid on the slot (if the press was early, at the slot's time; if late, at once, which is at most 0.12 s late);
- a different arrow inside the window: **miss**, and that cue is used up (so a second, right press 40 ms later does not rescue it: see 4.4);
- no press inside the window by `t + window`: **miss**;
- a press outside every window: free play (the note plays at once, counts for nothing; no penalty). It is how a player who gets lost still plays something.

### 2.4 Melodies: how they are chosen
- A **pattern** is data: for each of the 4 bars of the progression, a string of 4 characters, one per `h` slot (`L R U D` for the arrows, `.` for no cue at that slot). Example: `["L.R.", "U.D.", "R.LR", "DULR"]`. The note a cue sounds is `melodyNote(chord, dir)`, so it is always a note of the chord under it and in A major: a wrong *timing* is the only way to sound off.
- A set of about **12 patterns** is enough at first: 4 sparse (2 cues a bar, only the two slots 0.783 s apart, window could even be wider), 4 medium (3 cues), 4 full (4 cues a bar). Each is tagged with a density; a session picks one with the game's seeded random (`host.random()`), so tests are deterministic.
- Easy to extend: a new pattern is one more row in `FINGERSTYLE.patterns` in `config.ts`; a data test checks the shape (4 bars of 4, only `LRUD.`), no arrow more than 40 percent of a pattern's cues, no repeated arrow across a 0.261 s gap, at least 2 cues a bar. No code change to add one.
- No real songs: the patterns are short shapes over the groove's invented A, E, F#m, D progression, named by density if named at all (the cue shows no title).

### 2.5 What a miss does
Recommended (decision d3): **never a penalty.**
- Visual: the cue's arrow turns from bright to the dim colour and slides on; no red `X`, no counter, no "MISS" text, no shake. (`brick`, the notes game's miss colour, is not used: a miss is simply that the arrow was not played.)
- Sound: a *wrong arrow* inside a window plays a soft muted-string thunk (a short low-passed noise tap, gain around 0.3 of a note) instead of a note; an arrow that is right but early or late just plays where it fell. Silence is the other option (the slot stays empty). This is the wrong-note idea of issue 114's "Later ideas" made small: it never depends on skill, never gets louder, never takes anything away.
- No streak, no combo counter, no "perfect" tier, no letter grade. The result is the same quality scaling every mini-game has, which shows as the usual `NICE x1.20` or `SLOPPY x0.80` text only (`game.ts`).

### 2.6 How skill matters
Recommended (decision d5): **no tiers inside the mode.** Each session picks any pattern from the set. The skill is what unlocks it: level 6 (d6 option 1), reached by sessions of the notes game with chords at levels 1 to 5 as today. At level 6 nothing more is to be gained from the skill (it is the top), the same as today.

### 2.7 Reduced motion and accessibility
- **Reduced motion:** the lane does not scroll. Instead the arrows are drawn in a fixed row (the next three), the current one bright, and the row advances one place at each slot (a step, not a slide). A steady ring (filled while the window is open) replaces the marker's brightening. Nothing flashes in either mode, the lane is small and low-contrast changes only; per `docs/reduced-motion.md` scrolling of a small strip caused by the game is borderline, so the stepped version is under the setting and the scrolling version is the default. The activity reads the setting once at start, as the ad encounter does.
- **Readable cues:** the arrows are high-contrast pixel glyphs at 2x (scale 2, the size the notes game uses); the same colours as the notes game; colour is never the only signal (bright means now, position means when). The tick is optional.
- **No timing pressure at all:** this is the cost of option 1: at level 6 there is no plain notes game any more (today's level 6 notes task has no chords either, only the melody over the loop, so no chord-playing is lost). A player who wants no timing pressure at level 6 has none. Mitigations built into the mode: the hit window is generous (0.12 s each side), a miss never costs points beyond the quality multiplier (down to 0.5x, never below the task's minimum), the loop keeps playing, there are sparse patterns (two cues a bar), and the nudge setting (d4). If Marc wants a true no-pressure way, d6 option 2 (a second task next to the timing game, which plays the level 5 chords) provides it for the price of a hidden-task check and a few id changes (section 5.5).
- **No sound required:** the lane alone is enough to play (the pattern is visible), but the point of the mode is hearing it; with sound muted the activity still runs and judges (like the notes game), so nothing is lost.

## 3. Sound design of the mode
- The loop is the existing `GuitarGroove` (music bus), started by the activity at a known origin rather than "the first arrow press": the sound feature starts it when the fingerstyle activity starts (the same decision as `startGuitarSession`), so the cue schedule and the loop share one origin. The activity's clock is the **audio clock** (`SoundFeature` exposes `engine.now`; the activity gets it through the host, with a fake clock in tests), not an accumulation of frame deltas, so cues cannot drift against the loop.
- A hit plays `melodyNote(chord, dir)` on the slot (early press) or at once (late press) with the melody gain and tilt exactly as `playGroove` does today. The melody is never delayed more than by the existing snap rule.
- A wrong arrow in a window: the muted thunk (a new effect in `SOUND.effects`, a few lines of data).
- The cue tick: a new effect, scheduled from the same lookahead loop as the groove's plucks.
- The notes task no longer plays a groove at any level (section 5.4): the loop is only ever started by the timing game, so `playGroove`'s free-press path and the snap are removed, not extended.

## 4. Timing numbers (simulated)
Script and method in section 10. A player model: they aim at the slot, with a habitual bias (positive is late: audio, display or touch latency, a late habit) and a random spread (standard deviation, SD), plus the game reading keys per 60 Hz frame (0 to 16.7 ms late). 200,000 presses per cell. Percent of cues hit.

### 4.1 The existing snap forgives only early presses
Window as built (0.12 s before the slot, nothing after):

| spread SD | bias -40 ms | 0 | +40 | +80 | +120 |
|---|---|---|---|---|---|
| 20 ms | 94% | 34% | 1% | 0% | 0% |
| 50 ms | 70% | 43% | 17% | 4% | 1% |
| 100 ms | 44% | 37% | 27% | 17% | 9% |

A player who presses exactly on the slot is "late" half the time and loses those. This is fine for the current snap (it only decides whether the note is pulled onto the slot) and wrong for a judge.

### 4.2 A symmetric window (recommended): 0.12 s each side

| spread SD | -40 | 0 | +40 | +80 | +120 |
|---|---|---|---|---|---|
| 20 ms | 100% | 100% | 100% | 94% | 34% |
| 35 ms | 99% | 100% | 98% | 81% | 41% |
| 50 ms | 96% | 98% | 92% | 74% | 43% |
| 75 ms | 86% | 89% | 82% | 66% | 46% |
| 100 ms | 75% | 77% | 72% | 61% | 46% |

How to read it: a player who is steady to 50 ms and has typical keyboard latency (0 to 40 ms) hits 92 to 98 percent; the same player with 80 ms of audio or touch lag hits 74 percent; at 120 ms (some Bluetooth output) a coin flip. That is why a latency nudge is recommended (d4). Typical human steadiness when tapping to a clear beat is 20 to 50 ms; a spread of 100 ms is a player who is not following the beat at all, who still hits three in four with +-0.12 (the reduced-motion setting must not narrow the window).
- Window 0.13 s (the widest without overlapping the 0.261 s neighbour): +2 to +7 points, not worth the edge.
- Window 0.08 s (tight): 88% at SD 50 and bias 0; 43% at +80 ms. Too hard for a quiet game.
- Window 0.18 s, only possible for cues on the 0.783 s gaps (slots 5 and 13 of a bar): 97% at SD 50, bias +80. Sparse patterns could use it; the build could carry the window per cue (data) if Marc wants an easy version. Not recommended first.

### 4.3 Latency, by source
- The game reads keys once a frame: 0 to 16.7 ms, mean 8.3, already in the table. The sound is placed on the audio clock, so the *scheduled* loop is exact; what lags is the speaker (output latency of the device; Web Audio reports `baseLatency` and, in most browsers, `outputLatency`) and the display (the cue draws at frame time). Both shift the player's perceived slot later: the player presses on what they hear and see, so the judge should be shifted by the output latency. Recommended: the judge uses `slot + offset` where `offset` = the audio context's `baseLatency + outputLatency` when the browser reports it (0 otherwise) plus a manual nudge from -100 to +100 ms in 20 ms steps on the pause screen (decision d4). Neither is verified on a real device.
- Phones: the touch d-pad raises key events from pointer events; a touch has its own latency (tens of ms). The nudge covers it too.
- Improvement to stamp: `keydown` events carry `event.timeStamp`; `Keyboard` does not keep it. Keeping the stamp of the newest direction press (a handful of lines) would remove the 0 to 16.7 ms frame quantisation from the judgment. Worth doing in the activity issue only if the first listening says the hits feel late (it is 8 ms on average).

### 4.4 No points exploit
- **Mashing.** Random arrows at a steady rate, judged by "any press in the window counts": 42% at 8 presses a second and 56% at 12 a second, well above chance. Judged by "the first press in a window decides" (the rule in 2.3): **25 to 24 percent**, which is exactly chance for one press of four arrows, at every rate tested (4, 8 and 12 a second). So the rule is: the first press in a window is the cue's answer, right or wrong. One press a frame at most (`dirPressed`), and key repeat is ignored, so holding a key does nothing.
- **One key only.** A key held or repeated hits only the cues that want it: a quarter of cues on balanced patterns (the data test caps any arrow at 40 percent of a pattern's cues).
- **Points.** The same 55, quality factor 0.5 to 1.5 (mashing at 25 percent quality pays 0.75x). Repeat decay (`SCORING.repeatDecay` 0.5 within 90 s) and the default cooldown apply. A session takes about 19 s of play for up to 83 points at best quality, before the mood bonus and good-hour multiplier the guitar task also gets; roughly twice the time of the guitar task for the same base points is intended (a longer, more attentive game) and is a number Marc can tune. No new rewards, no per-hit points, no streak.
- **Free play outside windows** counts for nothing and cannot fill a quality.

## 5. The guitar skill integration (revised for d1)

### 5.1 The levels do not change (option 1)
- The skills table stays six rows: `GUITAR_SKILL.levels` (`config.ts` line 1015), `SKILLS` and `legacyFrom` are untouched. Level 6 keeps its id `groove` and its name FINGERS, SOMEHOW (the name fits: it is the level where you play fingerstyle). Its one-line description (`line`: "A LOOP PLAYS UNDER THE ARROWS.") is no longer true and changes to something like "A TUNE PLAYS ON THE LOOP'S EMPTY NOTES." (Marc's text). The id `groove` could be renamed `fingerstyle`: ids are not saved (the save has the level *number*), but the rename touches tests and `Level` for no gain; keep it.
- The levels' chords (levels 2 to 5: simple, sevenths, open, jazz) are unchanged. Level 6's `chords: JAZZ` is only read by the notes game, which no longer runs at level 6; it can stay.
- What the notes task does at level 6 after the change: nothing, it does not run. The guitar task starts the timing game. (Under d6 option 2 the second, plain task at level 6 plays the level 5 jazz chords, i.e. `levelDef` of level 6 keeps its chord set; no groove.)
- Level number display and the skills page: 6/6 as today (the ceiling stays 6). The numeric `current/ceiling` needs no change; the page shows the level's name and the new line.

### 5.2 Who gets it, and when (d6, the decision)
- **Option 1 (recommended): level 6, immediately for everyone at 55 or more sessions, replacing the groove.** Intended and said plainly: these players had the groove; the timing game is its replacement. A player at level 5 gets it when they reach level 6 at the usual threshold. No new threshold, no `more` to choose (d2 does not apply).
- **Option 2:** also level 6, but as a second task "Play fingerstyle" beside the plain notes task (the plain one stops grooving and plays the level 5 chords at 6). Costs: the task needs a level check that hides it below 6 (`interaction.hidden`, game.ts line 244; greying would tease), a hook for the skill level into `Game` (the level reaches it only through `features.ts` today), `syncGuitar` extended to the new id, the pose and hours tables, a decision on `guitar-3`. Gains: a no-pressure way to keep playing. The previous version of this note described this plan with a level 7.
- **Option 3 (the first version of this note): a new level 7 and a second task**, the increment `more` chosen at release (d2 answered 25), counted from the moment the level appears so nobody lands at the top. Everyone at 6 would *lose* the groove in the notes task (it is removed) and wait 25 sessions for its replacement, which is a regression, so this option should keep the old groove until level 7 exists, meaning two groove code paths until the switch. Its migration check is section 5.5.
- Marc's earlier concern: "when it ships he must not already be at the top because he played guitar a lot" was about a *new top level*. It does not apply to option 1 because there is no new level and the mode replaces something he already had. It does apply to option 3 (hence d2). If the concern really covers "the timing game must be new to a high-count player", option 3 is the only way to honour it, at the cost above; that is the question d6 asks.

### 5.3 Migration check for option 1
Nothing is saved or merged differently, so the check is that nothing moves. Run against the real functions (`settleSkill`, `skillProgress`, `mergeRecords`, `src/game/skills.ts`) with the table unchanged (these are the cases issue 224's tests already cover; the build re-asserts them with the new level-6 behaviour):
- Counts 0 to 100 and 500, no record: the same levels as before (1 to 6), the same bases (a record `{6, null}` from 55 on).
- A saved `{ level: 6, base: null }` loads unchanged; a `{5, 35}` still reaches 6 at 55.
- Merge of any two records is unchanged (the merge never looked at the activity).
- A save written by the old groove and loaded by the new game, or the reverse (a device not yet updated): the level number means the same thing on both; the old device simply runs the old groove and the new one the timing game. The save has no field that says which game was played. A guitar session finished on either counts the same (`taskCounts.guitar`).
- A test in the build asserts that the guitar task at level 6 runs the timing activity and at levels 1 to 5 the notes activity, for every level.

### 5.4 What changes in the groove code and docs (option 1)
- `src/game/sound/feature.ts`: `startGuitarSession` sets `grooving` for level 6 (line 229) and `playArrow` sends level 6 to `playGroove` (line 265). Under option 1 the notes activity does not run at level 6, so those two branches, `playGroove`, the snap use (`GUITAR_SKILL.groove.snap`, `devGuitarSnap`/`?guitarsnap=off`, `options.guitarSnap`) and `GuitarGroove.highSlotNear` (used only by the snap) are removed or replaced by the timing game's own use of the loop (start at the activity's origin; ask the activity what a press was). The dev audition `auditionGroove` (loop alone, or arrows over it) stays useful for tuning and can call the same path. `?guitarskill=6` then starts the timing game.
- Kept: `GuitarGroove` (the scheduler: start/stop/update/chordAt), `groovePattern`, `grooveSlots`, `grooveSlotTime`, `grooveBar`, `grooveChord`, `melodyNote`, the voicings and the `GUITAR_SKILL.groove` data, the loop sound and its pitch tilt: exactly what the timing game plays over.
- Tests that change: `src/game/sound/guitar-groove.test.ts` (about 80 mentions of groove or snap; the loop, bar and slot tests stay; the snap tests go; the block "the groove in the game (level 6)", lines 346 to about 535, except its last test, the loop-alone dev audition, which stays, holds pause, cancel, mute, duck and voice-cap behaviours the timing game must keep, so those are **ported** to the timing game's tests in issue 229/230, not dropped), `guitar-skill.test.ts` (7 mentions: level 6 in `playKey`/`levelDef` expectations), `skills.test.ts` (3 mentions; counts only, unchanged), and any sound-feature test that starts a level 6 notes session. The golden frames are unaffected.
- Docs that describe the groove: `docs/guitar-skill-design.md` sections 1, 3 (the table's row 6), 5 ("Level 6: groove"), 6, 6b (the snap paragraph and "the player's note REPLACES one pluck"), 7 and 10 (`?guitarskill`, the auditions) and 8 (the level lines) get a "superseded by the timing game, see docs/fingerstyle-research.md" note and the changed behaviour; `docs/ideas.md` replaces the timing-game entry with a pointer; issue 114b stays as history. `docs/skills-research.md` needs nothing (generic). `docs/tasks.md` and `docs/activities.md` get the new activity.

### 5.5 If Marc chooses option 3 (a new level 7): the migration check
Run against the real functions with a seventh row appended (the earlier version of this note; results from the real `settleSkill`, `skillProgress`, `mergeRecords`):
- A save with six levels `{6, null}` at counts 55, 120 and 500 loads as `{6, base = count}`; a save with no record at 500 loads as `{6, 500}`. Never 7.
- From base 500 the level stays 6 at 500, 510 and 524 (0, 10, 24 of 25 done) and reaches 7 at 525.
- A player at 54 gets level 6 at 55 and level 7 at 80.
- Merging `{6, null}` with `{6, 500}` gives `{6, 500}`.
- The task is hidden below 7 through `interaction.hidden` (not greyed), the check reaches the game through a new hook from `features.ts`, `syncGuitar` and the pose and hours tables get the new id, and `feature.ts` lines 229 and 265 must treat level 7 as "groove or later" until the old groove is removed.

## 6. Tests (deterministic, no audio)
All with injected clocks and a seeded random, in the style of `notes.test.ts`, `guitar-groove.test.ts` and `fake-audio.ts`.
- **Cue schedule** (pure): `fingerstyleCues(pattern, origin)` returns `{ slot, time, dir, chord }` for each cue from `grooveSlotTime` and the groove's `h` slots; test that every cue time equals a real `h` slot of the right bar (checked against `groovePattern()` so a change to the loop breaks the test, not the player), that times are increasing, that two cues 0.261 s apart never share an arrow, that every cue note is in A major and a chord tone or the chord's pentatonic neighbour (`melodyNote`), that a pattern's shape is valid, that no arrow exceeds 40 percent, and that a session takes the expected length (two passes plus lead-in).
- **Who judges a press.** The sound feature plays on the keydown event and the activity reads `dirPressed` on the next frame. The activity is the judge (it owns the cues); the sound feature asks it, through the host, what a press at audio time `p` was (hit, wrong, free) and plays accordingly, so there is one decision. A hit's note therefore starts at most one frame (16.7 ms) after the keydown, or on the slot if the slot is ahead.
- **Judge** (pure): `judge(cues, presses, window)` with a fake clock: a press exactly on the slot, at +-0.119 and +-0.121 s; the nearest-cue rule with the 0.261 s gap (a press 0.125 s after cue A is outside A's window and at least 0.136 s from B, so it counts for neither; no press is ever used for two cues); right arrow hit, wrong arrow miss and the cue used up; no press miss at `t + window`; a press outside every window is free play and counts for nothing; one press a frame; the first press in a window decides (a later right press does not turn a miss into a hit).
- **No exploit:** mashing (a property test at 4, 8, 12 presses a second with a seeded generator stays at or below, say, 35 percent over many cues), a held key, the same key repeated, all four keys in one frame (only the newest direction is read).
- **Activity:** with a fake clock, the session ends after the last cue plus window; Escape cancels with nothing paid; `result.quality` = hits / cues; zero cues finishes at once as notes does; the activity is registered, validated at load (a bad pattern throws a clear error naming the task, like `noteCount`).
- **Sound feature:** the groove origin equals the activity's origin; a hit lays the note on the slot (the fake audio's scheduled time), a late press plays at once; the thunk plays only for a wrong arrow in a window; a mute plays nothing but still judges; the plain notes task starts no loop at any level (the groove path is gone).
- **Level and migration:** section 5.3 as tests (option 1): the guitar task runs the notes activity at levels 1 to 5 and the timing activity at 6, the saved records and merges are unchanged, and the notes task never starts the loop at any level. (Option 2 or 3 would add: the second task is hidden below its level, nothing greyed while the guitar task is on cooldown; and section 5.5.)
- **Reduced motion:** the stepped cue draws no scrolled positions (the cue position is a pure function of time; with the setting, quantised to slots); a draw test on a 224 x 208 canvas to check the lane fits.
- **Golden frames:** not affected (no change to the main room's look).

## 7. Quiet collecting (the rules, checked)
- Nothing is required: the guitar task is as optional as ever; the timing game adds no obligation to any other task, achievement or ad, and nothing is greyed or teased before level 6.
- No pressure: the loop keeps playing on a miss; there is no timer bar that fails you; no "MISS" text; no counter, streak, grade or leaderboard; quality is the same quiet multiplier as other games.
- No scarcity: no limited attempts, no daily anything; the cooldown is the default; no tease of the mode before level 6.
- No loss: the level never goes down (issue 224); a cancelled session costs nothing; a player at level 6 keeps what they had (a loop with melody notes) and gains a cue. The one thing lost is the chance to play the loop with no timing at all (section 2.7), which is Marc's intent.
- No real songs, brands or living artists: the progression and patterns are invented; names are plain.

## 8. Staged build plan and issues to file
(Option 1 of d6. Ids 228 to 232, since 226 and 227 are taken.) Stages 1 and 2 land on `main` without changing what the player sees (no task starts the new activity yet, and the old groove still runs); stage 3 is the switch, per "main must always be releasable".

| stage | issue | size | depends on |
|---|---|---|---|
| 1 | 228 Fingerstyle 1: the pure cue schedule, the judge and the activity | M | none |
| 2 | 229 Fingerstyle 2: the sound (loop origin, hit, thunk, tick) | M | 228 |
| 3 | 230 Fingerstyle 3: the guitar task runs it at level 6, and the old groove goes | M | 228, 229 |
| 4 | 231 Fingerstyle 4: phone, narrow picture and the timing nudge | S | 228, 229 |
| 5 | 232 Fingerstyle 5: docs and a tuning pass by ear | S | 230 |

Ready to paste:

**228 Fingerstyle 1: the pure cue schedule, the judge and the activity** (M, depends on nothing)
Summary: "The timing logic and a playable fingerstyle activity with its cue lane, behind no task yet." Pure `fingerstyleCues` and `judge`, patterns as data (`FINGERSTYLE` in `config.ts`: window 0.12, lead-in one bar, two passes, about 12 patterns of 4 bars x 4 slots, with data-test rules), the activity (cancellable, quality = hits/cues, an injected audio-clock, first press in a window decides, nearest-cue assignment, free play outside windows, reads reduced motion once), the lane (scrolling, and stepped for reduced motion) at 320x192 and 224x208, registration with a validator. Tests as in section 6. No task starts it yet.

**229 Fingerstyle 2: the sound (loop origin, hit, thunk, tick)** (M, depends on 228)
Summary: "The fingerstyle activity starts the loop at its own origin, plays hits on the slots, and a wrong arrow thunks softly." The sound feature starts `GuitarGroove` when the activity starts (the same origin as the cues); the activity is the judge and the feature asks it what a press was (one decision); a hit plays `melodyNote(chord, dir)` on the slot if ahead, otherwise at once; a wrong arrow in a window plays a soft muted thunk (new data effect, d3); the optional quiet marker tick on the music bus; mute still judges; the loop and the activity stop together (end, Escape, pause); the record ducks as the groove did. The old groove path is untouched here (it goes in 230, which ports its behaviour tests). Tests with `fake-audio`. Marc listens (section 11).

**230 Fingerstyle 3: the guitar task runs it at level 6, and the old groove goes** (M, depends on 228, 229; the release switch)
Summary: "At level 6 the guitar task plays the timing game, and the notes task no longer plays a groove." The task's activity is the notes game at levels 1 to 5 and the timing game at 6 (spec field or factory, reading the saved level through the host, default level 1 in tests); add the host's skill level (from `features.ts`) and make the sound feature's three `"notes"` tests (lines 163, 422, 432) follow the activity that runs; remove the notes task's groove path (`feature.ts` lines 229 and 265, `playGroove`, the snap and `highSlotNear`, `?guitarsnap`) and port its pause/cancel/mute/duck/voice-cap tests to the timing game; keep the loop and `melodyNote`; update level 6's `line` (Marc's text) and the dev shortcut docs; tests that the task runs the right activity at every level, that records, merges and counts are unchanged (section 5.3), and that nothing keyed by task id changed (`syncGuitar`, pose, hours, `guitar-3`); update `docs/guitar-skill-design.md` and `docs/ideas.md`. Skills page stays 6/6. A reviewer replays section 5.3.

**231 Fingerstyle 4: phone, narrow picture and the timing nudge** (S, depends on 228, 229)
Summary: "Fingerstyle works on the phone's d-pad and has a small timing nudge for slow audio." The lane on 224x208 (8 plucks, about 96 px), touch tap behaviour for the same arrow twice, the judge offset = audio `baseLatency + outputLatency` plus a manual nudge (-100 to +100 ms, 20 ms steps) on the pause screen, saved with the sound settings; optional `event.timeStamp` for the newest direction press.

**232 Fingerstyle 5: docs and a tuning pass by ear** (S, depends on 230)
Summary: "Document the timing game and tune the window, tick and thunk by ear." `docs/tasks.md`, `docs/activities.md`; the numbers Marc chooses by ear (window, tick gain, thunk, melody gain, nudge default, session length). Marc's step, an agent writes the docs.

If Marc chooses d6 option 2 or 3 instead, stage 3 grows (the second task, the hidden check, `syncGuitar`, pose and hours ids, `guitar-3`; and for option 3 the level 7 row, `more`, and the migration tests of section 5.5), and 230 is two issues. The other four stand.

## 9. Open decisions (recommended default each)
Answered on main: **d1** (Marc, 2026-11-29): the timing game takes over the groove's role; the plain notes task no longer plays a groove. **d2** 25 sessions (applies only if d6 is option 3). **d3** a soft muted thunk for a wrong arrow, a right arrow a little off plays where it fell. **d4** a timing nudge: automatic latency plus a manual nudge. **d5** no tiers, each session picks any pattern.
One new decision, because the answer to d1 changes the shape (asked with `npm run issues -- ask`):
- **d6 Where is the timing game unlocked, and is it the guitar task itself?** Options: (1) at level 6, as what the one guitar task does at that level, for everyone at 55 or more sessions at once (it replaces the groove they have); (2) at level 6 as a second task next to a plain notes task that plays the level 5 chords; (3) at a new level 7 (25 more sessions from when it appears, d2), as a second task, keeping the old groove until then. Recommended: **(1)**: it needs no new level, no hidden task and no change to anything keyed by the task id, the migration is a no-op, and nobody loses a thing. Cost, said plainly: at level 6 there is no way to play without timing, and 55-session players get the game at once.

Smaller choices made here with a reason (change them in the build issues if Marc disagrees): one lane, one arrow at a time; window +-0.12 s; first press in a window decides; the lane scrolls by default and steps under reduced motion; the loop runs alone for the first bar; two passes of the progression (about 19 s); the level keeps its id `groove` and name; level 6's line text is Marc's to rewrite.

## 10. How the numbers were made
A throwaway script outside the repo (scratchpad `sim.ts` and `mig.ts`, run with `npx vite-node` from the worktree) imported the real `grooveSlotTime`, `grooveSlots`, `groovePattern`, `slotLength`, `barLength` from `src/game/sound/guitar-skill.ts` and the real `settleSkill`, `skillProgress`, `mergeRecords` from `src/game/skills.ts`, with the real `GUITAR_SKILL` and `SKILLS`. The timing table models the press as `slot + bias + SD x gaussian + uniform(0, 1/60)`; the "player model" is an assumption (nothing here measured a human), and the grids show the whole range so that Marc's own latency and steadiness can be read off. The mashing model uses presses at a steady rate with 10 ms of jitter, a quarter chance of the right arrow, one press a frame. Reproduce by re-running the same ideas; the script is not committed.

## 11. What was not verified, and what Marc must judge by ear
Not verified (nobody heard or saw anything in an agent run): that the lane reads well at 1x on 320 x 192 and 224 x 208; that the window of 0.12 s feels fair rather than loose; that the tick helps rather than annoys; that the thunk sounds like a muted string and not like a bug; that nothing has been checked about how the replaced level 6 feels to a 55-session player (that it is welcome is Marc's judgment); that the cue's lead (about 1.5 s on desktop, about 1 s on the phone) is enough to read three arrows 0.261 s apart; real device latency (Bluetooth, phone touch, `outputLatency` reporting differs by browser); the stepped reduced-motion cue; whether the empty slots are audible enough as "holes" to be played into, with the melody over them (it is quiet next to the loop: gain 0.6 and tilt).
By ear, Marc should decide: the window width, the tick (on or off, gain, sound), the thunk (or silence), whether hits laid on the slot sound "in the pocket", whether the late press (played at once, up to 0.12 s late) sounds wrong against the slot, the melody gain over the loop, the lead-in, and whether two passes (about 19 s) is the right length.
