# Changesets

This directory belongs to the pnpm workspace root.

Only `@goat-it/schemas` receives changesets. The private `goat-it-api` root application is excluded from Changesets versioning by `privatePackages.version: false` in `config.json`.

Add a changeset with `pnpm changeset` whenever a pull request changes the `@goat-it/schemas` tarball. The publish workflow turns pending changesets into beta versions on `develop`, and the release workflow consumes them for the stable version on `main`.
