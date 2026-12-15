# Migrations

The versioned MongoDB migration procedure: the runner and layout, how to write and review a
migration, the local/acceptance and release paths, the CI test, the backup and rollback rules and the
index strategy. Every claim cites a repository path that exists.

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
- [Topology and timeouts](#topology-and-timeouts)
- [Known gaps and out of scope](#known-gaps-and-out-of-scope)

## Audience

Contributors writing migrations, reviewers approving them, and maintainers running a release.

## Related guides

- [data-model.md](data-model.md) — collections, fields, indexes and the `migration_changelog` collection.
- [operations.md](operations.md#database-migrations-at-deploy) — the deploy-step contract owned by the [`goat-it-infra`](https://github.com/antoinezanardi/goat-it-infra) repository.
- [ci-cd.md](ci-cd.md) — the CI jobs and the release workflow.
- [release.md](release.md) — the release checklist.
- [architecture.md](architecture.md) — file placement and the approved root `migrations/` directory.
- [i18n.md](i18n.md) — localized fields and the `applicableLocales` policy.

## Why versioned migrations

Without versioned migrations, schema evolution relies on hand-coordinated data steps, defaults and manual index drops, and a required field added to an existing collection, a backfill or a superseded index has no versioned, repeatable record. The repository ships a non-interactive runner, a migration changelog and a CI test, so every data or index change is a committed file with a tested `down`.

## Tool and layout

- **Runner:** [`migrate-mongo`](https://github.com/seppevs/migrate-mongo), the version declared in `package.json` (`dependencies`). It is a production dependency so the same binary runs locally, in CI and inside the deployment image.
- **Driver:** `mongodb`, the direct dependency declared in `package.json` that satisfies migrate-mongo's peer and deduplicates with the driver mongoose already uses.
- **Configuration:** `configs/migrations/migrate-mongo.config.mjs` (ESM `.mjs`). The root `package.json` sets `"type": "module"`, so `.js` would already be ESM; `.mjs` makes it explicit. It reads `MONGODB_HOST`, `MONGODB_PORT`, `MONGODB_DATABASE`, `MONGODB_USERNAME` and `MONGODB_PASSWORD`; it loads `env/.env.test` when `NODE_ENV=test` and `env/.env` otherwise when the file exists, without overriding existing environment variables. The defaults mirror the application (`0.0.0.0:27017`, database `goat-it`, empty credentials); when both credentials are set it percent-encodes them and adds `authSource=<MONGODB_DATABASE>` to the URI, leaves the unauthenticated form when both are empty, and rejects a configuration with only one of them set. A `.ts` config is not used: migrate-mongo loads the config through Node's `require` (with an `import()` fallback only for ESM errors) and has no TypeScript integration, so a `.ts` config would rely on Node's type stripping for the tool's own bootstrap.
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
    { legacySourceUrl: { $exists: true }, sourceUrl: { $exists: false } },
    [{ $set: { sourceUrl: "$legacySourceUrl" } }],
  );
}

async function down(database: Db): Promise<void> {
  await database.collection("questions").updateMany(
    {
      sourceUrl: { $exists: true },
      legacySourceUrl: { $exists: true },
      $expr: { $eq: ["$sourceUrl", "$legacySourceUrl"] },
    },
    { $unset: { sourceUrl: "" } },
  );
}

export { down, up };
```

A backfill is reversible only when `down` can identify the documents `up` changed; this example copies a retained legacy field and unsets the copy only while it still equals the legacy value. A lossy normalization that overwrites the only copy is irreversible and needs expand/contract or a manual, documented restore.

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
- The config's env-file loading is a convenience; an explicitly exported variable always wins. Production injects `MONGODB_*`, including `MONGODB_USERNAME` and `MONGODB_PASSWORD` when the database requires authentication, and does not ship `env/`.

## Release path

The host runtime is owned by the [`goat-it-infra`](https://github.com/antoinezanardi/goat-it-infra) repository. Its deploy scripts apply pending migrations as a **one-shot step before the API is recreated**:

1. Take and verify a backup with `scripts/backup-mongodb.sh <environment>`.
2. Run `migrate-mongo status` then `migrate-mongo up` in a one-off container built from the target API image, on the same Compose network, with the `api` service environment.
3. Recreate the API only if the migration exits 0.
4. Probe `/health` and keep the previous image as the rollback target.

A failed migration stops the deploy and leaves the previous API running. Staging runs the same image and step against the preproduction database first; a broken migration fails preproduction before production. The app entrypoint does not run migrations: the image `CMD` remains `node dist/main.js`.

The exact command is:

```bash
docker compose run --rm --no-deps api sh -c \
  './node_modules/.bin/migrate-mongo status --file configs/migrations/migrate-mongo.config.mjs && \
   ./node_modules/.bin/migrate-mongo up --file configs/migrations/migrate-mongo.config.mjs'
```

## Backup

The one-shot step runs `scripts/backup-mongodb.sh <environment>` **before every migration**, not only destructive ones. The backup is a gzip archive under `/home/debian/backups/goat-it/<environment>` with the existing retention and optional off-site hook. If the backup fails, the deploy stops and the old API keeps serving.

`down` is not a backup substitute: it only reverts the last recorded migration and may be incomplete for a partially applied file. For destructive or incompatible changes, the restore is the real rollback; the restore script refuses to target the live `goat-it` database and the live restore remains a manual runbook step.

## CI test

`pnpm run test:migrations` runs inside `pnpm run test:acceptance` (gate 5) against the acceptance MongoDB on `27019`. It has three scenarios: the committed migrations on a disposable database (seed the pre-migration state, apply them, assert the post-state and one changelog row per real migration, run `up` again to prove the runner skips applied files, then run `down` once per applied migration), a pre-corrected document on a disposable database (seed a document that already holds the corrected source URL, apply the migrations, revert every migration and assert the URL is unchanged), and a permanent synthetic fixture on its own disposable database via `--migrations-dir` (apply it, delete its changelog row, run `up` again to prove replay, then run `down`). The fixture never ships. The amd64 image smoke runs in the `docker-builds` job: it loads the production image, starts the MongoDB image pinned in the acceptance compose file, runs `status`/`up` against a disposable database and asserts the changelog row count matches the real migrations. It proves the image contains the runner, the config and `migrations/` after `pnpm prune --prod`.

## Failure and rollback

- **The migration fails.** The one-shot step exits non-zero; the API is not recreated; the old API keeps serving. A file that failed in one environment but is already recorded in another must not be edited: the recorded environment will never re-run it. Repair the failed environment to the intended end state (or restore the backup), record the file as applied as a documented manual operation if the repair completes it, and ship any further correction as a new forward migration. If no environment has recorded the file yet, fix it (idempotent/resumable), release a new image and re-run.
- **The migration succeeds but the new API is unhealthy.** The deploy fails and the previous tag remains recorded. Rolling the image back does not undo the data; the previous image must tolerate the migrated data (expand/contract). Otherwise restore the verified backup.
- **The migration is destructive.** Redesign it as expand/contract; take and verify the backup; record the compatibility window and the restore trigger. `down` is only for the last recorded migration when its reverse is tested; it restores the values the migration changed. A migration that normalizes a value in place cannot distinguish a value it changed from one corrected before it ran, so production rollback is the verified restore and `down` is for the migration under review.
- **Automatic rollback is skipped when a migration was applied.** The deployment job fails and the new image stays in place, because the old image may not tolerate the migrated data (expand/contract). The infra audit records `rollback skipped reason=migrations-applied applied=N`; fix forward or restore the verified backup. When no migration was pending, the infra pipeline redeploys the previous digest-pinned image automatically.

## Index strategy

- **Ordinary new indexes** stay declared in the Mongoose schema; `autoIndex` builds a missing index at application startup.
- **Migrations** own data backfills, index drops/renames that `autoIndex` cannot perform, and large builds that must not run at startup. A migration that creates an index uses `createIndex` with the exact schema key and name.
- **Never duplicate every index in a migration.** The schema declaration is the source of truth; the migration is the versioned exception.
- A migration that replaces an index builds the replacement first, confirms it, then drops the superseded index; `down` recreates the superseded index. Confirm with `db.questions.getIndexes()` after deploy.

## Required steps for every schema change

A schema change is not complete until all four steps exist:

1. **Data step** — a migration that transforms existing documents (safe backfill, two-release rename, or a no-op file with a reason).
2. **Compatibility step** — expand/contract: new fields optional or with a fallback; removed fields first optional and unread for a deprecation window. The previous image must tolerate the migrated data and must keep writing any newly required field until cutover: the one-shot backfill runs while the previous image still serves, so a required field needs an earlier release that already writes it, a read fallback until a later backfill, or a write pause across the backfill and cutover. A required field added to an existing collection ships with a backfill (`$set` where the field is missing) or a safe default plus an aggregate read fallback: Mongoose defaults never apply to `aggregate()` results and are not applied to matched documents by `updateMany`. Tightening a response-validated field ships with a data migration that corrects stored values, because the strict response DTO answers 500 on a value that fails it.
3. **Consumer step** — reader/mapper/DTO changes, the `@goat-it/schemas` patch/minor/major bump when a published shape changes, and any index change evaluated with `explain`.
4. **Release step** — the migration ships in the same image as the code that needs it; the PR description records the three steps.

Ordering is always data → compatibility → consumer.

## Topology and timeouts

- The migration process is driver-native, not a Mongoose connection: no `bufferCommands`, no `bufferTimeoutMS`, no command queue.
- `serverSelectionTimeoutMS` and `connectTimeoutMS` are `5000` ms: a release that cannot reach MongoDB stops in about five seconds. `socketTimeoutMS` is left at the driver default (`0`, no idle timeout) so an index build or a backfill is not aborted client-side; the deploy job's own timeout bounds the step.
- MongoDB is a single node with no replica set, no retryable writes and no multi-document transactions. Migrations must not use `startSession`/`withTransaction`; re-run safety is the migration's responsibility.
- Exactly one migration process runs per environment. The lock is disabled (`lockTtl: 0`); the one-shot deploy step and the deploy lock provide the guarantee. Never run `migrate:up` from a second process during a deploy.

## Known gaps and out of scope

- **`$jsonSchema` validators** are not configured today.
- **Automatic rollback after a migration** is intentionally not attempted: the old image may not understand the new schema, so the deploy step is manual-forward/restore. The infra audit records the skip; without pending migrations, the pipeline rolls back automatically.

## GOAT audit decisions

Recorded GOAT audit decisions. /goat-audit, final-reviewer and plan-writer honor these entries until their revisit condition is met.
