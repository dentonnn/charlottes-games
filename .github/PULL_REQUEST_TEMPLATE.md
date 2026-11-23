## What and why

<!-- One paragraph: what changes for Charlotte, or for the parent. -->

## Pipeline stage

<!-- docs/pipeline/README.md — tick one. A PR that does not name its stage is not reviewable. -->

- [ ] **P1 revamp** — game: ______  (stage P1.__)
- [ ] **P2 integration** — promoting ______ into the launcher
- [ ] **P3 release** — version ______
- [ ] **pipeline / docs / fix** — no stage change

## Evidence

<!-- The pipeline's evidence contract: a claim without a file is not done. -->

- [ ] `npm test` output pasted or summarised (count, not "passing")
- [ ] `PACKAGED_OK` from `npm run verify` if packaging or manifest changed
- [ ] Screenshots refreshed in `docs/reviews/` if anything visible changed
- [ ] Review doc written if this touches a game's behaviour or a release

## Gates

- [ ] No gate was skipped. Gated stages (grill, design approval, play session, release) are recorded as
      answered, or this PR is not the one that passes them.
- [ ] Tier declared in the linked issue. This repo is T0 unless something changed — say so if it did.

## Constraints checked

- [ ] App not renamed (`name` in `package.json` untouched) — renaming wipes her save profile
- [ ] No game entered the manifest before P1.8
- [ ] Nothing published, uploaded, or sent anywhere
- [ ] Games' own repos not refactored from here

Closes DEN-
