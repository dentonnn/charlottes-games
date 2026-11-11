# Scout — Charlotte's Strawberry Farm (revamp audit)

Target `~/repos/Strawberry Catcher/`, read-only. Benchmark `~/butterfly-garden`: 25 `src/` modules, 28 test files / 168 cases, `SAVE_KEY = butterfly-garden.<chapter.id>`, 167 clips, `docs/agents|handovers|reviews`.

## 1. What it is
- Entry `strawberry catcher.html`, only file besides `AGENTS.md`. 88,072 B, 2,291 lines: `<style>` 5–1108 (1,104), markup 1110–1185 (76), `<script>` 1186–2289 (1,104).
- Not a git repo (`git status`); no remote or history.
- No start gate: `load` → `startGame` :2281 → `new Game()` :2267 → reset/setup/listeners/weather/loop :1224-1228.
- Launched as `kind: 'static'` at `127.0.0.1:8941/games/strawberry/` (`src/games.js:30-33`, `src/main.js:16-21`); `file://` runs too.

## 2. Input
- Keys: exactly 2 — `ArrowLeft`/`ArrowRight` (`keydown` :1806-1818, `keyup` :1821-1832). No Enter, Space, Esc, digits.
- Pointer/touch: 0 listeners; the one mouse path is `onclick="restartGame()"` :1182.
- Keyboard-alone: **no**. `keydown` returns early when `!gameRunning` :1807, so after game over :2236-2242 the only exit is a click — a dead end.
- Exit/back: none in-game; Esc comes from the launcher preload (`src/preload.js:9-24`), so `file://` has no way out and no pause.

## 3. Offline
- `url(` 0, `@import` 0, `@font-face` 0, `<img>` 0; one `http(s)` string — the inherited Poe CSP meta :1 allowlisting 27 origins; nothing fetched.
- Art is CSS/DOM only: 23 ids, 111 class rules, 24 `@keyframes`; local font (:9).
- Verdict: **no-network proven** (0 references).

## 4. Persistence
- **NONE**: 0 matches for `localStorage`/`sessionStorage`/cookie/indexedDB. Reload resets score, tree level, settings, volume.

## 5. Audio / speech
- WebAudio synthesis only: 5 melodies :1245-1266 (12/13/10/14/11 notes); audio files 0. 3 SFX: explosion :1701, strawberry :1709, special :1716; rain noise :1532, 35 Hz rumble :1568. TTS/SpeechRecognition: 0.
- Autoplay: `playBackgroundMusic` fires at load via `setWeather('sunny')` :1350→1377, builds a fresh `AudioContext` per call :1406, **no `resume()` anywhere**; errors swallowed (:1409, :1742) → silent music in a browser. Launcher masks it: `appendSwitch('autoplay-policy','no-user-gesture-required')` (`src/main.js:33`).

## 6. Content / structure
- One file, ~50/50 CSS/JS; 43 methods on one `Game` class.
- One endless run. `treeLevel = floor(strawberries/10)+1` :1748 is cosmetic. Difficulty = spawn rate 1000 ms − 3 ms/spawn, floor 200 ms :2254 ≈ 267 spawns (~4–5 min) to cap; 5 weather states rotate every 15 s :1601, altering speed/wind/spawn :1771-1786; 3 lives, bomb −1, lightning −2 :1681; 8 item types (9 in rain :1907-1913).
- Story: none — no cutscene, narrator, chapter or goal text; only a CSS Charlotte. Replay: unrecorded score.

## 7. Tests / automation
- NONE: no `package.json`, test dir or CI. Launcher-side `tests/journey.test.mjs:14-38` loads and screenshots it — smoke only, 0 assertions.
- Testable path: extract ES modules as Butterfly did; `node --test` for `calculateScore` :1884, spawn weights :1900-1926, collision :2001, weather :1592; Playwright for score > 0 and keyboard restart.

## 8. Docs / process
- `AGENTS.md` 1,996 B = generic repo guidelines (paths, 4-space indent); no design intent or bar. No README, `docs/`, handover, review.
- External mentions only: `docs/superpowers/specs/2026-11-09-charlottes-games-launcher-design.md:44`, `docs/reviews/2026-11-09-launcher-review.md:22,27`.

## 9. Failure states
- Game over = keyboard dead end (§2); no retry hint, no celebration.
- `resize` updates only `gameWidth/Height` :2283-2288; items are never repositioned, so they land off-screen after a window change.
- Visual/hitbox skew: `.charlotte` sets `left = x-25px` :1874 with `translateX(-50%)` :451-455, while collisions use `charlotteX` as centre :2004-2006 → ~25 px mismatch.
- Audio failure silent; crash recovery = reload. `charlottes-games/README.md:27` claims games start on Enter/Space — false here.

## 10. Gaps to the bar

| Dimension | Current | Target | Task |
|---|---|---|---|
| Start gate | auto-start on load | title card, any-key | add gate |
| Keyboard | 2 arrows, mouse-only restart | restart + pause on keys | bind Enter/Space, Esc |
| Persistence | 0 keys | per-chapter saves | `strawberry.best`, `.settings` |
| Voice/story | 0 clips | 167 clips, cutscenes | 4–6 spoken lines + opener |
| Structure | 1 file, 43 methods | 25 modules | split to `src/` |
| Tests | 0 | 168 cases | unit + Playwright |
| Docs | AGENTS.md only | agents/handovers/reviews | intent doc + review |
| Age-4 fit | 200 ms cap, −2 lightning, 8 text labels | no fail state, icon-first | soften, iconify |

**Effort: M** (~2–3 days): modularisation is file-wide but mechanical; audio, weather, tree growth and collision exist and need tuning, not invention.

**Top 5, in order**
1. Spoken start gate + keyboard restart at game over; fix the 25 px skew (§9).
2. Persist best score/settings; show best on the title card.
3. Icon HUD + spoken feedback; soften (spawn ≥450 ms, lightning −1, unlimited retry).
4. Split into ES modules with `node --test` coverage.
5. Opening cutscene + 4–6 recorded lines; `docs/agents` + review artifact.

## UNVERIFIED
- No browser run (read-only): audio suspension and the 25 px offset are code reads, not observations.
- CSP meta (:1) and `x-poe-datastore-behavior` are dead template artefacts.
