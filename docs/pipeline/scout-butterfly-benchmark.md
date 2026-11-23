# Butterfly Garden — the quality bar, extracted

Read-only audit of `~/butterfly-garden` @ working tree (no edits, no test run).

## 1. Shape

| Fact | Evidence |
|---|---|
| Remote `github.com/dentonnn/butterfly-garden` | `git remote -v` |
| 30 source files, **3,499 lines** in `src/` | `wc -l src/*.js src/**/*.js` |
| Biggest: `main.js` 700, `garden.js` 438, `bush.js`+`bush-zones.js` 339, `ui.js` 188 | same |
| **28 test files, 169 `test()` calls, 1,845 test lines** | `grep -c` over `tests/*.test.js` |
| No build step (ES modules, `"type":"module"`, `npm test` = `node --test`) | `package.json`, `README.md:7-9` |
| Served by a hand-written no-cache static server | `tools/serve.mjs`, `serve.sh:1-7` |

Module responsibilities: `main.js` = glue/state machine/input/save; `flight,missions,hazards,weather,terrain,camera,guide,rng,layout,bush-zones` = **pure simulation** (no THREE, no DOM); `garden.js,style.js,palette.js,butterfly.js,bush.js` = rendering; `ui.js` = DOM overlay only (`ui.js:1`); `audio.js,music/tracks.js` = Web Audio; `voice.js,speech.js,narration.js` = speech; `story.js,cutscene.js` = cutscene data + pure player; `chapters/{spring,autumn,winter,bush}.js` = content data; `save.js,stats.js` = persistence.

Vendored: one file, `vendor/three.module.js` (691,648 B). No package deps at all.

## 2. Input model

- Raw `keydown`/`keyup` into a `Set` of `e.code` (`main.js:171-184`). Read per frame in `readInput()` (`main.js:190-199`): ←/→ or A/D turn, ↑/↓ or W/S climb, **Shift** fast, **Z** slow, **Space** fold/hide, **Esc** pause.
- **Enter / Space also presses the visible card's main button** — `document.querySelector('.card:not([hidden]) button.big, .card:not([hidden]) button')` then `.click()` (`main.js:177-181`). So a non-reading child can play the entire game with Space.
- Start gate: `paused = true` at boot (`main.js:96`); title card with one big **Start** button (`ui.js:39-56`); audio context starts only on Start (`main.js:220`) — the autoplay gesture.
- Pointer is **optional**: canvas drag = alternate turn/climb, wheel = cruise speed (`main.js:186-199`, `input.speed`). Keyboard-only works fully.
- Pause: Esc toggles (`togglePause`, `main.js:246-252`), guarded so a card or menu can't be buried; also a ⏸ button (`ui.js:27-28`).
- Cutscenes: only Enter/Space skips (`main.js:173-175`); nothing else.

For a 4-year-old this is: **arrows to steer, Space to hide and to press anything, Esc to pause** — three affordances.

## 3. Persistence

Three key families, all `butterfly-garden.*`:
- `butterfly-garden.<chapterId>` — one per chapter, so spring/autumn/winter/bush progress independently (`main.js:25`, `50`). Shape: `{seed, missionIndex, gifts[], discoveries[], layers[], pantry, done, rewards[]}` (`main.js:286`).
- `butterfly-garden.settings` — `{helper, volume, muted, narration, shadows, learning}` with defaults merged (`main.js:45-46`).
- `butterfly-garden.stats` — `{chapters:{}, sessions[], events[], updatedAt}`, capped at 200 events / 20 sessions / 15 s save interval (`stats.js:3-4`).

Reload resumes: `seed` (the exact procedural garden returns, `main.js:26`) plus mission index, gifts, facts/gifts discovered, unlocked music layers, pantry. `normalizeSave` (`save.js:17-29`) rejects a save whose mission index is out of range and coerces every field, so a corrupt save resumes at mission 0 rather than crashing. Chapter unlock is derived, not stored: `isChapterUnlocked` needs all three seasons `done` (`chapters/index.js:8`). Restart/New game/Shuffle are `localStorage` surgery + `location.reload()` (`main.js:210-231`).

## 4. Audio

- **167 voice clips**, 3.2 MB total, 11–29 KB each (avg 19 KB), AAC 24 kHz mono ~52 kbps, ~1.5 s average (`afinfo voice/reward_bush_0.m4a`; `du`). Clip set == catalogue exactly (`tests/voice-clips.test.js`).
- Every spoken line is generated from data by `buildLines()` (`narration.js:76-95`); `voice/lines.json` + `manifest.json` (sha1 per line) mean **only changed lines are re-recorded** and cache-busting is automatic (`voice.js:5-7`).
- **TTS offline, not SpeechRecognition**: Kokoro (`tools/build-voice-kokoro.py`, `voice af_heart`, `manifest.json:voice`), with Mac `say` fallback (`tools/build-voice.mjs`). The 310 MB ONNX model cache sits in `voice/.kokoro` (337 MB, not shipped).
- Triggering: game code calls `L(id)`; a **pure 4-tier scheduler** decides (`speech.js:4-20`): tier 0 urgent jumps the queue and never cuts a sentence, tier 1 story always plays (queue 4), tier 2 teaching waits ≤10 s then drops, tier 3 ambient only into silence and ≤1 per 8 s; 0.6 s gap between lines (`speech.js:21-23`).
- Gesture handling: voice plays only after Start's `audio.start()`; a blocked autoplay logs one warning and the game continues (`voice.js:19-26`). Music is **100% generated** Web Audio — zero audio files (`audio.js:1`), 7 tracks, flower gifts ramp in layers.

## 5. Narrative / feel

- 6 in-engine scenes (`story.js:7-56`): `intro` (3 beats, 14.5 s), one `*-open` per chapter (2–3 beats, 9.5–14 s), `finale` (4 beats, 17 s). Beats are `{text, seconds, stage}`; camera drifts on a shrinking arc (`cutscene.js:6-16`), and each beat fires a **world stage cue** (`buds-closed → buds-open`, `frost`, `door`, `hatch`) so the garden animates with the words.
- Scene plays only on a fresh start, never on Continue (`shouldPlayOpen`, `cutscene.js:20-24`); frame is saved/restored so a skip never leaves the garden staged (`main.js:161-164`).
- Progression: 4 chapters, **44 missions total** (spring 10, autumn 12, winter 12, bush 10), 3 flower legs + home each. Bush unlocks after all three seasons.
- Feel: star-pop celebration (`index.html` `@keyframes star-pop`, `ui.js:161`), white flash on being caught, 0.9 s tumble, per-event SFX (drink/gift/fanfare/chime/squeak/thud/gust/whoosh), toasts 2.5–6 s that never overlap (`main.js:114-117`), spoken counting "One… two… three! Fly home!" (`narration.js:60-62`), persistent firefly guide as a **character not an arrow** (`main.js:80-86`, `guide.js`).
- Difficulty dials: "Helper wings" 0–2.5 slider = how much she flies herself (`ui.js:6`, `main.js:193`); every new predator gets one free pass (`README.md`).

## 6. Robustness

- No soft-locks: encounter `phew` (miss) / `swooped` (cost a third of the tank) / `restart-leg` (`main.js:444-455`); nightfall routes to a "Too cold! Let us sleep and try tomorrow." + **Morning** card (`main.js:381-388`) — a failure is always a card with one button.
- Missing voice clip → one console warning, game continues (`voice.js:22-31`). Missing scene anchor → scene skipped with a warning (`main.js:131`). Blocked/full `localStorage` → in-memory stats, saving is best-effort (`stats.js:17,38`).
- Stall detection distinguishes *no progress* from *hands off keys* because helper wings keep flying (`stats.js:103-116`) — the honest fix for measuring a toddler.
- Exits: Esc → pause (chapter select, restart, shuffle, replay story, new game) — always ≤2 presses from play.

## 7. Process artifacts

| Artifact | What it buys |
|---|---|
| `README.md` (~135 lines) | Controls, per-chapter rule table, weather/story/kite/voice/music/learning/test sections, "Add a chapter" recipe, design index |
| `AGENTS.md` | Entry points, serve URL, test command, skill wiring |
| `docs/agents/issue-tracker.md` | Exact `gh` commands incl. native sub-issues/blocking, with a "verified 2026-11-09" env note |
| `docs/agents/triage-labels.md` | 5 canonical roles → literal label strings |
| `docs/agents/domain.md` | How to consume GLOSSARY/ADR; "proceed silently" if absent |
| `docs/handovers/` ×5 | Session-to-session continuity, incl. one about the launcher |
| `docs/reviews/` ×4 + 4 screenshot folders (~40 PNGs) | Visual acceptance evidence per milestone |
| `docs/superpowers/specs/` ×9, `plans/` ×10 | Design intent and ordered work per batch |
| `.codex-review/report-*.md` | External review record |
| **Gap** | `AGENTS.md` and `domain.md` reference `GLOSSARY.md` and `docs/adr/` — **neither exists** |

## 8. Transferability

**(a) Portable to a single-file HTML game** — copy the *pattern*, hours each: the `readInput` mapping and Enter/Space-anywhere rule; `paused=true` + one Start button + audio-on-gesture; the "failure is a card with one button" rule; the 4-tier speech scheduler (≈60 lines, pure); per-level save keys with a `normalizeSave` validator; word-limited narration text with a length test; the helper-wings slider.

**(b) Needs repo restructure** — days: 28 files of pure-sim modules with unit tests; content-as-data chapters; a save schema per chapter; scene data separated from the cutscene player. A lesser game can adopt the *layout* without adopting THREE.

**(c) Needs external tooling/assets** — expensive, and the honest blocker: **167 recorded clips**. Any sibling revamp that wants narration needs the Kokoro pipeline (`tools/export-lines.mjs` → `build-voice-kokoro.py` → manifest hashing) plus 337 MB of local model and ~20 minutes of synthesis; per clip ~19 KB. Cheaper fallback is browser `speechSynthesis` (no hashing, no tests, robot voice) — that alone drops the bar by a full grade.

## 9. The bar in one table

| Dimension | Butterfly does | Minimum acceptable for a sibling revamp | Port cost 1–5 |
|---|---|---|---|
| Keyboard-only | arrows + Space + Esc, Enter/Space = "the button" | Same 3 affordances; Space presses every card | 1 |
| Start gate | paused until one big Start; audio unlocked there | Same; never auto-start into gameplay | 1 |
| Pause/exit | Esc menu: resume, restart, chapters, settings | Esc menu with resume + restart at minimum | 1 |
| Save | per-chapter key, validated, resumes seed+progress | One validated key per level; resume exactly where left | 2 |
| Settings | helper wings, volume, mute, narration, shadows, learning | Volume + mute + one difficulty dial, persisted | 1 |
| Narration | 167 clips, 4-tier priority, ducking, cache-busted | ≥20 clips for card/reward/goto, or TTS; never overlap | 5 (clips) / 2 (TTS) |
| Music/SFX | generative Web Audio, layered, no files | Generative or tiny loops; a distinct cue per event | 3 |
| Story | 6 scenes, 9.5–17 s, world stage cues, skippable | One opening scene per level, ≤20 s, skippable, replayable | 4 |
| Feedback | star pop, flash, tumble, toast, SFX, spoken count | Visual + audio confirmation for every success | 2 |
| Failure | caught/dawn/web all resolve to a card, cost a third | No dead ends; every failure has a one-button recovery | 2 |
| Difficulty | helper wings slider, first predator free | One auto-fly assist + first-encounter grace | 2 |
| Tests | 28 files / 169 tests on pure modules | Sim + save + content validation tested; render by play | 3 |
| Docs | README + AGENTS + agents/ + handovers + reviews + specs | README controls, AGENTS entry points, one spec per batch | 2 |

**Port-the-bar verdict:** (a)+(b) are ~2–3 days of pattern copying per game; (c) narration is the only genuinely expensive dimension and should be scoped explicitly per game rather than assumed.

```acceptance-report
{
  "criteriaSatisfied": [
    { "id": "criterion-1", "status": "satisfied", "evidence": "Benchmark written to docs/pipeline/scout-butterfly-benchmark.md covering all 9 requested sections with file:line evidence; ~1,050 words." }
  ],
  "changedFiles": ["/Users/dentonsmacbookair/charlottes-games/docs/pipeline/scout-butterfly-benchmark.md"],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    { "command": "wc -l src/*.js src/**/*.js", "result": "passed", "summary": "30 files, 3,499 lines" },
    { "command": "grep -c test( tests/*.js", "result": "passed", "summary": "28 files, 169 test() calls, 1,845 test lines" },
    { "command": "du -ch voice/*.m4a; afinfo voice/reward_bush_0.m4a", "result": "passed", "summary": "167 clips, 3.2 MB, AAC 24kHz ~52kbps" }
  ],
  "validationOutput": [
    "Test suite not executed (read-only + slow), as instructed."
  ],
  "residualRisks": [
    "Test count 169 is a grep of test() call sites, not a runner report; a dynamically generated test would be double- or under-counted.",
    "Per-mission counts derived by counting card: entries in each chapter file (10/12/12/10); total 44 not confirmed against a runtime listing.",
    "charlottes-games launcher was only listed (hub/, src/, scripts/, docs/{agents,pipeline,reviews,superpowers}), not audited, so the port-cost column is an estimate, not measured against that codebase."
  ],
  "noStagedFiles": true,
  "diffSummary": "Added one new markdown benchmark file under charlottes-games/docs/pipeline/; no butterfly-garden files touched.",
  "reviewFindings": [
    "no blockers",
    "note: butterfly-garden AGENTS.md references GLOSSARY.md and docs/adr/ which do not exist — do not copy that dead reference into sibling revamps"
  ],
  "manualNotes": "Key numbers for the parent: 3,499 src lines / 28 test files / 169 tests / 167 voice clips / 3.2 MB audio / 44 missions across 4 chapters / 0 build step / 1 vendored dep (three.module.js, 691,648 B)."
}
```
