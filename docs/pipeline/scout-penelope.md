# Scout: Penelope the Pangolin — revamp audit

Target `~/penelope-pangolin`, read-only. Counts verified by command.

## 1. What it is
2 files: `index.html` (30,486 bytes, 748 lines), `README.md` (65 lines). Single-file: lines 1–70 head/CSS/DOM, 72–747 one inline `<script>` (~675 lines JS). Zero separate JS/CSS/asset files. **Not a git repo** (`git status` → fatal), no remote, no history. Entry `index.html:1`; starts `file://` (README:14) *and* via launcher `/games/penelope/` → same file over `http://127.0.0.1:8941` (`src/games.js:22` `kind:'static'`, `src/main.js:15`). Canvas 960×540 DPR-scaled (`:114-122`).

## 2. Input
Keydown/keyup on window (`:172-184`): `ArrowLeft|KeyA`, `ArrowRight|KeyD` = move; `Space|ArrowUp|KeyW` = jump; `Space|Enter` = advance overlay. **4 bindings, 6 codes.** Pointer: `bindBtn` × 3 buttons × 4 events (`:187-193`) = 12, plus `#b-mute` click (`:197`) + canvas `pointerdown` (`:204`) = **14 listeners**.
- Start gate: yes, `STATE.TITLE` → `advanceOverlay()` (`:291-299`); keyboard reaches play.
- **Keyboard-alone: yes for movement, no for audio** (§5).
- Exit: **none in-game** — 0 Escape handlers; exit is the launcher's global Esc (`src/preload.js:11-13`). Under `file://` there is no way out.
- Mouse-only, not required but not reachable by keyboard: mute toggle (`:197`).

## 3. Offline
`grep -nE 'https?://|src=|href=|@import|CSP|cdn|fetch\(|XMLHttp|import '` → **0**. No CSP meta, no images (canvas + emoji), fonts are system stack (`:18`). Audio synthesised (`:131-149`), speech `speechSynthesis` (`:152-161`). **Verdict: no-network proven.**

## 4. Persistence
`localStorage|sessionStorage|indexedDB|document.cookie` → **0 matches. NONE.** Nothing survives reload. Benchmark: `butterfly-garden/src/main.js:286`, `chapterDone()` `:50`.

## 5. Audio / speech
**0 audio files.** 5 synthesised chimes (`:145-149`), 6 `sfx.` uses. Speech = `speechSynthesis` only, **4 `say()` sites** (`:288`, `:386`, `:428`, `:432`) covering 9 distinct strings. **Defect: keyboard-only play is silent** — `ensureAudio()` is called from exactly one place, `canvas pointerdown` (`:204`); no pointer event → `actx` null → `tone()` returns early (`:134`). No SpeechRecognition, no voice choice, no volume.

## 6. Content / structure
3 levels as data (`:212-249`): widths 2600/3000/2800, last `finale:true`. **39 leaves** (12+14+13), 4 hazards, **4 friends**. 4 states `TITLE|PLAY|LEVELCLEAR|FINALE` (`:255`). Progression = x-threshold `level.goal` (`:410`). Difficulty **flat**: same `MOVE_SPEED/JUMP_VEL` all levels (`:85-92`), no pits, no timer, hazard = 0.7s curl + lose 1 leaf (`:415-424`). Replay = FINALE loops to level 0 (`:297`), no variation. **Name wrong:** `PLAYER_NAME = "Penelope"` (`:83`) vs the child being Charlotte (`docs/superpowers/specs/...-launcher-design.md:124`).

## 7. Tests / automation
**NONE** — no package.json, no tests, no CI, no scripts. Indirect only: `charlottes-games/tests/wiring.test.mjs:51` and `tests/journey.test.mjs:25` prove it *loads*, nothing proves it *plays*. Testable via `window.PENELOPE` (`:738-747`: `state`, `level`, `pango`, `health`, `warpTo`): a Playwright test can `warpTo(goal-10)` → assert LEVELCLEAR, or hold ArrowRight → assert `health>0`.

## 8. Docs / process
`README.md` only. **No AGENTS.md, docs/, handovers, reviews, issue tracker.** Benchmark: `AGENTS.md`, `docs/agents/` 3 files, `docs/handovers/` 5, `docs/reviews/` 4 + 4 dirs.

## 9. Failure states
No dead ends (continuous ground `:206-209`, goal is x-threshold, overlay always advances). Assets: impossible to miss (drawn/emoji); risk is tofu boxes. **Crash recovery: none** — `frame()` calls `requestAnimationFrame` *after* `update()`+`draw()` (`:721-728`), so one exception freezes the game forever with no reload and no Esc under `file://`.

## 10. Gaps to the bar
| Dimension | Current | Target | Task |
|---|---|---|---|
| Repo | 0 git, 2 files | git, 60 modules | `git init`, split to `src/` |
| Tests | 0 | 28 files, `npm test` | node:test on physics/levels + Playwright journey |
| Saves | 0 keys | `butterfly-garden.<id>` | `penelope.save.v1`: level, leaves, muted, name |
| Voice | 0 clips, 4 TTS strings | 167 clips | record 9–15 `.m4a`, loader |
| Story | 3 intros + ending | cutscenes | per-level intro/outro beats |
| Gesture | pointer-only (silent bug) | agnostic | unlock on keydown (`:204`) |
| Difficulty | flat | arc | per-level speed, moving platforms |
| Exit | none in-game | pause | Esc/pause overlay |
| Name | "Penelope" | Charlotte | `:83` |
| Docs | README | AGENTS + docs/ | author artifacts |

**Effort: M.** Tiny surface (749 lines, 3 levels, 1 state machine) but every dimension is at zero (repo, tests, saves, clips, docs) — breadth, not depth. Not S (nothing reusable), not L (no engine complexity).

**Top 5, in order**
1. `git init` + fix `PLAYER_NAME` → "Charlotte" (`:83`).
2. Fix silent keyboard start: `ensureAudio()` from `keydown` (`:172`, `:204`).
3. Modular split into `src/` ES modules; extract `LEVELS`, physics, `PAL`, overlays.
4. `penelope.save.v1` save/resume + `npm test` suite over extracted modules.
5. Record 9–15 voice clips replacing `say()`; then difficulty arc + pause.

## UNVERIFIED
- Whether launcher Esc works under `file://` (preload not loaded there).
- `speechSynthesis` audibility inside packaged Electron (`src/main.js:31` autoplay switch).
- Emoji rendering in Electron's font stack — no gameplay screenshot exists.
