# The pipeline

Three pipelines in order. A game climbs P1, gets promoted by P2, and ships inside a launcher version
through P3. No stage may be skipped and no claim counts without its evidence.

```text
                        P1 REVAMP (per game)                P2 INTEGRATION        P3 RELEASE
  raw file / repo  ──▶  home → audit → grill → spec ──▶    promote → test ──▶    version → verify ──▶
                        → plan → build → verify →          packaged proof        package → evidence
                        review → launcher-ready                                  → play gate → tag
                                 (Denton)                    (auto)               (Denton)
```

Why this exists: **Butterfly Garden is the benchmark** (five dimensions, scored in
`benchmark.md`). The other games are not bad because of any one missing feature — they are bad
because nothing forced them through the same gates. This document is that force.

Two rules that outrank convenience:

1. **A game does not enter the launcher to hide its problems.** P1 must be complete first. The
   launcher never paper-overs a broken game.
2. **A stage's evidence is a file in this repo**, not a sentence in a chat. If the file is missing,
   the stage did not happen.

---

## Gates

Most stages run through on evidence. Four stop for Denton. Everything else is `gate:auto`.

| Gate | Stage | Why it is human |
|---|---|---|
| **Grill** | P1.2 | The feel of the game is a product decision, not an engineering one. |
| **Design approval** | P1.3 | A revamp may change the look and pacing of something she already plays. |
| **Real play session** | P3.5 | Green CI proves the code runs; only Charlotte proves the game is playable by a four-year-old who cannot read. |
| **Release** | P3.6 | Tagging and shipping are never automatic in this repo. |

An agent may prepare any gated stage, but must stop at it and move the Linear issue to `In Review`.
`docs/agents/issue-tracker.md` has the state mapping.

---

## P1 — Revamp (per game)

Goal state: **launcher-ready** — the game meets the contract in `benchmark.md`, has tests, has been
reviewed from fresh context, and is scored no worse than the benchmark on every dimension that
matters for a single-file game.

| Stage | Who | Entry | Exit (evidence) | Gate |
|---|---|---|---|---|
| **P1.0 Home & baseline** | agent | A game exists as a file or folder | Named home (repo or project dir) with its own `AGENTS.md`; the original preserved unedited as a baseline commit or copy; one paragraph of as-is facts | auto |
| **P1.1 Bench audit** | scout agent | Home exists | `docs/pipeline/games/<id>.md` — gap table scored against `benchmark.md`, blockers named, effort S/M/L, ordered task list | auto |
| **P1.2 Grill** | Denton | Audit written | Numbered questions answered in the game's doc: what it is, how hard, how long, what stays sacred | **Denton** |
| **P1.3 Spec** | agent + Denton | Grill answered | `docs/superpowers/specs/<date>-<id>-revamp-design.md` with acceptance criteria, a `## Hand to human` section, and a declared tier. Approved in the issue | **Denton** |
| **P1.4 Plan** | agent | Spec approved | `docs/superpowers/plans/<date>-<id>-revamp.md` — slices small enough for one agent run, each independently reviewable, tests named per slice | auto |
| **P1.5 Build** | worker agent | Plan approved | Slices land on a branch, tests written first where a test is possible, `npm test` output recorded per slice in the PR | auto |
| **P1.6 Verify** | agent | Build complete | Five proofs, recorded: **offline** (no network), **keyboard-only** (no pointer needed at any point), **saves** (what persists and what resumes), **failure states** (missing asset, crash, dead end), **exit** (returns to wherever it came from) | auto |
| **P1.7 Fresh review** | reviewer agent | Verify complete | `docs/reviews/<date>-<id>-revamp-review.md` with the two-verdict format (technical / product intent), findings triaged, fix pass recorded | auto |
| **P1.8 Launcher-ready** | agent | Review clean | Contract checklist in the game's doc, every line ticked with a pointer to its evidence | auto |

A game that cannot reach P1.8 is **retired**, not force-fitted. Say so in its doc and Linear
`Canceled` with the reason. A `launcher-ready` game that later breaks goes back to `verifying` — it
does not sit in the manifest looking fine.

## P2 — Integration

Goal state: the game is in the manifest, the hub shows it, tests cover it, and the packaged app
launches it.

| Stage | Who | Entry | Exit (evidence) | Gate |
|---|---|---|---|---|
| **P2.1 Promote** | agent | P1.8 ticked | Entry moved out of `src/candidates.js` into `src/games.js` (+ `GAME_FILES` for static), id/slug/colours/glyph matching the game's own identity, nothing invented | auto |
| **P2.2 Test & evidence** | agent | Manifest updated | Manifest + availability + journey tests pass; refreshed hub screenshot in `docs/reviews/`; `npm test` count recorded | auto |
| **P2.3 Packaged proof** | agent | Tests green | `npm run verify` green from a packaged build; `PACKAGED_OK` recorded | auto |

If P2 fails, the game returns to P1 — the candidate entry comes back and the manifest entry goes,
rather than shipping a tile that dead-ends.

## P3 — Release

Goal state: a version she can open, a parent can quit, and the story of what changed is in the repo.

| Stage | Who | Entry | Exit (evidence) | Gate |
|---|---|---|---|---|
| **P3.1 Version & notes** | agent | Work merged | `package.json` version bumped; `CHANGELOG.md` entry says what she will notice, not what files changed | auto |
| **P3.2 Verify** | agent | Version bumped | `npm run verify` green; output pasted into the release PR | auto |
| **P3.3 Package** | agent | Verify green | `dist/Charlotte's Games-darwin-<arch>/` built; `PACKAGED_OK` | auto |
| **P3.4 Evidence pack** | agent | Package builds | `docs/reviews/<date>-release-<version>.md` — the two-verdict review, screenshots of every tile, and the honest limits section | auto |
| **P3.5 Real play session** | Denton | Evidence pack ready | A short note in the release doc: did she find the game, did two presses work, did she get out, what confused her | **Denton** |
| **P3.6 Tag & ship** | Denton | P3.5 written | Tag `v<version>`, GitHub release with the app bundle attached, app dragged to Applications | **Denton** |

P3.5 is the gate that makes "product accepted" an honest sentence. A release may ship without it only
if the release doc says **unverified by play session** in those words.

---

## The launcher-ready contract

The one checklist P1.8 and P2.2 both point at. Each line needs a pointer to its evidence.

- [ ] Starts with **no network** available.
- [ ] Playable **keyboard-only** from first frame to exit, including any start gate.
- [ ] A four-year-old reaches play in **at most two presses** from the hub.
- [ ] **Never dead-ends**: every failure is recoverable and offers a way out.
- [ ] **Exits** on Esc (one press, or a documented deliberate two-step like Butterfly's pause).
- [ ] **Persists** what matters, and says so; or persists nothing and says that instead.
- [ ] **Survives being broken**: a missing file, a crash, or a slow start cannot hang the launcher.
- [ ] **Keeps its own identity**: colours and title are the game's, not the launcher's.

---

## Adding a game, end to end

1. Put it in `src/candidates.js` with `status: 'needs-home'` or `'blocked'` and the actual blocker.
2. Give it a home, then `docs/pipeline/games/<id>.md` (P1.0 → P1.1).
3. Walk P1. Bring the grill to Denton when the audit is written, not before.
4. At P1.8, promote through P2. Only then does a tile exist.

`npm run verify` is the machine part of every gate: it runs the suite and the packaged check.
CI runs the same command, so a green local run and a green CI run mean the same thing.

## Running a lane

Two lanes do the mechanical part of the pipeline and stop at the first human gate. Both are
pi-subagents workflow scripts; they exist so a stage is not re-invented from a chat message.

```sh
# P1.1: audit a game, then have a fresh reviewer attack the audit
subagent({ workflow: "./pipeline/lane.js", args: { lane: "audit", game: "penelope", home: "~/penelope-pangolin" } })

# P2.1-P2.3: promote a launcher-ready game, then have a fresh reviewer check the promotion
subagent({ workflow: "./pipeline/lane.js", args: { lane: "promote", game: "alligator" } })

# check a lane without launching anything
subagent({ action: "validate", workflow: "./pipeline/lane.js" })
```

The `audit` lane writes `docs/pipeline/games/<id>.md` and stops before the grill. The `promote` lane
refuses to run unless P1.8 is ticked with evidence, and stops before merge — **agents do not merge**.

## Tracking

Every stage is a Linear `DEN-x` issue on the *Charlotte's Games — pipeline* project. State mapping and
label conventions: [`../agents/issue-tracker.md`](../agents/issue-tracker.md) and
[`../agents/triage-labels.md`](../agents/triage-labels.md). Tier (always T0 here):
[`../agents/factory.md`](../agents/factory.md).

## Anti-goals

Named so a future agent does not drift into them:

- Do not merge the games into one codebase, or refactor a game from inside this repo.
- Do not invent a shared visual identity across games.
- Do not ship this as a public web page, or upload it anywhere.
- Do not include a game that has not been verified to run offline.
- Do not promote a game to make the hub look fuller.
- Do not let a gated stage advance because the evidence was inconvenient to gather.
