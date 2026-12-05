# Migrations

Versioned MongoDB migrations, applied by `migrate-mongo` in filename order. Create one with
`pnpm run migrate:create -- "<short description>"`; never rename or edit an applied file. The
`migrate-mongo create` command copies `sample-migration.ts` as the typed template, and the runner
skips that file when discovering migrations.

The procedure, the release path and the rollback rules live in
[`docs/migrations.md`](../docs/migrations.md).
