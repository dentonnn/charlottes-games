# Charlotte's Games — Launcher Design

**Status:** Approved for build — all eight grill questions answered 9 Nov 2026.
**Written:** 9 Nov 2026.
**Repo:** `~/charlottes-games` (new, separate project).
**Governing brief:** `~/butterfly-garden/docs/handovers/2026-11-06-launcher-handover.md`.

## 1. Intent

One icon opens a calm hub from which Charlotte (4 years old, keyboard only, cannot read) reaches any of her games in at most two presses — no browser chrome, no address bar, no URL, no dead ends, and a quick way back. Her butterfly-garden progress must survive untouched.

Why now: butterfly-garden's QoL, story and bush phases shipped. The launcher is the next separate cycle; this repo is not part of butterfly-garden.

## 2. Users and success

- **Charlotte:** uses arrow keys, Enter and Space. Cannot read; must never be trapped, dead-ended, or shown developer UI.
- **Parent (Denton):** launches with a double-click, quits deliberately, can add/remove a game by editing one file.

Definition of done (from the brief):

- Two presses from the launch icon to playing any included game.
- A way back to the hub from every game.
- A broken game cannot hang the launcher.
- Butterfly's saves still load.
- A parent can quit in one deliberate action.

## 3. Decisions (approved 9 Nov 2026, do not re-litigate)

1. **Form:** a small Electron app — one fullscreen window, no browser chrome, window-level key handling, clean quit. Not a Chrome app window; not a native Swift shell.
2. **Serving and saves:** butterfly stays exactly where it is — `./serve.sh` / `node tools/serve.mjs` on `127.0.0.1:8940`. The launcher runs its own static server on another port for the hub and the single-file games. Her butterfly progress is origin-scoped and must not move.
3. **Returning:** in butterfly, Esc first goes to the game — it opens its own pause menu — and a second Esc, while that menu is open, returns to the hub. Penelope and Strawberry return on the first Esc. The preload decides from the page itself: on 8940 it checks the pause menu's `hidden` state before taking the key. Revised 9 Nov 2026 at the parent's request: a global Esc swallowed butterfly's pause and made the jump out of gameplay jarring. No per-game back buttons.
4. **Kiosk and quit:** fullscreen, no tabs or address bar. Esc from a game → hub; Esc on the hub does nothing. The parent escape hatch is Cmd+Q. Nothing a four-year-old can do ends the session.
5. **Selection:** one large highlighted tile, arrows to move, Enter to launch, the game's name spoken on highlight. Press 1 chooses the game; press 2 is the game's own Start — keeping the two-press target honest.
6. **Order and resting games:** only verified, launcher-worthy games appear; a broken game is hidden, never greyed out. Order: Butterfly, Penelope, Strawberry. Alphabet and Alligator are hidden until their own revamps, so v1 ships three playable tiles.
7. **Audio:** Electron's no-gesture autoplay policy is enabled and each game starts on its own Enter/Space. A hub keypress cannot unlock an iframe's audio, so the launcher does not rely on one. Alligator's click-to-start is a revamp blocker, not a launcher workaround.
8. **Naming:** "Charlotte's Games" on the icon and the window; spoken as "Charlotte's games!" on launch. No invented brand; each tile reuses its game's own colours and title.

## 4. Included games (verified 9 Nov 2026)

| id | Title (as the game shows it) | Source | Served at | Accent | Glyph |
|---|---|---|---|---|---|
| `butterfly` | Butterfly Garden | `~/butterfly-garden` via `tools/serve.mjs` | `http://127.0.0.1:8940/` | garden green / sky | 🦋 |
| `penelope` | Penelope the Pangolin | `~/penelope-pangolin/index.html` | `/games/penelope/` | olive / cream | 🐾 |
| `strawberry` | Charlotte's Strawberry Farm | `~/repos/Strawberry Catcher/strawberry catcher.html` | `/games/strawberry/` | berry red / leaf green | 🍓 |

Excluded from v1:

- **Alligator Ice Cream** (`~/Desktop/Alligator Ice cream poe-preview.html`) — verified to render offline, but its start screen requires a mouse click ("Click below to start the sound and the game!") and it has no home. That is its own revamp cycle; then it is added to the manifest.
- **Alphabet Buddies** (`~/repos/Alphabet Game/alphabet game.html`) — verified to render offline, but it is a microphone game built on `SpeechRecognition`, which Electron's Chromium does not provide: pressing start reaches "SpeechRecognition not supported — try Chrome or Edge", and its permission UI is mouse-only with a visible diagnostics panel. Unplayable as-is in the launcher; a revamp cycle, not a launcher task.

**HM_Simple** is excluded by the parent (not one of hers).

Facts that shaped this design, verified on disk: only butterfly uses `localStorage` (keys `butterfly-garden.spring|autumn|winter|bush`, `.settings`, `.stats`); the three single-file games are self-contained and save nothing. All render from `file://`; Alphabet renders identically with DNS blocked, so its Poe preview shim is inert offline (kept as a finding for its revamp).

## 5. Architecture

- **Process model:** Electron main process (CommonJS), a preload script, and the hub page. One `BrowserWindow`, fullscreen, no menu bar, `contextIsolation: true`, `nodeIntegration: false`.
- **Launcher server:** `http.createServer` in the main process on `127.0.0.1:<launcher port>` (default 8941). Routes:
  - `/` → hub (`hub/index.html` plus its assets);
  - `/games/penelope/`, `/games/strawberry/` → read the source file from the paths above;
  - `/health` → 200.
  No-cache headers (same reasoning as butterfly: a stale hub is a confusing hub). Unknown paths 404; no directory traversal.
- **Butterfly lifecycle:** before navigating, probe `http://127.0.0.1:8940/`. If down, spawn butterfly's own server as `process.execPath` with `ELECTRON_RUN_AS_NODE=1` and `~/butterfly-garden/tools/serve.mjs 8940` as its argument — never a bare `node`, which a Finder-launched `.app` cannot resolve from launchd's minimal PATH. Poll until it answers (≤5 s), then navigate. Kill the child on app quit only if the launcher spawned it. If startup fails, stay on the hub with a calm toast.
- **Save migration (one-time, parent-run):** because Electron is a different storage profile from her current browser, the origin alone does not carry her existing progress. `npm run migrate-saves` starts a temporary page on `127.0.0.1:8940` (refusing to run if butterfly's server is already up), opens it in the default browser for **copy** and in an Electron window for **paste/restore**. Only `butterfly-garden.*` keys are touched. The normal launcher never serves this route.
- **Navigation:** the hub asks the main process to open a game by id via `ipcRenderer.invoke('launch', id)`. The main process validates the id against its manifest; the renderer never supplies a URL. `window.loadURL` replaces the hub in the single window.
- **Return:** `win.webContents.on('before-input-event')` intercepts Escape when the current URL is not the hub, and navigates to the hub. Escape on the hub is ignored. Cmd+Q keeps working for the parent.
- **Audio:** `app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required')`.
- **Failure:** `did-fail-load` → return to the hub with a short toast ("That game didn't open — try another."). Add a timeout guard for butterfly start. A crashed game must not strand the window.
- **Packaging:** `@electron/packager` produces an unsigned `Charlotte's Games.app` in `dist/`; README documents first-launch Gatekeeper (right-click → Open) and how to drag it to Applications.

## 6. Hub behaviour and look

- One horizontal row of large tiles; arrow keys move the selection (left/down = previous, right/up = next; wrap around). Enter launches. The selected tile scales up slightly with a soft glowing ring; the others stay visible but dimmed.
- Each tile carries the game's own accent colour, glyph and title in large type. No stock photography, no invented logo, no external fonts.
- The selected game's name is spoken via `speechSynthesis` when the selection changes (cancel any previous utterance). Electron's speech support is spiked before the hub UI is finalised; if it is unavailable or silent, a `say`-backed shim (IPC → macOS `say`) provides the same lines and also covers Penelope's narration without editing the game. No speech on launch — the game's own audio takes over.
- Calm neutral background; a small footer line for grown-ups: "Esc brings you back here · To quit, hold ⌘ and press Q". The footer is the only on-screen explanation of the way back.
- No dead ends: wrapping selection, Esc ignored on the hub, at least one tile always selected.

## 7. Constraints

- Local-only. No publishing, no telemetry, no requests beyond localhost.
- Do not modify the games. The launcher reads them from their existing paths; butterfly is served by its own untouched server.
- No new art assets; no invented brand; reuse each game's colours and title.
- Separate repo; do not restructure sibling projects.
- Node ≥ 22; Electron pinned in `package.json`.
- Tests: `node --test` for the manifest and the static server; Playwright's Electron driver for the journey, with screenshots committed to `docs/reviews/`.

## 8. Failure and recovery

| Failure | Behaviour |
|---|---|
| Game URL fails to load | Return to hub + toast; selection unchanged |
| Butterfly server missing | Spawn it; if it still fails, toast and stay on the hub |
| `speechSynthesis` unavailable | Silent selection |
| Accidental key mashing | Arrows wrap; Esc on hub does nothing; Cmd+Q only quits |
| Launcher server port busy | Fail fast at startup with a clear dialog (parent-facing), never a blank window |

## 9. Non-goals and anti-goals

- Not a multi-child account system, store, or settings screen.
- Not touch-first (touch is a wishlist item).
- Not published or hosted; never uploaded.
- Never merge the games into one codebase or refactor them from here.
- Never show a game that has not been verified to run offline.

## 10. Left to the builder

- Electron major version to pin; hub visual polish beyond the rules above; exact toast copy.
- Test file layout and screenshot naming.
- Whether Alphabet's inert Poe preview script is stripped now or during its revamp — leaving it is acceptable; it does not load offline.
- Exact packaging command and app metadata.

## 11. Evidence plan

1. `npm test` — manifest and server unit tests green.
2. Playwright Electron journey: launch app → hub visible → ArrowRight moves selection → Enter opens Penelope → Esc returns to hub; screenshots in `docs/reviews/`.
3. Butterfly save check: run `migrate-saves` once; then, through the launcher, `butterfly-garden.*` keys are present in the app's session and Continue loads the same garden.
4. Review recorded in the existing repo, with separate technical/functional and product-intent verdicts (home AGENTS.md review rule).

## 12. Future revamps (out of scope)

- **Alligator Ice Cream:** give it a home (suggested `~/repos/alligator-ice-cream/`), keyboard start on Enter/Space, then add to the manifest.
- **Alphabet Buddies:** replace `SpeechRecognition` (absent in Electron) with a local alternative or make it hear-only; strip the Poe preview shim, enlarge controls; decide whether a reading flashcard belongs beside the movement games.
- **Penelope:** confirm the child's name is already "Charlotte".

## 13. Builder-check resolutions (9 Nov 2026)

| Finding | Resolution |
|---|---|
| Electron is a different storage profile; her butterfly progress would silently reset | One-time `migrate-saves` tool (copy in the old browser, restore in the app); acceptance test proves the keys are present |
| Alphabet Buddies is unplayable without `SpeechRecognition`; its permission UI is mouse-only | Hidden in v1 as its own revamp cycle |
| A Finder-launched app cannot resolve `node` from PATH | Spawn butterfly's server with `process.execPath` + `ELECTRON_RUN_AS_NODE=1` |
| The "Home affordance in the hub chrome" was contradictory | Esc only; footer hint on the hub; no overlay chrome |
| `speechSynthesis` may be missing or silent in Electron | Spike before finalising the hub; `say` shim fallback covers hub names and Penelope narration |
| Global Esc shadows butterfly's pause menu | Revised at the parent's request: Esc pauses first, a second Esc returns home; test covers it |
