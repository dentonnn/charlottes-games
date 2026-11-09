# Charlotte's Games Launcher — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A fullscreen Electron hub that opens Charlotte's three verified games in at most two presses, with Esc as the way home and butterfly's saves preserved by a one-time migration.

**Architecture:** Electron main process owns a single fullscreen `BrowserWindow`, a small local static server for the hub and single-file games, and butterfly's existing server on 8940 (spawned through `process.execPath` with `ELECTRON_RUN_AS_NODE=1`). The hub is a plain HTML/CSS/JS page; the main process validates every launch request and intercepts Esc.

**Tech Stack:** Node ≥ 22, Electron (pinned), `node --test`, Playwright Electron for journey evidence, `@electron/packager`.

**Spec:** `docs/superpowers/specs/2026-11-09-charlottes-games-launcher-design.md`

## Global Constraints

- Local only: no telemetry, no requests beyond `127.0.0.1`.
- Never modify the games; read them from their existing paths.
- v1 shows exactly three tiles: butterfly, penelope, strawberry.
- No new art assets; no invented brand; reuse each game's colours and glyph.
- `contextIsolation: true`, `nodeIntegration: false`; the renderer never supplies a URL.
- The renderer may only launch ids that exist in `src/games.js`.
- Every game's own Start key (Enter/Space) is press two; the launcher must not add a press.
- Never publish, upload, or host the app.

## Review Focus

- Butterfly server fails to start from a Finder-launched app (PATH/env) → hub toast, never a blank window. Pinned in Task 4.
- Esc while a game has focus → hub; Esc on the hub does nothing. Pinned in Task 7/E2E.
- A game that fails to load must return to the hub with a toast. Pinned in Task 7.
- Launcher port already in use → clear dialog, no blank window. Pinned in Task 3/7.
- Migration touches only `butterfly-garden.*` keys. Pinned in Task 8.
- Arrow/Enter/Esc spam never dead-ends or traps focus. Pinned in Task 6/E2E.

---

### Task 1: Scaffold and smoke test

**Files:**
- Create: `package.json`, `.gitignore`, `src/main.js`, `src/preload.js`, `hub/index.html`
- Test: `tests/smoke.test.mjs`

**Interfaces:**
- Produces: an Electron app whose window title is `Charlotte's Games` and whose page contains `#hub`.

- [ ] **Step 1: Write the failing smoke test** — launch with Playwright Electron, assert one window titled `Charlotte's Games` and `#hub` visible.

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { _electron } from 'playwright';
test('app opens the hub', async () => {
  const app = await _electron.launch({ args: ['.'] });
  const win = await app.firstWindow();
  assert.equal(await win.title(), "Charlotte's Games");
  assert.ok(await win.locator('#hub').isVisible());
  await app.close();
});
```

- [ ] **Step 2: Run it and confirm failure** — `node --test tests/smoke.test.mjs` fails (no package/main).
- [ ] **Step 3: Create the scaffold** — `package.json` (`main: src/main.js`, devDeps `electron`, `playwright`), `.gitignore` (`node_modules/`, `dist/`), minimal `src/main.js` creating a fullscreen window loading `hub/index.html`, `src/preload.js` empty, `hub/index.html` containing `<main id="hub">`.
- [ ] **Step 4: Install and re-run** — `npm install` then `node --test tests/smoke.test.mjs` passes.
- [ ] **Step 5: Commit** — `feat: scaffold electron app with smoke test`.

### Task 2: Game manifest

**Files:**
- Create: `src/games.js`
- Test: `tests/games.test.mjs`

**Interfaces:**
- Produces: `GAMES` (array of `{ id, title, spoken, url, accent, glyph, kind }`) and `resolveGame(id)` returning the entry or `null`.
  Entries: `butterfly` → `http://127.0.0.1:8940/`; `penelope` → `http://127.0.0.1:8941/games/penelope/`; `strawberry` → `http://127.0.0.1:8941/games/strawberry/`.

- [ ] **Step 1: Failing test** — ids unique; exactly 3; `resolveGame('butterfly').kind === 'server'`; `resolveGame('alligator') === null`; every `url` starts with `http://127.0.0.1:`.
- [ ] **Step 2: Run to fail** — module missing.
- [ ] **Step 3: Implement** `src/games.js` as a frozen array plus `resolveGame`.
- [ ] **Step 4: Run to pass.**
- [ ] **Step 5: Commit** — `feat: game manifest`.

### Task 3: Static server

**Files:**
- Create: `src/server.js`
- Test: `tests/server.test.mjs`

**Interfaces:**
- Produces: `startServer({ port, hubDir, gameFiles })` → `{ port, close() }`, where `gameFiles` maps `/games/penelope/` → absolute file path. Routes: `/` (hub index), `/games/<id>/` (file), `/health`, 404 otherwise. No-cache headers.

- [ ] **Step 1: Failing test** — start on port 0; assert `/health` 200; `/` returns hub HTML; `/games/penelope/` returns the Penelope file; `/nope` 404; `/games/../../etc/passwd` 404/403.
- [ ] **Step 2: Run to fail.**
- [ ] **Step 3: Implement** `startServer` with `http`, `fs/promises`, fixed route table (no user path joins), `Cache-Control: no-store`.
- [ ] **Step 4: Run to pass.**
- [ ] **Step 5: Commit** — `feat: launcher static server`.

### Task 4: Butterfly lifecycle

**Files:**
- Create: `src/butterfly.js`
- Test: `tests/butterfly.test.mjs`

**Interfaces:**
- Produces: `probe(url, timeoutMs)` → `boolean`; `ensureButterfly({ spawn = child_process.spawn, root = '~/butterfly-garden' })` → `{ ok, started }`; `stopButterfly()`.
  `ensureButterfly` probes first; when down, spawns `process.execPath` with args `[join(root,'tools/serve.mjs'), '8940']` and env `{ ...process.env, ELECTRON_RUN_AS_NODE: '1' }`; polls 100 ms up to 5 s; on success `started = true`.

- [ ] **Step 1: Failing test** — `probe` true against a local `http` server, false against a closed port; with an injected spawn stub, `ensureButterfly` passes `ELECTRON_RUN_AS_NODE: '1'` and `process.execPath`, and returns `started: false` when already up.
- [ ] **Step 2: Run to fail.**
- [ ] **Step 3: Implement** probe/ensure/stop with dependency injection for spawn.
- [ ] **Step 4: Run to pass.**
- [ ] **Step 5: Commit** — `feat: butterfly server lifecycle`.

### Task 5: Speech spike

**Files:**
- Create: `docs/reviews/2026-11-09-speech-spike.md`, `tests/speech.test.mjs`

**Interfaces:**
- Produces: a recorded verdict: use `speechSynthesis` in the hub, or use an IPC `say` shim. The test asserts whichever path the verdict chooses exists (`window.speechSynthesis.getVoices().length > 0` in Electron, or `window.launcher.speak` is a function).

- [ ] **Step 1: Write the spike test** — launch Electron, `evaluate(() => ({ has: 'speechSynthesis' in window, voices: speechSynthesis.getVoices().length }))`, wait 500 ms for async voices, print the result.
- [ ] **Step 2: Run it** — record the observed values in the review note.
- [ ] **Step 3: Decide and implement the minimal path** — voices present → hub calls `speechSynthesis.speak`; absent/silent → main exposes `speak(text)` via IPC and runs macOS `say`.
- [ ] **Step 4: Re-run the test** to pin the chosen path.
- [ ] **Step 5: Commit** — `test: speech synthesis spike`.

### Task 6: Hub UI

**Files:**
- Create: `hub/hub.css`, `hub/hub.js`
- Modify: `hub/index.html`
- Test: covered by Task 10 E2E.

**Interfaces:**
- Consumes: `window.launcher.games` (manifest array) and `window.launcher.launch(id)`, `window.launcher.speak(text)` from Task 7.
- Produces: one selected `.tile[aria-selected="true"]`; ArrowRight/Down = next, ArrowLeft/Up = previous, wrap; Enter = `launch(selected.id)`; selection change calls `speak`.

- [ ] **Step 1: Implement the hub** — one row of three large tiles (accent gradients, glyph, title), selected scale + glow, dimmed siblings, footer "Esc brings you back here · To quit, hold ⌘ and press Q". Wrap arrows, always keep one selected.
- [ ] **Step 2: Keyboard behaviour** — `keydown` on `document`; call `preventDefault` for handled keys.
- [ ] **Step 3: Speech on selection** — via the Task 5 verdict; cancel prior utterance.
- [ ] **Step 4: Manual check** — `npm start`, arrows move selection, Enter calls launch (logged until Task 7 wires it).
- [ ] **Step 5: Commit** — `feat: hub with keyboard selection`.

### Task 7: Main wiring

**Files:**
- Modify: `src/main.js`, `src/preload.js`
- Test: `tests/wiring.test.mjs` (Playwright)

**Interfaces:**
- Consumes: `GAMES`, `resolveGame`, `startServer`, `ensureButterfly`.
- Produces: preload `window.launcher = { games, launch(id), speak(text) }`; main `ipcMain.handle('launch', …)` validates id; `before-input-event` Esc → hub when not on hub; `did-fail-load` → hub + toast; `app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required')`; single-instance lock; port-busy dialog.

- [ ] **Step 1: Failing test** — hub loads; ArrowRight changes selection; pressing Enter on a stubbed game id rejects unknown ids (main returns false); Esc from a game URL returns to hub.
- [ ] **Step 2: Run to fail.**
- [ ] **Step 3: Implement** preload + main wiring, launch validation, Esc handling, failure toast.
- [ ] **Step 4: Run to pass.**
- [ ] **Step 5: Commit** — `feat: wire hub to games with Esc home`.

### Task 8: Save migration tool

**Files:**
- Create: `tools/migrate-saves.js`, `tools/migrate-page.html`
- Test: `tests/migrate.test.mjs`

**Interfaces:**
- Produces: `npm run migrate-saves` starts a temporary server on `127.0.0.1:8940` (exits with a clear message if busy), serving a page that lets the parent copy `butterfly-garden.*` keys and restore them into the Electron session; `pickButterflyKeys(obj)` is exported and tested.

- [ ] **Step 1: Failing test** — `pickButterflyKeys({ 'butterfly-garden.spring': 'x', other: 'y' })` returns only the butterfly key; page route serves HTML.
- [ ] **Step 2: Run to fail.**
- [ ] **Step 3: Implement** the server + page (copy JSON, paste/restore, only prefixed keys), open default browser and an Electron window.
- [ ] **Step 4: Run to pass.**
- [ ] **Step 5: Commit** — `feat: one-time butterfly save migration`.

### Task 9: Packaging

**Files:**
- Modify: `package.json`
- Create: `README.md`

**Interfaces:**
- Produces: `npm run dist` → `dist/Charlotte's Games-darwin-<arch>/Charlotte's Games.app`; README covers first launch (unsigned → right-click Open), migration, and adding a game by editing `src/games.js`.

- [ ] **Step 1: Add `@electron/packager`** and the `dist` script.
- [ ] **Step 2: Run `npm run dist`** and confirm the `.app` exists and launches.
- [ ] **Step 3: Write the README** with run, migrate, package, and "how to add a game" instructions.
- [ ] **Step 4: Commit** — `build: package the app and document usage`.

### Task 10: Journey evidence and review

**Files:**
- Create: `tests/journey.test.mjs`, `docs/reviews/2026-11-09-launcher-review.md`

**Interfaces:**
- Consumes: everything above.

- [ ] **Step 1: E2E journey test** — launch → hub → ArrowRight → Enter opens Penelope → Esc returns to hub; screenshot hub and each game into `docs/reviews/`.
- [ ] **Step 2: Run** `npm test` and `node --test tests/journey.test.mjs`; capture output.
- [ ] **Step 3: Manual save check** — run migration, open butterfly, confirm Continue loads the migrated chapter.
- [ ] **Step 4: Write the review** with technical/functional and product-intent verdicts, evidence links, and known limits (Esc trade-off, Alligator/Alphabet revamps).
- [ ] **Step 5: Commit** — `test: journey evidence and review`.
