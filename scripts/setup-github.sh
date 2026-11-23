#!/usr/bin/env bash
# Make the GitHub side of the pipeline reproducible: labels, merge settings, branch protection.
# Idempotent — safe to re-run. Needs `gh` authed as the repo owner.
#
#   scripts/setup-github.sh            # apply
#   scripts/setup-github.sh --dry-run  # print what would change
set -euo pipefail

REPO="$(gh repo view --json nameWithOwner --jq .nameWithOwner)"
DRY=0
[[ "${1:-}" == "--dry-run" ]] && DRY=1

run() {
  if [[ $DRY -eq 1 ]]; then
    printf '[dry-run] %s\n' "$*"
  else
    "$@"
  fi
}

echo "repo: $REPO"
echo
echo "== labels =="

label() { # name colour description
  run gh label create "$1" --repo "$REPO" --color "$2" --description "$3" --force
}

# Kind
label feature  1f6feb "New capability in the launcher or the hub"
label revamp   8b5cf6 "Raises one game toward the benchmark"
label bug      d73a4a "Broken behaviour a player or parent can reach"
label pipeline 0e8a16 "CI, gates, evidence, process docs"
label docs     0075ca "Documentation only"
# Gate
label gate:denton fbca04 "Cannot advance without Denton"
label gate:auto   0e8a16 "Agents may carry it through with evidence"
# Tier
label tier:t0 c2e0c6 "No contracts, no fund flow, nothing deployed"
label tier:t1 fff3c2 "Requires an async audit after merge"
label tier:t2 e11d21 "Should never appear here — stop and escalate"
# Game
for game in butterfly penelope strawberry alphabet alligator; do
  label "game:$game" 6e7781 "Touches the $game game"
done
# Stage
label stage:p1-revamp      5319e7 "P1 — revamp to the benchmark"
label stage:p2-integration 1d76db "P2 — promote into the launcher"
label stage:p3-release     bfd4f2 "P3 — ship a launcher version"

echo
echo "== merge settings =="
run gh api -X PATCH "repos/$REPO" \
  -F delete_branch_on_merge=true \
  -F allow_squash_merge=true \
  -F allow_merge_commit=false \
  -F allow_rebase_merge=false \
  --jq '{delete_branch_on_merge,allow_squash_merge,allow_merge_commit,allow_rebase_merge}'

echo
echo "== branch protection on main =="
# Required CI + no direct pushes. Private repos without a paid plan reject this; the script reports
# that honestly instead of pretending protection is on.
protection_payload=$(cat <<'JSON'
{
  "required_status_checks": { "strict": true, "contexts": ["verify"] },
  "enforce_admins": false,
  "required_pull_request_reviews": { "required_approving_review_count": 1 },
  "restrictions": null,
  "allow_force_pushes": false,
  "allow_deletions": false
}
JSON
)

if [[ $DRY -eq 1 ]]; then
  echo "[dry-run] gh api -X PUT repos/$REPO/branches/main/protection"
else
  if printf '%s' "$protection_payload" | gh api -X PUT "repos/$REPO/branches/main/protection" --input - >/dev/null 2>&1; then
    echo "branch protection: ON (required check: verify, 1 review, no force-push)"
  else
    echo "branch protection: NOT APPLIED"
    echo "  GitHub returns 403 for protected branches on private repos without a paid plan."
    echo "  Convention holds instead: never push to main, every change through a PR with green verify."
    echo "  Re-run this script after the plan changes."
  fi
fi

echo
echo "done"
