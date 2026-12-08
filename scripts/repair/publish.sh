#!/usr/bin/env bash
# Runs only on a fresh checkout. Candidate code is tested by a separate read-only job.
set -euo pipefail

python3 scripts/repair/candidate.py apply "$RUNNER_TEMP/proposal.json"
python3 scripts/build.py
git add -u
test "$(git write-tree)" = "$VERIFIED_TREE"

if [[ "$(gh api "repos/$GITHUB_REPOSITORY/commits/main" --jq .sha)" != "$GITHUB_SHA" ]]; then
  echo "Main advanced during verification. Skipping publication." >> "$GITHUB_STEP_SUMMARY"
  exit 0
fi
existing=$(gh pr list --state open --base main --head "$REPAIR_BRANCH" --json url --jq '.[0].url // empty')
if [[ -n "$existing" ]]; then
  echo "Existing repair: $existing" >> "$GITHUB_STEP_SUMMARY"
  exit 0
fi

run_url="$GITHUB_SERVER_URL/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID"
artifact_url() {
  local id
  id=$(gh api "repos/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID/artifacts?per_page=100" \
    --jq ".artifacts[] | select(.name == \"$1-$GITHUB_RUN_ATTEMPT\") | .id")
  test -n "$id" || return 1
  echo "$run_url/artifacts/$id"
}
before=$(artifact_url reproduced)
after=$(artifact_url validation)
case "$STAGE" in
  proof) command='npm run verify:filters' ;;
  php) command='npm run test:php' ;;
  browser) command='npm run test:e2e' ;;
  *) exit 1 ;;
esac
body="$RUNNER_TEMP/repair-pr.md"
{
  echo "The directory failed verification twice on \`$GITHUB_SHA\` with WordPress $DIRECTORY_TEST_WP_VERSION."
  echo
  echo "Reproduce from that revision with \`DIRECTORY_TEST_WP_VERSION=$DIRECTORY_TEST_WP_VERSION $command\` after installing the test dependencies."
  echo
  echo 'Repeated failure recorded by the verifier'
  echo
  sed 's/^/    /' "$RUNNER_TEMP/reproduced/failure.json"
  echo
  echo "The candidate passed \`$command\` and \`npm run verify\` on a fresh runner. Both Playground bundles were rebuilt."
  echo
  echo "[Failure and browser evidence]($before) · [Passing checks and corrected browser state]($after) · [Original CI run]($run_url)"
} > "$body"

git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
git commit -m "Repair the directory after a repeated $STAGE failure"
gh auth setup-git
# If a previous attempt pushed the branch but did not open its PR, reuse that
# commit only if its parent and tree match the independently verified candidate.
if git ls-remote --exit-code origin "refs/heads/$REPAIR_BRANCH" >/dev/null; then
  git fetch --depth=2 origin "$REPAIR_BRANCH"
  if [[ "$(git rev-parse 'FETCH_HEAD^{tree}')" != "$VERIFIED_TREE" || "$(git rev-parse 'FETCH_HEAD^')" != "$GITHUB_SHA" ]]; then
    echo "The existing repair branch has other changes. Leaving it for review." >> "$GITHUB_STEP_SUMMARY"
    exit 1
  fi
else
  git push origin "HEAD:refs/heads/$REPAIR_BRANCH"
fi
gh pr create --draft --base main --head "$REPAIR_BRANCH" \
  --title "Repair directory $STAGE verification" --body-file "$body" >> "$GITHUB_STEP_SUMMARY"
