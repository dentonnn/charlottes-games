# Game: Butterfly Garden

**Home:** `~/butterfly-garden` (public repo `dentonnn/butterfly-garden`)
**Status:** shipped (`server`, port 8940) · **Stage:** reference — not scheduled for revamp
**Benchmark score:** 70/70 by definition

This game is the bar, not a work item. Two rules follow from that:

1. **Do not edit Butterfly Garden from this repo.** Its own repo, its own pipeline, its own tests.
2. **Do not register it as a candidate.** It appears in `src/games.js` as `kind: 'server'`; the tile
   and the spawn logic are launcher concerns only.

## Why it is the reference

| Dimension | What it does |
|---|---|
| Keyboard | Arrows steer, Space hides and presses any card, Esc pauses. Enter/Space clicks the visible card's main button, so a non-reading child can drive every screen with one key. |
| Start gate | Boots paused, one big Start, audio unlocked there. |
| Save | `butterfly-garden.<chapter>` per chapter, `normalizeSave` rejects a corrupt save and resumes at mission 0 instead of crashing. |
| Narration | 167 clips (3.2 MB), generated from data, sha1-manifested so only changed lines re-record; a 4-tier scheduler so an urgent line never cuts a sentence and ambient lines only enter silence. |
| Music | 100% generated Web Audio, 7 tracks, gift-driven layer ramps, zero audio files. |
| Story | 6 scenes with world stage cues, skippable, only on a fresh start. |
| Failure | Miss / swooped / restarted leg / nightfall all resolve to a card with one button. |
| Feel | Star pop, flash on capture, tumble, non-overlapping toasts, spoken counting, a firefly guide that is a character rather than an arrow. |
| Tests | 28 files, 169 cases, on pure modules: simulation is separated from rendering and DOM. |
| Process | README, AGENTS.md, docs/agents/, 5 handovers, 4 review docs with screenshots, 9 specs, 10 plans. |

Numbers and line references: [`../scout-butterfly-benchmark.md`](../scout-butterfly-benchmark.md).

## Known gap in the reference itself

`AGENTS.md` and `docs/agents/domain.md` there point at a `GLOSSARY.md` and a `docs/adr/` that **do
not exist**. Do not copy that dead reference into sibling revamps — this repo has a real
[`GLOSSARY.md`](../../GLOSSARY.md) and a real `docs/adr/` precisely so a revamped game can point at
something.

## Launcher-side notes

- Its server is spawned by the launcher with `ELECTRON_RUN_AS_NODE=1` through `process.execPath`, so
  there are no PATH assumptions.
- Its save keys are the reason `npm run migrate-saves` exists: the app has its own storage profile,
  and progress made in a browser does not follow the app automatically.
- Esc is a deliberate two-step exit here (pause, then hub) because play must never be cut off
  mid-flight. That exception is recorded in the launcher review and should not spread to the other
  games by accident.
