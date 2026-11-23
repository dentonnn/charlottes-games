# The benchmark

Butterfly Garden (`~/butterfly-garden`) is the reference. It is not a wishlist — every dimension
below is something it actually does, with evidence in
[`scout-butterfly-benchmark.md`](scout-butterfly-benchmark.md).

**Scoring:** `0` absent · `1` token gesture · `2` present but broken or one-note · `3` works and a
child can reach it · `4` solid, with a rough edge · `5` the benchmark. Nothing scores above 5; the
point of the scale is to show distance, not to flatter a sibling game.

Score a game at **P1.1** and again at **P1.8**. A revamp is done when no dimension is below 4 on the
portable set and the game deliberately scores lower on the expensive set (see
*What we are not porting*).

## The dimensions

| # | Dimension | Butterfly (5 = this) | Port cost |
|---|---|---|---|
| 1 | **Keyboard-only** | Arrows + Space + Esc; Enter/Space presses whatever card is showing | 1 |
| 2 | **Start gate** | Boots paused, one big Start button, audio unlocked there | 1 |
| 3 | **Pause / exit** | Esc menu: resume, restart, chapters, settings | 1 |
| 4 | **Save & resume** | Per-chapter key, validated; reload returns the exact garden | 2 |
| 5 | **Settings** | Helper wings, volume, mute, narration, shadows, persisted | 1 |
| 6 | **Narration** | 167 recorded clips, 4-tier scheduler, never overlaps | 5 (clips) / 2 (TTS) |
| 7 | **Music & SFX** | Generative Web Audio, layered, a cue per event, zero files | 3 |
| 8 | **Story** | 6 scenes, world stage cues, skippable, replayable | 4 |
| 9 | **Feedback** | Star pop, flash, tumble, toasts, spoken counting | 2 |
| 10 | **No dead ends** | Every failure is a card with one button | 2 |
| 11 | **Difficulty arc** | Helper-wings slider, first predator free, ramps by chapter | 2 |
| 12 | **Tests** | 28 files, 169 cases on pure modules | 3 |
| 13 | **Docs & process** | README, AGENTS, docs/agents, handovers, reviews, specs | 2 |
| 14 | **Structure** | 30 modules, simulation separate from rendering and DOM | 2–3 |

**Portable in hours** (1–3, 5, 9–11): the input mapping, the start gate, the one-button failure card,
the save validator, the speech scheduler, the difficulty dial. These are the dimensions that make a
game *playable by her* rather than *impressive*.

**Expensive** (6, 12, 13): recorded narration, a real test suite, and the docs trail. Narration in
particular is the one genuinely costly dimension — 167 clips cost a Kokoro pipeline and 337 MB of
local model. A sibling revamp uses browser `speechSynthesis` and accepts a lower score, or records
9–15 clips as the scout recommends. Both are honest; pretending is not.

## What we are not porting

- **Three.js.** Nothing in a 750-line single-file game needs a 3D engine.
- **The chapter save schema.** Each game gets its own key and its own shape; only the *validator*
  pattern is shared.
- **A shared visual identity.** Each game keeps its own palette and title. The launcher already
  respects this and so does the revamp.

## Scoreboard

Scored at **P1.1** from the audits, September 2026 evidence. D = dimension, per the table above.

| D | Butterfly | Penelope | Strawberry | Alligator | Alphabet |
|---|---|---|---|---|---|
| 1 Keyboard-only | 5 | 3 | 2 | 1 | 1 |
| 2 Start gate | 5 | 4 | 1 | 2 | 1 |
| 3 Pause / exit | 5 | 1 | 1 | 1 | 0 |
| 4 Save & resume | 5 | 0 | 0 | 0 | 0 |
| 5 Settings | 5 | 1 | 1 | 1 | 1 |
| 6 Narration | 5 | 2 | 0 | 0 | 2 |
| 7 Music & SFX | 5 | 2 | 3 | 3 | 1 |
| 8 Story | 5 | 2 | 0 | 0 | 0 |
| 9 Feedback | 5 | 2 | 2 | 2 | 3 |
| 10 No dead ends | 5 | 3 | 1 | 2 | 2 |
| 11 Difficulty arc | 5 | 1 | 2 | 1 | 2 |
| 12 Tests | 5 | 0 | 0 | 0 | 0 |
| 13 Docs & process | 5 | 1 | 1 | 0 | 1 |
| 14 Structure | 5 | 1 | 1 | 0 | 1 |
| **Total /70** | **70** | **23** | **15** | **13** | **15** |

Read that table for what it is: three games ship today scoring between 13 and 23 out of 70, and the
gap is not one missing feature — it is the absence of every structural dimension at once.

Notes on individual scores, so a later reader can argue with them:

- **Penelope** scores highest of the three shipped games because it has a real title gate and real
  speech. Its keyboard score is dragged down by a genuine bug: audio is unlocked only on
  `canvas pointerdown`, so **keyboard-only play is silent**.
- **Strawberry** has the best audio of the three (5 melodies, 3 SFX, weather noise) and the worst
  reachability: two arrow keys, and game over is a keyboard dead end because `keydown` returns early
  when the game is not running.
- **Alligator** confirms both recorded blockers: pointer-gated start, pointer-gated replay, and no
  home. Its art is the most sophisticated of the set (procedural canvas sprites) and its difficulty
  saturates after six ice creams.
- **Alphabet** scores best on feedback (a real scoring pipeline with checkmarks and auto-advance) and
  worst on reachability: every scoring path runs through `SpeechRecognition`, so nothing can be
  earned. Its 1,380-line architecture doc describes software that does not exist — hence 1, not 2,
  on docs.

## The revamp queue

Ordered by what unblocks the most, not by what is easiest:

| Order | Game | Effort | Why here |
|---|---|---|---|
| 1 | **Alligator Ice Cream** | S + M | Confirmed keyboard blockers are each an S fix. It is also the only game with no home at all, so it teaches the P1.0 homing step on the smallest risk. |
| 2 | **Alphabet Game** | S | One gated function frontier; the repair (keyed answers) unlocks a finished scoring pipeline and the only vocabulary corpus in the set. |
| 3 | **Penelope** | M | Every dimension at zero except speech; tiny surface (749 lines). Highest score today, so it is the least urgent and the best proving ground for the save + test pattern. |
| 4 | **Strawberry** | M | Largest single file (2,291 lines, 43 methods on one class) and the only game with a keyboard dead end at game over. Needs the most structural work. |

All four land in the same P1 pipeline with the same gates. Nothing here is a reason to skip the grill
for a game — an S fix still changes what she sees.

## Using this at P1.8

Do not re-score by feel. For each dimension, the game's own doc names the file:line that satisfies
it. A dimension with no pointer is a 0 regardless of how the game looks in a screenshot.

An expired benchmark is worse than none: if Butterfly Garden gains a dimension (a new mechanic, a new
gate), add it here in the same PR and re-score the shipped games in a follow-up issue, rather than
letting the reference drift.
