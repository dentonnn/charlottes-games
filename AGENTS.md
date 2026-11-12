# AGENTS.md — Charlotte's Games

A fullscreen Electron launcher for Charlotte's games. The games stay their own projects; this repo
only launches them. No build step for the app: Electron runs `src/main.js` directly (Node ≥ 22).

```sh
npm install
npm start                        # electron .
npm test                         # serial suite; each UI test launches Electron (~30s)
node --test tests/games.test.mjs # one file; pure tests skip Electron entirely
npm run dist                     # → dist/Charlotte's Games-darwin-<arch>/
npm run verify:packaged          # needs an existing dist/ build; prints PACKAGED_OK
npm run verify                   # npm test && verify:packaged (does NOT rebuild dist)
npm run migrate-saves            # electron . --migrate; needs port 8940 free
```

CI (`.github/workflows/ci.yml`) is the authority: `npm ci` → tests with fixture env vars → `npm run
dist` → `verify:packaged`. `npm run verify` alone reuses whatever is already in `dist/`, so rebuild
after touching `src/` or `hub/`.

## Continuation checkpoint

Read `docs/handovers/2026-11-12-pipeline-checkpoint.md` before resuming work here. It records where
the branch stands against `main`, what is verified, the four human gates and which Linear issue each
belongs to, the decisions behind the design, and the traps (fixed ports, two-step Esc, `verify` does
not rebuild `dist/`).

## Tests — what bites

- **The suite needs the real games, or env vars.** `PENELOPE_FILE` (default
  `~/penelope-pangolin/index.html`), `STRAWBERRY_FILE` (default `~/repos/Strawberry Catcher/strawberry
  catcher.html`), `BUTTERFLY_ROOT` (default `~/butterfly-garden`). Butterfly tests skip when
  `tools/serve.mjs` is absent; journey/wiring tests still need Penelope and Strawberry, so CI writes
  two throwaway HTML files and points the env vars at them.
- **Ports are fixed:** hub `8941`, butterfly `8940`. Tests and the packaged check bind them. A
  running `npm start`, packaged app, or Butterfly server makes tests fail (`EADDRINUSE`, wrong URL).
  Quit those first.
- **Evidence is opt-in.** Screenshots go to `CHARLOTTES_EVIDENCE_DIR`, else `os.tmpdir()` — tests do
  not touch `docs/reviews/`. Refresh `docs/reviews/hub.png` with `node scripts/capture-hub.mjs` when
  the hub changes.
- **Manifest assertions are exact:** `GAMES.length === 3`, three `.tile`s, first tile "Butterfly
  Garden", the ArrowRight order in `tests/journey.test.mjs`. Adding or removing a game means updating
  `tests/games.test.mjs`, `journey.test.mjs`, `wiring.test.mjs` — adapt them, never weaken them.
- **`tests/candidates.test.mjs` greps** `src/main.js`, `src/server.js`, `src/games.js`, `hub/hub.js`
  for `/candidates/i`: no shipped file may mention the candidate registry, not even in a comment.
- **Hub DOM names are load-bearing:** `#hub`, `.tile[aria-selected="true"]`, `.title`, `.glyph`,
  `.toast.show`, `#toast` are asserted by tests and `scripts/check-packaged.mjs`.

## Architecture facts

- `src/main.js` is the app: one fullscreen `BrowserWindow`, static server on 8941, IPC
  (`launcher:games` sync, `launcher:launch`, `launcher:home`), quit-only menu, and recovery — a failed
  load or `render-process-gone` reloads the hub with a toast.
- `src/preload.js` owns the global Esc. It hard-codes ports 8940/8941 and Butterfly's `.menu` to give
  Butterfly a deliberate two-step exit (pause, then home) and every other game a one-press exit.
- `src/games.js` is the only manifest the hub sees; `src/candidates.js` is never rendered or imported
  by shipped code; `GAME_FILES` in `src/main.js` maps a URL pathname to a file for static games.
- `hub/` is plain HTML/CSS/JS (`hub.js` is an IIFE, no modules). `src/` is CommonJS; `tests/` is ESM
  (`.mjs`) importing those modules. No bundler or transpiler — do not add one.
- Port/origin literals are repeated in `src/games.js`, `src/server.js`, `src/butterfly.js`,
  `src/main.js`, `src/preload.js`, `scripts/check-packaged.mjs`; changing a port means all of them.

## Hard constraints

- **Never rename the app** (`name` in `package.json`, `charlottes-games`). macOS keys the app's storage
  profile to that name; renaming starts an empty profile and her garden disappears.
- **Only verified games are shown.** A game enters `src/games.js` only after the revamp pipeline's
  launcher-ready gate (P1.8). Games that are not ready live in `src/candidates.js` and must never
  reach the hub, the server, or the tests that build the manifest.
- **Local-only.** Nothing is published, uploaded, or sent anywhere. No hosted artifacts, no public
  page, no analytics.
- **Do not merge the games into one codebase** and do not refactor a game from inside this repo.
- **Do not invent a shared visual identity** across games; each tile keeps its game's own colours.
- **Agents implement and open PRs only.** No merging, tagging, or releasing (`.github/CODEOWNERS`).

## Pipeline, tracker, tier

### Pipeline — `docs/pipeline/README.md`

Three pipelines, in order: **P1 revamp** (make a game as good as Butterfly Garden) → **P2
integration** (promote it into the launcher) → **P3 release** (ship a launcher version). Every stage
has named evidence and a declared gate. Read it before any launcher or game work.

Quality benchmark: `docs/pipeline/benchmark.md`. Per-game state: `docs/pipeline/games/<id>.md`.

Gates that stop for Denton: P1.2 grill, P1.3 design approval, P3.5 real play session, P3.6 release.
Prepare them, then move the Linear issue to `In Review` and stop.

`pipeline/lane.js` holds the `audit`/`promote` lanes; they are **pi-subagents** workflow scripts
(`subagent({ workflow: ... })`), not something this repo runs on its own. They stop before merge.

### Issue tracker

Linear `DEN-x` on project *Charlotte's Games — pipeline* is the task centre; GitHub issues mirror
only when a PR needs a local reference. PRs end with `Closes DEN-x`. See
`docs/agents/issue-tracker.md`.

### Triage labels

Canonical labels live in `scripts/setup-github.sh` (idempotent, needs `gh`). Add labels there, not in
the UI. See `docs/agents/triage-labels.md`.

### Tier

This repo is **T0 (green)** under the agent factory: no contracts, no fund flow, nothing deployed.
Declaring the tier is required even when the answer is T0. See `docs/agents/factory.md`.

### Domain docs

`GLOSSARY.md` at the repo root is the single-context vocabulary (hub, tile, press one / press two,
server game, static game, verified game, candidate, launcher-ready). Add a term when a spec, test
name, or review uses one a cold reader would not know.
