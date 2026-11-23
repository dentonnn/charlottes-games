# GLOSSARY — Charlotte's Games

Domain vocabulary for this repo. Add a term when it appears in a spec, a test name, or a review and
a cold reader would not know it.

| Term | Meaning |
|---|---|
| **hub** | The launcher page (`hub/`) — the only chrome she ever sees. Three tiles, no address bar, no tabs. |
| **tile** | One game on the hub: glyph, accent pair, ink colour, spoken name. |
| **press one / press two** | Press one selects a tile and opens the game on the hub; press two is the game's own start key. The whole trip must be two presses. |
| **server game** | A game that needs an HTTP origin because it uses ES modules or fetches assets (`butterfly`). The launcher spawns its server on a fixed port. |
| **static game** | A single-file game served by the launcher's own server under `/games/<id>/`. |
| **verified game** | A game that has passed the launcher-ready contract: starts offline, playable keyboard-only, exits to the hub, no dead ends. Only verified games appear in `src/games.js`. |
| **candidate** | A game that is not yet verified, tracked in `src/candidates.js` with its blocking reason and pipeline stage. Candidates never render. |
| **launcher-ready** | The P1 exit state: the game meets the contract, has tests and a fresh review, and is safe to promote. |
| **kiosk window** | The fullscreen `BrowserWindow` with the quit-only application menu; ⌘Q is the parent's escape hatch. |
| **migration** | The one-time `npm run migrate-saves` trip that copies `butterfly-garden.*` keys from her browser profile into the app's own profile. |
| **resting game** | A game withheld from the hub because it is broken, blocked, or mid-revamp. Showing it would be a dead end. |
| **benchmark** | Butterfly Garden, treated as the 5/5 reference on every dimension in `docs/pipeline/benchmark.md`. |
| **gate** | A pipeline stage that stops for a human decision. Named in `docs/pipeline/README.md`. |
| **evidence contract** | What a stage must leave behind to be considered done: a test count, a screenshot, a `PACKAGED_OK` line, a review verdict. Claims without evidence are not done. |
