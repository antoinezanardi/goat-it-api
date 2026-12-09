# CI/CD, Branching and Release Workflow

The repository's branch, commit, hook, pull-request, CI, release, environment and deployment rules.

## Table of Contents

- [Audience](#audience)
- [Related guides](#related-guides)
- [Branching](#branching)
- [Commits](#commits)
- [Pre-commit and commit-msg hooks](#pre-commit-and-commit-msg-hooks)
- [Pull requests](#pull-requests)
- [Repository rulesets](#repository-rulesets)
- [Continuous integration](#continuous-integration)
- [Release workflow](#release-workflow)
- [Deployment](#deployment)
- [Schemas package publication](#schemas-package-publication)
- [Repository hygiene workflows](#repository-hygiene-workflows)
- [Local CI reproduction](#local-ci-reproduction)
- [GitHub environments](#github-environments)
- [Secrets and environments](#secrets-and-environments)
- [GOAT audit decisions](#goat-audit-decisions)

## Audience

Contributors, maintainers and release operators.

## Related guides

- [architecture.md](architecture.md) — file placement, naming and dependency direction.
- [unit-tests.md](unit-tests.md) — unit and mutation test mechanics.
- [acceptance-tests.md](acceptance-tests.md) — Cucumber acceptance mechanics.
- [release.md](release.md) — maintainer release checklist.
- [scripts.md](scripts.md) — every `pnpm run` script.
- [operations.md](operations.md) — runtime, health and rollback contract.
- [migrations.md](migrations.md) — versioned migrations and release path.
- [schemas-package.md](schemas-package.md) — `@goat-it/schemas` versioning, channels and size budgets.

## Branching

- Integration branch: `develop`. All contributions start from `develop` and open pull requests targeting `develop`.
- `main` is release-only and protected. Do not open feature pull requests against `main`; only the release PR from `develop` is allowed.
- Branch naming convention: `<type>/<scope>-<short-desc>`, where `type` is one of `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `perf`, `build`, `ci`, `chore`, `revert`, `copilot` or `renovate`.
- Example: `feat/add-user-endpoint`.
- The validator (`configs/validate-branch-name/.validate-branch-namerc.json`, run through
  `pnpm run validate:branch-name`) only enforces `<type>/<non-empty suffix>`; the optional
  `<scope>-<short-desc>` part is a convention, not enforced.
- Pull requests targeting `develop` re-validate the head branch name in CI through
  `validate-branch-name.yml`; `Validate Branch Name 🌿` is a required check on `develop`, so a
  bypassed hook cannot merge a malformed branch name.
- Create a correctly named branch interactively with `pnpm run script:create-branch`.

## Commits

- Follow [Conventional Commits](https://www.conventionalcommits.org/): `<type>(<scope>): <short description>`.
- `commitlint` runs as a commit hook using `configs/commitlint/`.
- A commit must contain one coherent change; do not mix refactoring, features and dependency bumps without a clear reason.
- Never commit `.env.*` files containing real secrets. `.gitignore` ignores every `.env*` path at any depth and re-includes only `env/.env.example` and `env/.env.test`; `.env.example` is safe, a forcing `git add -f` is not.
- Commit types drive the release version. See [Versioning rules](#versioning-rules).

## Pre-commit and commit-msg hooks

Husky installs the hooks through `scripts/setup/post-install-prepare.sh`.

- `.husky/pre-commit` runs, in order:
  1. `pnpm run typecheck`
  2. `pnpm run validate:branch-name`
  3. `pnpm run lint:staged:fix`
  4. `pnpm run check:workflows:expressions` — only when a staged path is under `.github/workflows/`, `.github/actions/` or `scripts/checks/workflows/`
  5. `pnpm run check:tracked-env-files`
  6. `pnpm run check:scripts` — only when a staged path is under `scripts/` or is `package.json`
  7. `pnpm run check:dockerfile-pins` and `pnpm run check:dockerignore` — only when a staged path is `Dockerfile`, `.dockerignore` or under `scripts/checks/docker/`
  8. `pnpm run test:unit:staged`
- `.husky/commit-msg` runs commitlint against the commit message:
  `pnpm exec commitlint --config configs/commitlint/.commitlintrc.json --edit "$1"`.

Never bypass the hooks with `--no-verify`.

## Pull requests

- Keep pull requests small and single-purpose.
- Target `develop`; `main` is reserved for releases. The only PR allowed to target `main` is the release PR from `develop`.
- The description must include the summary, the testing steps and any migration or configuration notes, including the data, compatibility and consumer steps of a schema change.
- Apply the label matching the change type (`feat`, `fix`, `docs`, `chore`, …).
- PR titles targeting `develop` are validated against the Conventional Commits regex by `lint-pr-name-into-develop.yml`:
  `^(?<type>build|chore|ci|docs|feat|fix|perf|refactor|revert|style|test)(?:\((?<scope>[\w-]+)\))?(?<breaking>!)?(?<subject>:\s.+)$`.
  The type list is computed at runtime from `type-enum` in `configs/commitlint/.commitlintrc.json`, the same rule commitlint applies to commit messages, so the PR title check and the commit-msg hook cannot drift apart.
- The release PR targeting `main` uses the title `Release v<version>` and is not validated by this workflow.
- `pnpm run script:create-pull-request` and `pnpm run script:clean-pr-description` automate the common PR workflow.
- `clean-pr-description.yml` strips numbered diffhunk links from PR descriptions automatically.
- `develop` and `main` require merges through pull requests; no ruleset that protects them carries a standing
  bypass actor.
- Human approval is waived by the recorded solo-maintainer exception ([CICD-14](#goat-audit-decisions)): the
  required approving review count is 0, while stale-approval dismissal and review-thread resolution are
  enabled. `require_last_push_approval` stays off until a positive required count exists, because GitHub
  enforces it independently and the single maintainer has no other eligible approver. CODEOWNERS review stays
  off until a second owner exists.
- The only supported bypass is the time-limited break-glass procedure in
  [Repository rulesets](#repository-rulesets).

## Repository rulesets

Branch protection is enforced exclusively by repository rulesets. Rulesets are cumulative: a push or merge
must satisfy every applicable ruleset, and a bypass actor on one ruleset does not bypass the others.

| Ruleset | Refs | Enforced rules | Bypass actors |
|---|---|---|---|
| `main` | `~DEFAULT_BRANCH` | deletion, non-fast-forward, pull request (merge only, thread resolution), 7 required checks | none |
| `develop` | `refs/heads/develop` | deletion, non-fast-forward, pull request (squash or merge commit, thread resolution), 2 required checks | none |
| `protected` | `~DEFAULT_BRANCH`, `refs/heads/develop` | the 14 strict CI checks, pull request, thread resolution | none |
| `branch-deletion` | `~DEFAULT_BRANCH`, `refs/heads/develop` | deletion, non-fast-forward | none |
| `shields` | `refs/heads/shields` | creation, deletion, non-fast-forward | none |

No ruleset that protects `main`, `develop` or `protected` carries a bypass actor. `shields` is BYOB's badge
store; its rules allow normal fast-forward pushes while deletion and force pushes stay blocked.

**Break-glass.** A blocked merge is the only supported emergency: add a single `User` actor (the maintainer)
with `bypass_mode: "pull_request"` to every applicable ruleset (`main` + `protected`, or `develop` +
`protected`), record the reason, the waived rules (including any required status checks and review
requirements) and the removal deadline in the pull request or issue, merge, and remove the actor within 24
hours. `pull_request` mode limits the operation to a pull-request merge, but that merge bypasses every rule
of the applicable rulesets, including required status checks; it does not allow direct pushes, deletion or
force-push, and it is not applicable to deploy keys. Never add a standing `User`, `RepositoryRole` or
`DeployKey` bypass.

`protected` also requires branches to be up to date before merging. Auto-merge does not update a head
branch, so an automation-owned pull request (`chore/release`, `chore/sync-release-v<version>`) that falls
behind `develop` waits until **Update branch** is used.

Repository administrators can still edit the rulesets themselves; the bypass list is a guardrail against
accidental direct and force pushes, not a boundary against an administrator.

Verify a ruleset with `gh api repos/{owner}/{repo}/rulesets/{id}` (the list endpoint omits `bypass_actors`)
and the effective rules with `gh api repos/{owner}/{repo}/rules/branches/{branch}`. The repository has no
audit log, so the pull request or issue carrying the break-glass record is the audit trail.

## Continuous integration

### Trigger and concurrency

- `build.yml` runs on every `pull_request` targeting `main` or `develop`.
- Every PR-triggered workflow declares the same concurrency group (`${{ github.workflow }}-${{ github.event.pull_request.number || github.run_id }}` with `cancel-in-progress: true`). A new push cancels the superseded `build.yml`, PR-title lint, branch-name validation and main-protection runs; a new edit cancels the superseded PR-title lint, branch-name validation and PR-description runs.
- The release workflows (`upsert-pr-release.yml`, `prepare-release.yml`) declare `concurrency` with `cancel-in-progress: false`, so their branch pushes, release-PR edits and release commits never interleave.
- `install` installs pnpm and Node (version from `configs/node/.node-version`) and restores the cached `node_modules` tree or runs `pnpm install --frozen-lockfile` on a cache miss; the cache key covers `pnpm-lock.yaml`, `pnpm-workspace.yaml`, both `package.json` files and the Node version file, so a manifest, lockfile, install-policy or Node change reruns the frozen install. Most jobs depend on it.

### Job graph

| Job                     | Needs        | Responsibility                                                                                         |
|-------------------------|--------------|--------------------------------------------------------------------------------------------------------|
| `code-ql`               | —            | CodeQL analysis for JavaScript/TypeScript (`github/codeql-action`).                                    |
| `lint-workflows`        | —            | Lint the GitHub Actions workflows with ActionLint.                                                     |
| `install`               | —            | Install pnpm, Node and project dependencies.                                                           |
| `docker-builds`         | —            | Run the `.dockerignore` and Dockerfile pin guards, then build the Docker image for `linux/amd64` and `linux/arm64` (no push); the amd64 leg loads the image and runs `scripts/ci/migrations/image-smoke.sh`. |
| `build`                 | `install`    | Typecheck, build the NestJS application and verify `dist/main.js`.                                     |
| `build-schemas-package` | `install`    | Typecheck `@goat-it/schemas`, build it with tsdown, verify generated exports, enforce size budgets through `scripts/checks/schemas/check-schemas-package-size/check-schemas-package-size.ts`, validate the packed tarball in a throwaway consumer through `scripts/checks/schemas/validate-schemas-package-consumer/validate-schemas-package-consumer.ts`, enforce the `@goat-it/schemas` changeset against the pull request base through `scripts/checks/schemas/check-schemas-tarball-changeset/check-schemas-tarball-changeset.ts` and report the published-beta drift through `scripts/checks/schemas/check-schemas-tarball/check-schemas-tarball.ts`, then upload the size report and `dist/`. |
| `lint-codebase`         | `install`    | Run Oxlint and ESLint, ShellCheck over the tracked shell scripts, plus the Oxlint rule inventory and linter option-parity checks, the ESLint rule coverage check, the workflow run-body expression check, the migration TypeScript check, the script convention guard and the tracked-env-file guard. |
| `audit-dependencies`    | `install`    | Run `pnpm audit --prod --audit-level=low`, the full-tree `pnpm audit --audit-level=high` and the production license allowlist check. |
| `unit-tests`            | `install`    | Run `pnpm run test:unit:cov` and export test/coverage counts.                                          |
| `mutation-tests`        | `install`    | Run `pnpm run test:mutation:ci`, publish to the Stryker Dashboard and upload reports.                  |
| `acceptance-tests`      | `build`      | Run the Cucumber suite through the `acceptance-tests` composite action.                                |
| `sonarcloud`            | `unit-tests` | Run SonarCloud analysis with the unit-test coverage cache. Skipped when the PR author is `renovate[bot]`. |

All jobs must pass before a PR can be merged.

### Acceptance test job

The `acceptance-tests` composite action (`.github/actions/acceptance-tests/action.yml`) runs:

1. Install project dependencies.
2. `pnpm run docker:acceptance-tests:start` to start the MongoDB test containers and wait for the declared healthcheck (`docker compose up --wait`).
3. `pnpm run test:acceptance`, which builds once, runs the versioned migration test (`pnpm run test:migrations`) against the disposable `goat-it-migrations-test`/`goat-it-migrations-fixture` databases, then runs all three Cucumber phases through `scripts/tests/run-acceptance-tests.sh` from `configs/cucumber/cucumber.config.ts`: the `default` profile (standard phase), the serial `lowLimit` profile selecting `@rate-limit-429` and the serial `healthFailure` profile selecting `@health-failure`. The migration test never touches `goat-it-test`.
4. Transform all three JUnit reports into the aggregated `CUCUMBER_SCENARIOS_COUNT` environment variable and expose the scenario count as an output.
5. Upload the acceptance reports and logs as artifacts (retention: 2 days).
6. Fail the job if the acceptance run failed.
7. `pnpm run docker:acceptance-tests:stop` in an `always()` step.

### Supply-chain security

- **Action pinning.** Every third-party `uses:` entry in `.github/workflows/**` and `.github/actions/**` is pinned to a full 40-character commit SHA with a trailing version comment (`# vX.Y.Z`). Local composite actions (`./.github/actions/...`) are referenced by path. `renovate.json` extends `config:best-practices`, which keeps action digests updated, maintains the lockfile weekly, pins devDependencies and flags abandoned packages. `pinDigests: true`, `minimumReleaseAge: "3 days"` and `baseBranchPatterns: ["develop"]` configure the update policy.
- **Base image and package pinning.** Both `FROM` lines carry the Node manifest-list `sha256` digest, and the production stage installs `tini=0.19.0-r3`. Renovate's `pinDigests: true` keeps the digests current, and its `apk` datasource rule in `.github/renovate.json` updates the Alpine package pin; the rule reads the Alpine `v3.24` branch, which must move with the Node base image. `scripts/checks/docker/check-dockerfile-pins.sh` (exposed as `pnpm run check:dockerfile-pins`) fails when a registry `FROM` lacks a digest or a final-stage `RUN apk add` package lacks a version; it runs in the `docker-build` composite action, so the required `Docker Build 🐳` jobs fail on a regression, and in the pre-commit hook when a guard input is staged. An upstream Alpine `-r` republish can make the required build red until the Renovate PR clears the 3-day release-age gate; bump the pin manually if the build must proceed sooner.
- **Build-context hygiene.** `scripts/checks/docker/check-dockerignore.sh` (exposed as `pnpm run check:dockerignore`) asserts the mandatory `.dockerignore` exclusions and rejects the known exact, trailing-slash and `**` patterns that would exclude a Dockerfile input; it runs before the build in the `docker-build` composite action and in the pre-commit hook when a guard input is staged. The Docker build remains the final check.
- **Tracked env files.** `scripts/checks/env/check-tracked-env-files.sh` (exposed as `pnpm run check:tracked-env-files`) fails when the index contains any `.env*` path other than `env/.env.example` and `env/.env.test`; it runs in the `lint-codebase` composite action and in the pre-commit hook.
- **Least-privilege permissions and tokens.** Every workflow declares a top-level `permissions: contents: read` block. Jobs add only the scopes they need: CodeQL adds `actions: read` and `security-events: write`; SonarCloud adds `pull-requests: write`; PR hygiene jobs add `issues: write` and `pull-requests: write`; the schemas publication adds `id-token: write`. The release-PR, release-guard and release-commit PR automation mints a `goat-it-shepherd` installation token through the local `create-shepherd-token` composite action because a `GITHUB_TOKEN`-authored pull request does not trigger `pull_request` workflows and semantic-release verifies push access even in dry-run mode; each job keeps only `contents: read`. The token needs `contents: write` for the tag push, the GitHub release and the automation branch pushes, `pull-requests: write` for PR create/edit/close and auto-merge, and `issues: write` for labels and assignees (also recorded in [Secrets and environments](#secrets-and-environments)). The dependency-security-fix workflow uses `DEPENDENCY_BOT_TOKEN`, a repository-scoped fine-grained PAT with `contents: write`, `pull-requests: write` and `issues: write`, for the same reason: a `GITHUB_TOKEN`-authored pull request would not trigger the required `pull_request` workflows. It is bound only to the publish step; the prepare step runs with the read-only `GITHUB_TOKEN`. The repository-level `can_approve_pull_request_reviews` setting is `false` and the default workflow-token permission is `read`, so a workflow cannot create or approve pull requests with `GITHUB_TOKEN`. Tokens are never exported at workflow or job scope: `GITHUB_TOKEN`, `DEPENDENCY_BOT_TOKEN` and the short-lived Shepherd installation token are bound to the individual steps that call `gh`, semantic-release, the changelog script, the release-commit push or the dependency-fix publisher, so third-party actions in the same job never inherit them.
- **No expressions in shell bodies.** `pnpm run check:workflows:expressions` (part of `pnpm run lint`, run by the `lint-codebase` job) fails when a `${{ … }}` expression appears inside a `run:` body in `.github/workflows/**` or `.github/actions/**`. Workflow values reach the shell through `env:` and quoted variables instead, which removes the template-injection path from the deploy, Docker and publication jobs.
- **Shell script lint.** The `lint-codebase` job runs `pnpm run lint:shell`, which executes ShellCheck with sourced-file following over every tracked `.sh` and fails on any finding. `.shellcheckrc` enables external sources and relative source lookup; intentional literal `$` occurrences use a line- or block-scoped `SC2016` directive with a reason rather than a global disable.
- **Script convention guard.** `pnpm run check:scripts` (part of `pnpm run lint` and the pre-commit hook when `scripts/**` or `package.json` is staged) enforces the purpose-folder layout, `Description:` headers, TypeScript constants/types colocation and every `scripts/**` path referenced by `package.json`, workflows, actions, hooks and the `Dockerfile`. The source layout is documented in [scripts/README.md](../scripts/README.md).
- **Migration TypeScript guard.** `pnpm run lint` also runs `check:migrations:typescript`, so a `.js`, `.mjs` or `.cjs` file under `migrations/**` or `scripts/ci/migrations/**` fails CI.
- **Install-time supply-chain policy.** `pnpm-workspace.yaml` sets `minimumReleaseAge: 4320` (3 days, in minutes), `minimumReleaseAgeStrict: true`, `trustPolicy: no-downgrade` with a one-year ignore window, `blockExoticSubdeps: true`, `strictDepBuilds: true`, `autoDedupe: true` and `skills.dirs: []`. `trustLockfile` stays `false`, so every `pnpm install --frozen-lockfile` re-verifies the loaded lockfile against the age, trust and exotic-source policies. The `node_modules` cache is keyed on `pnpm-lock.yaml`, `pnpm-workspace.yaml`, both `package.json` files and `configs/node/.node-version`, so a manifest, lockfile, install-policy or Node change forces a fresh verified install. No `.npmrc` exists: install policy lives in the workspace file, and `.npmrc` is reserved for auth, registry, TLS and proxy settings. The settings and their rationale are in [dependencies.md § Install-time supply-chain policy](dependencies.md#install-time-supply-chain-policy).
- **Dependency audit.** `.github/actions/audit-dependencies` installs the project, runs `pnpm dedupe --check` (a dedupable entry blocks), `pnpm audit --prod --audit-level=low` (any production advisory blocks), `pnpm audit --audit-level=high` (high or critical development advisories block), `pnpm audit deprecations` (any deprecated package in the full tree blocks), `pnpm audit engines` (any package incompatible with the Node version from `configs/node/.node-version` or the supported platforms blocks) and finally the license check. The `audit-dependencies` job fails the build on any result. The scoped overrides and the accepted development findings are recorded in [dependencies.md](dependencies.md).
- **Scheduled audit.** `scheduled-dependency-audit.yml` runs every Monday at 05:00 UTC (and on `workflow_dispatch`) from the default branch. It repeats every blocking audit and writes the full dependency tree advisory counts to the job summary as a non-blocking report through `scripts/ci/reports/report-dependency-audit.sh`, which prints the same Markdown to standard output when `GITHUB_STEP_SUMMARY` is empty.
- **Dependency security fix.** `dependency-security-fix.yml` runs every three hours (and on `workflow_dispatch` with a `dry_run` input) from the default branch, checks out `develop`, and runs `scripts/ci/dependency-fix/prepare-dependency-fix.sh` then `scripts/ci/dependency-fix/publish-dependency-fix.sh`. The prepare script audits the production closure and the full tree, applies `pnpm audit --prod --fix=update` and `pnpm audit --fix=update` (in-range resolutions only, never an override), re-runs every blocking check, and writes a Markdown summary. The fix rewrites `pnpm-lock.yaml` and can move a direct dependency's declared range in `package.json` to the minimum patched version; exact pins stay untouched and follow the manual `pnpm audit --fix` override path, and the candidate manifests are committed with the lockfile and re-verified by `pnpm install --frozen-lockfile`. The publish script opens or updates one pull request to `develop` when the candidate dependency resolution is clean, or one stable tracking issue when it is not; the pull request is reviewed and merged manually and the workflow never auto-merges. When the status flips, the publisher retires the superseded artifact: it closes the tracking issue once a verified fix pull request is published, and closes the fix pull request once the advisory set becomes unfixable. The scheduled and dispatched workflow file is read from `main`, so the schedule starts after the next release; the run itself checks out `develop`. The pull request title and body, the commit subject and the tracking issue body name the advisory IDs.
- **License allowlist.** `scripts/checks/dependencies/check-licenses/check-licenses.ts` builds the production SBOM with `pnpm sbom --sbom-format cyclonedx --prod` and compares each component's SPDX expression with `configs/licenses/allowed-licenses.json`. The closure is derived from the root `package.json` (`dependencies` and `optionalDependencies`) and the SBOM dependency graph, because the `--prod` SBOM lists dev-only packages too. Permissive licenses are allowed globally; `sentry` (`FSL-1.1-Apache-2.0`) and `caniuse-lite` (`CC-BY-4.0`) are package-scoped exceptions. A new copyleft, source-available or unknown expression fails the job.
- **Built-output secret scan.** `scripts/checks/secrets/check-secrets-in-built-output.sh` (exposed as `pnpm run check:secrets-in-built-output`) scans `dist/` for the values of environment variables whose names contain `SECRET`, `TOKEN`, `PASSWORD`, `PRIVATE_KEY` or `API_KEY`. It runs in the `build` composite action and in the Docker build stage before `pnpm prune --prod`. It fails closed when the scan itself errors, and it never prints the secret value. Multiline values are only scanned through their first line; that limitation is documented in the script.
- **Mutation testing is retained.** The `mutation-tests` action and job, including the Stryker Dashboard integration, are retained. Its artifact upload steps follow the same SHA-pinning rule as every other third-party action.
- **Deploy authentication.** The deploy jobs mint two short-lived `goat-it-shepherd` installation tokens through the local `create-shepherd-token` composite action. The broker token is scoped to `antoinezanardi/goat-it-infra` with Actions read/write for the dispatch, the run watch and the summary artifact download. The visibility token, minted with `continue-on-error`, is scoped to this repository with `contents: read`, `deployments: write`, `pull-requests: write` and `issues: write` for the deployment record, the release pull request comment and the production incident. The App ID and private key are repository secrets (`GOAT_IT_SHEPHERD_APP_ID`, `GOAT_IT_SHEPHERD_PRIVATE_KEY`); both tokens are revoked at job end and cannot reach the host. VPS SSH keys stay in the infra repository. See [Deployment](#deployment).

Health semantics and the post-deploy probe are documented in [operations.md](operations.md).

## Release workflow

### Release PR (develop → main)

The maintainer checklist for publishing a version is in [release.md](release.md). `upsert-pr-release.yml`
runs on every push to `develop` and keeps the release pull request in sync. The release commit is prepared by
`prepare-release.yml`, dispatched directly from `develop`. Both workflows declare `concurrency` with
`cancel-in-progress: false`, so two runs cannot interleave their branch pushes or release-PR edits:

1. Install dependencies.
2. On every push, merge `main` into `develop` locally and compute the next version/changelog with `pnpm run script:create-release-changelog`.
3. On every push, find an open PR to `main` whose title contains `Release` (the workflow takes
   the first search result; it does not require a `Release` prefix) and create or update the PR titled
   `Release v<version>` with the latest changelog, the `🏷️ release` label and the maintainer as assignee. The
   PR stays open between releases so its body always reflects the current `develop`; the label and assignee are
   not reapplied when it already exists. CodeRabbit auto-review skips pull requests carrying the `🏷️ release`
   label. The PR is created and edited with a `goat-it-shepherd` installation token so the required `pull_request` workflows run.
4. On `workflow_dispatch` ("Prepare Release Workflow"), run `prepare-release.yml` from `develop`
   (Actions → `🧾 Prepare Release Workflow` → Run workflow, or
   `gh workflow run prepare-release.yml --ref develop`). Every release job checks out `develop` regardless of
   the dispatch ref. The workflow creates or updates a single `chore(release): v<version>` pull request
   (`chore/release` → `develop`) containing the generated `CHANGELOG.md` section and the `package.json`
   version bump, then arms it for squash auto-merge. `chore/release` is automation-owned: it is force-pushed
   on each dispatch and must not be used for development. The version PR is short-lived; the release PR is
   not auto-merged. The generated notes filter the release commit itself, so it never appears as a change in
   `CHANGELOG.md`, the release PR body or the GitHub release.
5. `check-release-changelog.yml` runs on every `develop` push that changes `CHANGELOG.md` and reports the
   required `Verify release commit is merged 🛡️` check on `main`. It compares the `package.json` version and
   the **full top `CHANGELOG.md` section** with the section regenerated from semantic-release. Because the
   workflow is path-filtered, the required check stays **pending (yellow)** on the release PR for any
   `develop` tip that does not carry the release commit: the release PR is blocked without showing a failure.
   The prepared release commit changes `CHANGELOG.md`, so its push runs the guard and turns the check green.
   A new commit that keeps the same version but changes the generated notes (a later fix, for example) makes
   the next `develop` tip pending again, so a stale release commit cannot be merged. A `build` or `revert`
   commit changes neither the version nor the generated notes: if one lands after the release commit, the
   guard does not run on that tip and re-running step 4 is a no-op, so dispatch
   `check-release-changelog.yml` from `develop` (Actions → `🛡️ Check Release Changelog Workflow` → Run
   workflow) to report the check on the current tip and turn it green.
6. If the version does not change but the generated notes do, run step 4 again; the version PR is
   recreated for the same version with the updated content. When the version PR auto-merges, the resulting
   `develop` push updates the release PR and turns the guard green; the maintainer then merges the release PR
   manually. The merge creates the tag and GitHub release. A post-release sync pull request then merges
   `main` back into `develop` so the next release PR stays up to date and the release tag stays reachable
   from `develop`; the release workflow never pushes to `develop` directly.

### Release creation (main)

`release-creation.yml` runs on every push to `main`:

1. Run CodeQL analysis (`code-ql`).
2. Install dependencies (`install`).
3. Run `semantic-release` with the repository config (`release.config.ts` at the repository root exposes
   `configs/semantic-release/release.config.ts`, which semantic-release discovers on its own) using
   a `goat-it-shepherd` installation token (`release`, needs `install`). The release run analyzes commits, generates the
   release notes and creates the Git tag and GitHub release; it does not push a release commit or update a
   branch.
4. The release tag points at the merged release PR, which already contains the changelog and version commit
   prepared on `develop`. When a new release is published, `sync-develop` opens a
   `chore: sync release v<version> from main` pull request (`chore/sync-release-v<version>` → `develop`) and
   arms it for merge-commit auto-merge; the merge commit keeps `develop` up to date with `main` and the
   release tag reachable from `develop` without any direct push. If that pull request falls behind `develop`,
   choose **Update branch**; auto-merge does not update the head branch. A manual merge must use a merge
   commit, never a squash, or `main` stops being an ancestor of `develop`.

The `release` job has a 20-minute timeout. The `@semantic-release/github` success hook comments on and labels
every PR and issue referenced by the released commits, and a large release needs more than 10 minutes. Keep
the comment and the `released` label; if the hook times out, disable `successComment` before `releasedLabels`
in `configs/semantic-release/release.config.ts`.

The root entry point exists because semantic-release 26 merges its built-in default plugin list over the
`plugins` of a config passed through `--extends`; letting semantic-release discover the config from the
working directory keeps `configs/semantic-release/release.config.ts` authoritative.

In parallel, the workflow runs `unit-tests`, `mutation-tests` and `acceptance-tests` (all after `install`),
`badges` (after `unit-tests` and `acceptance-tests`) and `sonarcloud` (after `unit-tests`). The `release` job
needs only `install`; CodeQL and the test, badge and SonarCloud jobs do not gate publishing.

Creating the GitHub release triggers the production deployment workflow.

### Versioning rules

`configs/semantic-release/release.config.ts` targets the `main` and `develop` branches:

| Commit type                                                       | Release    |
|-------------------------------------------------------------------|------------|
| `feat`                                                            | minor      |
| `feat!`, `fix!`, any type with `!` or a `BREAKING CHANGE:` footer | major      |
| `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `ci`, `chore` | patch      |
| `build`, `revert`                                                 | no release |

The changelog is grouped by commit type (features, bug fixes, docs, styles, refactor, performance, tests, CI, chore) and enriched with a dependency table. The release-notes plugin lists a change once: when a merge commit and the branch commit it merged share the same header apart from the trailing `(#<number>)` pull-request reference, the non-referenced commit is dropped and the pull-request link is kept. The table compares the dependency declarations at the previous release tag with the release candidate: package manifests, pnpm overrides, GitHub Actions pins, container images, and the Node.js and pnpm versions. It lists one row per package with the old and new spec, a category and an update type; pin-only changes, lockfile maintenance, and added or removed dependencies are omitted.

The release commit is prepared on `develop` before the release PR: `CHANGELOG.md` and the bumped `package.json` are committed there, so the release tag and the in-repo changelog describe the same version.

A commit with `!` after its type, or with a `BREAKING CHANGE:` footer, analyzes to `major`. The rule is the first entry in `RELEASE_RULES` (`configs/semantic-release/release.config.ts`).

## Deployment

The application workflows publish images and then ask the central deployment broker in the private `goat-it-infra` repository to deploy them. The host runtime, Compose stacks, env files, deploy scripts and rollback procedure are owned by that repository (maintainer access only), and only it holds the VPS SSH keys. The former in-repository SSH update path is retired; its composite action stays in the tree unused as the rollback reference.

### Central deployment broker

`deploy-service.yml` in `antoinezanardi/goat-it-infra` is a `workflow_dispatch` workflow whose run-name is `Deploy <service> to <environment> (<tag>) [<correlation_id>]`. It accepts four inputs: `environment` (`preproduction` or `production`), `service` (`api`, `web-admin` or `web-game`), `tag` and `correlation_id`.

- The calling job runs `scripts/ci/service-deploy/dispatch-service-deploy.sh` with `GH_TOKEN`, `ENVIRONMENT`, `SERVICE`, `TAG` and `CORRELATION_ID` in its environment. `GH_TOKEN` is a one-hour `goat-it-shepherd` installation token minted by `./.github/actions/create-shepherd-token`, scoped to `antoinezanardi/goat-it-infra` with Actions read and write; the token is bound only to that step, revoked at job end and cannot reach the host.
- The correlation ID is `<repository>-<run_id>-<run_attempt>`. After dispatching, the caller lists recent runs of the broker workflow and selects the one whose `displayTitle` contains the correlation ID, retrying up to 36 times, 5 seconds apart; a failed lookup attempt is retried like an empty one. It then watches that run with `gh run watch --exit-status`, so a failed broker run fails the application job. If the broker run cannot be found after the retry window, the dispatch was still accepted and the deployment outcome is unknown, so inspect the broker run before retrying or rolling back.
- The broker validates its inputs, checks out `main` of the infra repository, deploys exactly one service image with the infra deploy script and waits for the service health check. For the API, it verifies MongoDB and runs the verified backup and one-shot migration step before recreating the API.
- The broker records the deployed tag in the infra deployment history, which is the reference used to discover what is running and to roll back. The application repository keeps no deployment state and no host credentials.

### Deployment visibility

Both deploy workflows mirror the broker outcome into GitHub Deployment records and, for production, onto the release pull request and into a production incident issue. Visibility is **best effort**: every reporting step runs with `continue-on-error: true`, the job outcome is still decided by the broker and the post-deploy health check, and a failed visibility call only adds a `::warning::` annotation.

- **Two tokens.** The broker token (`id: shepherd`) is scoped to `antoinezanardi/goat-it-infra` with Actions read and write and is used to dispatch, watch and download the broker summary. A second `goat-it-shepherd` installation token (`id: visibility`), minted from the same `GOAT_IT_SHEPHERD_APP_ID` / `GOAT_IT_SHEPHERD_PRIVATE_KEY` secrets, is scoped to this repository with `contents: read` and `deployments: write`; production additionally grants `pull-requests: write` and `issues: write` for the release comment and the incident, while staging never writes either. The job `permissions:` block still applies to `GITHUB_TOKEN` only; neither installation token is added to it, and each token is bound to the steps that use it.
- **Broker summary.** The broker publishes a `deploy-summary` artifact containing `deploy-summary.json` on every run: `environment`, `service`, `requested_tag`, `deployed_tag`, `digest`, `health`, `migrations_applied`, the `rollback` block (`attempted`, `result`, `failed_ref`, `recovered_tag`, `recovered_digest`), the matching `audit_lines`, `broker_run_url` and `error`. The deploy job downloads the artifact with the broker token after the broker and health steps, including when they fail, and passes it to the finish step. The download is best effort: a missing broker run ID or a failed `gh run download` emits a warning and exits 0, and the finish step then treats the artifact as missing. When the artifact is missing, the deployment result falls back to the broker and app health-step outcomes, but the `/health` value written to the release comment and incident stays `unknown`: the app health step probes liveness (`GET /`), not readiness, so it is not readiness evidence. The digest and audit line are unknown too.
- **Deployment records.** The start step creates a GitHub Deployment on the `Live Staging` (preproduction) or `Live Production` (production) environment, then creates a `queued` and an `in_progress` status. The staging record uses the built commit SHA (`github.sha`) as its ref while its tag stays `develop`; production uses the release tag. The payload sets `production_environment` to true for production and false for staging, on the attempted and the recovered deployment. The start action exposes the deployment ID as a step output consumed by the finish action; `GITHUB_ENV` is a fallback, and when both are missing the finish step recovers the start record by its correlation ID before creating a replacement, so the original record receives the final status. The finish step creates the final status: `success` only when the broker summary reports `success` and the health step succeeded, `failure` otherwise. The deployment record's `environment_url` is the public API URL (`PREPRODUCTION_API_URL` / `PRODUCTION_API_URL`) and its `log_url` moves from the application run URL to the broker run URL. If the start step could not create the deployment, the finish step creates it with the final state instead. `Live Staging` and `Live Production` are GitHub Deployment record environments with no protection rules; they are distinct from the Actions environments, and the deploy job keeps its `Docker Image Staging` / `Docker Image Production` environment gate.
- **Step summary.** The finish step appends a `Deploy summary` field/value table to the application run's own summary: environment, service, requested and deployed tag, effective digest (the failed digest on a rollback, the deployed digest on success), `/health`, migrations, result, rollback details, broker run link, last audit line, the repository Deployments page and, on production, the release pull request and incident links. It is informational, is written for staging and production even when the deployment record could not be created, and does not repeat the broker audit log.
- **Queue and time bounds.** A deploy can wait behind the infra global deploy lock, so the deployment record may stay `in_progress` while the broker waits; the broker run and its `lock waiting` / `lock acquired` audit lines are the queue record. The app deploy job allows 30 minutes, so it can still download the summary and finish the record after the broker's 25-minute bound.
- **Rollback records.** When the summary reports `rollback.attempted: true` with `rollback.result: success`, the attempted deployment is closed as `failure` and a new deployment is created for `rollback.recovered_tag` with a `success` status carrying `rollback.recovered_digest`, health pass and the broker run URL. The attempted status stays compact (`api <tag>: failure, rollback=<result> -> <recovered_tag>`) so the 140-character status limit never truncates it; the failed ref and digest are shown on the release comment and the incident. The failed digest is the summary `digest` when present, otherwise the digest suffix of `rollback.failed_ref` (everything after `@`).
- **Release comment (production).** The finish step finds the merged pull request titled exactly `Release v<tag>` on `main`, then creates or updates the single comment carrying the `<!-- goat-it-shepherd:deployment -->` marker with the requested tag, deployed tag and digest, `/health`, migrations, result, broker run link, last audit line and incident link. The `/health` value is the broker readiness result from the summary and is `unknown` when the summary is missing. When no release pull request is found, it logs a warning and skips the comment.
- **Production incident.** On a production failure or a rollback, the finish step opens or updates the single open issue whose body carries the `<!-- goat-it-shepherd:incident service=api environment=production -->` marker, titled `Production deploy incident — api`, with the failed and recovered tag and digest, health, broker run, audit line, release pull request link and timestamp. It applies the `incident` label only when it creates the issue, provided the label exists; an existing open incident is updated in place without changing its labels. It never creates or manages labels and never closes an incident. Staging deploys never comment on a pull request or open an incident. Production reporting is serialized by the fixed `deploy-to-production` concurrency group with `cancel-in-progress: false`, so two runs cannot interleave their comment or incident updates.

### Staging

- Trigger: push to `develop`.
- Docker images are published with the `develop` tag for `linux/amd64` and `linux/arm64` in the `Docker Image Staging` environment, which allows only the `develop` branch. Its environment URL is the Docker Hub `develop` tag page (`DOCKER_HUB_STAGING_IMAGE_URL`); the separate `Live Staging` deployment record links to `PREPRODUCTION_API_URL`.
- After publication, the `deploy-to-preproduction` job dispatches the central broker with environment `preproduction`, service `api` and tag `develop`, then waits for the broker run and fails when it fails. The job holds no VPS credentials.
- The API image contains the migration runner and `migrations/`; the broker runs the one-shot migration step before recreating the API, after a verified backup. A failed migration leaves the previous API running ([migrations.md](migrations.md), [operations.md](operations.md#database-migrations-at-deploy)).
- After the broker run succeeds, it probes `PREPRODUCTION_API_URL` with the post-deploy health check.
- The workflow is named "Deploy To Staging"; the target server is the preproduction one.

### Production

- Trigger: GitHub `release: created` event (a release is created by semantic-release when `main` is updated).
- Docker images are published with the release tag and `latest` for `linux/amd64` and `linux/arm64` in the `Docker Image Production` environment, which allows the `main` branch and release tags matching `v*`. Its environment URL is the Docker Hub page of the release tag; the separate `Live Production` deployment record links to `PRODUCTION_API_URL`.
- After publication, the `deploy-to-production` job dispatches the central broker with environment `production`, service `api` and the release tag (`github.event.release.tag_name`), then waits for the broker run and fails when it fails. The job holds no VPS credentials.
- The API image contains the migration runner and `migrations/`; the broker runs the one-shot migration step before recreating the API, after a verified backup. A failed migration leaves the previous API running ([migrations.md](migrations.md), [operations.md](operations.md#database-migrations-at-deploy)).
- After the broker run succeeds, it probes `PRODUCTION_API_URL` with the post-deploy health check.
- The release tag is the rollback target; see [operations.md § Release and rollback](operations.md#release-and-rollback).

### Retired SSH update path

The `deploy` composite action (`.github/actions/deploy/action.yml`) and the `PREPRODUCTION_*` and `PRODUCTION_*` `*_SERVER_SSH_*` and `*_UPDATE_SCRIPT_FULL_PATH` secrets are retired. The action stays in the tree unused so the previous path remains readable for a rollback, and the secrets must not receive new values. Only `goat-it-infra` holds the VPS SSH keys; no workflow in this repository opens an SSH connection.

### Docker image publication

`docker-build-and-push.yml` is a reusable workflow called by both deployment workflows:

- Matrix over every requested platform and tag.
- Buildx builds each image and pushes it by digest.
- Digests are uploaded as artifacts.
- A second job merges the per-platform digests into a multi-architecture manifest list per tag and inspects the result.
- Authentication uses `DOCKER_HUB_USERNAME` / `DOCKER_HUB_PASSWORD`; the image name comes from the `DOCKER_REGISTRY_IMAGE` variable. The upload job does not declare an environment, so the Docker Hub credentials remain repository-level.
- Base images are digest-pinned and the production `tini` package is version-pinned before any layer is built, so the published image is reproducible from a commit.

### Post-deploy verification

After the broker run exits successfully, staging and production run `.github/actions/health-check`, which executes `scripts/deploy/post-deploy-health-check.sh` against `vars.PREPRODUCTION_API_URL` or `vars.PRODUCTION_API_URL`:

- 5 attempts, 5 seconds apart, with a 3-second request timeout each;
- only HTTP `200` passes; other statuses, timeouts and connection errors retry;
- the step fails the deployment job after the last failed attempt.

The probe targets the root liveness URL (`GET /`). It proves the deployed process answers; it does not prove MongoDB readiness, verify a build SHA or roll back automatically. A migration failure happens before the API is recreated, and the broker reports it as a failed run that the watching application job mirrors, so the health probe is unchanged. The manual rollback procedure is in [operations.md § Release and rollback](operations.md#release-and-rollback); automatic rollback is [#1408](https://github.com/antoinezanardi/goat-it-api/issues/1408). See [operations.md § Post-deploy smoke verification](operations.md#post-deploy-smoke-verification) for the operational contract.

## Schemas package publication

`@goat-it/schemas` uses Changesets. A pull request that changes the published tarball adds a `.changeset/*.md` entry naming `@goat-it/schemas`; the private root application is excluded by `privatePackages.version: false` in `.changeset/config.json`.

### Changeset enforcement

The `build-schemas-package` job builds the pull-request package, then `pnpm run check:schemas-package:changeset` enforces the changeset against the **pull request base**, not the registry. The script resolves `git merge-base(origin/<BASE_REF>, HEAD)` and extracts that tree with `git archive`, so the comparison covers only the pull request's own contribution — the merge base is the base tip under GitHub's synthetic merge checkout and the fork point otherwise. When `pnpm-lock.yaml` and `pnpm-workspace.yaml` are unchanged between the base and the head, the base build reuses the head checkout's `node_modules` through symlinks; otherwise it runs `pnpm install --frozen-lockfile --ignore-scripts` in the extracted tree. The base side is built with the package's `tsdown` binary, and both sides are packed with `pnpm pack`, so their `package.json` receives the same publish-time rewrite. The `version` field is normalized before comparison, and `.d.mts` files are canonicalized with the TypeScript compiler API — declarations and type-literal members are ordered by name, same-name overload groups and unnamed signatures keep their declaration order, and union/intersection members are sorted — because tsdown can emit equivalent declaration orderings, including a nondeterministic member order for `z.enum` type expansions, across builds. When the packed content differs and the pull request adds no `@goat-it/schemas` changeset, the check fails with the `pnpm changeset` instruction. An unchanged tarball, or a diff limited to `CHANGELOG.md`, passes without a changeset. The job checkout uses `fetch-depth: 0` so the merge base is available.

The registry comparison is a separate step, `pnpm run check:schemas-package:tarball`, which packs the head and the last published `@goat-it/schemas@beta` tarball and reports the changed files in the step summary. Publication can lag behind `develop` after a package-changing merge, so a content difference is reported as a warning and never fails the pull request; the step fails only on an operational error (registry, `npm pack` or tarball extraction). It runs with `!cancelled()` and the same branch and release exemption conditions, so the report is still produced when the changeset gate fails.

Both steps are skipped for the automation-owned `chore/release` pull request when it comes from this repository (`github.head_ref == 'chore/release' && github.event.pull_request.head.repo.full_name == github.repository`). The Prepare Release workflow produces that pull request, consumes the pending changesets and bumps the package version, so it cannot add a new changeset and would otherwise fail on every release.

The `build-schemas-package` job also uploads the `schemas-package-size-report` artifact from `${RUNNER_TEMP}/schemas-size-report.json` (retention: 2 days) whenever the size step has run, including a budget failure. The JSON report carries the `size-limit` checks, the packed-tarball summary and the baseline used by the Markdown summary.

Renovate cannot add changesets. A Renovate pull request that changes `packages/schemas/package.json` must receive a patch changeset from the reviewer before it can merge. Renovate remains scoped through the `semanticCommitScope: "schemas"` rule in `.github/renovate.json`.

### Publication channels

`publish-schemas-package.yml` runs on push to `develop` or `main` when the package or one of its re-exported source paths changes, and through `workflow_dispatch` with `channel` (`auto`, `beta`, `latest`) and `dry_run` inputs.

- On `develop`, `script:resolve-schemas-publish` reads `changeset status --output`, takes the planned `newVersion` and publishes `<newVersion>-beta.<run>.<attempt>` with the `beta` dist-tag. Pending changesets are not consumed, so the stable release keeps its version and changelog input.
- On `main`, the workflow reads the version committed by the release preparation and publishes it with the `latest` dist-tag. If that exact version is already on npm, the job skips publication with an explicit notice, so an app-only push that does not bump the schemas package does not fail.
- A manual `latest` dispatch is accepted only from `main`; dispatching `latest` from another ref fails before any build.
- The checkout uses `fetch-depth: 0` because `changeset status` needs the `develop` history for its `git merge-base`.
- The workflow declares `concurrency` with `cancel-in-progress: false`, so a running publication is never cancelled. Pending runs are still replaced by GitHub's default single-queue behavior (`queue: single`); `queue: max` is deliberately not used because publishing the newest commit is the desired behavior.
- The Prepare Release workflow runs `script:apply-schemas-changesets` on the `chore/release` branch. When a schemas changeset is pending, it runs `changeset version`, which bumps `packages/schemas/package.json`, writes `packages/schemas/CHANGELOG.md` and consumes the changesets. `prepare-release-commit.sh` stages those files with the root release commit. The step keeps `GITHUB_TOKEN: ${{ steps.shepherd.outputs.token }}` because `@changesets/changelog-github` reads it for each release line and throws without it; `commit: false` does not exempt it. The checkout uses `persist-credentials: false`, so the token is not used for git operations.
- Preparation requires a new app release version: the `prepare-release-commit` job runs only when `semantic-release` computes one. When it runs, the release-manifest check runs `pnpm run --silent script:apply-schemas-changesets -- --check-pending` and also prepares the release commit when a `@goat-it/schemas` changeset is pending, even if the app version and notes are unchanged. A schemas changeset merged without an app release waits for the next release preparation.
- `workflow_dispatch` replays either channel manually; `dry_run` builds and reports without publishing when the resolved version is not already on the registry.
- Every publication uses `pnpm publish --access public --provenance` with OIDC `id-token: write`. The build step runs `publint` and `attw` at error level, validates the packed tarball in a throwaway consumer through `scripts/checks/schemas/validate-schemas-package-consumer/validate-schemas-package-consumer.ts` and enforces the size budgets.

Add a changeset with `pnpm changeset`; never edit the package `version` by hand. Use a **patch** changeset for a fix, a manifest-only change or any change that alters the packed tarball without adding or removing API, a **minor** changeset for a new export or subpath, a new optional field, a new exported constant or value, or a new testing faketory, and a **major** changeset for a breaking change (removed or renamed export, removed value from a published list, optional field made required, incompatible type change). The changeset type records the decision; no per-change maintainer approval is required. See [schemas-package.md](schemas-package.md).

## Repository hygiene workflows

- `clean-pr-description.yml`: on opened/edited PRs targeting `develop`, removes numbered diffhunk links from the description.
- `lint-pr-name-into-develop.yml`: on opened/edited/reopened/synchronize PRs targeting `develop`, validates the PR title against Conventional Commits.
- `validate-branch-name.yml`: on opened/edited/reopened/synchronize PRs targeting `develop`, validates `github.head_ref` with the same `validate-branch-name` package and `configs/validate-branch-name/.validate-branch-namerc.json` pattern as the pre-commit hook. `Validate Branch Name 🌿` is a required check on the `develop` ruleset.
- `protect-main-branch.yml`: on PRs targeting `main`, comments and fails unless the head branch is `develop`.
- `renovate.json` configures dependency updates; Renovate PRs go through the standard CI pipeline. It extends `config:best-practices`, so lockfile maintenance runs weekly, devDependencies are pinned, action digests are maintained and abandoned packages are flagged. It also enables `osvVulnerabilityAlerts`, which opens fix PRs for known-vulnerable **direct** dependencies. `pinDigests: true`, `minimumReleaseAge: "3 days"` and `baseBranchPatterns: ["develop"]` configure the update policy. The pnpm workspace enforces the same three-day floor at install time; Renovate does not age-filter lockfile maintenance or `bump`/`lockfileUpdate`/`rollback` updates, so pnpm's frozen verification is the effective floor. Security updates are raised immediately and may stay red until the fixed version matures; an emergency uses `pnpm audit --fix`, whose scoped override and conditional `minimumReleaseAgeExclude` entry are recorded in [dependencies.md](dependencies.md#scoped-overrides). Renovate writes the lockfile through pnpm, so `autoDedupe` applies to that non-frozen update; the CI `pnpm dedupe --check` gate is the backstop, so no `postUpdateOptions` entry is needed. See [dependencies.md § Renovate alignment](dependencies.md#renovate-alignment).
- `scheduled-dependency-audit.yml` re-audits the production tree weekly; see [Supply-chain security](#supply-chain-security).
- `dependency-security-fix.yml` runs every three hours and on manual dispatch, re-resolves in-range patched dependencies on `develop`, commits the lockfile and any moved manifest, and opens one reviewable pull request or one tracking issue, retiring the superseded artifact when the status flips; see [Supply-chain security](#supply-chain-security).

## Local CI reproduction

- Full gate: `pnpm run test` (unit coverage + mutation + acceptance).
- Unit coverage: `pnpm run test:unit:cov`.
- Mutation: `pnpm run test:mutation` (incremental) or `pnpm run test:mutation:ci` (CI config).
- Acceptance: `pnpm run test:acceptance` (builds first) or `pnpm run test:acceptance:skip-build` when `dist/` is current — both run the migration test and the standard, serial low-limit and serial health-failure phases and fail if any fails.
- Docker services: `pnpm run docker:acceptance-tests:start`, `pnpm run docker:acceptance-tests:stop`, `pnpm run docker:acceptance-tests:reset` (discards the named `mongodb_data_container` volume before starting).
- Lint and typecheck: `pnpm run lint` and `pnpm run typecheck`.
- Container guards: `pnpm run check:dockerfile-pins` and `pnpm run check:dockerignore`.
- Tracked env files: `pnpm run check:tracked-env-files`.
- App build: `pnpm run build`; schemas build: `pnpm --filter @goat-it/schemas build`.
- Built-output secret scan: `pnpm run check:secrets-in-built-output` after a build.
- License allowlist: `pnpm run check:licenses` (builds the production SBOM from the installed tree).
- Workflow run-body expressions: `pnpm run check:workflows:expressions`.

## GitHub environments

A job that declares `environment:` reads that environment's secrets and variables and must pass its protection rules before it starts. The repository has three environments:

| Environment | Used by | Protection rules |
|---|---|---|
| `Stryker Dashboard` | Mutation dashboard | None |
| `Docker Image Staging` | Staging image publication and preproduction deploy | Custom deployment branch policy: `develop` only |
| `Docker Image Production` | Production image publication and deploy | Custom deployment branch policies: `main` branch and `v*` tags |

No required reviewers or wait timers are configured. The repository has a single maintainer, and GitHub does not let a user approve their own deployment; a reviewer rule would block every release. The branch/tag policy is the active environment gate, consistent with the `[CICD-14]` solo-maintainer exception.

The staging and production environments scope the `PREPRODUCTION_API_URL`/`PRODUCTION_API_URL` variables and can scope the `GOAT_IT_SHEPHERD_APP_ID`/`GOAT_IT_SHEPHERD_PRIVATE_KEY` secrets; environment-scoped values override the repository-level ones. Docker Hub credentials remain repository-level because the reusable Docker build's upload job does not declare an environment. The branch policies are repository settings, not workflow YAML.

`Docker Image Staging` and `Docker Image Production` display the Docker Hub image tag as their URL: the `develop` tag page for staging and the release tag page for production. The deploy job still declares `Docker Image Staging` / `Docker Image Production` for its environment gate and its scoped variables, so the displayed URL is the Docker Hub tag, not the live site. The public site URL belongs to the `Live Staging` / `Live Production` GitHub Deployment records described in [Deployment visibility](#deployment-visibility).

`Live Staging` and `Live Production` are GitHub Deployment record environments, not Actions environments: no job declares them, they scope no secret or variable and they carry no protection rules.

## Secrets and environments

| Name                                                                                                                                                 | Type      | Used by                             |
|------------------------------------------------------------------------------------------------------------------------------------------------------|-----------|-------------------------------------|
| `DEPENDENCY_BOT_TOKEN`                                                                                                                               | secret    | Dependency security fix workflow (`contents: write`, `pull-requests: write`, `issues: write`) |
| `STRYKER_DASHBOARD_API_KEY`                                                                                                                          | secret    | Mutation tests dashboard            |
| `SONARCLOUD_TOKEN`                                                                                                                                   | secret    | SonarCloud analysis                 |
| `BYOB_TOKEN`                                                                                                                                         | secret    | Badge generation (`badges` action)  |
| `DOCKER_HUB_USERNAME`, `DOCKER_HUB_PASSWORD`                                                                                                         | secrets   | Docker image publication (repository-level; the upload job does not declare an environment) |
| `GOAT_IT_SHEPHERD_APP_ID`                                                                                                                           | secret    | `goat-it-shepherd` App ID used by the `create-shepherd-token` composite action for broker dispatch, deployment visibility and release automation |
| `GOAT_IT_SHEPHERD_PRIVATE_KEY`                                                                                                                      | secret    | `goat-it-shepherd` private key used by the `create-shepherd-token` composite action for broker dispatch, deployment visibility and release automation |
| `PREPRODUCTION_SERVER_SSH_PRIVATE_KEY`, `PREPRODUCTION_SERVER_SSH_USER`, `PREPRODUCTION_SERVER_SSH_ADDRESS`, `PREPRODUCTION_SERVER_KNOWN_HOSTS`, `PREPRODUCTION_UPDATE_SCRIPT_FULL_PATH` | secrets   | Retired legacy SSH deploy path; unused after the broker cutover, safe to delete |
| `PRODUCTION_SERVER_SSH_PRIVATE_KEY`, `PRODUCTION_SERVER_SSH_USER`, `PRODUCTION_SERVER_SSH_ADDRESS`, `PRODUCTION_SERVER_KNOWN_HOSTS`, `PRODUCTION_UPDATE_SCRIPT_FULL_PATH`             | secrets   | Retired legacy SSH deploy path; unused after the broker cutover, safe to delete |
| `DOCKER_REGISTRY_IMAGE`                                                                                                                              | variable  | Docker image name                   |
| `DOCKER_HUB_STAGING_IMAGE_URL`                                                                                                                       | variable  | Docker Hub `develop` tag URL used as the `Docker Image Staging` environment URL |
| `DOCKER_HUB_PRODUCTION_IMAGE_URL`                                                                                                                    | variable  | Retired: the `Docker Image Production` URL is computed from `DOCKER_REGISTRY_IMAGE` and the release tag, so the variable is unused and safe to delete |
| `PREPRODUCTION_API_URL`, `PRODUCTION_API_URL`                                                                                                         | variables | Public API base URLs used by the post-deploy liveness probe and the `Live Staging` / `Live Production` deployment records (environment-scoped) |

The `PREPRODUCTION_API_URL`/`PRODUCTION_API_URL` variables and the `GOAT_IT_SHEPHERD_APP_ID`/`GOAT_IT_SHEPHERD_PRIVATE_KEY` secrets are read from the matching `Docker Image Staging` / `Docker Image Production` environment when they are defined there. Docker Hub credentials remain repository-level because the upload job does not declare an environment. See [GitHub environments](#github-environments) for the active protection rules.

## GOAT audit decisions

Recorded GOAT audit decisions. /goat-audit, final-reviewer and plan-writer honor these entries until their revisit condition is met.

### [CICD-14] Solo-maintainer review exception — Accepted risk (2026-11-26)

- **Finding:** `main`, `develop` and `protected` require zero approving reviews; `.github/CODEOWNERS` is inert for merging, and the repository has a single maintainer after the dormant write collaborators are removed.
- **Decision:** Keep `required_approving_review_count: 0` and record the solo-maintainer exception. Stale-approval dismissal and review-thread resolution stay enabled. `require_last_push_approval` stays off while the required count is 0: GitHub enforces it independently of the count, so with no other eligible approver it blocks every maintainer-authored PR (observed on a release pull request). It turns on together with a positive required count; `require_code_owner_review` stays off.
- **Rationale:** GitHub forbids a pull-request author from approving their own pull request; requiring one approval would block every maintainer-authored PR, and a bot approval is not a human review. The rulesets still require a pull request, green required checks and a resolved review thread. With no standing bypass, every PR must be mergeable with zero approvals and no last-push approver.
- **Revisit when:** a second human with write or admin access is added, or `.github/CODEOWNERS` gains a second owner. Then set `required_approving_review_count: 1` on `main`, `develop` and `protected`, enable `require_last_push_approval`, keep the other flags and enable `require_code_owner_review`. At that point the default `require_extra_approval_for_unattributed_changes` setting — currently on and inert at zero approvals — makes an unattributed Copilot pull request need one more approval; keep or clear it deliberately.
- **Checklist change:** original criterion: `[CICD-14] Required review enforced — The rulesets require at least one approving review, dismissal of stale approvals on push and approval of the last push; a single-maintainer exception is recorded as a decision.` Rewritten: `[CICD-14] Required review enforced or solo-maintainer exception recorded — The rulesets either require at least one approving review with stale-approval dismissal and last-push approval, or the decision doc records a solo-maintainer exception with a revisit trigger; stale-approval dismissal and review-thread resolution stay enabled under the exception, and last-push approval is enabled only alongside a positive required approval count.`
- **Recorded by:** orchestrator final review (fix/ci-ruleset-governance)
