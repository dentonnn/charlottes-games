# Issue tracker

**Linear is the task centre. GitHub is code home, CI, and PR record.** This mirrors the agent
factory convention (`~/factory-design/2026-10-21-agent-factory-design.md` §2.1).

- Team: **Denton** (`DEN`). Every unit of work is a `DEN-x` issue on the ***Charlotte's Games — pipeline*** project
  (P-DEN-9, <https://linear.app/dentondev/project/charlottes-games-pipeline-7286711004e7>).
- GitHub issues stay enabled as a PR reference, but a GitHub issue is not a ticket. Do not open one
  instead of a Linear issue, and do not keep state in both.
- A PR body ends with `Closes DEN-x`. One PR, one ticket.
- Pipeline stages map to Linear issue state, not to labels alone:

| Pipeline state | Linear state |
|---|---|
| queued, not started | `Backlog` |
| brief written, waiting for dispatch | `Ready for Agent` |
| an agent or Denton is working it | `In Progress` |
| built, awaiting fresh review or the play gate | `In Review` |
| evidence recorded and gate passed | `Done` |
| dropped, superseded, or retired | `Canceled` (say why in a comment) |

A stage that requires Denton (see `docs/pipeline/README.md`) moves to `In Review` and stays there
until he answers. An agent must not move a gated issue past its gate.
