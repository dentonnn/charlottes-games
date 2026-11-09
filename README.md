# Charlotte's Games

A fullscreen launcher for Charlotte's games. One icon, three big tiles, arrow keys and Enter. Esc comes back here. No browser chrome, no address bar, no URLs.

The games stay their own projects; this repo only launches them.

## Run it

```sh
npm install
npm start
```

## Build the app

```sh
npm run dist
```

The app lands at `dist/Charlotte's Games-darwin-<arch>/Charlotte's Games.app`. Drag it to Applications. It is unsigned, so the first launch needs right-click → **Open** (macOS Gatekeeper), then it opens normally.

## Controls

- **← → ↑ ↓** move between games.
- **Enter** (or Space) opens the highlighted game.
- **Esc** pauses Butterfly Garden; press it again while the pause menu is open to come back here. In the other games, Esc comes back immediately.
- **⌘Q** quits — the parent's escape hatch.

Each game then starts on its own Enter/Space, so the whole trip is two presses: pick, then start.

## First run: bring the garden across

Butterfly Garden's progress lives in the browser where she played. The launcher is a new app with its own storage, so copy the save once:

```sh
npm run migrate-saves
```

1. In the browser she played in, open <http://127.0.0.1:8940/> and press **Copy save**.
2. In the window that opened, paste it and press **Restore into this app**.
3. Quit with ⌘Q, then open Charlotte's Games. **Continue** should load her garden.

Only `butterfly-garden.*` keys are copied. Run this once; afterwards the app keeps its own saves. If progress already exists in the app, the tool asks before replacing it. If Butterfly Garden's server is already running, quit it first — the tool needs port 8940.

> **Do not rename the app** (`name` in `package.json`). macOS keys the app's save profile to that name — renaming it starts an empty profile and her garden disappears.

## Add or remove a game

Edit `src/games.js` — id, title, spoken name, URL, two accent colours, glyph, and `kind` (`server` for butterfly, `static` for single-file games). Static games also need their file mapped in `GAME_FILES` in `src/main.js`. Run `npm test` afterwards.

Only add a game that has been verified to start offline and can be played from the keyboard alone. Alligator Ice Cream and Alphabet Buddies are deliberately absent until their own revamps: Alligator needs a home and a keyboard start; Alphabet needs `SpeechRecognition`, which Electron does not provide.

## Tests

```sh
npm test        # manifest, server, butterfly lifecycle, migration, wiring, speech
```

The suite launches Electron, so it runs serially (`--test-concurrency=1`).

## Known limits

- A global Esc shadows Butterfly Garden's own Esc → pause. Pause stays available from the on-screen ⏸ (trackpad); the pause menu is parent-facing.
- The app is local-only: nothing is published, uploaded, or sent anywhere.
- The launcher trusts the paths in `src/games.js` and `GAME_FILES`; moving a game's folder means updating them.
