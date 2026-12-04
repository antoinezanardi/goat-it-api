# Schemas package

The release and compatibility contract of the published `@goat-it/schemas` package: its entrypoints and purity boundary, declared consumer compatibility, the changeset decision flow, publication channels, size budgets, build validation and release boundary. Architecture placement lives in [architecture.md §11](architecture.md#11-published-package); this guide owns the package lifecycle.

## Table of Contents

- [Audience](#audience)
- [Related guides](#related-guides)
- [Purpose and entrypoints](#purpose-and-entrypoints)
- [Consumer compatibility](#consumer-compatibility)
- [Versioning and changeset decision flow](#versioning-and-changeset-decision-flow)
- [Publication channels](#publication-channels)
- [Size budgets](#size-budgets)
- [Build validation](#build-validation)
- [Release boundary and known limitations](#release-boundary-and-known-limitations)

## Audience

Contributors changing a published shape, maintainers preparing a release, and consumers reading the package contract.

## Related guides

- [api-contract.md](api-contract.md) — the HTTP surface and the published package summary.
- [architecture.md §11](architecture.md#11-published-package) — what may be re-exported and how the package relates to context `contracts/`.
- [ci-cd.md](ci-cd.md) — branching, workflows and the publication job.
- [release.md](release.md) — the maintainer release checklist.
- [dependencies.md](dependencies.md) — install-time supply-chain policy and peer declarations.
- [scripts.md](scripts.md) — the `check:schemas-package:*`, release-preparation and related scripts.

## Purpose and entrypoints

`packages/schemas` publishes `@goat-it/schemas` at the package root. It is a pure, framework-free facade over the DTO shapes, constants, value objects, pure helpers and testing faketories that the API already owns; it adds no runtime dependency of its own.

The manifest `exports` map in `packages/schemas/package.json` is generated from the `entry` object in `packages/schemas/tsdown.config.ts`. It exposes the eight source entrypoints plus the package manifest:

| Subpath | Source entrypoint |
|---|---|
| `./question` | `packages/schemas/src/question/index.ts` |
| `./question-theme` | `packages/schemas/src/question-theme/index.ts` |
| `./shared/locale` | `packages/schemas/src/shared/locale/index.ts` |
| `./shared/error` | `packages/schemas/src/shared/error/index.ts` |
| `./shared/constants` | `packages/schemas/src/shared/constants/index.ts` |
| `./testing/question` | `packages/schemas/src/testing/question/index.ts` |
| `./testing/question-theme` | `packages/schemas/src/testing/question-theme/index.ts` |
| `./testing/shared` | `packages/schemas/src/testing/shared/index.ts` |
| `./package.json` | `packages/schemas/package.json` |

Each entrypoint index is an explicit named-export barrel. Only pure, framework-free modules may appear behind it — DTO shapes from `application/dto` or `contracts/dto`, constants, value objects, pure helpers and `createFake*` faketories. DTO wrappers, controllers, NestJS modules, Mongoose schemas and repositories, use cases and internal mappers are never exported (see [architecture.md §11](architecture.md#11-published-package)).

Every exported string-union type is paired with a runtime guard from the same entrypoint; guards accept `unknown`, match exactly and case-sensitively, and are covered by a spec.

## Consumer compatibility

The manifest is the single source of truth for compatibility; this guide names the fields instead of copying their values.

- **Node.js:** the range in `packages/schemas/package.json` `engines.node`.
- **Required peer:** `zod`, declared in `peerDependencies`; it is not bundled.
- **Optional peer:** `@faker-js/faker`, declared in `peerDependencies` and marked `optional: true` in `peerDependenciesMeta`; it is needed only when a consumer imports a `./testing/*` entrypoint.
- **Module format:** ESM only — the `exports` map has `import` and `types` conditions, with no CommonJS condition.
- **Declared TypeScript resolution:** `moduleResolution: "bundler"` or `"node16"`/`"nodenext"`, matching the ESM and type-declaration layout.

The declared consumers are `goat-it-web-game` and `goat-it-web-admin`, sibling repositories that depend on these ranges. A breaking type or value change is therefore a consumer-visible change, not an internal refactor.

## Versioning and changeset decision flow

The changeset type **is** the decision. No per-change maintainer approval is required; write the changeset with `pnpm changeset` and let its type record the impact. Never edit `packages/schemas/package.json` `version` by hand — release preparation applies the pending changesets.

| Type | When | Examples |
|---|---|---|
| **patch** | A fix to an existing export, a manifest-only change, or any change that alters the packed tarball without adding or removing API. | A DTO validation tightened or corrected; a `.meta()` example or `.describe()` text changed; a constant value corrected in place; `packages/schemas/package.json` edited without an API change; a shape moved between `application/dto` and `contracts/dto` while its exported symbol stays stable (the packed source maps change). |
| **minor** | A backwards-compatible addition. | A new export or subpath; a new optional field on a published shape; a new exported constant or value; a new `createFake*` testing faketory. |
| **major** | An incompatible change. | An export removed or renamed; a value removed from a published list; an optional field made required; a type change that breaks assignability. A major changeset is allowed while the package is on `0.x`; it moves the version to `1.0.0`. |

Three rules back the table:

- Moving a shape from `application/dto` to `contracts/dto` keeps the exported symbol stable and is therefore **not** a breaking API change, but it still requires a **patch** changeset because the packed source-map paths change.
- The pull-request changeset gate (`pnpm run check:schemas-package:changeset`, wired in `.github/workflows/build.yml`) compares the packed head with the packed pull request base (built in a temporary tree from `git merge-base` with `origin/develop`); it fails when the pull request's own change alters the packed content and the pull request adds no changeset naming `@goat-it/schemas`. A manifest-only edit is caught here too, because the manifest ships in the tarball. The `chore/release` release-preparation PR is exempt because its changesets were already consumed.
- The registry comparison (`pnpm run check:schemas-package:tarball`) is a separate, report-only step: it compares the packed head with the last published `@goat-it/schemas@beta` tarball and warns in the step summary, because publication can lag behind `develop`. It fails only on an operational error and never gates the pull request.

## Publication channels

- **`develop` → `beta`.** `.github/workflows/publish-schemas-package.yml` runs on a push that touches `packages/schemas/**` or a published source path. On `develop` it reads the pending Changesets plan (`pnpm exec changeset status`), derives the next version, and publishes `<next>-beta.<run>.<attempt>` under the `beta` dist-tag. With no pending changeset it publishes nothing.
- **`main` → `latest`.** The stable version is committed by release preparation before the release pull request is merged. Release preparation runs `script:apply-schemas-changesets`, which applies the pending changesets to `packages/schemas/package.json` and its changelog. A push to `main` then publishes that committed version under the `latest` dist-tag.
- **Manual dispatch.** The workflow accepts a `channel` input. A manual `latest` dispatch is only valid from `main`; the version is read from the committed manifest, so publishing from another branch would ship an unreleased version. A manual `beta` dispatch recomputes the snapshots from the pending changeset plan.

Publication uses the OIDC `id-token: write` grant with `pnpm publish --provenance`; no long-lived npm token is stored. The workflow refuses to republish a version that already exists on the registry.

## Size budgets

Two budgets guard the package, and both are repository files updated in the same pull request as the change:

- `packages/schemas/.size-limit.json` holds one brotli budget per public entrypoint. `size-limit` rebundles and minifies each entrypoint with the `@size-limit/preset-small-lib` preset, and a budget overrun fails the build.
- `packages/schemas/size-baseline.json` holds the packed-byte, unpacked-byte and entry-count budgets for the packed tarball, with the declared `tolerancePercent`. `pnpm run check:schemas-package:size` enforces them, writes the CI summary and emits a machine-readable `schemas-size-report.json`. The build uploads that report as the `schemas-package-size-report` artifact with `if: always()`, so a failed check leaves it available for triage.

Deliberate growth updates the relevant budget file in the same pull request, with a changeset explaining it. Silent growth fails the pull request instead of landing.

## Build validation

Before a publication or a pull-request gate, the build goes through `.github/actions/build-schemas-package/action.yml`:

- `pnpm --filter @goat-it/schemas run typecheck`, then the tsdown build. `packages/schemas/tsdown.config.ts` bundles each entrypoint to ESM and emits `.d.mts` declarations and source maps; `exports` is regenerated from the entry object and the workflow asserts the committed manifest matches.
- `publint` and `attw` run at error level, so an invalid package layout or declaration resolution fails the build.
- `pnpm run check:schemas-package:size` enforces the budgets above and writes `schemas-size-report.json`; the action uploads it as the `schemas-package-size-report` artifact with `if: always()`, so a failed check can be triaged from the report.
- A consumer sandbox packs the tarball, installs it into a temporary project, imports every subpath, runs a TypeScript typecheck against the published declarations, and fails if any entrypoint is missing.
- `pnpm run check:schemas-package:changeset` builds the pull request base and the head, compares their packed tarballs and requires a changeset naming `@goat-it/schemas` when the pull request's own change alters the packed content; the `chore/release` pull request is exempt because its changesets were already consumed.
- `pnpm run check:schemas-package:tarball` compares the packed head with the last published `@goat-it/schemas@beta` tarball and reports differences as a warning; it does not fail the pull request on content.

## Release boundary and known limitations

- A `@goat-it/schemas` changeset merged with no new app release (`build`/`revert`-only history) is not lost: the Prepare Release job runs only when semantic-release computes a new app version, so the changeset waits for the next release preparation.
- The package is ESM-only: there is no CommonJS entrypoint, so a CommonJS consumer cannot load it.
- The package stays on `0.x` until a breaking change is published; a major changeset moves the version to `1.0.0`.
- The published artifact contains only the pure facade. It does not carry the NestJS DTO wrappers, the Mongoose schemas and repositories or any application use case; consumers that need runtime API behavior depend on the HTTP contract, not on this package.
- The changeset type records intent, and the tarball gate catches an unreleased artifact, but neither can detect a semantic breaking change that was mislabeled as a patch or minor. The reviewer owns that judgment.
- The registry comparison is report-only: a delayed or failed beta publication is visible as a warning in the build job but never fails a pull request.
- The consumer sandbox verifies imports and types against the packed tarball; it is not a behavioural canary for each consumer application.
