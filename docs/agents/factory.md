# Tier classification

The agent factory (`~/factory-design/2026-10-21-agent-factory-design.md`) requires every change to
declare a tier. This repo's answer is short and it is still required, because "we skipped the
question" and "the answer is T0" must never look the same in a diff.

**This repo is T0 (green).**

| Factory tier | Engaged here? | Why |
|---|---|---|
| T0 — green | **Always** | Electron app code, the hub, tests, docs, packaging, tooling. |
| T1 — yellow | No | There is no `server/**` business logic, no ledger, no auth, no state machine. |
| T2 — red | No | No `contracts/**`, no `deploy/**`, no roles, timelocks, or invariants. |

The iron-clad rule (no money-critical change merges without human review + SEAL check + adversarial
review) is **not satisfied by ignoring it here — it is not engaged at all**, because nothing in this
repo touches money mechanics, custody, or deployment.

## What that means in practice

- Merge requires green CI plus a fresh-context review recorded in `docs/reviews/`.
- Agents may implement, test, and open PRs. Agents do not merge, do not tag, and do not cut releases.
- Two gates remain Denton's regardless of tier: the **design approval** for a revamp (P1.3) and the
  **real play session** (P3.5). No amount of green CI substitutes for a four-year-old actually
  playing the game.
- If a change ever needs a T1 or T2 classification — for example if a game starts handling accounts,
  payments, or anything network-facing — stop, file it, and escalate instead of reclassifying
  quietly. Reclassification is a decision-log entry, not a commit.
