# Repository scripts

Standalone repository tools invoked by `pnpm run`, Git hooks, workflows and composite actions. `docs/scripts.md` owns the command catalogue; this file owns the source layout.

## Table of Contents

- [Audience](#audience)
- [Related guides](#related-guides)
- [Layout](#layout)
- [Entry headers](#entry-headers)
- [Guards](#guards)

## Audience

Contributors and agents adding, moving or invoking repository scripts.

## Related guides

- [scripts.md](../docs/scripts.md) — every `pnpm run` script, grouped by purpose.
- [architecture.md](../docs/architecture.md) — file placement, naming and dependency direction.
- [ci-cd.md](../docs/ci-cd.md) — the hooks, workflows and composite actions that invoke the scripts.

## Layout

| Folder | Purpose |
|---|---|
| `checks/` | Pass/fail repository validators, including the script convention guard. |
| `ci/` | CI-only orchestration: dependency fixes, the migration harness, reports, schema publication and the central service deploy dispatch. |
| `git/` | Local Git and GitHub pull-request helpers. |
| `release/` | Release preparation, changelog generation and changeset application. |
| `tests/` | The acceptance-suite runner. |
| `perf/` | Capacity measurement harness; not a quality gate. |
| `deploy/` | Post-deploy health checks. |
| `setup/` | Post-install setup. |
| `shared/` | TypeScript helpers, constants and types shared by two or more scripts. |

Scripts run standalone and are not part of the application. A script MAY use **type-only** imports from `src/` through the path aliases or relative paths: they are erased at runtime and create no runtime dependency, while value imports from `src/` remain forbidden. A script-local mirror of a domain value is type-guarded against the source type, so a domain change fails the script typecheck instead of drifting silently.

No script file lives directly under `scripts/`. A script that owns supporting files lives in a unit folder named after its entry basename:

```text
checks/schemas/check-schemas-tarball/
├── check-schemas-tarball.ts
├── check-schemas-tarball.constants.ts
└── check-schemas-tarball.types.ts
```

Types and constants are never declared at the top level of a TypeScript entry. Script-local declarations live in `<entry>.types.ts` / `<entry>.constants.ts`; declarations used by two or more scripts live under `shared/`.

Harness fixtures stay under the consuming harness's `fixtures/` folder and are exempt from the entry conventions.

## Entry headers

Every shell and TypeScript entry starts with a `Description:` line.

```sh
#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# image-smoke.sh
#
# Description: Runs the production image migrations against a disposable MongoDB container.
#
# Usage: scripts/ci/migrations/image-smoke.sh
# -----------------------------------------------------------------------------
```

```ts
/**
 * Description: Enforces the repository script layout, description headers, TypeScript constants/types colocation and path references.
 *
 * Usage: `pnpm run check:scripts`
 */
```

Add `Usage`, arguments, environment variables and exit codes whenever the invocation is not obvious.

## Guards

- `pnpm run check:scripts` validates the layout, headers, TypeScript declarations and every `scripts/**` path referenced from `package.json`, workflows, composite actions, `.husky/*` and the `Dockerfile`.
- `pnpm run lint:shell` runs ShellCheck over every tracked shell script. It is a CI-only gate because ShellCheck is a system binary; install it locally with `brew install shellcheck` or use the binary bundled with your editor.
- `pnpm run lint` runs `check:scripts`; `.husky/pre-commit` runs it when `scripts/**` or `package.json` is staged.
