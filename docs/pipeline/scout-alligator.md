# Scout — Alligator Ice Cream

`/Users/dentonsmacbookair/Desktop/Alligator Ice cream poe-preview.html` — 2,326 lines / 85,854 bytes / sha256 `fd7c59238cff189cb2d25fa7eb9a691536d0dd124d7cc017b82dbf4e6136ea63`. Read-only audit; nothing modified.

## 1. Provenance — Poe export, no metadata

`poe-preview` is Poe's artifact-download suffix; the file carries no marker. `<head>` (4–6) has only charset, viewport, title — no generator, author, or date. Zero `https?://`, `src=`, `href=`, `url(`, `data:image`, and zero poe/claude/openai mentions. Only authorship signals are human/agent repair comments (1245–1252 fake Loading delay; 2185–2199 dead rAF chain): exported, then patched. Author and date **UNVERIFIED** (mtime 5 Sep only).

## 2. What it is

One file: `<style>` 7–308 (302 lines), body 309–383, `<script>` 384–2324 (**1,941 lines, 83%**). Art is procedural canvas sprites — eight factories (574, 693, 745, 851, 944, 1026, 1062, 1111). No `<img>`, no base64, **zero `fillText`**; emoji are DOM text only (320–322, 348–362, 1938–1943). World 5000×5000 (416–417), camera follow 1602–1609, snake-style head + trail (1286). **Win condition: NONE** — endless. Death only: bee <45px (2150–2158), trap <55px (2160–2175), self-collision from segment 4 (2165) → `gameOver()` 2176.

## 3. Keyboard question — pointer-gated start (CONFIRMED)

Every listener: 2275 keydown, 2282 keyup, 2289/2298/2303/2308 button clicks, 2316 resize. Nothing else.

- keydown 2275–2280 only sets `keys` = arrows (1290–1295). **No Enter, Space or Escape anywhere** (0 hits).
- No mouse/touch/pointer listener on the canvas; `cursor: none` (29–33). Gameplay is arrows-only (1969–2011): up boost, down reverse, left/right rotate.
- Start: `gameRunning = false` (407) flips true only via startBtn click (2289–2296) or restartBtn (2298 → `restart()` 2184). Overlay says "Click below to start the sound and the game!" (321).
- Death sets the overlay to `display:flex` (2183); replay needs another click (2298).
- Verdict: **POINTER-GATED START; pointer required to replay; keyboard-playable only mid-game.** Arrows/Enter/Space cannot start it.
- Launcher claims verified: `README.md:51`, `…launcher-design.md:48,122`, `docs/reviews/2026-11-09-launcher-review.md:28`.

## 4. Offline — no-network proven

No `http(s)`, `//`, `src=`, `href=`, `@import`, `url(`. Fonts are system (17); audio is synthesized WebAudio (438–442) plus a `setTimeout` arpeggio (435–436, 544–556). **NO-NETWORK PROVEN.** One user-triggered exception: `navigator.share` on Share (2229–2238), pointer-only.

## 5. Persistence — NONE

0 hits for `localStorage`/`sessionStorage`/`indexedDB`. Score (408) and mute (431) are in-memory only.

## 6. Audio / speech

`SoundManager` 426–569: 11 SFX (502–526), 260 ms loop (544–556), mute gain (464–472). `AudioContext` is created inside the Start click (2291 → 438) per gesture policy (458–462) — hence the click is load-bearing. No `<audio>`/mp3/wav/ogg, **no `speechSynthesis`, no `SpeechRecognition`**: Penelope's position, not Alphabet's.

## 7. Content

140 objects: 50 rocks (1506), 35 lotus (1524), 30 ice cream (1542), 5 golden (1563), 20 traps (1582). Bees scale `min(8, floor(len/3)+1)` (1356–1360). 7 speed tiers (1206–1214) indexed `min(score,6)` (1953): **difficulty saturates after 6 ice creams**. 7 timed flavors; Chocolate armor absorbs one hit (2140–2149).
Length: no end state, so survival time only — plausibly 30–90 s for an adult, seconds for a child, **UNVERIFIED** (not run). Failure is instant and explained in prose (2181); no lives, nothing a pre-reader can read. No dead ends (2002–2003, 2093–2123). Replay value: high novelty, low mastery at 4. Reading load: 6 text HUD rows (329–362) + a 24-line panel (346–372).

## 8. Homing

Recommend `~/repos/alligator-ice-cream/`, title **"Gator's Ice Cream"** — the spec's own suggestion (design.md:122), matching `~/repos/Strawberry Catcher/` and `~/penelope-pangolin/`. Wiring is a hard-coded path (`src/main.js:15–20`), so fix the filename only then. "No home" **CONFIRMED**: loose Desktop file, `git rev-parse` → not a repository.
Preserve before editing: byte-identical copy + hash, committed untouched first, keeping the `poe-preview` filename and repair comments (1245–1252, 2185–2199).

## 9. Gaps to the bar

| Dimension | Current | Target | Concrete task | Effort |
|---|---|---|---|---|
| Keyboard start | click-only start/replay (2289, 2298) | Enter/Space starts and replays | add `Enter`/`Space` to 2275, run the startBtn body, hide overlay; mirror `~/penelope-pangolin/index.html:172–178` | S |
| Home | loose Desktop file | `~/repos/alligator-ice-cream/` | copy, record hash, `git init`, untouched first commit | S |
| Pre-reader UI | 6 text rows + 24-line panel | 2 icon counters, no prose | delete panel, HUD → 🍦/🐝 counts | M |
| Fail severity | 20 traps, self-collision at 4 segs | forgiving, telegraphed | traps → 4, 1.5 s post-hit invulnerability, self-collision ≥8 segs | M |
| Death feedback | prose overlay (2181) | picture + one Play Again | icon-only game over, Enter/Space retry | S |
| Persistence | none | best score + mute stored | add localStorage keys, restore on load | S |
| Launcher | excluded (README:51) | manifest entry, Electron check | add to `src/games.js` + `GAME_FILES` | S |

Top 5: (1) home it, byte-identical first commit; (2) Enter/Space start **and** replay; (3) icons over prose; (4) softer traps + invulnerability; (5) localStorage + manifest.

Residual risks: difficulty/survival time **UNVERIFIED**; WebAudio unlock must move onto the new key handler or audio stays silent; the hard-coded `main.js` path breaks on rename.
