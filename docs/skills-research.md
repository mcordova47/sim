# Skills: a skills system and a skills page (research and design note, issue 217)

Status: research and design for Marc to read. Nothing is built; `src/` and `art/` are untouched. Written to stand alone: every claim about the code names the file it came from, so it can be checked without Claude. Open questions are in the issue file (`issues/217-skills-research.md`, the `decisions` list) and summarised in section 9.

## Summary

- **The guitar skill is already a tiny skills system.** It is a pure function of how many guitar sessions you have finished (`stats.taskCounts.guitar`), six levels as data in `GUITAR_SKILL` (`src/game/config.ts`), nothing new in the save, and the sync merge already keeps it right. It is shown nowhere. The pause-screen line for it was dropped to `docs/ideas.md` on 2026-11-15 because a skill line risked reading like a stat to chase.
- **The same recipe works for other skills.** A skill is a row in one table: an id, a plain name, which tasks count toward it, and levels as thresholds. Today every level can be worked out from `taskCounts`, which the game already saves and syncs (per task, the larger wins), so stage 1 needs **no save change and no sync change**.
- **What improves with skill is never points and never a gate.** It is texture: a different line of text, a fancier piece of text to type, a nicer-looking result, a small variant, a note. Section 3 goes skill by skill and flags one trap (typing speed feeds points through quality; so a typing skill must not change speed).
- **The plant skill: call it PLANT CARE.** "Gardening" suggests soil outdoors; the game has a shelf, a bowl and a vase. GREEN THUMB is taken by an achievement of that name and would give two things one name. PLANT CARE is plain, short (10 characters) and covers the pots as they arrive.
- **The skills page: a new pause page on K, a calm list.** Each started skill shows its name and one line for what it is like now (the level's name). No numbers, no bars, no "next level", no ranking, nothing for a skill you have not started. Static, so reduced motion changes nothing. Two layout facts need a decision: the desktop hint line is nearly full, and the phone's button grid is exactly full (section 5).
- **Build first: the skills table, then the page, with the guitar moved in** (section 8). It has no content or art dependency, it is the part every later skill sits on, and the guitar keeps all its progress because the level is still derived.

## 1. How the guitar skill works today

Checked against the code in this branch, which is main at `b1c98f8`.

**Where it comes from.**
- Issue 114 (`issues/114-guitar-skill.md`, status done) and its design (`docs/guitar-skill-design.md`). The issue's pause-screen line (114c) and the timing game and wrong-note ideas are parked; the issue file's "Later ideas" and `docs/ideas.md` ("Guitar: a pause-screen skill line") keep them.
- The data is `GUITAR_SKILL` in `src/game/config.ts` (about line 1013). `taskIds: ["guitar"]` and six levels `{ id, from, name, chords? }`: `notes` from 0 ("STILL THREE CHORDS"), `chords` from 4 ("A FOURTH CHORD, TECHNICALLY"), `sevenths` from 10 ("SEVENTHS, ON PURPOSE"), `open` from 20 ("OPEN TUNING, A PERSONALITY"), `jazz` from 35 ("JAZZ CHORDS, UNPROVOKED") and `groove` from 55 ("FINGERS, SOMEHOW").
- The pure functions are in `src/game/sound/guitar-skill.ts`: `guitarSessions(taskCounts, ids)` sums the counts of the task ids, `skillLevel(sessions, levels)` returns the highest level whose `from` is at most the count (junk counts as 0), `playKey(level, dir, ...)` returns timed notes for an arrow, and the groove functions (`grooveBar`, `melodyNote`) build the level-6 loop. Tests are in `guitar-skill.test.ts` and `guitar-groove.test.ts`.

**How skill is gained.** Finishing the "Play three chords" task (`id: "guitar"`, `src/game/tasks.ts`: 5 seconds, 55 points, mood +10 with a bonus of 0.3 points per mood point, a `notes` activity of 6 arrows). The achievements feature counts every completed task: on the `taskComplete` event it calls `stats.completed(item, ...)`, which adds one to `taskCounts[id]` (`src/game/achievements/feature.ts` line 191, `stats.ts` line 86). A task backed out of is counted separately as `cancelled` and does not add to `taskCounts`. Quality does not matter: a fumbled session counts as much as a clean one (the notes activity's quality is hits over notes and only scales points, `notes.ts`).

**How it is used.** `src/game/features.ts` hands the sound feature a function, `sessions = () => guitarSessions(achievements.stats.toJSON().taskCounts)`. `SoundFeature` (`src/game/sound/feature.ts`, line 221) reads the level **once when a notes session starts** (`this.skill = this.guitarSkill ?? skillLevel(this.guitarSessions())`), so it never changes mid-session. A level changes only how the notes game sounds, never how it plays, and the change is quiet: no toast, no popup. In dev, `?guitarskill=1..6` forces a level and `auditionGuitarSkill(n)` plays a run.

**How it is shown.** It is not. The level `name` strings exist in the config and are used by nothing in the game (a search for `levelDef`/`.levels` finds only the sound code and tests). They were written for the pause line that was dropped.

**The notes game.** `src/game/activities/notes.ts`: arrows appear one at a time, 1.2 seconds each (`NOTES.window`), 0.3 seconds apart; the quality is hits over notes. The notes activity plays no sound itself; the sound feature plays one note or stroke per arrow press.

**Saves and sync.** There is no guitar field in the save. The count lives in `stats.taskCounts` (`StatsData` in `stats.ts`). Loading (`Stats.load`) keeps only non-negative integers and drops junk, so an old or damaged save never throws. The sync merge (`src/game/sync/merge.ts`, `maxStats`, line 219) takes the larger count per task id, capped at `SYNC.maxTaskIds` (300). RESET PROGRESS clears stats, so skills start again with everything else.

**What this means for a skills system.**
1. The mechanism already exists and is correct for "per task done" accrual. It only needs to stop being guitar-specific.
2. Skill cannot fall: counts only rise (except RESET), and the merge takes the max.
3. The guitar is not hard to grind in principle: its cooldown is the default (10 seconds, `docs/tasks.md`) and points still decay with repeats (`SCORING.repeatDecay`), so there is no reason to, and the thresholds are "minutes, not hours" by design (`docs/guitar-skill-design.md` section 3).

## 2. The model: one skills table, derived levels

### The table (data, in `config.ts` or a new `skills-data.ts`)

```ts
interface SkillLevel { id: string; from: number; name: string }   // `name` is the one line shown on the page
interface Skill {
  id: string;                 // "guitar", "plants", "typing" ... (never shown)
  name: string;               // plain words, shown: "GUITAR", "PLANT CARE"
  accrues: { kind: "tasks"; ids: string[] };   // stage 1 has only this kind (see below)
  levels: SkillLevel[];       // first is from 0; thresholds strictly increase
}
```

- **How practice accrues.** The shape allows three kinds, and only the first is built in stage 1:
  - `tasks` (per task done): the sum of `taskCounts` over the listed task ids. Needs nothing new in the save. Good for guitar, plants, typing, cooking, coffee, contemplating, art.
  - `tally` (per thing, time or item): a counter of its own, saved in the stats as `stats.skills[id]` (below). Only needed if a skill must count something a completed task does not, for example keys pressed, or a quiet-ending activity (`make-track` ends quietly and so is not in `taskCounts`; its saved tracks could be counted, but deleting a track would lower the count, so a tally would be needed). **Do not build until a skill needs it.**
  - `items` (distinct things collected): a count of owned items of some kind. Not recommended: it turns skill into collecting, which the quiet-collecting rule keeps separate (section 7).
- **Levels are thresholds in data.** `skillLevel(count, levels)` (the existing function, which already takes the levels as an argument) returns the highest whose `from` is at most the count. Everything else (the page, the lines, the variants) asks for the level id or index.
- **Per-time accrual** (play time) is possible with a `tally`, but not recommended: a per-task count is what the player did; a clock rewards leaving the game open.

### Guitar maps in without losing anything

Make the guitar the first row of the table. Keep `GUITAR_SKILL` as the sound payload (chords, strums, groove) keyed by level id, and have the row reuse its thresholds and names, so there is one source for them (for example `levels: GUITAR_SKILL.levels`, or move `from` and `name` to the table and leave `chords` in `GUITAR_SKILL.levels` keyed by id; the choice is the build issue's). `features.ts` then calls a generic `skillCount(skill, taskCounts)` instead of `guitarSessions`. Because the level is **derived** from `taskCounts["guitar"]`, nobody's progress is lost: the same saved number gives the same level before and after. A test pins this: for every count from 0 to 100, the new function and the old `skillLevel(guitarSessions(...))` agree.

### State in the save, and sync

- **Stage 1 to 3: no new field.** Everything is derived from `taskCounts`. Sync is unchanged: the merge takes the max per task id and a sum of maxes is at least either side's sum, so a derived skill is monotonic across devices. Saves from before need nothing (a missing task id is 0).
- **If a skill ever needs a tally:** add `skills: Record<string, number>` **inside `StatsData`**, not as a new top-level group. Then it rides the places stats already go: `Stats.load` (tolerant, integers only, a cap on ids), `maxStats` in `merge.ts` (one more loop taking the max), and `normaliseStats`. An older save has no `skills`, which loads as `{}`. The sync document `format` stays 1 because the field is optional and additive (the same way `decor.outfits` and `seen` were added; see `docs/sync.md`). The merge stays commutative, associative and idempotent if the new loop is a max, and the merge tests (`merge.test.ts`) need one more property case.
- **If a task id is renamed**, its count no longer reaches the skill. A test checks every id in every skill's `accrues` is a real id in `TASKS` (and that no task id is counted by two skills), so a rename fails a test instead of silently resetting a skill.

### Tests the build needs

- Table validation: ids unique; first level from 0; thresholds strictly increasing; names and level lines use only characters the pixel font draws (`unsupportedChars` in `src/render/font.ts`) and fit the phone's width (section 5); task ids exist; no task counted twice.
- `skillLevel`: junk (NaN, negative, fractional, huge) gives the first or last level and never throws; monotonic in the count.
- The guitar identity test above; and that `features.ts` still feeds the same level to the sound feature.
- Merge: a derived skill never goes down after a merge in either order; an old save without anything loads.
- The page: no row off the screen on 320x192 or on the 224x208 phone view, with 1 skill and with the most the table will hold; a skill with count 0 is not listed; the touch buttons and the key hints agree (the way `pause.test.ts` and `outfits-page.test.ts` do for the other pages).

## 3. What the game's activities could support

The rule for every row: **what improves is texture, never points and never a gate.** A level is a count of times you have done it, with a plain line for what is different now. Nothing is required, nothing is lost, nothing is ranked.

The ground truth for "what exists": `src/game/tasks.ts` (every task and its numbers), the activities in `src/game/activities/`, and `docs/tasks.md`. The activities with real play are `typing` (work), `notes` (guitar), `make-track`, `record-player`, `flashcards`, `sleep`, `cutscene` and the dialog tasks. Most tasks are a timed wait with a pose and effects on the state (`dishes`, `cook`, `coffee`, `journal`, `water-plant`).

| Skill (name) | Counts (task ids) | What the practice is | What improves (texture only) | What a level means | Cost |
|---|---|---|---|---|---|
| **GUITAR** (exists) | `guitar` | The notes game: press the arrows | The sound: single notes, then chords, sevenths, open voicings, jazz voicings, a fingerpicked groove | Six levels from 0, 4, 10, 20, 35, 55 sessions (done) | none |
| **PLANT CARE** | `water-plant`, `water-plant-droop` (Green Thumb counts these two) | Watering the plant on the shelf; checking it | The words: `check-plant` (today one fixed line, "The soil is still damp. The plant is doing fine.") says something more particular as you go ("A NEW LEAF IS COMING."), chosen from the plant's real stage so it never lies; the watering gets a line after it (a mist on the leaves); later, a small variant such as turning the pot | Five levels. Count is waterings, which the game already paces (the soil must dry for 6 game hours before a watering counts, `PLANT.dampHours`, so there is no spamming) | S |
| **TYPING** | `work`, `work-sofa`, `work-bed` | The typing activity: mash keys, the lines appear | The text: longer, more elaborate lines from the pools in `typing-text.ts` (the desk gets emails, the couch code, the bed a mix). **Never speed**: the quality factor is the typing speed (`TypingActivity.quality`, 3 to 9 characters a second) and quality multiplies points (`scoring.ts`), so a skill that makes typing faster would raise pay. Keep speed alone | Four levels | S |
| **CONTEMPLATING** | `contemplate`, `sit` ("Take a moment") | A dialog and a pause | More pages and quieter lines in the `CONTEMPLATE` dialog; text only | Three or four levels | S |
| **ART** | `admire-art` | The view of the gallery wall and the serious zoom comment (`art-pieces.ts`, issue 061) | The comments get more seriously informed; each piece's comment has a plain and a deeper version; text only | Three levels | S |
| **COOKING** | `cook`, `reheat` (not `eat-dinner`) | Cook dinner: an 8 second wait that sets the plate and the dirty dishes (`STATE_RULES.cook`) | A nicer result: the dinner on the table draws with a garnish or a different look; a line when it is done. Needs art (sprites, `art/src`), and should wait for issue 216 (eat with a plate out), which is changing the plate and dishes flow in its own worktree | Three levels | M, after 216 |
| **COFFEE** | `coffee`, `coffee-stove` | Make pour-over or stovetop coffee (two tasks, one set of rules) | A line when you drink it (`drink-coffee` has none today); the mug's look | Three levels | S, low value |
| **WRITING** | `journal` | A 5 second timed task with a book in hand and no activity (`tasks.ts`; +6 mood) | A short entry shown at the end, longer and more specific as you go. This needs **content Marc writes or approves** (real people and brands stay out), so design it with him first | Four levels | M, design first |

**Not skills, and why.**
- **Dishes, make the bed, take out the trash, recycling, flatten boxes, blinds, records sorting, brushing teeth, showers.** Chores. A level on them would make chores a ladder, against the pillar that the mundane is the joke and against "no goal, soft incentives" (`PLAN.md`). The one exception worth thinking about is a deadpan "HOUSEKEEPING", but it adds a page row and no texture; skip.
- **Doomscroll.** It would reward doomscrolling (mood minus 8).
- **Make a track and the record player.** `make-track` is a free-form tool that ends quietly (`make-track.ts` line 207, `completed: false, quiet: true`), so it does not appear in `taskCounts`. A skill would need a tally, and the editor must stay fully open to everyone from the start, so nothing in it can depend on a level. Leave it out.
- **Study Spanish.** It has its own progress inside the flashcards app, which this repo never modifies; the game only starts it. Leave it alone.
- **Exercise, reading, photography.** There is no such task. Photography was removed in issue 180 (`docs/photo-gallery-design.md` is history). A future task brings its own row in the table; that is the point of the table.
- **Sleep, nap, coffee as energy.** State, not practice.

**Thresholds are first guesses** (to be tuned by hand like the guitar's): for a derived `tasks` skill the first level is 0 (the very first time), then roughly 3, 8, 16, 30 for something the player does a few times a session (plants, cooking) and 4, 10, 20, 35, 55 for something done as often as the guitar. The count is of completed tasks, so a fast player gets there sooner, but nothing is gated by it and nothing pays for it.

### The plant skill's name

The question was a better word than "gardening". Candidates, with the case for each:
- **PLANT CARE** (recommended): plain, accurate, 10 characters, and it already fits the game's words (the tasks are "Water plant" and "Check plant"; the slot is PLANT POT). It covers the vase, bowl and pots design (`docs/plant-pots-design.md`) as those arrive.
- **GREEN THUMB:** warm and it is what people say, but it is the name of an existing achievement (`plant-3`, "Green Thumb", `achievements/data.ts`), so the page and the achievement list would both say it. If Marc likes the pun, rename the achievement instead.
- **TENDING:** gentle, but vague next to GUITAR and TYPING.
- **GARDENING:** suggests a garden and soil; the game has three pots on a shelf.
- **HOUSEPLANTS:** a thing, not a skill; reads as a collection.

## 4. What to show: one line a skill

Per skill on the page: the **name** (butter, like an achievement's title in the footer) and the **level's own name** as one line of plain words about what it is like now, for example `GUITAR` then `SEVENTHS, ON PURPOSE`. That reuses the names the guitar already has. The wry level names are the guitar's (written during 114); new skills should start plain (`WATERS WHEN IT IS DRY`) and the whole set goes through the text review (issue 037's rules: drop "the", tone down the jokes). Which tone is open decision d5.

What the page never shows: a number, a count, a bar, dots for levels not reached, "next level in...", the threshold, a rank, a comparison, a total, a percent or a grade. A skill you have not started is not listed (no "???" rows; the achievement list's "???" is a checklist, and this must not become one). A new level is not announced (no toast, as for the guitar): you notice it when the page changes and when the thing sounds or reads differently.

## 5. The skills page

### Where it goes

The pause screen has one list page and four others, set by `page: "list" | "transfer" | "sync" | "things" | "outfits"` in `src/game/achievements/feature.ts` (line 103) and keyed by `UI` in `config.ts` (line 589): L opens and closes the pause list, T opens TRANSFER, P SYNC, I THINGS, F OUTFITS; D (voice) and B (ad blocker) are settings; Shift+R resets. **K is free**, so the new page is K: SKILLS (`UI.skillsKey`), opened and closed the same way as the others (Escape or the key returns to the list; `releaseLock` and `closeList` already reset the page).

Following the existing pattern for a page: a pure page object like `OutfitsPage` (cursor only; reads the table and the counts), a draw function like `drawOutfits`/`drawThings` that takes a view (the same function lays out the buttons and the taps, so a tap and the picture agree), and a branch in the key handler, tap targets and draw call (`feature.ts` lines 463 to 471, 840 to 851, 922 to 925).

### The desktop (320x192) layout

The pause list draws one line of page hints above the footer at `LIST_LAYOUT.footerTop - 9`: `P: SYNC`, `I: THINGS`, `F: OUTFITS`, `T: TRANSFER SAVE`, spread across the 308 pixels from x 6 to 314 (`draw.ts` lines 276 to 286). The font is 5 pixels wide plus 1 (`textWidth`: `6 * characters - 1`), so those four are 41 + 53 + 59 + 95 = 248 pixels, a gap of 20 between them. Adding `K: SKILLS` (53) makes 301 and a gap of under 2 pixels, which is too tight to read. **Shorten `T: TRANSFER SAVE` to `T: TRANSFER` (65 pixels)** and the five fit with a gap of 9. This is open decision d3 (the alternative is no hint for it and a button only on touch, or SKILLS as a second view inside THINGS).

The page itself: a title row (`SKILLS`, butter, at y 5 like the other pages); then one row per started skill, name in the left column (x 6, width about 84, which holds `CONTEMPLATING`, 13 characters, 77 pixels) and the level line from x 96 (up to 36 characters in the 224 pixels left; the longest guitar line is 27). Rows are 10 pixels apart as in the achievement list, so 12 or more fit between the title and the footer, far more than the table will hold for a long time. If the table grows past what fits, page it the way THINGS does (`thingsPages`, `PAGE n/m`).

Up and down move a cursor (W and S as on the other pages); the footer shows the picked skill's name in butter and a **plain description of what the current level does** ("THE ARROWS PLAY SEVENTH CHORDS.") in paper, exactly as the achievement list's footer does for the picked achievement. It describes the current level only, never the next. With one skill, the cursor is on it.

### The phone (224x208, `NARROW_VIEW`) layout

- The pause list on touch is a grid of buttons: eight cells, two columns, 16 pixels high with 2 between, from y 17 to 87, with the page header at y 89 (`PAUSE_TOUCH`, `pauseButtons` in `draw.ts`). With the voice button there are exactly eight (AD BLOCKER, VOICE, TRANSFER SAVE, SYNC, THINGS, OUTFITS, RESET PROGRESS, CLOSE), so **a SKILLS button has no cell**. Options for the build: five rows of 14 pixel buttons (y 17 to 95, which moves the achievement rows down 8 pixels and loses a row; fingers may or may not like 14 pixels, which needs trying on a real phone), or merge TRANSFER SAVE and SYNC behind one button, or put SKILLS inside THINGS. Open decision d3; the recommendation is five rows if it can be tried on a phone, else the merge.
- The page itself on touch: BACK in the title row (as THINGS has, `thingsButtons`); one skill per two-line row (name above, level line below, 20 pixels a row, so about 8 rows fit above the hint); the level line is up to 35 characters at 212 pixels wide (6 per character), so a test checks every level line fits 212 pixels. Tapping a row selects it and shows its description in the footer.

### Reduced motion and how it reads at 1x

- **Reduced motion:** the page is static. There is no animation to reduce, no flashing and no moving meter, so it needs nothing from the reduced-motion work (`docs/reduced-motion.md`; the setting is read in `src/game/reduced-motion.ts`). A new level does not animate anything either (no toast, no sparkle).
- **At 1x:** it uses the same 5x7 pixel font and palette as every pause page, no smaller text and no new colours: names in butter, lines in paper, hint text in mist (the same as the achievement list). At 320x192 a line is 7 pixels tall with 3 of leading, as the list already is, so it reads exactly as legibly as the achievement list does today. Not checked in a browser (see unverified).

## 6. How it fits the game's existing rules

Checked against `PLAN.md` ("Collecting is a quiet side effect, a zen garden"), `docs/decor.md` ("Marc's decision", line 104), and the guitar design's rules.

| Rule | How skills meet it |
|---|---|
| Nothing is required | No task, ending or item needs a level. Every task, and every item, works at level 0. A skill changes how something looks, reads or sounds; it never unlocks a task, a room or a decor item. |
| No scarcity | A level is a count of your own completed tasks; nothing is rationed or limited-time and nothing can be missed. |
| No decay or loss | Counts only rise (the merge takes the max). A skill does not fade from not playing. Only RESET PROGRESS clears it, as it clears everything. |
| No better-items hierarchy | A level changes the experience of something you already have, not which things you may have or how good they are. A pot does not get "better" with skill. |
| No grades, no rankings | No numbers, bars, percents, letters, "novice to master" ladder, comparison or leaderboard. The words are about what it is like, not what you are. |
| No pressure or nagging | No "next level in...", no toasts, no streaks, no daily anything, no reminder. A skill you have not started is absent. |
| Points | Skills never change what a task pays. The one place the code ties effort to points is the quality factor (typing speed, notes hits); skills leave both alone. |
| Variety combo and repeat decay | Unchanged. A task that repeats within 90 seconds still pays less, so repeating to level up is not attractive, and it does not need to be: levels are minutes apart, not hours. |
| Mood | Untouched (tasks set their own mood effects). |
| Achievements | None for skill levels: the achievement list is a checklist, and a skill must not become one. |

## 7. Staged build plan

Order and sizes (S about a day or less, M a few days, L a week). Each stage is releasable alone: with nothing started the page says nothing, and a stage adds no required behaviour.

| Stage | Issue | Size | Depends on |
|---|---|---|---|
| 1 | Skills table, guitar moved in | S | none |
| 2 | The skills page (desktop and phone) | M | stage 1 |
| 3 | Plant care skill | S | stage 1 (best after 2 so it can be seen) |
| 4 | Three text skills: typing, contemplating, art | S | stage 1, the text rules (037) |
| 5 | Cooking and coffee | M | stage 1, issue 216 merged |
| 6 | Writing (journal) | M, design first | stage 1, Marc's text |
| later | Skill tallies in the save | S | only when a skill needs one |

A one-row page (the guitar alone) is thin but honest; if Marc would rather not release a page with one skill on it, stage 2 can wait on a feature branch until stage 3 lands (main must always be releasable, so stage 1 alone is the safe release either way).

### Issues to file (ready to paste)

**A. Skills table, with the guitar skill moved in** (size S, depends on: none)
Summary: One data table of skills (id, plain name, which tasks count, levels as thresholds) that the guitar skill is read through, with no change to the save or to what anyone hears.
Notes: `skillCount` and `skillLevel` generic; `features.ts` feeds the sound feature through them; tests for table validation, guitar identity for counts 0 to 100, and "every counted task id exists and is counted once". No UI, no save change, no sync change. Design: `docs/skills-research.md` sections 2 and 6.

**B. A skills page on the pause screen** (size M, depends on: A)
Summary: A calm pause page on K listing each started skill with a plain line for what it is like now: no numbers, bars, ranks or next-level text.
Notes: desktop 320x192 and phone 224x208 layouts; shorten the desktop hint to `T: TRANSFER` (or per decision d3); the touch button grid's ninth cell (or the merge per d3); cursor and a footer description of the current level; hidden until a skill is started; tests that nothing overflows at one skill and at the most the table holds, and that taps and pictures agree. Static, so no reduced motion work.

**C. Plant care skill** (size S, depends on: A)
Summary: Watering counts toward PLANT CARE, and the plant's check and watering lines get more particular as you go; never the points, never the growth.
Notes: a table row over `water-plant` and `water-plant-droop`; a pool of `check-plant` lines per plant stage chosen by the real stage so they never lie; a line after watering; plain level names for the text pass. Does not change `PLANT.wateringsToGrow` or any rule. Ties to the pots design (`docs/plant-pots-design.md`): a mist for the bowl's low plants can share the row when it is built.

**D. Typing, contemplating and art skills** (size S, depends on: A, and the text rules of issue 037)
Summary: Three text-only skills: the work typing gets fancier lines, contemplating gets deeper pages, admiring art gets more seriously informed comments.
Notes: typing changes the text only, never the speed or the quality factor (`TypingActivity.quality` feeds points); every line passes the font and width checks (`typing.test.ts` has the pattern, `TYPING.maxLineWidth` 280, at most 6 lines); two versions of each art comment in `art-pieces.ts`.

**E. Cooking and coffee skills** (size M, depends on: A, issue 216 merged)
Summary: Cooking and making coffee get small nicer results as you do them: a garnish on the dinner, a line when you drink the coffee.
Notes: needs sprite variants (art) for the dinner on the table; wait for 216 because it changes the plate and dishes flow; no gate and no extra points.

**F. Writing skill: a journal entry (design first)** (size M, depends on: A, Marc's text)
Summary: Write in journal ends with a short entry, longer and more specific the more you have written.
Notes: design note first; content comes from Marc, no real people or brands; the journal task has no activity today (`tasks.ts`: a 5 second timed task with a book in hand and +6 mood).

Not to file yet: skill tallies in the save (only when a skill needs to count something a finished task does not); the guitar timing game and wrong-note sounds (still parked in issue 114); the pause-screen "guitar line" from `docs/ideas.md` (this page replaces it, so that idea can be closed when stage 2 ships).

## 8. Recommendation: what to build first, and why

**Stage 1 (the table, with the guitar moved in), then stage 2 (the page), then the plant skill.** Reasons:
1. The table is what every other skill sits on, and doing it first with the guitar proves the model on the one skill that already works (no loss, by the identity test) before anything new depends on it.
2. It has no content, art or text dependency and no change to the save or sync, so it cannot put anyone's progress at risk.
3. The plant skill is the next cheapest, text only, on the plant everyone already has, and it gives the page a second row; it is the idea Marc raised.
4. The page is the riskiest layout work (the phone button grid is exactly full), so it should be its own issue with its own review.

## 9. Open decisions, in the order to ask Marc

Each is in the issue file with a recommended default. The first answer unblocks filing the issues above.

1. **Build order:** table first, then the page, then plant care. (Recommended.)
2. **Name of the plant skill:** PLANT CARE. (Recommended; GREEN THUMB, TENDING, GARDENING are the others.)
3. **Where the page lives and the cost:** K: SKILLS, hint line shortened to `T: TRANSFER`, and on the phone five rows of 14 pixel buttons. (Recommended; the others: SKILLS inside THINGS, or merging TRANSFER SAVE and SYNC.)
4. **Visibility:** a skill is listed only after its first completion, with no empty or ??? rows. (Recommended.)
5. **Display:** the name and one plain line, no dots or numbers at all. (Recommended; the other: dots for levels reached only.)
6. **Tone of the lines:** keep the guitar's wry names, write new ones plain, and let the text review (037) settle it. (Recommended.)
7. **What a plant skill may change:** words and cosmetic variants only, never how fast the plant grows or when it droops. (Recommended.)
8. **Typing skill:** changes the text only, never the speed. (Recommended, and a rule, because speed feeds points.)

## What this note could not check

- Nothing here was seen in a browser or on a phone. The layout numbers (hint widths, button rows, text widths) come from the code's constants and `textWidth`, computed by hand; the build issue must draw the page and look at it at 1x on 320x192 and on 224x208.
- Whether 14 pixel touch buttons are comfortable on a real phone.
- The thresholds and every level line are first guesses and untested by play.
- The Spanish flashcards app's own progress was not read (it is in a separate repository that this work never touches).

## What issue 218 built
Stage 1 of the plan above: the skills table, with the guitar read through it. Nothing visible changed and nothing saved changed.
- **The table.** `SKILLS` in `src/game/config.ts`, after `GUITAR_SKILL`: rows of `{ id, name, accrues: { kind: "tasks", ids }, levels: [{ id, from, name }] }`. Only the `tasks` kind exists (no tally, no items; see section 2). One row so far: `guitar`, named GUITAR. Its `accrues.ids` and `levels` are `GUITAR_SKILL.taskIds` and `GUITAR_SKILL.levels` themselves, so thresholds (0/4/10/20/35/55) and level names have one source and the chords stay on the levels.
- **The functions.** `src/game/skills.ts`: `skillCount(skill, taskCounts)` sums the counts of the row's task ids; `skillLevel(count, levels)` returns the highest level id whose `from` is at most the count (junk, NaN or negative, counts as 0); `skillById`. `features.ts` feeds the sound feature `skillCount(guitar row, stats.taskCounts)`; the sound feature still calls `skillLevel` and `guitarSessions` from `sound/guitar-skill.ts`, which are now thin wrappers over the generic ones (kept so the 114 tests and call sites are unchanged).
- **Tests.** `src/game/skills.test.ts`: guitar identity against a frozen copy of the old code (counts 0 to 100, plus NaN, negatives, infinity, fractions, huge), table validation (unique ids, every counted task id is a real task and counted by one skill only, levels start at 0 and strictly increase), monotonic levels, no throw on junk.
- **Not built (later stages).** Any page, text or sound change, the font and width checks on names (they matter once something draws them), a merge test for derived skills (no merge change was made), `skills` in the save.
- **Check it by hand.** `cd ~/Dev/repos/mcordova47/sim-worktrees/218-skills-table && npx vitest run src/game/skills.test.ts src/game/sound/guitar-skill.test.ts`

## What issue 219 built
Stage 2: the skills page. It reads the table and the save; it writes nothing.
- **The page.** `src/game/achievements/skills-draw.ts` (layout, rows, hint, buttons, draw) and a `"skills"` page in `feature.ts` (`skillsKey` K in `ACHIEVEMENTS_UI`; K or Escape returns to the list, L closes the pause screen). A skill is listed only once its count is 1 or more (`skillsView` in `feature.ts`); a fresh game shows the title and the quiet line `NOTHING YET.`. A row is the skill's name and the level's own name (`SkillLevel.name`); the footer, as the achievement list's, is the skill's name in butter and the level's plain `SkillLevel.line` in paper (new field; the guitar's six are in `GUITAR_SKILL`, reviewed in `docs/text-review.md`). Up and down (W and S) move the cursor and wrap; a list longer than the room scrolls with a small arrow, no count. Static: reduced motion needs nothing.
- **The level number (d4, Marc, 2026-11-29; overrides 217 d5).** Each row and the footer show the level as `current/ceiling` (for example `4/6`), right-aligned in mist: current is `levelNumber(count, levels)` (the 1-based place of the level `skillLevel` gives) and ceiling is `levelCount(levels)`, both in `src/game/skills.ts`, so adding a level changes the ceiling and issue 224 changes how the level is worked out in one place. Still no bar, percent or next-level text.
- **Which layout.** The pause screen is drawn at 320 x 192 even on a phone (`fullPictureWhen`), so that is the one a player sees: one line a row. The page also lays out for the 224 x 208 view (two lines a row) because it reads `VIEW` live like THINGS and OUTFITS; the tests check both.
- **The desktop hint.** `T: TRANSFER SAVE` is now `T: TRANSFER`; the five hints (`P: SYNC`, `I: THINGS`, `F: OUTFITS`, `K: SKILLS`, `T: TRANSFER`) are spread with gaps of 9. The TRANSFER SAVE touch button keeps its name.
- **The phone grid.** The pause list's buttons are 14 px high (`PAUSE_TOUCH.listButtonH`; the transfer and sync pages keep 16) in five rows: cells 0 to 6 are AD BLOCKER, VOICE, TRANSFER SAVE, SYNC, THINGS, OUTFITS, SKILLS; RESET PROGRESS and CLOSE are cells 8 and 9, so the cell right of SKILLS is the one empty cell. The achievement header and rows moved down 8 px (`pageTop` 97, `rowsTop` 110), so a touch page holds 10 achievements, not 12. Whether 14 px is comfortable under a finger is not tried on a phone.
- **Dev shortcut.** There was no dev way to set task counts, so `?skills=guitar:12` (dev server only, `skills-dev.ts`, read in `main.ts` under `import.meta.env.DEV`, checked absent from a build by `check:dist`) sets that skill's first task count and saves it. Try it: `npm run dev`, open `/?skills=guitar:12`, press L then K.
- **Tests.** `src/game/achievements/skills-page.test.ts`; the pause tests and the 26-achievement golden changed only for the hint line and the touch grid.

## Progress model (issue 224)

Self-contained: what a skill saves, how its level is worked out, and how a level is added later. It replaces the "derived level" of sections 1 and 2 (where the level was a function of the lifetime count) from issue 224 on.

**Why.** A level that is a pure function of a lifetime count cannot take a new level on later. If five levels are added to the guitar after 500 sessions, every threshold beyond 55 is already behind the player, and the new levels would all be reached at once. The skill has to remember where you are, so that a level added later starts from the moment it appears.

**What is saved.** Each skill keeps `{ level, base }` in `stats.skills[skillId]` (inside `StatsData`, so it rides every place stats go: the save, the transfer code, the sync document; `format` stays 1 because the field is optional and additive, as `decor.outfits` and `seen` were).
- `level`: the number of levels reached, 1-based. It never goes down.
- `base`: the skill's count (`stats.taskCounts` summed over the skill's task ids) when that level was reached, or when the next level first appeared. `null` at a ceiling.
- The count itself is unchanged: no new counter. A skill with no count and no record has none saved, so a fresh save is the same as before.

**The table.** Levels are increments, not totals: `SkillLevel.more` is how many more finished sessions than when the previous level was reached it takes (the first level has 0, the rest whole numbers of 1 or more). The guitar is 0, 4, 6, 10, 15, 20, which add up to the old 0/4/10/20/35/55. Progress toward the next level is `count - base` out of the next level's `more` (`skillProgress`); the page does not show it (issue 219's `current/ceiling` only).

**Settling (`settleSkill` in `src/game/skills.ts`), the one place a level moves.** It runs when a save is loaded, when a task is finished and when counts are set in dev:
1. No record, and the skill has `legacyFrom` (the guitar: 0/4/10/20/35/55, frozen): the level the lifetime count had under the old rule, with `base` at that level's old threshold (so sessions past a threshold still count toward the next level). At the old top, `base` is null. This is done once; after that the record is read, never worked out again. No record and no `legacyFrom` (a skill added later): level 1 with `base` at the count now, so only what is done from then on counts (issue 253; issue 224's first answer, "its history counts", was wrong: botany put Marc at the top level on release). A skill with no count has no record, so a skill's first session makes the record just before it is counted (`Stats.completed`), and a dev count (`?skills=`) does the same.
2. The level is held to the table (a saved level past the top becomes the top) and never lowered.
3. Below the top with `base` null (the old top was a ceiling, a level was added): `base` becomes the count now. This is the whole of "starts from now": the new level asks for its `more` sessions from the moment it first appears, however many were done before, and a player at 500 sessions stays at level 6 of 7.
4. While the next level's `more` has been done since `base`, the level goes up and `base` moves on by `more` (extra sessions carry to the next level). At the top, `base` is null.
Junk (a level that is not a number or below 1, a negative or non-number base, NaN, a record that is not an object) is read as no record or no base; a count that is not finite is 0.

**Epoch (issue 253): resetting records made by an older rule.** A skill row may carry `epoch` (default 0; botany is 1) and a record saves it (left out when 0, so the guitar's records are as before). On load a record whose epoch is lower than its row's is discarded and the skill starts fresh (rule 1 above), so a save settled by the old rule (botany at level 6 from the lifetime waterings) is corrected once on its first load; the task counts are untouched, so nothing is lost. A record of a higher epoch (a newer build's) is kept as it is. In the merge the higher epoch wins over a higher level, then the old rules apply; so a stale device that still holds the old record can never bring a reset back, and a device on an old build that drops the epoch in its own merge is undone on the next load by the new build. The epoch is a whole number from 1 to a million; anything else (junk, negative, huge) reads as 0, so a damaged record can neither reset a skill nor pin it. To reset a skill again later, raise its row's `epoch` by one. A skill with `legacyFrom` whose epoch is raised starts fresh too (legacy applies at epoch 0 only).

**Known edges (issue 253).** Counts merge by the larger per task, records by epoch, level and the smaller base. So after a reset, a second device with its own record (same epoch, level 1, a smaller base) can merge to a record with more progress than either device made, and a device whose old count is higher than the reset device's count credits the difference as progress after the reset. Both are bounded by the gap between the devices' counts at the time of the reset, which is small when the devices have synced: a device that is far ahead in waterings that the reset device never saw would credit that whole gap.

**Choosing a new level's threshold at release.** A one-row addition to the end of the skill's `levels`: its `more` is how many more sessions you want after it appears (for example fingerstyle: `{ id: "fingerstyle", more: 25, name, line }`). Nothing else changes: not `legacyFrom`, not any save. The page's ceiling changes from 6 to 7 for everyone (expected). Everyone currently at the top is at 6/7 with 0 sessions done toward it.

**Sync (`mergeRecords`, used by `maxStats` in `src/game/sync/merge.ts`).** Per skill id: the higher `level` wins; at the same level the record with more progress, which is a `base` over a null one and, of two bases, the smaller (more done since); a skill on one side only is kept. It never lowers a level, and it is commutative, associative and idempotent (tested on all pairs and triples of a pool, and by the random-save algebra tests). Records of a skill that has left the table are kept (nothing is lost) and ignored. Reading is tolerant: junk records are dropped, ids over 64 characters and `__proto__` are dropped, at most `SYNC.maxTaskIds` records. The merge does not settle against the merged counts (that would break associativity); the game settles when it loads the merged save. A device with no records (an older build) joins as no records and does not lower the other's.

**Known edge.** A stale record paired with a much higher merged count (a device that never opened the game for a long time, merged after another device's table got a new level) catches up through every level its sessions pay for, including a level added in between, because those sessions really were done after that record's base. It cannot happen on one device, where settling runs at every load.

**Not built.** Showing progress toward the next level (open decision in the issue), a tally kind, and moving a skill's task ids.

## What issue 220 built
Stage 3: BOTANY, the second skill. One row in `SKILLS` (`BOTANY_SKILL` in `config.ts`), six levels (0, 4, 6, 10, 15, 20), counting the watering tasks; it unlocks plant actions and the harder plants, it does not change points or growth. Details and the dev shortcut are in [decor.md](decor.md) ("What issue 220 built"). Not built: the cutting (issue 237) and drying cut flowers (waits for issue 171).
