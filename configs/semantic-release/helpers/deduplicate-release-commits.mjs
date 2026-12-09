const PULL_REQUEST_REFERENCE_PATTERN = / \(#\d+\)$/u;

function getCommitHeader(message) {
  return String(message ?? "").split("\n", 1)[0].trim();
}

function getCommitDeduplicationKey(message) {
  return getCommitHeader(message).replace(PULL_REQUEST_REFERENCE_PATTERN, "").trim();
}

function hasPullRequestReference(message) {
  return PULL_REQUEST_REFERENCE_PATTERN.test(getCommitHeader(message));
}

function collectPullRequestKeys(commits) {
  const keys = new Set();

  for (const commit of commits) {
    if (hasPullRequestReference(commit?.message)) {
      keys.add(getCommitDeduplicationKey(commit.message));
    }
  }
  return keys;
}

function deduplicateReleaseCommits(commits) {
  if (!Array.isArray(commits)) {
    throw new TypeError("Release commits must be an array.");
  }
  const pullRequestKeys = collectPullRequestKeys(commits);

  return commits.filter(commit => hasPullRequestReference(commit?.message) || !pullRequestKeys.has(getCommitDeduplicationKey(commit?.message)));
}

export { deduplicateReleaseCommits };