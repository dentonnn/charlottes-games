# Charlotte's Games Launcher — Review

**Date:** 9 Nov 2026
**Reviewed version:** `619385f` (after the independent-review fix pass); packaged app rebuilt from it.
**Intent/design reference:** `docs/superpowers/specs/2026-11-09-charlottes-games-launcher-design.md`, plan `docs/superpowers/plans/2026-11-09-charlottes-games-launcher.md`, and the handover brief in `butterfly-garden/docs/handovers/2026-11-06-launcher-handover.md`. Agreed outcome: one icon opens three big tiles; a non-reading four-year-old reaches any game in at most two presses; Esc always comes back; a parent can quit with ⌘Q; butterfly's progress survives; no developer UI or dead ends.

## Technical / functional — PASS

Evidence:

- `npm test` → **27/27 pass** (serial; the suite launches Electron). Covers the manifest and availability filter, the static server (traversal, missing file → friendly 404, EADDRINUSE), butterfly lifecycle (probe, spawn env/args, spawn errors, no leaking the previous child), the hub/wiring journey, failed-load toast, crash recovery, the menu, and the migration round-trip.
- Packaged app: `scripts/check-packaged.mjs` → **PACKAGED_OK** from `dist/Charlotte's Games-darwin-arm64/Charlotte's Games.app`. It opens the hub, launches butterfly (spawning `tools/serve.mjs` through `process.execPath` + `ELECTRON_RUN_AS_NODE=1`, with no PATH assumptions), and returns with Esc.
- Save survival: the migration test restores `butterfly-garden.spring` through the tool's page and then reads it back **from 8940 in the app's own session** — the same profile the packaged app uses. The migrate page rejects non-`butterfly-garden.*` keys and non-string values, and asks before replacing existing progress.
- Failure paths: a dead game URL returns home with a toast; a crashed renderer returns home with a toast; a missing game file is dropped from the hub at startup (and would show a friendly 404 page if it vanished later); a busy launcher port shows a dialog and quits rather than opening a blank window.
- Esc behaves as specified: returns home from a game, inert on the hub; the hub's footer explains both Esc and ⌘Q.

## Product intent / design — PASS, with limits

Observed journey (`docs/reviews/journey-hub.png`, `journey-penelope.png`, `journey-strawberry.png`, `packaged-hub.png`, `packaged-butterfly.png`):

- Three large tiles, each in its game's own palette, one clearly highlighted by scale and glow, siblings still inviting; no reading required; spoken name on selection (verified speaking in Electron, 181 system voices).
- Selection wraps; Enter opens the highlighted game; the game's own Enter/Space is press two. Butterfly, Penelope and Strawberry all reach play on that path.
- The hub is the only chrome: no tabs, no address bar, no URL. The footer is the sole on-screen instruction.

Limits and accepted trade-offs:

- **Esc in butterfly is a two-step exit**: the first press opens the game's own pause menu, the second returns to the hub — deliberately, so play is never cut off mid-flight. Penelope and Strawberry exit on one Esc. Verified by a dedicated wiring test.
- **Alligator Ice Cream and Alphabet Buddies are absent** pending their own revamps: Alligator needs a home and a keyboard start; Alphabet is unplayable in Electron because it requires `SpeechRecognition`. Showing only verified games was the agreed rule.
- **No real child play session yet.** Pacing, reach and whether she takes to the two-press path remain unverified; this is the honest gate on "product accepted" in the full sense.
- **The migration round-trip was proven with seeded keys.** Her actual browser profile was not read; the tool is generic and runs in whichever browser she played in.

## Decision

**Ready for product acceptance within the v1 scope** — three verified games, the happy path and the failure paths evidenced. Not "done" for the full five-game family until the revamps land and a real play session confirms the pacing.

## Review findings from the independent pass (all addressed or ruled)

| Finding | Outcome |
|---|---|
| Critical: failed-load toast fired into the dying page | Fixed — toast travels in the hub URL; test |
| Missing game file showed `bad request` | Fixed — availability filter + friendly 404; tests |
| Default Electron menu allowed ⌘W/⌘H/⌥⌘I/⌃⌘F | Fixed — application menu is quit-only; test |
| No recovery from a crashed renderer | Fixed — `render-process-gone` returns home with a toast; test |
| Pinned failure paths untested | Fixed — the tests above |
| Migration function tested but not executed | Fixed — the page itself is driven in Electron, round-trip proven |
| Butterfly spawn could leak children / throw | Fixed — previous child killed, error listener, terminal copy; tests |
| Review document + save evidence missing | This document and the round-trip test |
| Migration re-run could roll back progress | Fixed — confirmation before replacing |
| Penelope tile contrast | Fixed — per-tile ink; screenshot refreshed |
| Flaky speech test; tests dirtying evidence | Fixed — skip without voices; evidence dir opt-in |

Deferred minors: in-flight launch token (a late butterfly start could win a race); single source for port/origin; one-file game manifest; app icon and bundle metadata; exact Electron pin; `aria-activedescendant`; one speech listener handle.

## Evidence

- Tests: `npm test` → 27/27.
- Screenshots: `docs/reviews/hub.png`, `journey-hub.png`, `journey-penelope.png`, `journey-strawberry.png`, `packaged-hub.png`, `packaged-butterfly.png`.
- Packaged run: `scripts/check-packaged.mjs` → `PACKAGED_OK`.
- Speech spike: `docs/reviews/2026-11-09-speech-spike.md` (181 voices after the async load).
