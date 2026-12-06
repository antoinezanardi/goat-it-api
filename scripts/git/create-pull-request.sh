#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# create-pull-request.sh
#
# Description: Opens a pull request against the selected base branch interactively.
#
# Interactive script to open a pull request on GitHub. Reads the GitHub username
# from GITHUB_USER or git config, prompts if neither is set, validates it, and
# checks for commits before opening PR.
#
# Usage:
#   scripts/git/create-pull-request.sh [base-branch]
# -----------------------------------------------------------------------------

set -euo pipefail
IFS=$'\n\t'

command -v curl >/dev/null 2>&1 || { echo "❌  curl is required." >&2; exit 1; }
command -v git >/dev/null 2>&1 || { echo "❌  git is required." >&2; exit 1; }
command -v ruby >/dev/null 2>&1 || echo "⚠️ ruby not found; labels/titles won't be URL-encoded."
git rev-parse --is-inside-work-tree >/dev/null 2>&1 || { echo "❌ Not a git repository." >&2; exit 1; }

github_user=${GITHUB_USER:-$(git config --get github.user || true)}

while true; do
  if [[ -z "$github_user" ]]; then
    read -r -p "Enter your GitHub username: " github_user
    echo "💡  Set GITHUB_USER to skip this prompt next time."
  elif ! curl -s "https://api.github.com/users/$github_user" | grep -q '"login":'; then
    echo "The GitHub username \"$github_user\" does not exist or is invalid."
    read -r -p "Enter your GitHub username: " github_user
  else
    break
  fi
done

base_branch=${1:-develop}
current_branch=$(git rev-parse --abbrev-ref HEAD)

if ! git show-ref --verify --quiet "refs/heads/$base_branch"; then
  echo "Base branch '$base_branch' not found locally. Attempting to fetch from origin..."
  if git ls-remote --exit-code --heads origin "$base_branch" >/dev/null 2>&1; then
    # Create/update the local branch without switching HEAD
    if ! git fetch origin "$base_branch:$base_branch"; then
      echo "❌  Failed to create/update local '$base_branch' from origin." >&2
      exit 1
    fi
  else
    echo "❌  Base branch '$base_branch' not found on origin." >&2
    exit 1
  fi
fi

if git show-ref --verify --quiet "refs/heads/$base_branch"; then
  base_ref="$base_branch"
else
  base_ref="origin/$base_branch"
fi

if [ "$(git rev-list --count "$base_ref".."$current_branch")" -gt 0 ]; then
  echo "Opening pull request for $current_branch against $base_branch..."
else
  echo "❌  Current branch ($current_branch) has no commits yet. Please make at least one commit."
  exit 1
fi

remote_url=$(git remote get-url origin 2>/dev/null || true)

if [[ -z "$remote_url" ]]; then
  echo "❌  No 'origin' remote configured; run 'git remote add origin <url>'"
  exit 1
fi

remote_url=${remote_url%.git}
remote_url=${remote_url%/}

if [[ "$remote_url" =~ github\.com[:/]+([^/]+)/([^/]+)$ ]]; then
  username=${BASH_REMATCH[1]}
  repository=${BASH_REMATCH[2]}
else
  echo "❌  Unable to extract username and repository from the remote URL: $remote_url"
  exit 1
fi

if [ "$current_branch" = "$base_branch" ]; then
  echo "❌  The current branch is already the same as the base branch."
  exit 1
fi

pr_url=$(curl -s "https://api.github.com/repos/$username/$repository/pulls?head=$username:$current_branch&base=$base_branch" | grep -Eo "https://github.com/$username/$repository/pull/[0-9]+" | head -n 1 || true)

if [ -n "$pr_url" ]; then
  echo "❌  A pull request already exists for $current_branch against $base_branch: $pr_url"
  exit 1
fi

git push -u origin "$current_branch"

word_map=("feat:🚀 feature" "fix:🐛 bug" "chore:🧹 chore" "docs:📖 docs" "style:🎨 style" "refactor:🔩 refactor" "perf:⚡️ perf" "test:✅ test" "ci:🔁 ci")

first_commit_message=$(git log --format=%B -n 1 "$base_ref".."$current_branch")
first_type=$(echo "$first_commit_message" | sed -E 's/^([a-zA-Z]+)(\([^)]*\))?:.*/\1/' | xargs)

label=""
for pair in "${word_map[@]}"; do
  key=${pair%%:*}
  value=${pair#*:}
  if [ "$key" = "$first_type" ]; then
    label=$value
    break
  fi
done

open_pr_url="https://github.com/$username/$repository/compare/$base_branch...$current_branch?expand=1&assignee=$github_user"
encoded_label=$(ruby -e 'require "erb"; puts ERB::Util.url_encode(ARGV[0])' "$label")
encoded_title=$(ruby -e 'require "erb"; puts ERB::Util.url_encode(ARGV[0])' "$first_commit_message")
encoded_open_pr_url="$open_pr_url&labels=$encoded_label&title=$encoded_title"

openers=(open xdg-open gnome-open sensible-browser start powershell.exe explorer.exe)
opened=false
for opener in "${openers[@]}"; do
  if command -v "$opener" >/dev/null 2>&1; then
    if [ "$opener" = "powershell.exe" ]; then
      powershell.exe -NoProfile -Command "Start-Process '$encoded_open_pr_url'" &>/dev/null &
    else
      "$opener" "$encoded_open_pr_url"
    fi
    opened=true
    break
  fi
done

if ! $opened; then
  echo "🔗  Open this URL to create the PR:"
  echo "$encoded_open_pr_url"
fi
