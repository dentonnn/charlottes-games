# Game: Charlotte's Strawberry Farm

**Home:** `~/repos/Strawberry Catcher/` — `strawberry catcher.html` (2,291 lines, 88,072 B) +
a generic `AGENTS.md`. **Not a git repo.**
**Status:** shipped (`static`) · **Stage:** P1.1 audit complete · **Benchmark score:** 15/70
**Effort:** M

The largest single file in the set (2,291 lines; 43 methods on one `Game` class) and the only game
with a **keyboard dead end at game over**. Its audio is the best of the three shipped games.

## As-is facts

| Dimension | Current |
|---|---|
| Input | Exactly two keys: ArrowLeft / ArrowRight. No Enter, Space, Esc, or digits. Zero pointer listeners except `onclick="restartGame()"` on the markup. |
| **Dead end** | `keydown` returns early when `!gameRunning` (`:1807`), so after game over (`:2236-2242`) the only way out is a mouse click. |
| Start gate | **None** — `load` → `startGame` → `new Game()` auto-runs. |
| Exit | None in-game; Esc comes from the launcher preload, so `file://` has no exit and no pause. |
| Offline | **Proven** — zero remote references; art is CSS/DOM, fonts local, audio synthesized. |
| Persistence | **None.** Reload resets score, tree level, settings, volume. |
| Audio | 5 synthesized melodies, 3 SFX, rain noise, 35 Hz rumble. `AudioContext` built per `setWeather` with **no `resume()`** — silent in a browser; the launcher masks it with `--autoplay-policy=no-user-gesture-required`. |
| Content | One endless run; `treeLevel` is cosmetic; spawn rate ramps to a 200 ms floor (~4–5 min); 5 weather states rotate every 15 s; 3 lives; 8 item types. No story, no cutscene, no narration. |
| Tests | **None.** The launcher's journey test loads and screenshots it with zero assertions. |
| Bugs | Item positions are never recomputed on resize; a ~25 px visual/hitbox skew (`.charlotte` sets `left = x-25px` with `translateX(-50%)`, while collisions use `charlotteX` as centre). |

## Revamp shape

| Task | Effort |
|---|---|
| Spoken start gate + keyboard restart at game over; fix the 25 px skew | S |
| Persist best score and settings; show best on the title card | S |
| Icon HUD + spoken feedback; soften (spawn floor ≥ 450 ms, lightning −1, unlimited retry) | M |
| Split into ES modules with `node --test` coverage of scoring, spawn weights, collision, weather | M |
| `AudioContext.resume()` on the first gesture, so it is not silently broken outside the launcher | S |
| Opening scene + 4–6 recorded lines | L |
| `docs/agents/`, a review artifact, and a README that states intent | S |

## Open questions for the grill (P1.2)

1. **Does it keep the endless shape?** With no goal and no story it is the arcade game of the set. If
   the answer is "endless is right", then the revamp is polish and the story dimension stays at 0 on
   purpose — say so in the doc rather than drifting.
2. **Difficulty.** A 200 ms spawn floor and −2 lives for lightning is adult tuning. What does a good
   60-second run look like for her?
3. **Farm vs catcher.** The title is *Charlotte's Strawberry Farm*; the file is `strawberry
   catcher.html`; the loop is catching. Pick one noun and make the tile match it.
4. **Audio ownership.** Should the launcher keep forcing the autoplay policy, or should the game earn
   its own gesture? Prefer the game — the policy switch is a launcher-side mask over a game-side bug.

## Evidence

- Audit: [`../scout-strawberry.md`](../scout-strawberry.md)
- Benchmark: [`../benchmark.md`](../benchmark.md)
