#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# publish-dependency-fix.sh
#
# Description: Publishes the dependency fix as a pull request or records unfixable advisories in a tracking issue.
#
# CI-only helper for the dependency security fix workflow. Publishes the
# candidate dependency change (lockfile plus manifests) as one stable pull
# request, or records an unfixable advisory set in one stable tracking issue, or
# closes the bot artifacts when the audit is clean. The workflow binds
# DEPENDENCY_BOT_TOKEN to this step only.
#
# Inputs:
#   STATUS=clean|fixable|unfixable
#   SUMMARY_PATH=<markdown summary path>
#   BRANCH=fix/deps-security-fix
#   TITLE=<conventional commit title>
#   GH_TOKEN=<repository-scoped fine-grained PAT>
#   GITHUB_REPOSITORY, GITHUB_REPOSITORY_OWNER
#   DRY_RUN=true|false (optional; prints the planned action and exits)
# -----------------------------------------------------------------------------

set -euo pipefail
IFS=$'\n\t'

BASE_BRANCH="develop"
ISSUE_TITLE="🛡️ Dependency advisories requiring manual action"
STATUS="${STATUS:-}"
SUMMARY_PATH="${SUMMARY_PATH:-}"
BRANCH="${BRANCH:-}"
TITLE="${TITLE:-}"
GH_TOKEN="${GH_TOKEN:-}"
GITHUB_REPOSITORY="${GITHUB_REPOSITORY:-}"
GITHUB_REPOSITORY_OWNER="${GITHUB_REPOSITORY_OWNER:-antoinezanardi}"
DRY_RUN="${DRY_RUN:-false}"

fail() {
  printf '%s\n' "$*" >&2
  exit 1
}

if [[ "$DRY_RUN" == "true" ]]; then
  printf 'Dry run: status=%s branch=%s title=%s summary=%s\n' "$STATUS" "$BRANCH" "$TITLE" "$SUMMARY_PATH"
  exit 0
fi

[[ -n "$STATUS" ]] || fail "STATUS is required."
[[ -n "$SUMMARY_PATH" && -f "$SUMMARY_PATH" ]] || fail "SUMMARY_PATH must point to an existing file."
[[ -n "$GITHUB_REPOSITORY" ]] || fail "GITHUB_REPOSITORY is required."
[[ -n "$GH_TOKEN" ]] || fail "GH_TOKEN is required."

REMOTE_URL="https://x-access-token:${GH_TOKEN}@github.com/${GITHUB_REPOSITORY}.git"

find_pr() {
  gh pr list --head "$BRANCH" --base "$BASE_BRANCH" --state open --json number --jq '.[0].number // empty'
}

find_issue() {
  gh issue list --state open --limit 1000 --json number,title \
    | jq -r --arg title "$ISSUE_TITLE" '.[] | select(.title == $title) | .number' \
    | awk 'NF && !found { print; found = 1 }'
}

close_bot_pr() {
  local pr_number="$1"
  local comment="$2"
  gh pr close "$pr_number" --comment "$comment"
  if git ls-remote --exit-code --heads "$REMOTE_URL" "refs/heads/${BRANCH}" >/dev/null 2>&1; then
    git push "$REMOTE_URL" --delete "$BRANCH"
  fi
}

close_tracking_issue() {
  local issue_number="$1"
  local comment="$2"
  gh issue close "$issue_number" --comment "$comment"
}

publish_pr() {
  local pr_number
  pr_number="$(find_pr)"
  if [[ -n "$pr_number" ]]; then
    gh pr edit "$pr_number" --title "$TITLE" --body-file "$SUMMARY_PATH"
  else
    gh pr create \
      --base "$BASE_BRANCH" \
      --head "$BRANCH" \
      --title "$TITLE" \
      --body-file "$SUMMARY_PATH" \
      --assignee "$GITHUB_REPOSITORY_OWNER"
  fi
}

publish_issue() {
  local issue_number
  issue_number="$(find_issue)"
  if [[ -n "$issue_number" ]]; then
    gh issue edit "$issue_number" --body-file "$SUMMARY_PATH"
  else
    gh issue create \
      --title "$ISSUE_TITLE" \
      --body-file "$SUMMARY_PATH" \
      --assignee "$GITHUB_REPOSITORY_OWNER"
  fi
}

case "$STATUS" in
  clean)
    PR_NUMBER="$(find_pr)"
    if [[ -n "$PR_NUMBER" ]]; then
      close_bot_pr "$PR_NUMBER" "The dependency audit is clean; closing the automated fix pull request."
    fi
    ISSUE_NUMBER="$(find_issue)"
    if [[ -n "$ISSUE_NUMBER" ]]; then
      close_tracking_issue "$ISSUE_NUMBER" "The dependency audit is clean; closing the tracking issue."
    fi
    ;;
  fixable)
    [[ -n "$BRANCH" ]] || fail "BRANCH is required for a fixable status."
    [[ -n "$TITLE" ]] || fail "TITLE is required for a fixable status."

    CHANGED_FILES="$(git diff --name-only)"
    [[ -n "$CHANGED_FILES" ]] || fail "No dependency change is available to publish."
    while IFS= read -r changed_file; do
      [[ -z "$changed_file" ]] && continue
      case "$changed_file" in
        pnpm-lock.yaml | pnpm-workspace.yaml | package.json) ;;
        *)
          if [[ ! "$changed_file" =~ ^packages/[^/]+/package\.json$ ]]; then
            fail "Unexpected changed file: $changed_file"
          fi
          ;;
      esac
    done <<< "$CHANGED_FILES"

    git config user.name "goat-it dependency bot"
    git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
    git switch -C "$BRANCH"
    git add -u
    git commit -m "$TITLE" -m "Automated dependency security fix. See the pull request body for advisories and verification."

    if git ls-remote --exit-code --heads "$REMOTE_URL" "refs/heads/${BRANCH}" >/dev/null 2>&1; then
      git fetch --no-tags "$REMOTE_URL" "refs/heads/${BRANCH}:refs/remotes/bot/${BRANCH}"
      LEASE_SHA="$(git rev-parse "refs/remotes/bot/${BRANCH}")"
      git push --force-with-lease="refs/heads/${BRANCH}:${LEASE_SHA}" "$REMOTE_URL" "HEAD:refs/heads/${BRANCH}"
    else
      git push "$REMOTE_URL" "HEAD:refs/heads/${BRANCH}"
    fi

    publish_pr
    PR_NUMBER="$(find_pr)"
    ISSUE_NUMBER="$(find_issue)"
    if [[ -n "$ISSUE_NUMBER" ]]; then
      close_tracking_issue "$ISSUE_NUMBER" "A verified automated fix pull request${PR_NUMBER:+ (#$PR_NUMBER)} now clears every blocking check; closing this issue as superseded."
    fi
    ;;
  unfixable)
    publish_issue
    PR_NUMBER="$(find_pr)"
    if [[ -n "$PR_NUMBER" ]]; then
      close_bot_pr "$PR_NUMBER" "The advisory set can no longer be cleared in range; closing the automated fix pull request because it is superseded and tracked in the manual-action issue."
    fi
    exit 1
    ;;
  *)
    fail "Unknown STATUS: $STATUS"
    ;;
esac
