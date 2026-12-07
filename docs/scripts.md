# Package scripts

Every `pnpm run` script declared in `package.json`, grouped by purpose. Entries marked **internal** are invoked only by Git hooks, CI or other scripts rather than as a contributor workflow.

## Table of Contents

- [Audience](#audience)
- [Related guides](#related-guides)
- [Script sources](#script-sources)
- [Install and build](#install-and-build)
- [Run](#run)
- [Lint and repository checks](#lint-and-repository-checks)
- [Tests](#tests)
- [Performance](#performance)
- [Migrations](#migrations)
- [Git, pull request and release helpers](#git-pull-request-and-release-helpers)
- [Docker](#docker)

## Audience

Contributors adding or changing package scripts.

## Related guides

- [ci-cd.md](ci-cd.md) — hook and CI orchestration.
- [acceptance-tests.md](acceptance-tests.md) — dedicated MongoDB setup.
- [release.md](release.md) — release procedure.
- [scripts/README.md](../scripts/README.md) — script source layout, entry headers and guards.

## Script sources

The source tree under `scripts/` is organized by purpose, not by language:

| Folder | Contents |
|--------|----------|
| `checks/` | Pass/fail repository validators. |
| `ci/` | CI-only orchestration and reports. |
| `git/` | Git and GitHub pull-request helpers. |
| `release/` | Release preparation and changeset application. |
| `tests/` | The acceptance-suite runner. |
| `perf/` | Capacity measurement harness. |
| `deploy/` | Post-deploy checks. |
| `setup/` | Post-install setup. |
| `shared/` | TypeScript helpers, constants and types shared by two or more scripts. |

A multi-file script lives in a unit folder named after its entry basename, with `<entry>.constants.ts` and `<entry>.types.ts` beside the entry. See [scripts/README.md](../scripts/README.md) for the header and fixture rules.

## Install and build

| Script | Purpose |
|--------|---------|
| `prepare` | **Internal.** Post-install hook that installs the Husky Git hooks; skipped in CI and when dev dependencies are absent. |
| `build` | Build the production output with NestJS and SWC, then resolve path aliases and append the `.js` extensions ESM requires. |
| `typecheck` | Type-check the whole repository with the native TypeScript compiler. |

## Run

| Script | Purpose |
|--------|---------|
| `start` | Start the application without watch mode. |
| `start:dev` | Start the application in watch mode. |
| `start:debug` | Start the application in watch mode with the Node inspector enabled. |
| `start:prod` | Run the built output with `NODE_ENV=production`. |
| `start:prod:test` | **Internal.** Run the built output with `NODE_ENV=test`. |

## Lint and repository checks

| Script | Purpose |
|--------|---------|
| `lint` | Run Oxlint, ESLint, the GitHub Actions expression guard, the migration TypeScript check and the script convention guard. |
| `lint:fix` | Apply Oxlint and ESLint fixes; the expression, migration and script guards are not part of the fix path. |
| `lint:shell` | **Internal.** Run ShellCheck over every tracked shell script (CI lint job). |
| `lint:oxlint` | Run Oxlint only. |
| `lint:oxlint:fix` | Apply Oxlint fixes. |
| `lint:oxlint:staged:fix` | **Internal.** Run Oxlint on staged files only (pre-commit hook). |
| `lint:oxlint:check-rules` | Verify every Oxlint rule is configured or explicitly excluded. |
| `lint:eslint` | Run ESLint only. |
| `lint:eslint:fix` | Apply ESLint fixes. |
| `lint:eslint:staged:fix` | **Internal.** Run ESLint on staged files only (pre-commit hook). |
| `lint:eslint:inspect-config` | Open the ESLint config inspector. |
| `lint:eslint:check-rules` | Verify every ESLint rule is configured or explicitly excluded. |
| `lint:staged:fix` | **Internal.** Run both staged linters (pre-commit hook). |
| `check:scripts` | **Internal.** Enforce the script folder layout, `Description:` headers, TypeScript constants/types colocation and every `scripts/**` path referenced by `package.json`, workflows, actions, hooks and the `Dockerfile`. |
| `check:secrets-in-built-output` | **Internal.** Scan `dist/` for secret values in the PR build job and before an image is published. |
| `check:dockerfile-pins` | **Internal.** Verify every registry `FROM` is digest-pinned and every final-stage APK package is version-pinned. |
| `check:dockerignore` | **Internal.** Verify `.dockerignore` still excludes the required paths and secret-file patterns. |
| `check:tracked-env-files` | **Internal.** Fail when a tracked `.env*` file is not one of the two intentionally tracked ones. |
| `check:licenses` | Verify dependency licenses against `configs/licenses/allowed-licenses.json`. |
| `check:schemas-package:changeset` | **Internal.** Build the pull request base and the head, compare their packed `@goat-it/schemas` tarballs and require a changeset when the pull request's own change alters the package content. |
| `check:schemas-package:size` | **Internal.** Enforce the per-entry `size-limit` budgets and the packed-tarball budget of `@goat-it/schemas`, write the CI summary and a JSON size report uploaded as the `schemas-package-size-report` artifact. |
| `check:schemas-package:tarball` | **Internal.** Compare the packed `@goat-it/schemas` tarball with the last published beta and report differences as a warning without failing the pull request. |
| `check:schemas-package:consumer` | **Internal.** Pack `@goat-it/schemas`, install it with its declared peer dependencies in a throwaway consumer project, import every subpath and typecheck the consumer. |
| `check:workflows:expressions` | **Internal.** Verify GitHub Actions expressions are not interpolated into shell scripts. |
| `check:migrations:typescript` | **Internal.** Fail when `migrations/**` or `scripts/ci/migrations/**` contains a `.js`, `.mjs` or `.cjs` file. |

`packages/schemas` also exposes its own `size:check` script (`size-limit`), documented in [packages/schemas/README.md](../packages/schemas/README.md).

## Tests

| Script | Purpose |
|--------|---------|
| `test` | Run unit coverage, mutation and acceptance in order. |
| `test:unit` | Run the Vitest suite. |
| `test:unit:watch` | Run Vitest in watch mode. |
| `test:unit:cov` | Run Vitest with coverage (100% required). |
| `test:unit:staged` | **Internal.** Run the unit tests related to staged files (pre-commit hook). |
| `test:mutation` | Run Stryker with the committed incremental state. |
| `test:mutation:force` | Run Stryker without the incremental state. |
| `test:mutation:ci` | **Internal.** Run Stryker with the CI configuration. |
| `test:acceptance` | Build the application, run the migration test, then run the three-phase Cucumber suite against the acceptance MongoDB. |
| `test:acceptance:skip-build` | Run the migration test and the Cucumber suite without rebuilding. |
| `test:migrations` | **Internal.** Run the real migrations against `goat-it-migrations-test` and the synthetic fixture against `goat-it-migrations-fixture` on the acceptance MongoDB. |

## Performance

| Script | Purpose |
|--------|---------|
| `perf:capacity` | Recreate and seed the capacity stack before every endpoint sweep, sweep the question list and random-search paths, and record the raw k6 results plus a `CAPACITY_RESET endpoint=<name> elapsed=<seconds>s` line for each reset under `docs/audits/capacity-tests/`. Manual, not a quality gate. A warm-cache reset costs about 13–15 s on the reference host (container recreation plus the full 20,000-question reseed); a first reset with a cold image build measured 60 s, so a two-endpoint run spends roughly 30 s on resets with a warm cache. The command exits non-zero when an endpoint does not bracket its breaking point; the raw result lines are still written. It also fails before setup when `CAPACITY_START_RATE`/`CAPACITY_MAX_RATE` are not positive integers or the start rate exceeds the maximum, and fails the rate when a k6 run exits non-zero. |

## Migrations

| Script | Purpose |
|--------|---------|
| `migrate:create` | Create a timestamped TypeScript migration in `migrations/`; pass the short description after `--`. |
| `migrate:status` | Read-only preview of applied and pending migrations (the dry-run). |
| `migrate:up` | Apply every pending migration in filename order. |
| `migrate:down` | Revert the last applied migration; use only for the migration under review. |

The procedure and the release path are in [migrations.md](migrations.md).

## Git, pull request and release helpers

| Script | Purpose |
|--------|---------|
| `validate:branch-name` | Validate the current branch name against `configs/validate-branch-name/.validate-branch-namerc.json`. |
| `script:create-branch` | Create a branch interactively with a conventional type and a kebab-case name. |
| `script:create-pull-request` | Open a pull request against `develop` from the current branch. |
| `script:create-release-changelog` | **Internal.** Generate the release notes with semantic-release into `RELEASE.md` and `CHANGELOG_SECTION.md` (release workflows). |
| `script:check-release-changelog` | **Internal.** Verify `package.json` and the top `CHANGELOG.md` section match the computed release version and generated notes (release workflows). |
| `script:prepare-release-commit` | **Internal.** Write the changelog section and version bump, then commit them (release workflow). |
| `script:apply-schemas-changesets` | **Internal.** Apply the pending `@goat-it/schemas` changesets during release preparation; prints a no-op notice when none are pending. `--check-pending` prints `pending` or `none` without applying. |
| `script:resolve-schemas-publish` | **Internal.** Resolve the publication channel, dist-tag, version and publish flag for `@goat-it/schemas` and write the publication workflow outputs. |
| `script:clean-pr-description` | Remove numbered diffhunk links from a pull request description. |

## Docker

| Script | Purpose |
|--------|---------|
| `docker:build` | Build the image for the host platform. |
| `docker:build:linux/amd64` | Build the image for `linux/amd64`. |
| `docker:build:linux/arm64` | Build the image for `linux/arm64`. |
| `docker:acceptance-tests:start` | Start the acceptance-test MongoDB and wait for its healthcheck. |
| `docker:acceptance-tests:stop` | Stop the acceptance-test MongoDB and keep its volume. |
| `docker:acceptance-tests:reset` | Discard the acceptance-test volume and start a fresh MongoDB. |
