# Fingerstyle: a timing game for the guitar (issue 225 research)

Status: research and design only. Nothing is built, no game code changed. Written 2026-11-29 so it can be read without Claude. Open decisions are in the issue file (`issues/225-fingerstyle-research.md`, `decisions`; answer them with `npm run issues -- answer 225 d1 "..."`); section 9 lists them with a recommended default each. Numbers marked **simulated** come from a throwaway script (section 10); nothing here has been heard.

## 0. The short version

- Today the guitar's top level (level 6, "groove") plays a looping fingerpicked pattern under the arrows. The pattern has four silent slots a bar (`h` for "high note"); an arrow you press near one is pulled onto it ("snap", 0.12 s). The arrows themselves are random, timed by the plain notes game, and have nothing to do with the loop's slots. So there is no game about timing yet; the loop and the arrows only coincide.
- Fingerstyle is a **second task at the same guitar** ("Play fingerstyle"): the same loop, but the game shows which arrow goes on which silent slot, ahead of time, and you play the melody into the gaps. It unlocks with **one new guitar level at the end of the table** (level 7), whose cost is chosen at release and counted from the moment it appears (issue 224), so nobody lands at the top by arriving with a high count.
- Cues: a short lane of upcoming arrows scrolling toward a marker (about 40 lines to draw, cheap), with a stepped, non-scrolling version for reduced motion. One lane, one arrow at a time, because the game reads one arrow a frame.
- A hit is the right arrow within 0.12 s either side of its slot. A miss costs nothing: the slot stays empty (or a soft muted thunk, decision d3). Quality scales points exactly as the other mini-games do (0.5x to 1.5x); no new scoring.
- **Simulation finding that changes the design:** the snap that exists today only forgives an arrow pressed *early*. A player who aims exactly at the slot lands on the late side half the time. The judge here must be symmetric (and the sound lays the note on the slot when early, plays it at once when late), and a latency nudge matters: 80 ms of late input takes a steady player from 98 percent to 74 percent.
- **Code finding the build must not miss:** two places in `src/game/sound/feature.ts` (lines 229 and 265) test `level === "groove"`. A new level id would silently turn the groove off in the plain notes task for everyone at the top. The level-7 build must treat "groove or later" as the groove.
- Build first: the pure timing logic and the activity (nothing visible, nothing to release), then the sound, then the level and the task that make it appear. Sizes and ready-to-paste issues are in section 8.

## 1. How the guitar works today

### 1.1 The task, the activity, the object
- The task is `guitar` in `src/game/tasks.ts`: "Play three chords" (prompt "Play guitar"), 55 points, `activity: { type: "notes", count: 6 }`, effect mood +10, `pointsBonus` mood x 0.3. Good hours 17:00 to 23:00. It sits on the guitar piece (`src/game/apartment.ts`, the piece `guitar`, `tasks: ["guitar"]`), on a stand in the main room against the south wall by the sofa. While it runs the player takes the `guitar` pose (`src/game/poses.ts`) holding the guitar, and the state variable `guitarOut` is 1 (derived in `game.ts`, no task sets it) so the stand is drawn empty (issue 107). The instrument can be swapped (issue 195, decor slot `guitar`); a nylon-string guitar changes the voice, not the level (issue 108).
- Several tasks at one object: the player cycles with Tab/Q (Shift reverses); tasks that cannot start are left out of the cycle, and only when none can start is the first shown greyed with its reason (`docs/tasks.md`, issue 039). A new task at the guitar is therefore invisible until it can start.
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
- **Name:** the task is "Play fingerstyle" (prompt text; the task id `fingerstyle`, activity type `fingerstyle`). It is a second task on the guitar piece, offered in the Tab cycle only once the guitar skill has the level (section 5). The plain "Play three chords" task stays as it is, forever: it is also the mode with no timing at all (section 2.6).
- **Where:** at the guitar's stand, with the same pose and held guitar as today (art is unchanged, but the code is keyed by the task id `guitar`, not by the piece: `syncGuitar` in `src/game/game.ts` (line 477) sets `guitarOut` only for `item.id === "guitar"`, the pose and held item (`tasks.ts` line 317) and the good hours (line 354) are tables keyed by task id, and the achievement `guitar-3` counts task `guitar` only. The build must extend each to the new id: `syncGuitar` to either id, new rows in the pose and hours tables, and decide whether `guitar-3` should also count fingerstyle (recommended: leave it; it says three chords). Without the `syncGuitar` change the guitar would be on the stand and in the player's hands at once).
- **Start:** E at the guitar. A lead-in of one bar (2.09 s: the loop plays alone, no cue, so you can hear where the beat is), then cues.
- **End:** after two passes of the 4-bar progression (about 17 s of play at 8.35 s a pass, plus the lead-in bar, about 19 s); the loop plays out one bar of its last chord and fades; the result is the quality (share of cues hit). Escape cancels at any time (the loop stops, notes already given to the audio clock ring out; nothing is paid or counted), like every activity.
- **Duration, points, effects:** the task has no fixed duration (the activity ends itself, like notes). Same as the guitar: 55 points, mood +10, `pointsBonus` mood x 0.3, good hours 17 to 23, repeat decay and combo as for every task. Nothing about the scoring philosophy changes; section 4.4 checks it cannot be exploited.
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
Recommended (decision d5): **no tiers inside the mode.** The progress is the one new guitar level that unlocks it; each session picks any pattern from the set. A player who wants the gentlest version already has it: the plain notes task at level 7 still plays the groove with snap and no timing judged. Tiers by fingerstyle sessions would need a second skill (a new table row, a saved record, a page row) for little: density already varies between patterns.

### 2.7 Reduced motion and accessibility
- **Reduced motion:** the lane does not scroll. Instead the arrows are drawn in a fixed row (the next three), the current one bright, and the row advances one place at each slot (a step, not a slide). A steady ring (filled while the window is open) replaces the marker's brightening. Nothing flashes in either mode, the lane is small and low-contrast changes only; per `docs/reduced-motion.md` scrolling of a small strip caused by the game is borderline, so the stepped version is under the setting and the scrolling version is the default. The activity reads the setting once at start, as the ad encounter does.
- **Readable cues:** the arrows are high-contrast pixel glyphs at 2x (scale 2, the size the notes game uses); the same colours as the notes game; colour is never the only signal (bright means now, position means when). The tick is optional.
- **No timing pressure at all:** the plain notes task at level 6 or 7 (random arrows, snap, no timing judged). The build does not need a third mode. For latency, the nudge setting (decision d4).
- **No sound required:** the lane alone is enough to play (the pattern is visible), but the point of the mode is hearing it; with sound muted the activity still runs and judges (like the notes game), so nothing is lost.

## 3. Sound design of the mode
- The loop is the existing `GuitarGroove` (music bus), started by the activity at a known origin rather than "the first arrow press": the sound feature starts it when the fingerstyle activity starts (the same decision as `startGuitarSession`), so the cue schedule and the loop share one origin. The activity's clock is the **audio clock** (`SoundFeature` exposes `engine.now`; the activity gets it through the host, with a fake clock in tests), not an accumulation of frame deltas, so cues cannot drift against the loop.
- A hit plays `melodyNote(chord, dir)` on the slot (early press) or at once (late press) with the melody gain and tilt exactly as `playGroove` does today. The melody is never delayed more than by the existing snap rule.
- A wrong arrow in a window: the muted thunk (a new effect in `SOUND.effects`, a few lines of data).
- The cue tick: a new effect, scheduled from the same lookahead loop as the groove's plucks.
- Level 7 and the plain notes task: `feature.ts` lines 229 and 265 must treat the new level as "groove or later" (section 5.4).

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

## 5. The guitar skill integration

### 5.1 The new level
- Add one row at the end of `GUITAR_SKILL.levels`: `{ id: "fingerstyle", more: 25, name: "...", line: "..." }`, `chords: JAZZ`, and extend the type union in `config.ts` line 1024 with `"fingerstyle"`. `Level` in `guitar-skill.ts` is derived from it. The existing tables are not touched: not `legacyFrom` (frozen at the six old thresholds), not any save.
- The increment `more` is chosen at release: **recommended 25** (decision d2), a little more than the largest increment so far (20), about 25 sessions of play from the moment the level appears. Everyone at the top today is at 6/7 with 0 sessions done toward it.
- Names, in the game's deadpan, are Marc's to write (examples only: name "FINGERS, FORMALLY", line "A TUNE PLAYS ON THE LOOP'S EMPTY NOTES."). They must be plain and never boastful ("never Master Guitarist").
- Sessions that count toward the skill stay the plain task: `accrues.ids` stays `["guitar"]`. Fingerstyle sessions could also count (add the id), but at the new top they raise nothing, and an id that counts changes the lifetime count the one-off migration reads on a device that has no record; keeping it out keeps the migration argument simple. (If Marc wants fingerstyle to count toward future levels, add `"fingerstyle"` then.)

### 5.2 How it unlocks the task
- A task needs a new check: today `requires` only reads state variables (`Requirement` in `src/game/state.ts`). Two ways: (a) a derived state variable `guitarLevel` set like `guitarOut` (simple, reuses `requires: [{ var: "guitarLevel", min: 7, reason }]`, but a world variable is saved and synced "from the newest device", which would duplicate the skill record); (b) a new optional field on the task, `needs: { skill: "guitar", level: 7, reason }`, checked by `InteractionSystem.unavailableReason` and by the `hidden` test, through a callback the game passes (the same way it reads the clock). **Recommended (b)**: one place to read the saved record (`levelNumber` in `skills.ts`), nothing new saved, nothing to drift. About 40 lines with tests.
- **How the game says it is not yet available: it does not, until it is.** Greying with a reason is wrong here. When no task at the piece can start (the guitar is on cooldown), `interaction.ts` (lines 180 to 202) shows the first task on the piece greyed with its reason; a locked fingerstyle task listed first would show every player `NEEDS MORE GUITAR` from level 1, a tease of what is coming, and listed second it would never show. So the task is **hidden** below the level through the existing `interaction.hidden` predicate (`game.ts` line 244, which swaps and the recycling use): not in the prompt and not in the Tab cycle, so a player below level 7 never learns it exists. The `needs` field is both the hidden test and a safety net; its reason is the plain-voice text for any place that still reads it (a dev list, a test), in the game's all-caps voice (compare `NO COFFEE MADE`): **`NEEDS MORE GUITAR`**, with no count and no "X sessions to go".
- The skills page and level display: the page shows `current/ceiling` numerically; the ceiling becomes 7 for everyone (expected, issue 224). Level 7's name and line show only once reached (to confirm in the build: if the page lists unreached rows, hiding level 7's name until then is a one-line check; the quiet-collecting rule says no teaser of what is coming).

### 5.3 Migration check (an existing player lands at the old top; progress starts when the level appears)
Run against the real `settleSkill`/`skillProgress`/`mergeRecords` in `src/game/skills.ts` with a seventh row appended (script in section 10); results **simulated by running the real functions**:
- A save made with six levels: `{ level: 6, base: null }` at count 55, 120 or 500. Loaded after the row exists: `{ level: 6, base: <count now> }` (55, 120, 500): at the old top, 6/7, 0 of 25 done.
- A save with **no record at all** whose count is 500, first loaded after the row exists: also `{ level: 6, base: 500 }` (the one-off legacy rule gives level 6, then "starts from now"). Not 7.
- Progress: from base 500, the level stays 6 at counts 500, 510 and 524 (`skillProgress` 0/25, 10/25, 24/25), reaches 7 at 525 and stays at `{ level: 7, base: null }` after.
- A player at 54 (level 5, one session from level 6): level 6 at 55 (`base` 55), still 6 at 79, 7 at 80 (55 + 25). Nobody skips a level.
- Sync: a six-level device `{6, null}` merged with a seven-level device `{6, 500}` gives `{6, 500}` (a base beats none). A stale device cannot lower a level.
- The build adds these as tests in `src/game/skills.test.ts` or a new file, using a table with a test-only seventh row so that the six-level table stays the shipped data until the release issue (the dev shortcut `?skilladd=guitar` adds a dev-only seventh row for hand testing).

### 5.4 Things the new level touches (a checklist for the build)
- `feature.ts` line 229 (`this.grooving = this.skill === "groove"`) and line 265 (`if (level === "groove")`): must be true for fingerstyle too, or the plain notes task silently loses its groove and its snap for everyone at the top. Add a small rank helper (`levelRank(level) >= levelRank("groove")`) and a test that the notes task at level 7 behaves exactly as at level 6.
- `playKey` and `levelDef(level).chords`: the new row carries `chords: JAZZ` so the chord-level code never meets an undefined set.
- The skills page and `skills-dev.ts` (the dev shortcut adds a row; a real row makes the dev one redundant: adjust its docs, nothing else).
- `docs/guitar-skill-design.md` gets a section for level 7; `docs/skills-research.md` is already generic.
- Sync and the save: nothing changes (the table has seven rows; the saved shape is the same).

## 6. Tests (deterministic, no audio)
All with injected clocks and a seeded random, in the style of `notes.test.ts`, `guitar-groove.test.ts` and `fake-audio.ts`.
- **Cue schedule** (pure): `fingerstyleCues(pattern, origin)` returns `{ slot, time, dir, chord }` for each cue from `grooveSlotTime` and the groove's `h` slots; test that every cue time equals a real `h` slot of the right bar (checked against `groovePattern()` so a change to the loop breaks the test, not the player), that times are increasing, that two cues 0.261 s apart never share an arrow, that every cue note is in A major and a chord tone or the chord's pentatonic neighbour (`melodyNote`), that a pattern's shape is valid, that no arrow exceeds 40 percent, and that a session takes the expected length (two passes plus lead-in).
- **Who judges a press.** The sound feature plays on the keydown event and the activity reads `dirPressed` on the next frame. The activity is the judge (it owns the cues); the sound feature asks it, through the host, what a press at audio time `p` was (hit, wrong, free) and plays accordingly, so there is one decision. A hit's note therefore starts at most one frame (16.7 ms) after the keydown, or on the slot if the slot is ahead.
- **Judge** (pure): `judge(cues, presses, window)` with a fake clock: a press exactly on the slot, at +-0.119 and +-0.121 s; the nearest-cue rule with the 0.261 s gap (a press 0.125 s after cue A is outside A's window and at least 0.136 s from B, so it counts for neither; no press is ever used for two cues); right arrow hit, wrong arrow miss and the cue used up; no press miss at `t + window`; a press outside every window is free play and counts for nothing; one press a frame; the first press in a window decides (a later right press does not turn a miss into a hit).
- **No exploit:** mashing (a property test at 4, 8, 12 presses a second with a seeded generator stays at or below, say, 35 percent over many cues), a held key, the same key repeated, all four keys in one frame (only the newest direction is read).
- **Activity:** with a fake clock, the session ends after the last cue plus window; Escape cancels with nothing paid; `result.quality` = hits / cues; zero cues finishes at once as notes does; the activity is registered, validated at load (a bad pattern throws a clear error naming the task, like `noteCount`).
- **Sound feature:** the groove origin equals the activity's origin; a hit lays the note on the slot (the fake audio's scheduled time), a late press plays at once; the thunk plays only for a wrong arrow in a window; a mute plays nothing but still judges; the plain notes task at level 7 still starts the groove (the line 229 and 265 fix).
- **Level and migration:** section 5.3 as tests; the requirement (`needs`) returns the reason below level 7 and null at 7; the Tab cycle and the prompt exclude the task below level 7, and nothing is greyed for it while the guitar task is on cooldown.
- **Reduced motion:** the stepped cue draws no scrolled positions (the cue position is a pure function of time; with the setting, quantised to slots); a draw test on a 224 x 208 canvas to check the lane fits.
- **Golden frames:** not affected (no change to the main room's look).

## 7. Quiet collecting (the rules, checked)
- Nothing is required: the task is optional, hidden (not greyed, no reason text) until the level, adds no obligation to any other task, achievement or ad. The old guitar task stays.
- No pressure: the loop keeps playing on a miss; there is no timer bar that fails you; no "MISS" text; no counter, streak, grade or leaderboard; quality is the same quiet multiplier as other games.
- No scarcity: no limited attempts, no daily anything; the cooldown is the default; no tease of the level before it is reached.
- No loss: the level never goes down (issue 224); a cancelled session costs nothing.
- No real songs, brands or living artists: the progression and patterns are invented; names are plain.

## 8. Staged build plan and issues to file
Each stage lands on `main` without changing what the player sees until the last one (the new task has no home until stage 3, so stages 1 and 2 are safe on `main`, per "main must always be releasable"). The last stage is the release switch.

| stage | issue (suggested id) | size | depends on |
|---|---|---|---|
| 1 | 226 Fingerstyle: the pure cue schedule, the judge and the activity | M | none |
| 2 | 227 Fingerstyle: the sound (loop origin, hit, thunk, tick) and the level-7 groove fix | M | 226 |
| 3 | 228 Fingerstyle: the guitar's new level and the task that appears with it | M | 226, 227 |
| 4 | 229 Fingerstyle: phone, narrow picture and the timing nudge | S | 226, 227 |
| 5 | 230 Fingerstyle: docs and a tuning pass by ear | S | 228 |

Ready to paste (ids are suggestions: use the next free numbers when filing):

**226 Fingerstyle 1: the pure cue schedule, the judge and the activity** (M, depends on nothing)
Summary: "The timing logic and a playable fingerstyle activity with its cue lane, behind no task yet." Build `src/game/sound/fingerstyle.ts` (pure: `fingerstyleCues`, `judge`, patterns data `FINGERSTYLE` in `config.ts`: the window 0.12, the lead-in, the passes, about 12 patterns of 4 bars x 4 slots, the data test rules), `src/game/activities/fingerstyle.ts` (the activity, cancellable, quality = hits / cues, reads the clock through the host so tests use a fake one, reads reduced motion once), the lane drawing (scrolling, and stepped for reduced motion; 320 x 192 and 224 x 208) and its registration (`registerActivity("fingerstyle", ...)` with a validator). The first-press-decides rule, nearest-cue assignment, free play outside windows. Tests as in section 6 (schedule, judge, exploit, activity, reduced motion, lane fit). No task uses it yet, so nothing shows. Acceptance includes `npm run issues:check -- --validate`, tsc, the full tests and the build.

**227 Fingerstyle 2: the sound (loop origin, hit, thunk, tick) and the level-7 groove fix** (M, depends on 226)
Summary: "The fingerstyle activity starts the groove at its own origin, plays hits on the slots, and the new level does not break the groove." The sound feature starts `GuitarGroove` when a fingerstyle activity starts, at the activity's origin (audio clock); a hit plays `melodyNote(chord, dir)` on the slot (early) or at once (late); a wrong arrow in a window plays a soft muted thunk (a new effect in data); the quiet marker tick (an effect on the music bus, optional); mute still judges; the groove and activity stop together (end, Escape, pause). **Includes the line 229 and 265 predicates** (a rank helper so "groove or later" is the groove) with a test that the plain notes task at a seventh level behaves like level 6 (use the test-only seventh row). Tests as in section 6 (sound feature with `fake-audio`). Marc listens (section 11) before this is called good.

**228 Fingerstyle 3: the guitar's new level and the task that appears with it** (M, depends on 226, 227; the release switch)
Summary: "Adds the guitar's seventh level and the Play fingerstyle task, offered only once the level is reached." Add the row (`more` as Marc chooses at release, default 25) and the `"fingerstyle"` id to the union; the `needs: { skill, level, reason }` field on tasks and its check in `InteractionSystem` (reason `NEEDS MORE GUITAR`, never shown to a player: the task is hidden), validated at load; the task `fingerstyle` (55 points, mood +10, mood bonus, good hours 17 to 23, pose and held guitar, placed on the guitar piece), **hidden below the level via `interaction.hidden`**, with `syncGuitar` in `game.ts` extended to the new id (otherwise the guitar stays on the stand while it is in the player's hands) and the pose and good-hours tables given the new id; name and line for the level (Marc's text); the skills page shows 7 as the ceiling with the level's name only once reached; the migration and sync tests of section 5.3 against the real table (counts 0 to 100 and 500, the 54 player, a no-record save, merging a six-level and a seven-level device); update `skills-dev.ts` docs. After this the game offers fingerstyle. A reviewer replays the migration.

**229 Fingerstyle 4: phone, narrow picture and the timing nudge** (S, depends on 226, 227)
Summary: "Fingerstyle works on the phone's d-pad and has a small timing nudge for slow audio." Check the lane on the 224 x 208 picture and the touch d-pad (same arrow twice, a quick tap); optionally keep the key's `event.timeStamp` for the newest direction press; the judge offset = audio `baseLatency + outputLatency` when reported plus a manual nudge (-100 to +100 ms, 20 ms steps) on the pause screen, saved with the sound settings (`life.sound.v1`); tests for the offset in the judge. (If Marc answers d4 "no", this issue shrinks to the phone layout checks.)

**230 Fingerstyle 5: docs and a tuning pass by ear** (S, depends on 228)
Summary: "Document the fingerstyle mode and tune the window, tick and thunk by ear." `docs/guitar-skill-design.md` level 7 section, `docs/tasks.md` and `docs/activities.md` entries, `docs/ideas.md` entry replaced by a pointer; the numbers Marc chooses by ear (window, tick gain, thunk, melody gain, the nudge default). Marc's step, with an agent writing the docs.

## 9. Open decisions (recommended default each)
In the order to ask Marc (the first three decide the shape; the rest can wait for the build):
1. **d1 Where does it live?** Recommended: a second task at the same guitar, the plain notes task stays (a no-pressure way to play for ever). Alternative: it replaces the notes task at level 7.
2. **d2 The new level's increment.** Recommended: 25 more finished guitar sessions from the moment it appears. Alternatives: 12 or 40. (Any value starts from the moment the level appears, so nobody at the top is already past it.)
3. **d3 What a miss does.** Recommended: a soft muted-string thunk for a wrong arrow, a right arrow a little off just plays where it fell, never a penalty. Alternatives: silence only; the note always plays.
4. **d4 A timing nudge.** Recommended: automatic latency from the audio device plus a manual nudge on the pause screen, in the first build. Alternatives: automatic only; none (the notes task is the relaxed way).
5. **d5 Does the mode get harder inside?** Recommended: no, each session picks any pattern; the new guitar level is the only progress.

Smaller choices made here with a reason (change them in the build issues if Marc disagrees): one lane, one arrow at a time; window +-0.12 s; first press in a window decides; the lane scrolls by default and steps under reduced motion; the loop runs alone for the first bar; two passes of the progression (about 19 s); `accrues.ids` stays `["guitar"]`; the task check is a `needs` field, not a state variable; the level's name and line shown only once reached.

## 10. How the numbers were made
A throwaway script outside the repo (scratchpad `sim.ts` and `mig.ts`, run with `npx vite-node` from the worktree) imported the real `grooveSlotTime`, `grooveSlots`, `groovePattern`, `slotLength`, `barLength` from `src/game/sound/guitar-skill.ts` and the real `settleSkill`, `skillProgress`, `mergeRecords` from `src/game/skills.ts`, with the real `GUITAR_SKILL` and `SKILLS`. The timing table models the press as `slot + bias + SD x gaussian + uniform(0, 1/60)`; the "player model" is an assumption (nothing here measured a human), and the grids show the whole range so that Marc's own latency and steadiness can be read off. The mashing model uses presses at a steady rate with 10 ms of jitter, a quarter chance of the right arrow, one press a frame. Reproduce by re-running the same ideas; the script is not committed.

## 11. What was not verified, and what Marc must judge by ear
Not verified (nobody heard or saw anything in an agent run): that the lane reads well at 1x on 320 x 192 and 224 x 208; that the window of 0.12 s feels fair rather than loose; that the tick helps rather than annoys; that the thunk sounds like a muted string and not like a bug; that the cue's lead (about 1.5 s on desktop, about 1 s on the phone) is enough to read three arrows 0.261 s apart; real device latency (Bluetooth, phone touch, `outputLatency` reporting differs by browser); the stepped reduced-motion cue; whether the empty slots are audible enough as "holes" to be played into, with the melody over them (it is quiet next to the loop: gain 0.6 and tilt).
By ear, Marc should decide: the window width, the tick (on or off, gain, sound), the thunk (or silence), whether hits laid on the slot sound "in the pocket", whether the late press (played at once, up to 0.12 s late) sounds wrong against the slot, the melody gain over the loop, the lead-in, and whether two passes (about 19 s) is the right length.
