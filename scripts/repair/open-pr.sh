#!/usr/bin/env bash
# An open repair for this failure also covers later runs with the same assertion.
set -euo pipefail
gh api --paginate "repos/$GITHUB_REPOSITORY/pulls?state=open&base=main&per_page=100" |
  jq -rs --arg prefix "${REPAIR_BRANCH%-*}-" --arg repo "$GITHUB_REPOSITORY" \
    'first(.[][] | select(.head.repo.full_name == $repo and (.head.ref | startswith($prefix))) | .html_url) // empty'
