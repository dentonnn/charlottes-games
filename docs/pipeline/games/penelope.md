# Game: Penelope the Pangolin

**Home:** `~/penelope-pangolin` — `index.html` (748 lines, 30,486 B) + `README.md`. **Not a git repo.**
**Status:** shipped (`static`) · **Stage:** P1.1 audit complete · **Benchmark score:** 23/70
**Effort:** M

Highest-scoring of the three shipped games, and the only one with a real title gate and real speech.
It is also the smallest surface, which makes it the right place to prove the save-and-test pattern
before Strawberry's 2,291-line file.

## As-is facts

| Dimension | Current |
|---|---|
| Input | Arrows/A/D move, Space/W/Up jump, Space/Enter advance overlays — 4 bindings, 6 codes. 14 pointer listeners. |
| **Bug** | `ensureAudio()` is called from exactly one place, `canvas pointerdown` (`:204`). Keyboard-only play is **silent**, and `tone()` returns early (`:134`). |
| Start gate | Yes — `STATE.TITLE` → `advanceOverlay()`. Keyboard reaches play. |
| Exit | **None in-game.** Zero Esc handlers; exit is the launcher preload. Under `file://` there is no way out. |
| Offline | **Proven** — zero remote references, canvas + emoji art, synthesized audio. |
| Persistence | **None.** Nothing survives reload. |
| Content | 3 levels as data, 39 leaves, 4 hazards, 4 friends, 4 states. Flat difficulty: identical speed and jump across levels; hazard costs 7 leaves' worth of time. |
| Tests | **None.** The launcher's wiring and journey tests prove it *loads*, nothing proves it *plays*. |
| Docs | README only. |
| Crash behaviour | `frame()` re-arms `requestAnimationFrame` **after** `update()`/`draw()`, so one exception freezes the game forever — and there is no Esc under `file://`. |
| Naming | `PLAYER_NAME = "Penelope"` — the protagonist is the pangolin, not her. Confirm intent. |

## Revamp shape

| Task | Effort |
|---|---|
| `git init`, private remote, own `AGENTS.md` | S |
| Fix the silent keyboard start: call `ensureAudio()` from `keydown` too | S |
| Split into `src/` ES modules — extract `LEVELS`, physics, palette, overlay states | M |
| `penelope.save.v1`: level, leaves, muted, name; validated like butterfly's `normalizeSave` | M |
| `npm test` over the extracted pure modules + a Playwright journey | M |
| Replace the 4 `say()` sites with 9–15 recorded clips, or keep TTS and accept the score | L |
| Per-level speed and one new hazard type, so the arc is not flat | M |
| Pause overlay on Esc that does not fight the launcher's global Esc | S |
| Crash recovery: try/catch around the frame, show a one-button recovery | S |

## Open questions for the grill (P1.2)

1. **Whose name?** The pangolin is called Penelope. Is the game *about* her adventure (keep the name,
   she is watching a character) or *is she* the character (rename)? This changes the narration script.
2. **Voice: clips or TTS?** Nine strings is a cheap clip set; TTS inside Electron is still unproven
   (the launcher's own speech spike is open). Cheap path: clips for the 9 strings.
3. **Difficulty.** Three levels with identical physics. Add a ramp, or keep it flat and gentle as the
   "easy" game in the set?
4. **Esc.** The launcher owns Esc globally; the review already accepted a two-step exit for Butterfly.
   Does Penelope get its own pause, or stay one-press-to-hub?

## Evidence

- Audit: [`../scout-penelope.md`](../scout-penelope.md)
- Benchmark: [`../benchmark.md`](../benchmark.md)
