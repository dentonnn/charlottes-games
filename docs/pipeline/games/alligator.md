# Game: Alligator Ice Cream

**Home:** none — `~/Desktop/Alligator Ice cream poe-preview.html` (2,326 lines, 85,854 B,
sha256 `fd7c5923…36ea63`)
**Status:** `needs-home` · **Stage:** P1.0 (audit complete)
**Benchmark score:** 13/70 · **Effort:** S for the blockers, M for the fit work

## Both recorded blockers: confirmed

| Blocker | Verdict |
|---|---|
| No keyboard start | **Confirmed.** `gameRunning` flips true only from the start button's click handler (`:2289`), and replay needs a second click (`:2298`). The `keydown` handler binds arrows only — no Enter, Space, or Esc anywhere in the file. So it is **pointer-gated start, pointer-gated replay, keyboard-playable only mid-game.** |
| No home | **Confirmed.** Loose Desktop file; `git rev-parse` reports no repository. |

The click is load-bearing beyond the gate: `SoundManager` creates its `AudioContext` inside the Start
click (`:2291` → `:438`), following the gesture policy at `:458`. Adding Enter/Space to the key
handler must run the same body, or the game starts silent.

## What is actually good

Art is procedural canvas — eight sprite factories, a 5000×5000 world, camera follow, snake-style
trail. Zero images, zero base64, zero `fillText`. Offline is **proven**: no `http(s)`, no `src=`, no
`href=`, no `url(`, no `@import`; audio is synthesized. That is a stronger offline story than two of
the games already in the launcher.

The failure is age-4 fit: six text HUD rows plus a 24-line prose panel, 20 traps, self-collision from
segment 4, prose death overlay, and difficulty that saturates after six ice creams (`:1953`).

## P1.0 tasks

1. **Preserve byte-identically first.** Copy to `~/repos/alligator-ice-cream/`, record the sha256
   above, commit it untouched, keeping the `poe-preview` filename and the repair comments at
   `:1245-1252` and `:2185-2199` that record what a previous agent patched.
2. `git init`, remote `dentonnn/alligator-ice-cream` (private), `AGENTS.md` of its own.
3. Record as-is facts: endless (no win condition), death only from bee/trap/self-collision, 140
   world objects.
4. Only then edit.

## Revamp shape

| Dimension | Current | Target | Task | Effort |
|---|---|---|---|---|
| Keyboard | Pointer-gated start and replay | Enter/Space starts and replays | Bind in `:2275` keydown, run the start handler's body, hide the overlay | S |
| Start gate | Overlay exists, click-only | Keyboard start, audio unlocked there | Same change; move the `AudioContext` creation into the shared start path | S |
| Pre-reader UI | 6 HUD text rows + 24-line panel | 2 icon counters, no prose | Delete the panel, HUD → 🍦 / 🐝 counts | M |
| Failure severity | 20 traps, self-collision at 4 segments | Forgiving, telegraphed | Traps → 4, 1.5 s post-hit invulnerability, self-collision ≥ 8 | M |
| Death feedback | Prose overlay `:2181` | Picture + one replay prompt | Icon-only game over, Enter/Space retry | S |
| Persistence | None | Best score + mute | `localStorage` keys, restore on load | S |
| Description | 6 text rows, no story | Icon-only | Delete prose, keep art | S |

## Open questions for the grill (P1.2)

1. **Is endless the right shape?** There is no win condition. Butterfly has 44 missions; this has
   survival. Either give it a goal card ("serve 10 ice creams") or accept endless and say so.
2. **How hard?** A 4-year-old's run currently lasts seconds, and difficulty caps at six ice creams.
   Should the revamp aim for a 60-second session average, or leave it as a novelty?
3. **The lure.** Snaking a growing trail around 20 traps is a dexterity skill; she is four. Is the
   intended loop "steer and collect", or "don't die"?
4. **Home.** `~/repos/alligator-ice-cream/` with the title *Gator's Ice Cream* was recommended by the
   original design doc. Confirm or rename before the baseline commit, since the launcher path is
   hard-coded.

## Evidence

- Audit: [`../scout-alligator.md`](../scout-alligator.md)
- Benchmark: [`../benchmark.md`](../benchmark.md)
- Recording of the exclusion: [`../../reviews/2026-11-09-launcher-review.md`](../../reviews/2026-11-09-launcher-review.md)
