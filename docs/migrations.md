# Migrations

The versioned MongoDB migration procedure: the runner and layout, how to write and review a
migration, the local/acceptance and release paths, the CI test, the backup and rollback rules, the
index strategy and the migration log. Every claim cites a repository path that exists.

## Table of Contents

- [Audience](#audience)
- [Related guides](#related-guides)
- [Why versioned migrations](#why-versioned-migrations)
- [Tool and layout](#tool-and-layout)
- [Writing a migration](#writing-a-migration)
- [Commands and preview](#commands-and-preview)
- [Local and acceptance databases](#local-and-acceptance-databases)
- [Release path](#release-path)
- [Backup](#backup)
- [CI test](#ci-test)
- [Failure and rollback](#failure-and-rollback)
- [Index strategy](#index-strategy)
- [Required steps for every schema change](#required-steps-for-every-schema-change)
- [Migration log](#migration-log)
- [Topology and timeouts](#topology-and-timeouts)
- [Known gaps and out of scope](#known-gaps-and-out-of-scope)

## Audience

Contributors writing migrations, reviewers approving them, and maintainers running a release.

## Related guides

- [data-model.md](data-model.md) — collections, fields, indexes and the `migration_changelog` collection.
- [operations.md](operations.md#database-migrations-at-deploy) — the deploy-step contract owned by the private infrastructure repository.
- [ci-cd.md](ci-cd.md) — the CI jobs and the release workflow.
- [release.md](release.md) — the release checklist and the migration-log version update.
- [architecture.md](architecture.md) — file placement and the approved root `migrations/` directory.
- [i18n.md](i18n.md) — localized fields and the `applicableLocales` policy.

## Why versioned migrations

Schema evolution used to rely on hand-coordinated data steps, defaults and manual index drops. A required field added to an existing collection, a backfill or a superseded index had no versioned, repeatable record. The repository now ships a non-interactive runner, a migration changelog and a CI test, so every data or index change is a committed file with a tested `down`.

## Tool and layout

- **Runner:** [`migrate-mongo`](https://github.com/seppevs/migrate-mongo) `^14.0.7`, a production dependency so the same binary runs locally, in CI and inside the deployment image.
- **Driver:** `mongodb` `^7.9.1`, the direct dependency that satisfies `migrate-mongo`'s `^7` peer and deduplicates with the driver mongoose already uses.
- **Configuration:** `configs/migrations/migrate-mongo.config.js` (ESM `.js`). It reads `MONGODB_HOST`, `MONGODB_PORT` and `MONGODB_DATABASE`; it loads `env/.env.test` when `NODE_ENV=test` and `env/.env` otherwise when the file exists, without overriding existing environment variables. The defaults mirror the application (`0.0.0.0:27017`, database `goat-it`). A `.ts` config is intentionally not used because `migrate-mongo`'s loader is only safe with a `.js` config.
- **Migrations:** `migrations/<yyyyMMddHHmmss>-<slug>.ts`, applied in filename order.
- **Changelog:** `migration_changelog`, one document per applied file: `{ fileName, appliedAt, migrationBlock }`. It is infrastructure-only and has no Mongoose schema.
- **Scripts:** `pnpm run migrate:create`, `migrate:status`, `migrate:up`, `migrate:down`.
- **Deployment:** the API image copies `migrations/` and `configs/migrations/`; the one-shot deploy step runs the runner before the API is recreated.

## Writing a migration

- **TypeScript only, ESM.** Node 26 strips the types at runtime; no `tsx` runs in the production image. `configs/typescript/tsconfig.migrations.json` enforces `erasableSyntaxOnly`, so enums, namespaces, parameter properties and other non-erasable syntax are rejected.
- **Native driver only.** `up(database: Db)` and `down(database: Db)` receive the driver `Db`. Do not import Mongoose models or schemas: a migration is an immutable historical record and must not follow a later schema rename.
- **Named async functions.** Export `up` and `down`; every migration has a working `down`. A genuinely irreversible change must be redesigned (expand/contract) or handled as a manual, documented operation outside the runner.
- **Collection names are literals.** A migration records history; it must not follow a future constant rename.
- **Idempotent and resumable.** Filter out already-migrated documents (`{ field: { $exists: false } }`, `$set` only missing fields) so a partial failure can be re-run. There are no transactions on the single-node MongoDB; order the steps so a crash leaves a safe state.
- **Keep it short.** The deploy step is synchronous; a long backfill is a separate, documented manual step. Prefer batches.
- **Never edit or rename an applied file.** `useFileHash` is `false`; the runner identifies a migration by filename and never re-runs an applied file. The review rule is the guard.
- **Collection names and indexes:** use `createIndex`/`dropIndex` with the same key and name as the schema when the migration owns an index change. The index must be safe on a fresh database (a missing collection or index must not fail).

Example shape:

```ts
import type { Db } from "mongodb";

async function up(database: Db): Promise<void> {
  await database.collection("questions").updateMany(
    { isAdultContent: { $exists: false } },
    { $set: { isAdultContent: false } },
  );
}

async function down(database: Db): Promise<void> {
  await database.collection("questions").updateMany(
    { isAdultContent: false },
    { $unset: { isAdultContent: "" } },
  );
}

export { down, up };
```

## Commands and preview

```bash
pnpm run migrate:create -- "short description"
pnpm run migrate:status
pnpm run migrate:up
pnpm run migrate:down
```

`migrate:status` is the read-only preview: it lists applied and pending files and never writes. There is no operation-level dry-run; `status` plus the CI test is the documented rehearsal. `migrate:down` reverts only the last applied migration; `--block` reverts the last run. Use `down` only for the migration being reviewed, and only when its reverse was written and tested.

## Local and acceptance databases

- Local development uses the defaults or `env/.env`; run `pnpm run migrate:up` explicitly. The application startup does not run migrations.
- Acceptance uses `env/.env.test` (MongoDB on `27019`, database `goat-it-test`) when `NODE_ENV=test`. The migration test uses its own databases (`goat-it-migrations-test` and `goat-it-migrations-fixture`) and never touches `goat-it-test`.
- The config's env-file loading is a convenience; an explicitly exported variable always wins. Production injects `MONGODB_*` and does not ship `env/`.

## Release path

The host runtime is owned by the private `goat-it-infra` repository. Its deploy scripts apply pending migrations as a **one-shot step before the API is recreated**, through issue [#13](https://github.com/antoinezanardi/goat-it-infra/issues/13):

1. Take and verify a backup with `scripts/backup-mongodb.sh <environment>`.
2. Run `migrate-mongo status` then `migrate-mongo up` in a one-off container built from the target API image, on the same Compose network, with the `api` service environment.
3. Recreate the API only if the migration exits 0.
4. Probe `/health` and keep the previous image as the rollback target.

A failed migration stops the deploy and leaves the previous API running. Staging runs the same image and step against the preproduction database first; a broken migration fails preproduction before production. The app entrypoint does not run migrations: the image `CMD` remains `node dist/main.js`.

The exact command is:

```bash
docker compose run --rm --no-deps api sh -c \
  './node_modules/.bin/migrate-mongo status --file configs/migrations/migrate-mongo.config.js && \
   ./node_modules/.bin/migrate-mongo up --file configs/migrations/migrate-mongo.config.js'
```

## Backup

The one-shot step runs `scripts/backup-mongodb.sh <environment>` **before every migration**, not only destructive ones. The backup is a gzip archive under `/home/debian/backups/goat-it/<environment>` with the existing retention and optional off-site hook. If the backup fails, the deploy stops and the old API keeps serving.

`down` is not a backup substitute: it only reverts the last recorded migration and may be incomplete for a partially applied file. For destructive or incompatible changes, the restore is the real rollback; the restore script refuses to target the live `goat-it` database and the live restore remains a manual runbook step.

## CI test

`pnpm run test:migrations` runs inside `pnpm run test:acceptance` (gate 5) against the acceptance MongoDB on `27019`:

1. **Real migrations** on `goat-it-migrations-test`: seed the bad-URL document and both indexes; run `status`, `up`, assert the URL correction, the compound index present, the standalone index absent and three changelog rows; run `up` again and assert no change; run `down` three times and assert the typo, the standalone index and an empty changelog.
2. **Synthetic fixture** on `goat-it-migrations-fixture` via `--migrations-dir scripts/ci/migrations/fixtures`: seed `migration_smoke`; run `status`, `up`, `up` again, `down`; assert the idempotent backfill, the changelog and the reverse.

The fixture is permanent and never ships. The **amd64 image smoke** runs in the existing `docker-builds` job: it loads the image, starts the pinned `mongo:9.0.8` container, runs `status`/`up` against a disposable database and asserts the three changelog rows. It proves the production image contains the runner, the config and `migrations/` after `pnpm prune --prod`.

## Failure and rollback

- **The migration fails.** The one-shot step exits non-zero; the API is not recreated; the old API keeps serving. Fix the file (idempotent/resumable), release a new image and re-run. A partially applied file is not recorded; re-running re-executes it, so the idempotency rule is mandatory.
- **The migration succeeds but the new API is unhealthy.** The deploy fails and the previous tag remains recorded. Rolling the image back does not undo the data; the previous image must tolerate the migrated data (expand/contract). Otherwise restore the verified backup.
- **The migration is destructive.** Redesign it as expand/contract; take and verify the backup; record the compatibility window and the restore trigger. `down` only for the last recorded migration when its reverse is tested.
- **No automatic rollback.** The deployment job fails; `#1408` remains the automatic-rollback follow-up. The manual procedure is in [operations.md](operations.md#release-and-rollback).

## Index strategy

- **Ordinary new indexes** stay declared in the Mongoose schema; `autoIndex` builds a missing index at application startup.
- **Migrations** own data backfills, index drops/renames that `autoIndex` cannot perform, and large builds that must not run at startup. A migration that creates an index uses `createIndex` with the exact schema key and name.
- **Never duplicate every index in a migration.** The schema declaration is the source of truth; the migration is the versioned exception.
- The migration `20261205081839-drop-redundant-theme-id-index.ts` ensures the compound `{ themes.themeId: 1, status: 1 }` index exists and drops the superseded standalone `themes.themeId_1`; `down` recreates the standalone. Confirm with `db.questions.getIndexes()` after deploy.

## Required steps for every schema change

A schema change is not complete until all four steps exist and are recorded in the migration log:

1. **Data step** — a migration that transforms existing documents (safe backfill, two-release rename, or a no-op file with a reason).
2. **Compatibility step** — expand/contract: new fields optional or with a fallback; removed fields first optional and unread for a deprecation window. The previous image must tolerate the migrated data.
3. **Consumer step** — reader/mapper/DTO changes, the `@goat-it/schemas` patch/minor/major bump when a published shape changes, and any index change evaluated with `explain`.
4. **Release step** — the migration ships in the same image as the code that needs it; the PR description records the three steps; the migration-log row is complete.

Ordering is always data → compatibility → consumer.

## Migration log

One row per shipped migration. The migration change adds the row with the pull-request number — or the tracking issue number when the pull request does not exist yet — and `Shipped in: next release`; the release preparation replaces it with `v<version>` (see [release.md](release.md)).

| File | PR | Shipped in | Collections | Backfill | Compatibility window | Consumer / release step | Down | Backup |
|---|---|---|---|---|---|---|---|---|
| `20261205081836-baseline.ts` | #1412 | next release | none | none (`ping`) | n/a | none | tested (`ping`) | always |
| `20261205081838-fix-ttps-source-url.ts` | #1412 | next release | `questions` | one document: `ttps://…` → `https://…` | strict response DTO already requires `http(s)`; no consumer change | none | restores the typo | always |
| `20261205081839-drop-redundant-theme-id-index.ts` | #1412 | next release | `questions` | none | compound `themes.themeId_1_status_1` already built; no code reads the standalone | index build/storage | recreates `themes.themeId_1` | always |

The baseline is the first history row. A future migration replaces no row; it appends one.

## Topology and timeouts

- The migration process is driver-native, not a Mongoose connection: no `bufferCommands`, no `bufferTimeoutMS`, no command queue.
- `serverSelectionTimeoutMS`, `connectTimeoutMS` and `socketTimeoutMS` are `5000` ms. A release that cannot reach MongoDB stops in about five seconds; the migration is never applied late.
- MongoDB is a single node with no replica set, no retryable writes and no multi-document transactions. Migrations must not use `startSession`/`withTransaction`; re-run safety is the migration's responsibility.
- Exactly one migration process runs per environment. The lock is disabled (`lockTtl: 0`); the one-shot deploy step and the deploy lock provide the guarantee. Never run `migrate:up` from a second process during a deploy.

## Known gaps and out of scope

- **`$jsonSchema` validators** are tracked separately in [#1566](https://github.com/antoinezanardi/goat-it-api/issues/1566). #1412 ships the runner and procedure, not the collection validators.
- **French-only `applicableLocales`** — the preproduction clone has 114 French-only questions without `applicableLocales` and one with all six locales but only French content. They are a real locale-policy gap but are **not** addressed by #1412 and have no follow-up issue by maintainer decision. Do not claim they are fixed.
- **Automatic rollback** remains [#1408](https://github.com/antoinezanardi/goat-it-api/issues/1408); the deploy step is manual-forward/restore.

## GOAT audit decisions

Recorded GOAT audit decisions. /goat-audit, final-reviewer and plan-writer honor these entries until their revisit condition is met.
