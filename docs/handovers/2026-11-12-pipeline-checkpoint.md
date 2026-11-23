# Charlotte's Games — pipeline checkpoint

**Written:** 12 Nov 2026, end of the session that built the pipeline (`docs/pipeline/`), the
candidates registry, CI/CD, and the GitHub + Linear plumbing.
**For:** a fresh agent with no context. Read this before touching the repo.
**Status:** built and verified locally and in CI. **Not merged** — PR #1 is open and green, waiting
for Denton to review and merge. No game has been revamped yet; nothing has been promoted into the
manifest.

---

## 1. Where the code actually is

| Thing | State |
|---|---|
| Branch | `pipeline/tracking-ci`, 4 commits ahead of `main` |
| PR | [#1](https://github.com/dentonnn/charlottes-games/pull/1) — OPEN, `MERGEABLE`, `verify` **pass** |
| `main` | still at `cc18faf` — none of this work is on it yet |
| CI run | `42995798148` — 36 tests, 33 pass, 3 skipped, 0 fail, `PACKAGED_OK` |
| Linear | project **P-DEN-9** *Charlotte's Games — pipeline*, issues **DEN-86 … DEN-93** |
| Untracked | `.opencode/opencode.json` (an opencode skill config, not part of this work) |

If `main` is past `cc18faf`, the PR merged; everything below still describes the system, and
`git log --oneline cc18faf..HEAD` becomes empty.

## 2. What exists now

**Process** — `docs/pipeline/README.md`: three pipelines with named evidence and declared gates.

- **P1 revamp** (per game): home → audit → grill → spec → plan → build → verify → fresh review →
  launcher-ready.
- **P2 integration**: promote into `src/games.js` (+ `GAME_FILES`), tests, packaged proof.
- **P3 release**: version → verify → package → evidence pack → **real play session** → tag.

Four gates stop for Denton: **P1.2 grill**, **P1.3 design approval**, **P3.5 play session**,
**P3.6 release**. Everything else runs on recorded evidence. An agent preparing a gated stage moves
the Linear issue to `In Review` and stops there.

**The bar** — `docs/pipeline/benchmark.md`: 14 dimensions, Butterfly Garden as 5/5, with a scored
scoreboard. Scores are re-checked at P1.1 and P1.8; a dimension without a file:line pointer is a 0.

**Evidence** — `docs/pipeline/scout-*.md`: five read-only audits with line references (butterfly
benchmark, penelope, strawberry, alphabet, alligator). `docs/pipeline/games/<id>.md`: per-game as-is
facts, gap tables, and grill packs with numbered questions.

**Code** — `src/candidates.js` is the registry of games that are *not* launcher-ready (id, title,
status, stage, home, source, blocker, doc). `tests/candidates.test.mjs` fails if any shipped surface
(`src/main.js`, `src/server.js`, `src/games.js`, `hub/hub.js`) mentions it, so a candidate cannot leak
onto the hub.

**Scripts** — `npm run verify` = `npm test && npm run verify:packaged`. `scripts/app-path.mjs` resolves
the packaged app by arch (with `PACKAGED_APP` override); `scripts/check-packaged.mjs` drives the
packaged app.

**GitHub** — `.github/workflows/ci.yml` (job named `verify`), `release.yml` (tag `v*` → test → dist →
zip → GitHub release), `PULL_REQUEST_TEMPLATE.md`, `CODEOWNERS`, 27 labels
(`gate:*`, `tier:*`, `game:*`, `stage:*`), squash-only merges, delete-branch-on-merge.
`scripts/setup-github.sh` is idempotent and re-applies all of it.

**Orchestration** — `pipeline/lane.js`, a pi-subagents workflow script with two lanes:
`audit` (runs a scout, then a reviewer that attacks the audit's evidence) and `promote` (refuses to
run unless P1.8 is evidenced, then implements P2 and gets reviewed). Both stop before merge.
Validate with `subagent({ action: "validate", workflow: "./pipeline/lane.js" })`.

## 3. What the audits found

Butterfly is 70/70 by definition. The rest, as they stand:

| Game | Score | The blocker that matters |
|---|---|---|
| Penelope | 23/70 | **Keyboard-only play is silent** — audio unlocks only on `canvas pointerdown`; no in-game exit; one exception freezes the game forever |
| Strawberry | 15/70 | **Game over is a keyboard dead end** — `keydown` returns early when not running, so only a mouse restarts; no start gate |
| Alphabet | 15/70 | Every scoring path runs through `SpeechRecognition`, which Electron lacks — but the repair is **~30-40 lines** (a keyed answer path into the existing `onCorrect`/`onIncorrect`) |
| Alligator | 13/70 | **Pointer-gated start and replay** (confirmed), no home at all, and the `AudioContext` is created inside the Start click, so a keyboard start must move that too |

Alligator and Alphabet are in `src/candidates.js` (they are not in the launcher). Penelope and
Strawberry are shipped but below the bar — they stay in the manifest and are tracked as revamp work,
not as candidates.

## 4. Decisions made, and why

- **One PR, not many.** The pipeline, CI and Linear wiring are one coherent change; splitting them
  would have left CI half-configured.
- **Candidates ≠ shipped.** A game that is below the bar but already shipping (Penelope, Strawberry)
  does *not* go into `candidates.js`, because the registry's contract is "must never render". Their
  revamp state lives in `docs/pipeline/games/<id>.md` and in Linear.
- **Tests are hermetic.** `PENELOPE_FILE`, `STRAWBERRY_FILE`, `BUTTERFLY_ROOT` override the `$HOME`
  defaults. CI writes two fixture HTML files and skips the three legs that need the real Butterfly
  Garden (its Esc journey, the migration round-trip, the butterfly leg of the packaged check). The
  `PACKAGED_OK` line says what it skipped — read it, do not assume.
- **Failures degrade loudly, not silently.** `check-packaged.mjs` prints
  `PACKAGED_OK (butterfly leg skipped: …)` rather than a bare PASS.
- **Branch protection is off and that is recorded, not hidden.** GitHub returns 403 for protected
  branches on private repos without a paid plan (same blocker as factory DEN-14).
  `scripts/setup-github.sh` reports it; the convention holds — never push to `main`, every change
  through a PR with green `verify`. Re-run the script if the plan changes.
- **Tier T0, declared.** Nothing here touches money mechanics, custody, or deployment, so the
  iron-clad rule is not engaged (not bypassed). Declaring it is still required — see
  `docs/agents/factory.md`.

## 5. Open gates and what is blocked on Denton

| Gate | Issue | What is needed |
|---|---|---|
| P1.2 grill, four games | DEN-87 (`In Review`) | Numbered answers to the questions in each `docs/pipeline/games/<id>.md` |
| Alligator name | DEN-86 (`Ready for Agent`) | Confirm the title *before* the baseline commit — the launcher path is hard-coded |
| Merge PR #1 | — | Review and merge; the first `verify` on `main` is the proof CI works on the default branch |
| P3.5 play session | DEN-92 (`In Review`) | Watch her use it. Nothing substitutes for this. |

Nothing below P1.2 may start until the grill is answered. The revamp queue is **Alligator →
Alphabet → Penelope → Strawberry** (smallest risk first, then one-function repair, then the two
structural ones).

## 6. Next moves, in order

1. Merge PR #1 (Denton). Then confirm `verify` is green on `main`.
2. Answer DEN-87. Write the answers into the game docs, not into a chat.
3. DEN-86: home Alligator byte-identically (sha256
   `fd7c59238cff189cb2f0…`, full hash in `docs/pipeline/games/alligator.md`), then run the revamp.
4. For each game, run the lane rather than improvising:
   `subagent({ workflow: "./pipeline/lane.js", args: { lane: "audit", game: "<id>", home: "<path>" } })`.
5. At P1.8, promote with `lane: "promote"`, review the promotion, and stop before merge.
6. Fold the deferred minors (DEN-93) into the first promotion — single source for port/origin, one
   manifest file, `file://` exit.

## 7. Traps that will cost you an hour

- **Do not rename the app.** `name` in `package.json` is the macOS storage profile key; renaming
  starts an empty profile and her garden disappears.
- **Ports 8940/8941 are fixed and load-bearing.** A running `npm start`, a packaged app, or a
  Butterfly server makes the suite fail with `EADDRINUSE` or a wrong URL. Quit them first.
- **`npm run verify` does not rebuild `dist/`.** After touching `src/` or `hub/`, run `npm run dist`
  first or you are checking a stale bundle.
- **Butterfly's Esc is a two-step exit** (pause, then home) and is inert while the title card is up.
  Tests must start the game before pressing Esc; `check-packaged.mjs` presses Enter until
  `window.__bg().paused` is false.
- **The first synthetic key after navigation can be swallowed** — that is why the packaged check
  loops. It is not a game bug as far as we know, but DEN-92 should settle whether a real child hits
  it.
- **Manifest assertions are exact**: `GAMES.length === 3`, three tiles, first tile "Butterfly
  Garden", and a fixed ArrowRight order in `tests/journey.test.mjs`. Promoting a game means adapting
  those tests, never weakening them.
- **Do not edit Butterfly Garden or any game from this repo.** They are separate projects with their
  own repos and pipelines.

## 8. Verify the claims yourself

```sh
cd ~/charlottes-games
git log --oneline cc18faf..HEAD        # what is on the branch, not on main
npm test                               # 36 tests, 0 fail (6 legs need the real games)
npm run dist && npm run verify:packaged # PACKAGED_OK, or a line naming what it skipped
gh pr checks 1                          # the CI verdict for this branch
```

`docs/reviews/2026-11-09-launcher-review.md` is the review of the launcher as shipped (v0.1.0) — it is
accurate about what it tested and explicitly flags that no real child has played it yet.
