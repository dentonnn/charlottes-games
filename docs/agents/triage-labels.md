# Triage labels

Created and kept in sync by `scripts/setup-github.sh`. Do not invent labels in the UI; add them to
that script so a fresh clone can reproduce them.

## Kind (exactly one)

| Label | Use |
|---|---|
| `feature` | New capability in the launcher or the hub. |
| `revamp` | Work that raises one game toward the benchmark. |
| `bug` | Something is broken in behaviour a player or parent can reach. |
| `pipeline` | Work on the process itself: CI, gates, evidence, docs. |
| `docs` | Documentation only. |

## Gate (exactly one)

| Label | Use |
|---|---|
| `gate:denton` | The issue cannot advance without a decision or action from Denton. |
| `gate:auto` | Agents may carry it through with evidence; a human reviews the record afterwards. |

## Tier (exactly one)

| Label | Use |
|---|---|
| `tier:t0` | Default for this repo. No contracts, no fund flow, nothing deployed. |
| `tier:t1` | Query-shaped but still no fund flow. Requires an async audit after merge. |
| `tier:t2` | Should never appear here. If it does, stop and escalate to Denton. |

## Game (one per game touched)

`game:butterfly`, `game:penelope`, `game:strawberry`, `game:alphabet`, `game:alligator`.

## Stage (one per open pipeline stage)

`stage:p1-revamp`, `stage:p2-integration`, `stage:p3-release`.

Labels are for filtering. The authority on state is the Linear issue state — see
`docs/agents/issue-tracker.md`.
