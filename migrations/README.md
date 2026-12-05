# Migrations

Versioned MongoDB migrations, applied by `migrate-mongo` in filename order. Create one with
`pnpm run migrate:create -- "<short description>"`; never rename or edit an applied file.

The procedure, the migration log, the release path and the rollback rules live in
[`docs/migrations.md`](../docs/migrations.md).
