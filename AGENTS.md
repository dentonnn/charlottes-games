# AGENTS.md — Charlotte's Games

A fullscreen Electron launcher for Charlotte's games. The games stay their own projects; this repo
only launches them. No build step for the app; Electron runs `src/main.js` directly.

```sh
npm install
npm test                 # node --test --test-concurrency=1 (launches Electron)
npm start                # run the launcher
npm run dist             # package to dist/Charlotte's Games-darwin-<arch>/
npm run verify           # the gate CI runs: tests + packaged check
```

The user-level `~/AGENTS.md` preferences still apply here; this file adds repo-specific
configuration only.

## Hard constraints

- **Never rename the app** (`name` in `package.json`). macOS keys the app's storage profile to that
  name; renaming starts an empty profile and her garden disappears.
- **Only verified games are shown.** A game enters `src/games.js` only after the revamp pipeline's
  launcher-ready gate. Games that are not ready live in `src/candidates.js` and must never reach the
  hub, the server, or the tests that build the manifest.
- **Local-only.** Nothing is published, uploaded, or sent anywhere. No hosted artifacts, no public
  page, no analytics.
- **Do not merge the games into one codebase** and do not refactor a game from inside this repo.
- **Do not invent a shared visual identity** across games; each tile keeps its game's own colours.

## Agent skills

### Pipeline — `docs/pipeline/README.md`

Three pipelines, in order: **P1 revamp** (make a game as good as Butterfly Garden) → **P2
integration** (promote it into the launcher) → **P3 release** (ship a launcher version). Every stage
has named evidence and a declared gate. Read it before starting any launcher or game work.

Quality benchmark: `docs/pipeline/benchmark.md`. Per-game state: `docs/pipeline/games/<id>.md`.

### Issue tracker

Linear `DEN-x` is the task centre; GitHub issues mirror only when a PR needs a local reference. See
`docs/agents/issue-tracker.md`.

### Triage labels

Canonical labels, including the gate and tier labels. See `docs/agents/triage-labels.md`.

### Tier

This repo is **T0 (green)** under the agent factory: no contracts, no fund flow, nothing deployed.
Declaring the tier is required even when the answer is T0. See `docs/agents/factory.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
