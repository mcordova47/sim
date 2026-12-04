# Storage audit and budget (issue 274)

Status: measured, nothing in the game or the saved formats changed. Decision d1 (what gives first if it gets tight) is Marc's and is open on the issue; section 6 gives the evidence and a ranked list.

Reading guide: sections 1 and 2 say how it was measured and what the sizes are; section 3 says what grows; section 4 the limits; section 5 the budget and the test that holds it; section 6 the options.

## 1. How it was measured (deterministic, no network)
One test, `src/game/sync/storage-budget.test.ts`, builds three saves from the real game data and measures them through the real code:

- The **raw document** is built from the real lists (all 26 achievements, 77 tasks, 145 decor items, 22 slots, 25 state variables, 46 delivery checkpoints, the skills, the ads), then read through the real `normaliseDoc` (so the caps in `merge.ts` apply), and written with `JSON.stringify`, which is what the client PUTs (`sync/client.ts`) and what a save file holds.
- The **local save** texts are written as the game writes them: `life.progress.v1` as `ProgressStore.save` does, `life.tracks.v1` as `DemoStore` does (12 tracks with ids, a full draft, the reward), `life.sync.v1` (which can hold a whole merged document as `held`) and `life.sync.backup.v1` (a whole progress group), `life.sound.v1`.
- **Tracks** use the real `gridToTrackText`: the fullest track the editor can write (32 steps, every step of all three channels a note, black keys, a 24 letter title) is 822 bytes; a typical one (16 steps, a few notes) is 250.
- **Pictures** use the real packer from issue 266 (`src/pixel/pack.ts`): 1,440 characters a painting, 1,920 a sculpture, 216 and 160 for touch-ups. Made pictures are not a saved field yet (issues 268 to 270), so they are added to the document after the normaliser as `works.pieces` and `works.easel`. That part is a **model** of the design's shape, not a measurement of shipped code.
- Sizes are UTF-8 bytes; everything here is ASCII, so a byte is a character.

Units: sizes are in bytes. In prose, "KB" means a thousand bytes (1.6 KB is about 1,600 bytes); the cap and the budgets are written in exact bytes where they matter, and the `* 1024` ones are the test's own constants.

Run it and see the numbers: `STORAGE_REPORT=1 npx vitest run src/game/sync/storage-budget.test.ts`. Without the variable it prints nothing and only enforces the budget.

The three cases: **fresh** (nothing done); **typical mid game** (40 percent of the achievements, 60 percent of the tasks done 25 times, a quarter of the items, 6 sketchbook pages, 1 hung, 4 tracks of typical size, a quarter of the planned pictures); **worst case** (everything built so far at its cap: all achievements, all tasks, all items, all slots, the full book of 12, 16 hung, all 36 tracks the sync carries, each the fullest the editor writes, plus every planned picture).

## 2. The sizes (bytes)
"Planned" is the model of section 1: 3 frames with a touch-up each, one sculpture with its touch-up, one easel page of each kind (the plan as it stands, Marc cut sculpture spots to one on 2026-12-04).

| Case | `life.progress.v1` | `life.tracks.v1` | Sync document today | Sync document with planned pictures | Everything in localStorage on one device |
|---|---|---|---|---|---|
| Fresh | 876 | 77 | 954 | 954 | 2,951 |
| Typical mid game | 4,498 | 3,706 | 5,722 | 10,103 | 27,341 |
| Worst case | 8,352 | 13,018 | 39,484 | **49,950** | 90,293 |

The "everything" column includes a held merge and a progress backup, each of which is a copy (`life.sync.v1`, `life.sync.backup.v1`), so a worst device holds the data about three times.

Other worst cases, all measured in the same test:
- **The design's maximum** (3 frames and 3 sculptures): **54,294**, 4.3 KB more than the plan above.
- **A hand-made blob** of 36 tracks each padded to the validator's 2,048-byte limit, with everything planned: **93,716**. The editor cannot write such a track (its largest is 822 bytes); only a sync arrival or a hand-edited blob reaches it.
- **Compression** (deflate, as the save code uses): the worst document 49,950 becomes 4,370 and seven real packed pictures from the design's mock-ups go from 10,102 to 1,921 characters (about 5 to 1). The 36 test tracks deflate about 25 to 1, but they are very regular, so treat that as the best case. Real art and real tracks will compress less than the synthetic worst case; expect something like 3 to 5 to 1 overall, which is an estimate and not a measurement.

## 3. What grows, and what is loose
Worst document today (39,484 bytes), by part:

| Part | Bytes | Share | What it grows with |
|---|---|---|---|
| Made tracks (36) | 31,069 | 79 percent | up to 863 bytes each (822 text plus the made time and quotes); typical 275 |
| Decor owned (145 items) | 3,181 | 8 percent | about 22 bytes an item; the cap is 500 items, which would be about 11 KB |
| Stats (77 task counts, rooms, skills) | 2,148 | 5 percent | about 23 bytes a task |
| Sketchbook (12 marks, 16 hung, the pool) | 1,218 | 3 percent | about 45 bytes a mark |
| Deliveries, world, achievements, encounters | 1,669 | 4 percent | nearly flat |

Planned pictures add 10,296 characters for the plan (14,568 for the design maximum): each **frame costs about 1.6 KB** (1,440 plus a 160 touch-up, plus about 60 for the hung mark) and each **sculpture about 2.1 KB** (1,920 plus 216). So:

- **Fastest growing:** made pictures, a kilobyte or two for every frame or sculpture spot added.
- **Biggest today, and loosest:** the tracks. The sync carries up to 36 because three devices of 12 may all contribute (`SYNC.maxTracks`), but one device holds 12 (`MAKE_TRACKS.maxTracks`), the editor never writes more than 822 bytes, and the limit in the code is 2,048 per track. The docs quote about 72 KB for the tracks; that is 36 times the 2,048 limit. What the editor can make is at most 31.1 KB for 36 tracks, typically 3 to 10 KB. (A track can only reach 2,048 bytes by arriving through a sync, because `DemoStore.add` stores the incoming text as given; twelve of those make `life.tracks.v1` 27,600 bytes with a draft, still inside its 32 KB budget, and the test covers that path.)
- **Slow and bounded:** items, task counts and achievements grow with content, not with play, and are caught by their caps.

## 4. The limits, and how near each case gets
| Limit | Value | Where | Worst case | Share |
|---|---|---|---|---|
| Server body cap | 128 KB (131,072 bytes) | `netlify/lib/sync-handler.mjs` `maxBytes` | 49,950 (a blob of 36 tracks at 2 KB: 93,716; a blob with every cap maxed: about 180 KB, see below) | 38 percent (72 percent; over the cap) |
| Hide-sync (fetch `keepalive`) | 60,000 characters (the browser's own is 64 KB) | `SYNC.auto.keepaliveMaxChars` | 49,950 | **83 percent: the nearest limit** |
| Pasted save code or file, and decoded text | 256 KB | `SYNC.maxChars` | 49,950 | 19 percent |
| Server keys | 1,000 | `LIMITS.maxKeys` | n/a | n/a |
| Browser `localStorage` for one site | about 5 MB, which may be counted in UTF-16 units and so as little as 2.5 million characters (from general knowledge of Chrome, Firefox and Safari; **not measured here**) | the browser | 90,293 | under 4 percent |
| A saved track | 2,048 bytes, 12 per device | `MAKE_TRACKS` | 822 | 40 percent |

**The ceiling of a hand-edited blob is higher than the 93,716 above**, found by the reviewer: `normaliseDoc` also keeps up to 300 task ids and skills, 100 rooms, ids of 64 characters, a long fired list and many placed slots, and a blob with every cap maxed and 36 distinct 2 KB tracks comes to about 180,000 bytes (about 111,600 without the tracks), over the 128 KB server cap. The server would refuse it with 413 and the client would say so; nothing is lost, and honest play cannot make one. It is the reason to treat the server cap as a safety net and the hide-sync limit as the working one. (This figure is the reviewer's measurement and is not in the test.)

The finding is that **we are not tight on any limit today.** The nearest is the hide-sync size: when the document is over 60,000 characters the sync that runs as the page is hidden is skipped and the next trigger (load, the 5 minute timer, SYNC NOW) does it, which is a gentle failure, not a loss. The server cap is never the first limit to bite.

Netlify's own limits (the function request size, the Blobs object size and the plan's credits) were not checked and are not what binds. Blobs for 1,000 keys at the cap would be at most 128 MB, which no honest player gets near.

## 5. The budget
Bytes, with the case each is tested against. The test `src/game/sync/storage-budget.test.ts` fails the build when a figure goes over; it is small and fast (about 20 ms).

| What | Budget | Worst case now | Spare |
|---|---|---|---|
| Sync document, planned worst case (36 fullest tracks, everything planned) | 60,000 (the hide-sync limit) | 49,950 | 10,050, about 6 more frames |
| Sync document, a hand-made blob of 36 tracks at 2 KB, planned | under the server cap, 131,072 | 93,716 | 37,356 |
| Design maximum (3 frames, 3 sculptures) with the worst save today | 60,000 as well | 54,294 | 5,706 |
| Typical mid game document with planned pictures | under 60,000, and a fresh one under 2 KB | 10,103 and 954 | |
| Progress group (`life.progress.v1`) | 32,768 (32 * 1024) | 8,352 | 24,416 |
| Tracks on a device (`life.tracks.v1`) | 32,768 (32 * 1024) | 13,018 (27,600 with 12 tracks at 2 KB) | 19,750 (5,168) |
| Planned made pictures together | 16,384 (16 * 1024) | 10,296 (14,568 at the design maximum) | 6,088 (1,816) |
| Everything in localStorage on one device | 524,288 (512 * 1024), and under half the browser's limit | 90,293 | |

The picture budget is deliberately tight: a design that adds one more frame (1.6 KB) still fits, and a fourth sculpture does not, so adding spots is a decision and not an accident. **A budget is only as good as its model**: the test builds a fixed `PLAN` (3 frames, 1 sculpture), and whoever adds a spot or a frame must raise it there (and so face the number). It does not read the game's own list, because the pieces do not exist in code yet; issues 268 to 270 should make the test read the real count when they land.

## 6. If it gets tight: ranked options (d1)
The numbers are for the worst case unless said. Cost is what changes.

| # | Option | Saves | Cost and risk |
|---|---|---|---|
| 1 | **Trim the tracks.** `SYNC.maxTracks` 36 to 24 (two devices of 12 are still covered) | 10.4 KB worst, about 3.3 KB typical | A third device's extra tracks wait in the blob instead of arriving; a constant, no saved-format change |
| 1b | `MAKE_TRACKS.maxTextBytes` 2,048 to 1,024 (the editor tops out at 822) | 0 for real play; the hostile blob falls from 93.7 KB to about 57 KB | Hand-pasted tracks over 1 KB are refused |
| 2 | **Compress the body** (deflate the PUT and the stored blob, as the save code already does) | about 80 to 90 percent: 50 KB to about 4.4 KB in the synthetic worst case, an estimated 3 to 5 to 1 for real content | A changed wire format (`format: 2` or a header), a server that inflates and re-checks, and the hide-sync limit must be measured on the compressed size; the largest saving, and the largest change |
| 2b | **Pack the biggest growers** harder: tracks as a compact line instead of `.track` text | 822 to maybe 300 bytes a track (not measured) | A changed saved format and a merge key change (tracks are identified by their body) |
| 3 | **Cap the content** | each frame 1.6 KB, each sculpture 2.1 KB; one fewer sculpture spot is 2.1 KB | Fewer things to make; Marc has already cut sculpture spots to one and wants few frames |
| 4 | **Raise the cap** `maxBytes` 128 KB to 256 KB (`SYNC.maxChars` is already 256 KB) | nothing is saved; room is made | A constant on the server; it does not help hide-sync (60,000 characters), which binds first; hostile blobs may be twice as large |

Evidence, not the decision: nothing is tight now. The first thing that would bite is the hide-sync limit, and the largest, loosest part is the tracks (79 percent of the worst document, 12 of whose 36 slots exist only for the third device). That points at option 1 first, then 2 if pictures keep multiplying, then 3, and 4 last or never (it does not move the limit that binds). The issue's own recommendation lists compress or pack first; the difference is that trimming the tracks is free and needs no format change, while compressing is the biggest saving and a format change. The choice is Marc's.

## 7. Not measured, and how to be sure
- A real player's save. The three cases are built from the game's data and caps, not taken from a browser; a real mid game is probably between "mid" and "worst".
- The browser limit and Netlify's limits are quoted from general knowledge, not tested here.
- The planned pictures are a model until issues 268 to 270 ship the saved field; the packed text lengths are exact (the packer is the real one), the JSON around them is estimated from the design.
- Compressibility of real tracks and paintings is estimated from seven mock-up pictures and a synthetic worst case.
- The guest flashcards blob (`life.flashcards.guest.es.v1`) is the flashcards core's own string and was not measured; it is device-local and never syncs.
