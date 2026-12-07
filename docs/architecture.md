# Architecture and File-Placement Conventions

The canonical reference for where a repository file belongs, how it is named, what may depend on it and which companion files belong with it. It covers every first-party file class in `goat-it-api` (NestJS 12 + Fastify 5 + Mongoose + Zod, ESM, hexagonal architecture). The related guides own their detailed procedures; this guide owns architecture, placement, naming, dependency direction and enforcement.

## Table of Contents

- [Audience](#audience)
- [Related guides](#related-guides)
- [1. Purpose and vocabulary](#1-purpose-and-vocabulary)
- [2. Top-level map](#2-top-level-map)
- [3. Dependency rules](#3-dependency-rules)
- [4. Layer rules](#4-layer-rules)
- [5. Cross-context collaboration](#5-cross-context-collaboration)
- [6. Composition root and modules](#6-composition-root-and-modules)
- [7. DTOs, validation and errors](#7-dtos-validation-and-errors)
- [8. Naming and placement](#8-naming-and-placement)
- [9. Aliases and imports](#9-aliases-and-imports)
- [10. Tests](#10-tests)
- [11. Published package](#11-published-package)
- [12. Enforcement](#12-enforcement)
- [13. Accepted exceptions](#13-accepted-exceptions)
- [14. Framework references](#14-framework-references)
- [15. Agent and workflow compliance](#15-agent-and-workflow-compliance)
- [GOAT audit decisions](#goat-audit-decisions)

## Audience

Contributors, reviewers and agents.

## Related guides

- [ci-cd.md](ci-cd.md) — branching, commits, hooks, pull requests, CI and deployment.
- [release.md](release.md) — maintainer release checklist.
- [scripts.md](scripts.md) — every `pnpm run` script, grouped by purpose.
- [scripts/README.md](../scripts/README.md) — script source layout, entry headers and guards.
- [migrations.md](migrations.md) — versioned MongoDB migrations and release path.
- [jsdoc.md](jsdoc.md) — JSDoc scope and concise-TSDoc style.
- [unit-tests.md](unit-tests.md) — Vitest unit-test conventions per file type.
- [acceptance-tests.md](acceptance-tests.md) — Cucumber, fixtures, payloads and step definitions.
- [faketories.md](faketories.md) — shared test-data factories.
- [mocks.md](mocks.md) — typed unit-test mock factories.
- [bruno.md](bruno.md) — Bruno API collection.
- [schemas-package.md](schemas-package.md) — `@goat-it/schemas` versioning, channels and size budgets.
- [packages/schemas/README.md](../packages/schemas/README.md) — `@goat-it/schemas` entrypoints and usage.

## 1. Purpose and vocabulary

Apply this guide before creating, editing, moving or deleting a first-party file. If a rule and a plan disagree, stop and surface the mismatch instead of inventing a rule.

Normative keywords: **MUST**, **MUST NOT**, **SHOULD**, **MAY**.

Agents MUST read this guide before creating, editing, moving or deleting a repository file. Plans name exact paths and companions; implementers stop and surface a mismatch instead of inventing a rule; reviewers check placement, companions, aliases, layer dependencies and module registration.

This guide describes the **target** architecture. Any accepted exception is listed in §13. Do not copy a pre-existing violation as a precedent.

| Term                    | Meaning                                                                                                                                 |
|-------------------------|-----------------------------------------------------------------------------------------------------------------------------------------|
| **Area**                | One of `src/app`, `src/contexts`, `src/infrastructure`, `src/shared`, `packages/schemas`, `tests`, `configs`, `scripts`, `migrations`.                |
| **Bounded context**     | A business boundary under `src/contexts/<context>/`, with `domain`, `application`, `infrastructure` and an optional `contracts` facade. |
| **Layer**               | `domain`, `application` or `infrastructure` inside a context, or the matching `shared` layer.                                           |
| **Port**                | A domain interface and its symbol token under `domain/repositories/`.                                                                   |
| **Adapter**             | An infrastructure implementation of a port.                                                                                             |
| **Repository contract** | A domain type describing input to a repository port, in `domain/repositories/<aggregate>.repository-contracts.types.ts`.                |
| **Published contract**  | A pure cross-context type, DTO shape, mapper, validator or persistence constant, in `contracts/`.                                       |
| **Helper-local type**   | A type used by a single implementation file, colocated as `<source-basename>.types.ts`.                                                 |
| **Unit folder**         | A folder named after one spec-bearing unit, holding its source, spec, `<unit>.*.types.ts` and local `constants/`.                       |
| **Command**             | An application-layer message consumed by a use case.                                                                                    |
| **Entity**              | A domain type alias with identity, modelled in `domain/types/<aggregate>.entities.ts`.                                                  |
| **Value object**        | A behaviour-bearing immutable concept. Simple unions stay type aliases.                                                                 |
| **DTO shape**           | A pure Zod schema and its inferred type, in `application/dto/`.                                                                         |
| **DTO wrapper**         | A `createZodDto` class used by NestJS, in `infrastructure/http/dto/`.                                                                   |
| **Published surface**   | The explicit set of use cases, domain types/constants/rules/errors and `contracts/` a context exposes to other contexts.                |
| **Shared kernel**       | The layered, context-free `src/shared` area.                                                                                            |
| **Composition root**    | `src/main.ts`, the only file that imports `AppModule`.                                                                                  |
| **Persistence module**  | A module that owns a context's schema, repository and token.                                                                            |
| **Usage module**        | A module that exports a published use case another context consumes.                                                                    |

## 2. Top-level map

### 2.1 Top-level tree and responsibilities

```text
src/
  main.ts                         # process entrypoint and composition root
  app/                            # application shell (root controller, metadata, logger)
  contexts/
    <context>/
      domain/                     # pure business types, rules, errors, repository ports
        types/                    # entities, value objects, aggregate types
        repositories/             # ports, tokens, repository contracts
      application/                # commands, use cases, DTO shapes, mappers, helpers
      infrastructure/             # HTTP controllers, DTO wrappers, Mongoose adapters, persistence/<context>-persistence.module.ts
      contracts/                  # optional published DTO shapes, mappers, validators, persistence contracts
        persistence/              # published constants, types and mappers
      <context>.module.ts         # NestJS feature wiring
      <context>-usage.module.ts   # optional published use case wiring
  infrastructure/
    api/{auth,config,health,observability,server}/
    database/
  shared/
    domain/
    application/
    infrastructure/
    types/
packages/schemas/                 # publishable facade re-exporting pure DTO shapes and faketories
configs/                          # lint, test, build, release and tool configuration
scripts/                          # standalone repository tools (type-only imports from src/ allowed)
  checks/                         # pass/fail repository validators
  ci/                             # CI-only orchestration and reports
  git/                            # Git and GitHub pull-request helpers
  release/                        # release preparation and changeset application
  tests/                          # acceptance-suite runner
  perf/                           # capacity measurement harness
  deploy/                         # post-deploy checks
  setup/                          # post-install setup
  shared/                         # TypeScript helpers, constants and types shared by scripts
migrations/                       # versioned MongoDB migrations applied at deploy
tests/{unit,shared,acceptance,mutation}/
docs/                             # maintained documentation
env/                              # environment files
docker/                           # acceptance-test and capacity-test containers
.changeset/                       # Changesets release metadata for the workspace
.github/                          # contribution docs, templates and workflows
.opencode/                        # OpenCode agents and commands
.agents/                          # agent skills
.husky/                           # git hooks (commit-msg, pre-commit)
.run/                             # JetBrains IDE run configurations
```

| Area                                    | Responsibility                                                                                                                             |
|-----------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------|
| `src/contexts/<context>/domain`         | Pure business types, rules, errors, repository ports and repository contracts. No framework, I/O, randomness or Zod.                       |
| `src/contexts/<context>/application`    | Commands, use cases, DTO shapes, mappers, helpers. No `@nestjs/*`, Mongoose, Fastify or `nestjs-zod`.                                      |
| `src/contexts/<context>/infrastructure` | HTTP controllers, DTO wrappers, Mongoose schemas/repositories, persistence mappers and pipelines.                                          |
| `src/contexts/<context>/contracts`      | Published cross-context DTO shapes, pure mappers, validators and persistence contracts (constants, types, mappers). A facade, not a layer. |
| `src/shared`                            | Shared kernel with layer subfolders plus type-only `types`.                                                                                |
| `src/app`                               | Application shell and composition root. Owns no business logic; wires cross-context concerns such as the global HTTP exception filter.     |
| `src/infrastructure`                    | Cross-cutting adapters: auth, config, health, server bootstrap, database.                                                                  |
| `packages/schemas`                      | Publishable facade over pure contracts and faketories.                                                                                     |
| `tests`                                 | Unit, shared utilities, acceptance and mutation state.                                                                                     |
| `configs`, `scripts`                    | Standalone tooling. `configs/` is self-contained; `scripts/` runs standalone and may use type-only imports from `src/` (erased at runtime), while value imports from `src/` stay forbidden. `scripts/` is split into purpose folders (`checks/`, `ci/`, `git/`, `release/`, `tests/`, `deploy/`, `setup/`, `shared/`), and `scripts/ci/` holds CI-only helpers invoked by workflows and composite actions. |

Context and domain directory names are **singular** (`question-theme/`, not `question-themes/`). Do not invent a new top-level folder or a `misc` bucket; propose the boundary through an approved design.

### 2.2 Placement decision tree

Apply the first matching rule:

1. **Framework entrypoint?** `src/main.ts`, `src/infrastructure/api/server/server.ts`, `<context>.module.ts` or `<context>-usage.module.ts`. Keep entrypoints thin; testable behaviour belongs to an owned unit.
2. **Business behaviour?** `src/contexts/<context>/`, then pick the layer: domain, application or infrastructure. Pick the context that owns the aggregate, not the layer that consumes it.
3. **Cross-context published contract?** `<context>/contracts/` when another context actually consumes it.
4. **Cross-cutting infrastructure plumbing?** `src/infrastructure/api/**` or `src/infrastructure/database/**`.
5. **Reusable, context-free building block?** `src/shared/**`, following the shared-kernel layer rules and the two-context promotion rule.
6. **Application shell?** `src/app/**` — root controller, app metadata, logger, shell service, global HTTP exception filter.
7. **Test or test infrastructure?** Colocated `*.spec.ts`; shared faketories, mocks and helpers under `tests/`.
8. **Tooling, configuration or documentation?** `configs/`, `scripts/<purpose>/` (standalone tools) or `scripts/ci/` (CI-only helpers invoked by workflows), `docs/`, `migrations/`, `env/`, `docker/`, `.changeset/`, `.github/`, `.husky/`, `.opencode/`, `.agents/` or `.run/`.
9. **Nothing fits?** Stop and propose the new boundary through an approved design. Do not invent a new top-level folder or a `misc` bucket.

### 2.3 Repository file classes

| Location                                 | Responsibility                                                                                                                                                                                                         |
|------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `configs/`                               | ESLint, Vitest, Stryker, Cucumber, k6, SWC, TypeScript, Nest, Node, lint-staged, commitlint, semantic-release, Bruno, branch-name and `migrate-mongo` configuration (the Oxlint config lives at the repository root, `oxlint.config.jsonc`; semantic-release discovers the repository config through the root `release.config.ts`) |
| `scripts/`                               | Standalone scripts split by purpose: `checks/` (validators), `ci/` (CI-only orchestration), `git/` (branch/PR helpers), `release/` (release preparation), `tests/` (acceptance runner), `perf/` (capacity measurement), `deploy/`, `setup/` and `shared/` (TypeScript helpers, constants and types). A multi-file script lives in a unit folder named after its entry basename with `<entry>.constants.ts` / `<entry>.types.ts`; no script file sits at the `scripts/` root. See `scripts/README.md`. |
| `scripts/ci/`                            | CI-only helper scripts (bash or TypeScript) invoked by workflows and composite actions, including the dependency security fix, the migration test harness, the image smoke, the report transformers and the schema publish resolver; a `run:` block longer than 15 lines or embedding a heredoc/multi-line embedded program delegates to them; smaller inline orchestration stays in the workflow  |
| `migrations/`                            | Versioned, immutable MongoDB migrations (`<timestamp>-<slug>.ts`), run by `migrate-mongo` at deploy and never imported by application code, plus the typed `sample-migration.ts` template that `migrate-mongo create` copies (the runner skips it).                                                                               |
| `docs/`                                  | Maintained documentation, including this guide and the local (git-ignored) agent workflow artifacts under `docs/superpowers/`                                                                                          |
| `configs/bruno/`                         | Bruno API collection (`configs/bruno/Goat It/`)                                                                                                                                                                        |
| `env/`                                   | `.env.example` and `.env.test` (tracked); other `.env*` files are local-only and git-ignored |
| `docker/`                                | Acceptance-test and capacity-test Docker Compose configurations                                                                                                                                                        |
| `.changeset/`                            | Changesets release metadata and pending changesets for the workspace; only `@goat-it/schemas` is versioned                                                                                                              |
| `Dockerfile`, `.dockerignore`            | Production image build                                                                                                                                                                                                 |
| `.github/`                               | Contribution docs, PR template, Copilot instructions, Renovate config and workflows                                                                                                                                    |
| `.opencode/`                             | OpenCode agents and slash commands                                                                                                                                                                                     |
| `.agents/`                               | Agent skills                                                                                                                                                                                                           |
| `.husky/`                                | Git hooks (`commit-msg`, `pre-commit`) that run the commit-time checks described in [ci-cd.md](ci-cd.md)                                                                                                              |
| `.run/`                                  | Shared JetBrains IDE run configurations that wrap the `pnpm run` scripts documented in [scripts.md](scripts.md)                                                                                                        |
| `packages/schemas/`                      | Publishable `@goat-it/schemas` facade re-exporting pure DTO shapes and faketories                                                                                                                                      |
| `public/`                                | Static assets served by the app                                                                                                                                                                                        |
| `tests/mutation/`                        | Committed Stryker incremental state; coverage output is generated                                                                                                                                                      |
| `dist/`, coverage and report directories | Generated output only; never hand-edited as source                                                                                                                                                                     |

## 3. Dependency rules

### 3.1 Target graph

```text
context domain      <- context application <- context infrastructure
shared/domain       <- shared/application  <- shared/infrastructure
src/app             -> contexts, shared, src/infrastructure
src/infrastructure  -> shared
other contexts      -> provider/contracts + published use cases + published domain types/constants/rules/errors
tests               -> src (through aliases)
configs/            -> standalone
scripts/            -> standalone at runtime; type-only -> src
```

### 3.2 Allowed imports

| From                    | May import                                                                                                                                                                                                                                            |
|-------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| context domain          | own domain, another context's **published domain types/constants/pure rules/errors**, `shared/domain`, `shared/types`                                                                                                          |
| context application     | own domain, own application, own `contracts/`, another context's **published use cases and published surface**, `shared/domain`, `shared/application`, `shared/types`, `zod`                                                   |
| context infrastructure  | own domain/application/infrastructure, own `contracts/`, another context's **published contracts and domain types** (never its application use cases or infrastructure), all shared layers, framework packages, cross-cutting `@src/infrastructure/*` |
| `contracts/`            | own domain, `shared/domain`, `shared/application` (pure), `zod`. Never own application or infrastructure.                                                                                                                                             |
| `shared/domain`         | `shared/domain`, `shared/types`                                                                                                                                                                                                |
| `shared/application`    | `shared/domain`, `shared/application`, `shared/types`, `zod`                                                                                                                                                                   |
| `shared/infrastructure` | all shared layers, framework packages, plus the documented localization `AppConfigService` exception in §13                                                                                                                                           |
| `src/app`               | contexts, all shared layers, `src/infrastructure`                                                                                                                                                                                                     |
| `src/infrastructure`    | all shared layers, framework packages                                                                                                                                                                                                                 |
| `tests`                 | `src` through aliases                                                                                                                                                                                                                                 |
| `packages/schemas`      | pure DTO shapes (application or contracts), constants, value objects, pure helpers and faketories from `tests/shared/utils/faketories`                                                                                                                |
| `scripts/`              | own files, `node:*`, external packages, and **type-only** imports from `src/` through the aliases or relative paths (erased at runtime, no runtime edge)                                                                                                                |

Type-only imports from `src/` create no runtime edge because they are erased at compilation; value imports from `src/` remain forbidden in `scripts/`.

`shared/types` is type-only and usable by any layer.

Published domain types are **read-only snapshots**. A context MUST NOT mutate or persist another context's entity. If it needs only a subset, define a local read model and map the published type into it. Do not import the full entity by default.

### 3.3 Forbidden imports

- context domain → application, infrastructure, `contracts/`, `shared/application`, `shared/infrastructure`, `@nestjs/*`, `mongoose`, `fastify`, `nestjs-zod`, `node:*`;
- context application → infrastructure, `@nestjs/*`, `mongoose`, `fastify`, `nestjs-zod`;
- context `contracts/` → own or another context's application/infrastructure, `shared/infrastructure`;
- shared → contexts, `src/app`;
- `src/infrastructure` → contexts, `src/app`;
- `scripts/` → `src/` value imports (type-only imports are allowed and erased at runtime);
- production `src` → `tests`;
- another context's infrastructure, internal mappers, internal DTOs or Mongoose schemas;
- relative `./` / `../` imports in `src/`, `tests/` and `packages/schemas/src/`;
- default exports, barrel files or re-export-only files, except `packages/schemas` entrypoints.

### 3.4 Domain purity

Domain code MUST be pure and deterministic. It MUST NOT use `node:fs`, `node:crypto`, `process.cwd()`, clock, network or environment access. I/O and randomness belong to infrastructure. A domain operation that needs either receives a port or a pure function parameter.

## 4. Layer rules

### 4.1 Domain (`src/contexts/<context>/domain/`)

| Directory       | Contents                                                                                                                                                           |
|-----------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `types/`        | `<aggregate>.entities.ts`, `<aggregate>.value-objects.ts`, `<aggregate>.types.ts` (filters, sort fields, stats)                                                    |
| `constants/`    | `<aggregate>.constants.ts` — exported `UPPER_CASE` constants                                                                                                       |
| `rules/`        | `<aggregate>.rules.ts` — predicates, policies and pure helpers                                                                                                     |
| `errors/`       | One subdirectory per error: `<error-name>/<error-name>.error.ts`                                                                                                   |
| `repositories/` | `<aggregate>.repository.types.ts` (port), `<aggregate>.repository.constants.ts` (symbol token), `<aggregate>.repository-contracts.types.ts` (repository contracts) |

- Entities are **type aliases**, not classes. Invariants live in `ensure*` policies.
- Repository contracts live next to the port in `domain/repositories/<aggregate>.repository-contracts.types.ts`.
- Value objects: use `domain/types/<aggregate>.value-objects.ts` for simple unions and structural types. Promote to `domain/value-objects/<vo>/` only when the concept owns invariants, parsing, behaviour, multiple representations, or is shared across contexts.
- Do not mix class-based entities with type-alias entities.
- Repository ports return domain entities or domain stats, never Mongoose documents or DTOs.
- Domain MUST NOT import Zod. Validation happens at the boundary; domain policies enforce invariants.

```ts
function isQuestionThemeArchived(status: QuestionThemeStatus): boolean {
  return status === "archived";
}

function ensureQuestionThemeIsNotArchivedForCreation(theme: QuestionTheme): void {
  if (isQuestionThemeArchived(theme.status)) {
    throw new QuestionThemeArchivedError(theme.id);
  }
}
```

### 4.2 Application (`src/contexts/<context>/application/`)

| Directory        | Contents                                                                                                                                                                                   |
|------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `commands/`      | `<aggregate>.commands.ts` — use-case input messages                                                                                                                                        |
| `use-cases/`     | `<verb>-<aggregate>/<verb>-<aggregate>.use-case.ts` at the folder root, or `<feature-group>/<verb>-<aggregate>/…`; secondary artifacts in `constants/`, `types/` and `helpers/` subfolders |
| `dto/<feature>/` | `<feature>.dto.shape.ts` (pure Zod schema + inferred type)                                                                                                                                 |
| `dto/zod/`       | Context-internal preprocessors, refinements and validators                                                                                                                                 |
| `mappers/`       | Pure functions; aggregate mapper at the root, sub-mappers in `<unit>/<unit>.mappers.ts`                                                                                                    |
| `helpers/`       | Pure application helpers: `<unit>.helpers.ts` when alone, `<unit>/<unit>.helpers.ts` from the second unit                                                                                  |

- Use-case folders contain only the use case and its spec at the root. Constants, types and helpers go in the kind subfolders beside it.
- A class file contains only its class. No module-level constants, types or helpers in a class file; place them in the nearest `constants/`, `types/` or `helpers/` folder.
- Use cases are plain classes. They MUST NOT import `@nestjs/*`, Mongoose, Fastify or `nestjs-zod`.
- Use cases may depend on domain ports, domain rules/constants/errors, own application mappers/collaborators, repository contracts, published contracts and published use cases. They MUST NOT depend on infrastructure or frameworks.
- DTO shapes are pure Zod. Wrappers live in infrastructure.
- Mappers are pure and deterministic. They map DTOs to commands/repository contracts and entities to response shapes.
- Commands are application messages; they MUST NOT leak into domain rules.

### 4.3 Infrastructure (`src/contexts/<context>/infrastructure/`)

| Directory                                              | Contents                                                                                                                                                                                                              |
|--------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `http/controllers/<audience>-<aggregate>/`             | `<audience>-<aggregate>.controller.ts` — thin, decorated, maps DTOs to commands and entities to response shapes; may contain `constants/`, `types/` and one helper unit (`helpers/<unit>/` from the second)             |
| `http/dto/<feature>/`                                  | `<feature>.dto.ts` — NestJS wrapper around an application or published-contract DTO shape                                                                                                                             |
| `persistence/mongoose/schemas/`                        | `<aggregate>.mongoose.schema.ts`; nested sub-schemas under `schemas/<name>/<name>.mongoose.schema.ts`. The compiled `<AGGREGATE>_MONGOOSE_SCHEMA` constant beside the class is the only class-file constant exception |
| `persistence/mongoose/repository/`                     | `<aggregate>.mongoose.repository.ts` implementing the domain port; may contain `types/` and one helper unit (`helpers/<unit>/` from the second)                                                                       |
| `persistence/mongoose/repository/pipelines/`           | Root pipeline and grouped pipelines under `pipelines/<feature>/<unit>.mongoose.repository.pipeline.ts`                                                                                                                |
| `persistence/mongoose/repository/helpers/`             | Repository-private Mongoose helpers; one unit flat (`<unit>.mongoose.helpers.ts` / `<unit>.helpers.ts`), each in `<unit>/` from the second unit                                                                        |
| `persistence/mongoose/repository/types/`               | Repository-private type aliases                                                                                                                                                                                       |
| `persistence/mongoose/mappers/`                        | `<aggregate>.mongoose.mappers.ts` (document ↔ entity)                                                                                                                                                                 |
| `persistence/mongoose/constants/`, `types/`, `errors/` | Persistence-private constants, types and infrastructure errors                                                                                                                                                        |
| `persistence/<context>-persistence.module.ts`          | Schema, repository and token wiring; exports the token                                                                                                                                                                |

- Use plural `schemas/` everywhere.
- Pipeline groups use the feature name without a redundant `-pipeline` suffix (`question-stats/`, `question-theme-stats/`, `question-theme-assignment/`). File names always end `.mongoose.repository.pipeline.ts`.
- Controllers MUST NOT import another context's internals.
- Infrastructure MUST NOT import `@app/*` or another context's application use cases.

### 4.4 Contracts (`src/contexts/<context>/contracts/`)

`contracts/` exists only when a context publishes something another context consumes.

| Directory                                | Contents                                                                                                                                                                                                                                                                               |
|------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `contracts/dto/<feature>/`               | Published DTO shapes                                                                                                                                                                                                                                                                   |
| `contracts/dto/<feature>.dto.mappers.ts` | Pure mappers for published shapes                                                                                                                                                                                                                                                      |
| `contracts/dto/zod/validators/<kind>/`   | Validators owned by a published shape                                                                                                                                                                                                                                                  |
| `contracts/persistence/`                 | Published persistence contracts: collection names and published field names/status values in `<concept>.persistence.contracts.constants.ts`, structural shapes in `<concept>.persistence.contracts.types.ts`, pure persistence-to-domain mappers in `<concept>.persistence.mappers.ts` |

- `contracts/` is a facade, not a layer. It may import own domain, `shared/domain`, `shared/application` (pure) and `zod`. It MUST NOT import own application or infrastructure.
- `contracts/` holds **published contracts**. Repository contracts stay in `domain/repositories/<aggregate>.repository-contracts.types.ts`; do not mix the two.
- The owning context's application and infrastructure MAY import its own `contracts/`.
- Another context MAY import only the published surface. It MUST NOT import the provider's infrastructure, internal mappers, internal DTOs or non-published application code.
- Do not add to the published surface without a consumer and a lint allowlist update.

### 4.5 Shared (`src/shared/`)

- `domain/`: `constants/`, `rules/`, `types/`, `value-objects/`.
- `types/`: generic type-only utilities (`enum.types.ts`, `tuple.types.ts`) usable by any layer.
- `application/`: `dto/zod/` (preprocessors, refinements, validators), `mappers/` (find-all, localization, sort), `helpers/` (stats).
- `infrastructure/http/`: constants, decorators, dto, errors, middlewares, pipes, types.
- `infrastructure/helpers/`: framework-agnostic reusable helpers (type-only framework imports are allowed), such as `response-headers/` for the no-store/`Vary` header merge.
- `infrastructure/persistence/mongoose/`: constants, helpers, schemas, types.
- `infrastructure/nest/helpers/`: NestJS provider helpers such as `createUseCaseProvider`.

Rules:

- Layered shared kernel: `shared/domain` ← `shared/application` ← `shared/infrastructure`.
- `shared` MUST NOT import a context or `src/app`.
- Promotion rule: code moves to `src/shared` only when it is used by at least two contexts, or is framework-wide by nature. Otherwise it stays owner-private.
- Pure Zod preprocessors, refinements and validators live under `shared/application/dto/zod/`.
- I/O and framework helpers live under `shared/infrastructure/`.
- **Accepted exception:** the localization middleware under `shared/infrastructure/http/middlewares/` imports `AppConfigService` from `src/infrastructure` because the repository has a single infrastructure area. This is recorded in §13; do not add new `shared → src/infrastructure` edges. If a second infrastructure area appears, move the middleware or introduce a narrow shared-owned config token.

### 4.6 Application shell and cross-cutting infrastructure

- `src/app/`: root controller, app metadata DTO, global HTTP exception filter, logger helpers, shell service, `app.module.ts`.
- `src/infrastructure/api/auth/`: API-key guards, auth decorators, auth errors and helpers.
- `src/infrastructure/api/config/`: environment schema, config module, validated-environment helper, validators and services.
- `src/infrastructure/api/health/`: health controller, DTOs, mappers and service.
- `src/infrastructure/api/observability/sentry/`: error tracking. `constants/sentry.constants.ts` owns the redaction placeholder, the four event tag keys and their allow-list, the integration names and the shutdown bound; `helpers/sentry/sentry.helpers.types.ts` derives the event, frame, integration and error-context types from the SDK's own option types; `helpers/sentry-sdk/sentry-sdk.helpers.ts` is the only file that imports the SDK's lifecycle calls (`init`, `captureException`, `close`); `helpers/sentry/sentry.helpers.ts` builds the allow-listed SDK options and integrations, rebuilds an event from an allow-list, captures one redacted event and initializes the tracker once. There is no Nest provider and no module file: `bootstrap()` calls `initializeSentry()` before the Fastify adapter is created, and `GlobalExceptionFilter` calls `captureServerError()` from its generic-500 branch only.
- `src/infrastructure/api/server/`: Fastify bootstrap (`fastify/` holds the adapter factory, its bound constants, its error-response/response-writer/response-deadline helpers and its Fastify option types; `constants/` holds the NestJS bootstrap options), CORS, Swagger, `security-headers/` (the NestJS security options, the root `Permissions-Policy` request hook and the `OPTIONS` fallback), `cache/` (the root response-cache `onSend` hook) and `throttler/` (the global `APP_GUARD` throttler module, its guard under `providers/guards/<name>/`, its options helper under `helpers/` and its tier/error constants under `constants/`). `request-id/` owns the server-generated request identifier: `helpers/request-id.helpers.ts` holds the UUID v4 generator, the root `onRequest`/`onSend` header hooks and their registration, and `constants/request-id.constants.ts` holds the `X-Request-Id` header name and UUID pattern.
- `src/infrastructure/api/server/throttler/` owns rate limiting end to end: `throttler.module.ts` (`ApiThrottlerModule`) imports `ThrottlerModule.forRootAsync(...)` configured from `AppConfigService.throttlerConfig` and registers `ApiThrottlerGuard` with `APP_GUARD`; the guard owns the API-wide key, the retry-header normalization and the curated 429 exception, and the counters stay in the library's in-process store. `AppModule` imports the module like any other cross-cutting module; no context, persistence artefact or shared-kernel file is involved, and the module imports no `@app/*` or context module.
- `src/infrastructure/database/`: Mongoose connection module and service.

`src/app` wires every context and cross-cutting module. It is the only area allowed to compose context domain errors into cross-context HTTP responses: `GlobalExceptionFilter` lives in `src/app/filters/global-exception/` and is registered with `APP_FILTER`. `src/infrastructure` imports `@shared/*` only, and `server.ts` receives the application module as a parameter.

## 5. Cross-context collaboration

### 5.1 Published surface

A context publishes only what another context actually consumes. Do not publish speculatively.

A context MAY publish:

- exported application use cases;
- published domain types, constants, pure rules and errors (read-only snapshots);
- a `contracts/` folder with DTO shapes/mappers/validators and persistence contracts.

Rules:

- Published use cases MUST accept and return primitives, published domain types or published contract types. They MUST NOT expose commands or internal types.
- The use case class is the stable token. Changes to its public method signature are breaking for consumers.
- Published domain types are read-only. A consumer MUST NOT mutate them or persist them directly. Prefer a local read model when only a subset is needed.
- Another context MUST import only the published surface. It MUST NOT import the provider's infrastructure, internal mappers, internal DTOs, Mongoose schemas or non-published application code.
- Every new published item updates the per-layer allowlist and the lint zones in the same PR.

### 5.2 The question / question-theme partnership

This table is the **published surface register** and the allowlist is **per consumer layer**, not a context-wide grant:

| Consumer                             | May import from the provider                                                                                                                                         |
|--------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `question/domain`                    | theme `domain/types`, `domain/constants`, `domain/rules`, `domain/errors` (read-only published domain)                                                               |
| `question/application`               | the above, plus theme `application/use-cases/find-question-theme-by-id/**`, `application/use-cases/get-question-themes-by-ids-or-throw/**`, and theme `contracts/**` |
| `question/infrastructure`            | theme `contracts/**` (DTO and persistence) and published theme domain types; **not** theme application use cases                                                     |
| `question/<context>.module.ts`       | `question-theme.module.ts` and the two published theme use-case class tokens it injects                                                                              |
| `question-theme/domain`              | nothing from `question`                                                                                                                                              |
| `question-theme/application`         | `question/application/use-cases/count-live-questions-by-theme-id/**`                                                                                                 |
| `question-theme/infrastructure`      | `question/contracts/persistence/**`                                                                                                                                  |
| `question-theme/<context>.module.ts` | `question-usage.module.ts` and the published count use-case class token it injects                                                                                   |

A module that wires a use case with `createUseCaseProvider` MUST import the published use-case class to use it as the `inject` token. That is wiring, not an application dependency; the application layer still imports only the published use case it calls.

Prefer pure published predicates/helpers. Do not call another context's `ensure*` policies: they throw provider errors and make the consumer depend on provider error semantics.

Exact published paths:

```text
question-theme publishes:
  src/contexts/question-theme/domain/types/question-theme.entities.ts
  src/contexts/question-theme/domain/types/question-theme.value-objects.ts
  src/contexts/question-theme/domain/constants/question-theme.constants.ts
  src/contexts/question-theme/domain/rules/question-theme.rules.ts
  src/contexts/question-theme/domain/errors/question-theme-not-found/**
  src/contexts/question-theme/application/use-cases/find-question-theme-by-id/**
  src/contexts/question-theme/application/use-cases/get-question-themes-by-ids-or-throw/**
  src/contexts/question-theme/contracts/**
  src/contexts/question-theme/contracts/persistence/question-theme.persistence.contracts.constants.ts
  src/contexts/question-theme/contracts/persistence/question-theme.persistence.contracts.types.ts

question publishes:
  src/contexts/question/application/use-cases/count-live-questions-by-theme-id/**
  src/contexts/question/contracts/persistence/question.persistence.contracts.constants.ts
```

`QUESTION_STATUS_ACTIVE` is published by the question persistence contract as a re-export of the question domain constant.

> `question` and `question-theme` are two co-deployed contexts sharing one MongoDB deployment and one team. The B-lite published surface is accepted. Do not add a published use case or contract without a consumer. Revisit only if a third context needs theme data, the published surface grows beyond a handful, or independent teams/deployments appear.

This is a deliberate partnership, not a general license. `QuestionModule` imports `QuestionThemeModule`; `QuestionThemeModule` imports `QuestionUsageModule`; `QuestionUsageModule` imports `QuestionPersistenceModule`. The module graph is acyclic.

### 5.3 Errors

- Errors are consumer-owned unless explicitly published.
- `ReferencedQuestionThemeArchivedError` is a question-creation rule and lives in `question/domain/errors/`.
- `QuestionThemeNotFoundError` is published by `question-theme/domain/errors/` and may be thrown by both contexts.
- A consumer MUST NOT throw an unpublished provider error.

### 5.4 Persistence

- Cross-context persistence joins are discouraged. When one remains, it MUST use a published persistence contract from `contracts/persistence/`, not a bare collection name.
- **Theme contract:** `src/contexts/question-theme/contracts/persistence/question-theme.persistence.contracts.constants.ts` publishes `QUESTION_THEME_MONGOOSE_COLLECTION_NAME`; `question-theme.persistence.contracts.types.ts` publishes `QuestionThemePersistenceShape` (structural shape, no Mongoose import).
- **Question contract:** `src/contexts/question/contracts/persistence/question.persistence.contracts.constants.ts` publishes `QUESTION_MONGOOSE_COLLECTION_NAME`, `QUESTION_STATUS_ACTIVE` and `QUESTION_THEME_USAGE_PERSISTENCE_FIELDS` (`status`, `themeId`).
- Question persistence uses `QuestionThemePersistenceShape` and the pure `createQuestionThemeFromPersistenceShape` mapper from the theme persistence contract; it MUST NOT import the theme schema or Mongoose mapper.
- The theme stats pipeline imports the question contract; it MUST NOT hardcode `"questions"`, `"status"` or `"themes.themeId"`.
- TypeScript structural assignability at the mapper call sites and acceptance tests cover the runtime contract. No dedicated pure-contract specs.
- **Index ownership:** the context that owns a MongoDB collection owns its indexes. An index is declared only in the owning context's Mongoose schema; a cross-context `$lookup` consumer requests the index from the owner and never declares it in its own module. The path zones in §12.1 enforce the schema-import boundary.
- **Index builds:** `DEFAULT_MONGOOSE_SCHEMA_OPTIONS` enables `autoIndex`, so missing indexes are built at application startup. Index declarations are authoritative; an index change ships with the deployment that needs it.
- **Index changes:** measure the query plan with `explain` before adding an index; do not add speculative indexes. Mongoose never drops an index, so removing a declaration does not remove an existing index — drop it through a versioned migration or the documented manual step. The deployment procedure is in [operations.md § Database index builds](operations.md#database-index-builds).

> Both contexts share one MongoDB deployment. Cross-context `$lookup` is accepted; collection and field names are published in `contracts/persistence` and covered by acceptance tests. The 2026-12-07 capacity review measured the join before `$limit` as the list-path bottleneck; the bounded question list now runs it after pagination on the returned page, while the unbounded admin list keeps the full join until #1543. Revisit only if the database is split or the join becomes a measurable performance bottleneck again.

- **Live vs active:** `CountLiveQuestionsByThemeIdUseCase` counts `pending + active` questions and protects theme archive. Theme stats `activeQuestionCount` counts only `active` questions. The names are intentionally different; do not use “live” and “active” interchangeably.

### 5.5 Consistency

- Cross-context calls are read-only validation/query calls. They do not create a distributed transaction.
- Write invariants are enforced by the context that writes the aggregate.
- Cross-context consistency (theme archive vs live questions, question creation/assignment vs theme status) is best-effort. Test the race where it matters.
- Intra-question assignment writes are single-document conditional updates. The filter is authoritative for duplicate prevention, the 1–3 bound and primary exclusivity; the domain read checks only provide the fast error path. MongoDB transactions are not used.
- The schema `validate` functions reject out-of-range `themes`/`sourceUrls` on Mongoose-validated writes; they are not update guards (`runValidators` is off), and direct driver writes bypass them.
- Archive is terminal: no unarchive transition exists. Archived questions and themes remain mutable through `Modify`, `AssignTheme`, `RemoveTheme` and `ModifyThemeAssignment`; this is deliberate until an unarchive path exists.
- No hard delete exists for questions or themes: no repository method and no HTTP route deletes a resource. A missing referent — only possible through manual database deletion — is mapped to a persistence error and answered with 500.

### 5.6 Ceremony budget

This budget applies to **cross-context** ports, tokens, adapters, full public modules and ACL layers. It does not apply to repository ports inside a context, which are always required.

The current two-context B-lite model is accepted. Do not add cross-context ceremony while the models are identical. Upgrade from the published-use-case model only when a real driver appears:

- a separate deployment;
- a replaceable provider;
- multiple teams evolving the contexts independently;
- a third context needing the same data;
- the published surface growing beyond a handful of use cases/contracts;
- strict cross-context consistency becoming a requirement.

At that point, upgrade to full public ports/adapters, introduce transactions, or merge the contexts.

Known limitations of the B-lite model: the question/theme dependency is bidirectional at the contract level, the theme read model is shared, and the persistence `$lookup` relies on published field contracts. These are accepted for two co-deployed contexts and are the first things to revisit if the boundary grows.

## 6. Composition root and modules

### 6.1 Composition root

The composition root lives in `src/main.ts`: it awaits `APP_CONFIG_MODULE_READY` from `src/infrastructure/api/config/helpers/config-module/config-module.helpers.ts`, reads the runtime environment that promise validated through `getAppEnv()` (the helper keeps the first validation because `ConfigModule.forRoot()` rewrites `process.env`, and it omits the three API secrets), and passes only `TRUST_PROXY` to `bootstrap()` in `src/infrastructure/api/server/server.ts`. `bootstrap()` receives the application module as a parameter, creates the Nest Fastify application from `createFastifyAdapter(trustProxy)` and `NEST_APPLICATION_OPTIONS`, then owns CORS, Swagger, shutdown hooks and `listen()`. Its first statement initializes error tracking through `initializeSentry()` (`src/infrastructure/api/observability/sentry/helpers/sentry/sentry.helpers.ts`), before `createFastifyAdapter()` and `NestFactory.create()`, so a Fastify adapter or other pre-Nest bootstrap failure still reaches the tracker; a dependency-injection failure inside `NestFactory.create()` is terminated by NestJS itself and is not reported. The initializer reads the already validated environment, stays a no-op when `SENTRY_DISABLED` is true or `SENTRY_DSN` is empty, and never replaces `validateEnv()` as the deployment gate.

- `src/main.ts` is the only file that imports `AppModule`.
- `server.ts` MUST NOT import `@app/*` or a context.
- `createFastifyAdapter()` (`src/infrastructure/api/server/fastify/helpers/fastify/fastify.helpers.ts`) owns the body limit, the JSON-only parser policy, the request timeout, the raw client-error handler, the router framework-error handler and the nested Node `http` server options; the response-owned 15-second deadline is registered by `setupResponseDeadline()` (`src/infrastructure/api/server/fastify/helpers/response-deadline/response-deadline.helpers.ts`) from `server.ts` before NestJS creates the application. `server.ts` only wires the adapter and passes `NEST_APPLICATION_OPTIONS` (`src/infrastructure/api/server/constants/server.constants.ts`), whose `bodyParser: false` stops Nest from registering a parser of its own. It also receives the validated `TRUST_PROXY` value as its only argument (mapping to Fastify's `trustProxy`) and owns the request-identifier options: `genReqId` from `request-id/helpers/request-id.helpers.ts` and the disabled inbound request-ID header.
- `server.ts` also owns the response policy: `setupSecurityHeadersRequestHook()` registers the root `Permissions-Policy` request hook on the Fastify instance **before** `NestFactory.create()` (a hook registered later runs after middie and never runs on a middleware-rejected request), `setupSecurityHeaders()` calls `app.useSecurityHeaders()` once and registers the `OPTIONS` fallback, and `setupResponseCachePolicy()` registers the root `onSend` hook that keeps `/public/**` file responses revalidated and makes every other response `no-store` with `Vary: Accept-Language`. The raw-socket and router-level error responses are covered by the handlers passed to `createFastifyAdapter()` (`src/infrastructure/api/server/fastify/helpers/fastify-error-response/fastify-error-response.helpers.ts`). All of them live in `src/infrastructure/api/server/security-headers/helpers/security-headers.helpers.ts`, `src/infrastructure/api/server/cache/helpers/cache.helpers.ts` and the `fastify/` helpers, run before `listen()`, and neither module imports `@app/*` or a context.
- `APP_CONFIG_MODULE_READY`, the runtime `RuntimeAppEnv` and the derived API-key validators are owned by `createAppEnvStore()` in `src/infrastructure/api/config/helpers/config-module/config-module.helpers.ts`; `AppConfigModule` imports the ready promise and `src/main.ts` reads the stored environment. Never derive startup values by re-validating `process.env` after `ConfigModule.forRoot()`: the module writes the validator output back into `process.env`, so a boolean becomes the string `"false"` and a second validation rejects it.
- `bootstrap()` hands that value to `createFastifyAdapter()` (Fastify fixes its proxy-trust function at construction) and registers `setupSecurityHeadersRequestHook()`, `setupRequestIdHooks()` and `setupResponseDeadline()` on the root instance before `NestFactory.create()`. All root hooks must stay before app creation: a hook added afterwards runs after middie and never runs on a middleware-rejected request.

### 6.2 Module responsibilities

- `src/app/app.module.ts` imports every context and cross-cutting module.
- Every context with persistence has a persistence module; feature modules do not register schemas directly.
- A context module registers its controllers and use cases, and imports its persistence module.
- A persistence module registers the schema, the adapter and the token, and exports the token.
- A usage module imports the persistence module, provides a published use case, and exports it.
- A context module exports only the use cases or providers another context consumes.
- Guards referenced by `@UseGuards(...)` are enhancer-resolved injectables of the module that hosts the decorated controller. A module that only provides and exports guards has no consumer and MUST NOT exist.
- Consumers import the owning module or the usage module. They MUST NOT re-register another context's schema, repository or token.
- Avoid `forwardRef`. If a cycle appears, extract persistence wiring or revisit the boundary.

### 6.3 Use-case providers

Use cases are plain classes wired with `createUseCaseProvider`, for example `createUseCaseProvider(FindQuestionsUseCase, [QUESTION_REPOSITORY_TOKEN])` in `src/contexts/question/question.module.ts`.

The helper lives in `src/shared/infrastructure/nest/helpers/` and enforces the number of dependency tokens against the constructor at compile time. Token order MUST match constructor parameter order; module wiring tests assert multi-dependency injection.

- Do not list the class bare in `providers` and via `createUseCaseProvider` at the same time.
- Do not mix `@Inject()` with the `inject` array.
- Every class token injected across a module boundary MUST be exported by the owning module.
- Avoid factory cycles; mutual factory cycles can inject `null`/`undefined`.

### 6.4 Example graph

```text
QuestionModule
  ├── QuestionPersistenceModule
  └── QuestionThemeModule
        ├── QuestionThemePersistenceModule
        └── QuestionUsageModule
              └── QuestionPersistenceModule
```

- `QuestionPersistenceModule` exports `QUESTION_REPOSITORY_TOKEN`.
- `QuestionThemePersistenceModule` exports `QUESTION_THEME_REPOSITORY_TOKEN`.
- `QuestionUsageModule` exports `CountLiveQuestionsByThemeIdUseCase`.
- `QuestionModule` exports nothing.
- `QuestionThemeModule` exports the two theme lookup use cases.

## 7. DTOs, validation and errors

Request data flow:

```text
Client → Controller → Zod wrapper validation → application command
       → use case → repository port → Mongoose adapter
       → domain entity → mapper → response shape → Client
```

Domain errors bubble up to `GlobalExceptionFilter`, which maps client-actionable errors to HTTP exceptions.

### 7.1 DTO shapes and wrappers

For context-bound DTOs, the two-file pattern is:

- `<feature>.dto.shape.ts` — pure Zod schema and inferred type, in `application/dto/<feature>/` or `contracts/dto/<feature>/`.
- `<feature>.dto.ts` — `createZodDto` wrapper, in `infrastructure/http/dto/<feature>/`.

Nested shapes that are only composed by a parent may stay shape-only. Wrappers are required only when a controller binds the DTO or when Swagger must reference it as a named component. `nestjs-zod` inlines nested shapes into the parent OpenAPI schema, so an unused wrapper class cannot affect Swagger.

- Response shapes use `z.strictObject`. Add `.describe()` and `.meta({ example })` to public fields.
- Reuse shared validators and nested shapes instead of redefining fields.
- All request shapes use a non-strict `z.object` deliberately: the API performs permissive parsing, and Zod strips unknown properties, so extra fields are not retained or persisted. Response shapes remain `z.strictObject`. The nested localized maps (`zLocalizedText`, `zLocalizedTexts`) are the deliberate exception: they are `z.strictObject` over the six supported locales, so an unknown locale key is rejected with a 400 `unrecognized_keys` instead of being stripped.
- A wrapper may import a shape; a shape MUST NOT import a wrapper.
- A mapper or use case MUST NOT import a wrapper.
- The wrapper class MUST remain a value import in controllers (`@Body()`, `@Query()`); `import type` breaks `ZodValidationPipe`.
- The shared API exception shape is pure and lives in `shared/application/dto/`; its Nest wrapper lives in `shared/infrastructure/http/dto/` and is referenced only by Swagger decorators. It is never re-exported by `@goat-it/schemas`.

### 7.2 DTO families

| Family                      | Shape location                                       | Wrapper location                                                |
|-----------------------------|------------------------------------------------------|-----------------------------------------------------------------|
| Context shapes              | `src/contexts/*/application/dto/`                    | `src/contexts/*/infrastructure/http/dto/`                       |
| Published context contracts | `src/contexts/*/contracts/dto/`                      | `src/contexts/*/infrastructure/http/dto/`                       |
| App metadata                | `src/app/dto/app-metadata/`                          | `src/app/dto/app-metadata/` (app-shell exception)               |
| API exception               | `src/shared/application/dto/api-response-exception/` | `src/shared/infrastructure/http/dto/api-response-exception/` (Swagger-only) |
| Health                      | `src/infrastructure/api/health/dto/`                 | `src/infrastructure/api/health/dto/` (health-adapter exception) |

Only pure shapes, constants, value objects, pure helpers and faketories may be re-exported by `@goat-it/schemas`. The shared API exception shape is pure and lives in `shared/application/dto`; its Nest wrapper stays in `shared/infrastructure/http/dto/` and is not re-exported. A wrapper only affects generated documentation when a controller or Swagger decorator references it.

### 7.3 Validator homes

- Shared pure preprocessors: `shared/application/dto/zod/preprocessors/<kind>/`.
- Shared pure refinements: `shared/application/dto/zod/refinements/<kind>/`.
- Shared pure validators: `shared/application/dto/zod/validators/<kind>/`.
- Context-internal validators: `<context>/application/dto/zod/{refinements,validators}/`.
- Published contract validators: `<context>/contracts/dto/zod/validators/<kind>/`.
- Infrastructure config validators: `src/infrastructure/api/config/validators/<unit>/`.

Each validator's constants live in a `constants/` folder beside it, and its spec is colocated inside the unit folder. Shape-owned constants that are not validator-specific live under `<context>/application/dto/<feature>/constants/` (for example `src/contexts/question/application/dto/shared/constants/question-sort.dto.constants.ts`). Do not create a generic `utils` bucket.

### 7.4 Errors and HTTP mapping

- One error class per subdirectory: `domain/errors/<error-name>/<error-name>.error.ts`.
- The class extends `Error`, sets `this.name` in its constructor and carries structured context.
- Map a domain error to a specific HTTP status only when the client can act on it (validation, not found, conflict, forbidden).
- Unexpected, invariant-violation and persistence-write failures MUST fall through to 500.
- Every new domain error must be classified in the PR: mapped, or intentionally 500 with a one-line justification.
- The four write/read-back errors are intentionally 500: `QuestionCreationError`, `QuestionThemeAssignmentCreationError`, `QuestionThemeAssignmentModificationError`, `QuestionThemeAssignmentRemovalError`.
- The filter MUST have tests asserting the 500 behaviour for those four errors, so the intent is locked.
- `GlobalExceptionFilter` is the single cross-context HTTP error composition point. It lives at `src/app/filters/global-exception/global-exception.filter.ts` and is registered with `APP_FILTER` in `AppModule`, so `src/shared` stays context-free.

## 8. Naming and placement

### 8.1 Artifact table

| Artifact                                 | Directory                                                                                           | Filename                                                                                                                          | Required companions                                                                                |
|------------------------------------------|-----------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------|
| Entity types                             | `domain/types/`                                                                                     | `<aggregate>.entities.ts`                                                                                                         | —                                                                                                  |
| Value-object types                       | `domain/types/`                                                                                     | `<aggregate>.value-objects.ts`                                                                                                    | —                                                                                                  |
| Domain types                             | `domain/types/`                                                                                     | `<aggregate>.types.ts`                                                                                                            | —                                                                                                  |
| Domain constants                         | `domain/constants/`                                                                                 | `<aggregate>.constants.ts`                                                                                                        | —                                                                                                  |
| Domain rules                             | `domain/rules/`                                                                                     | `<aggregate>.rules.ts`                                                                                                            | `<aggregate>.rules.spec.ts`                                                                        |
| Domain error                             | `domain/errors/<error-name>/`                                                                       | `<error-name>.error.ts`                                                                                                           | `.spec.ts`; HTTP mapping only when a specific status is required                                   |
| Repository port                          | `domain/repositories/`                                                                              | `<aggregate>.repository.types.ts`                                                                                                 | `<aggregate>.repository.constants.ts` token                                                        |
| Repository contracts                     | `domain/repositories/`                                                                              | `<aggregate>.repository-contracts.types.ts`                                                                                       | —                                                                                                  |
| Commands                                 | `application/commands/`                                                                             | `<aggregate>.commands.ts`                                                                                                         | —                                                                                                  |
| Use case                                 | `application/use-cases/<verb>-<aggregate>/` or `<feature-group>/<verb>-<aggregate>/`                | `<verb>-<aggregate>.use-case.ts`                                                                                                  | `.spec.ts`, module provider; secondary artifacts in `constants/`, `types/`, `helpers/`             |
| DTO shape                                | `application/dto/<feature>/`                                                                        | `<feature>.dto.shape.ts`                                                                                                          | `.spec.ts`                                                                                         |
| DTO wrapper                              | `infrastructure/http/dto/<feature>/`                                                                | `<feature>.dto.ts`                                                                                                                | Required only when NestJS binds the DTO or Swagger must reference it as a named component          |
| Shared DTO wrapper                       | `shared/infrastructure/http/dto/<feature>/`                                                         | `<feature>.dto.ts`                                                                                                                | Swagger-only wrapper; never re-exported by `@goat-it/schemas`                                      |
| Mapper                                   | `application/mappers/`                                                                              | `<aggregate>.mappers.ts` at the root; `<unit>/<unit>.mappers.ts` in subfolders                                                    | `.spec.ts`                                                                                         |
| Published contract shape                 | `contracts/dto/<feature>/`                                                                          | `<feature>.dto.shape.ts`                                                                                                          | `.spec.ts` when it owns logic                                                                      |
| Published contract mapper                | `contracts/dto/`                                                                                    | `<feature>.dto.mappers.ts`                                                                                                        | `.spec.ts`                                                                                         |
| Published contract validator             | `contracts/dto/zod/validators/<kind>/`                                                              | `<kind>.dto.zod.validators.ts`                                                                                                    | `.spec.ts`, constants in `constants/`                                                              |
| Published persistence contract constants | `contracts/persistence/`                                                                            | `<concept>.persistence.contracts.constants.ts`                                                                                    | —                                                                                                  |
| Published persistence contract types     | `contracts/persistence/`                                                                            | `<concept>.persistence.contracts.types.ts`                                                                                        | —                                                                                                  |
| Published persistence mapper             | `contracts/persistence/`                                                                            | `<concept>.persistence.mappers.ts`                                                                                                | `.spec.ts`                                                                                         |
| Shared pure DTO shape                    | `shared/application/dto/<feature>/`                                                                 | `<feature>.dto.shape.ts`                                                                                                          | `.spec.ts`                                                                                         |
| Controller                               | `infrastructure/http/controllers/<audience>-<aggregate>/`                                           | `<audience>-<aggregate>.controller.ts`                                                                                            | `.spec.ts`, module registration; may contain `constants/`, `helpers/`, `types/`                    |
| Controller constants                     | `infrastructure/http/controllers/<audience>-<aggregate>/constants/`                                 | `<aggregate>.constants.ts`                                                                                                        | —                                                                                                  |
| Mongoose schema                          | `infrastructure/persistence/mongoose/schemas/`                                                      | `<aggregate>.mongoose.schema.ts` / `<name>.mongoose.schema.ts`                                                                    | index `.spec.ts` when the schema owns query-critical indexes, or a declaration `.spec.ts` when it derives paths/options from a constant; excluded from coverage; the compiled schema constant is the only class-file constant exception |
| Mongoose repository                      | `infrastructure/persistence/mongoose/repository/`                                                   | `<aggregate>.mongoose.repository.ts`                                                                                              | `.spec.ts`, module provider                                                                        |
| Mongoose mapper                          | `infrastructure/persistence/mongoose/mappers/`                                                      | `<aggregate>.mongoose.mappers.ts`                                                                                                 | `.spec.ts`                                                                                         |
| Mongoose pipeline                        | `infrastructure/persistence/mongoose/repository/pipelines/` for the root, or `pipelines/<feature>/` | `<aggregate>.mongoose.repository.pipeline.ts` for the root, `<unit>.mongoose.repository.pipeline.ts` for grouped                  | — (excluded from coverage)                                                                         |
| Mongoose helper                          | `infrastructure/persistence/mongoose/repository/helpers/<unit>/`                                    | `<unit>.mongoose.helpers.ts` only when Mongoose-specific; pure helpers `<unit>.helpers.ts`; local types `<unit>.helpers.types.ts` | `.spec.ts`                                                                                         |
| Persistence module                       | `infrastructure/persistence/`                                                                       | `<context>-persistence.module.ts`                                                                                                 | `.spec.ts` (module wiring)                                                                         |
| Context module                           | `src/contexts/<context>/`                                                                           | `<context>.module.ts`                                                                                                             | `.spec.ts` (provider graph)                                                                        |
| Usage module                             | `src/contexts/<context>/`                                                                           | `<context>-usage.module.ts`                                                                                                       | `.spec.ts` (provider graph)                                                                        |
| Shared infrastructure helper             | `shared/infrastructure/helpers/<unit>/`                                                             | `<unit>.helpers.ts`                                                                                                               | `.spec.ts`                                                                                         |
| Shared Nest helper                       | `shared/infrastructure/nest/helpers/`                                                               | `<unit>.helpers.ts` (single unit; `<unit>/` from the second)                                                                      | `.spec.ts`                                                                                         |
| Shared mapper                            | `shared/application/mappers/<unit>/`                                                                | `<unit>.mappers.ts`                                                                                                               | `.spec.ts`                                                                                         |
| Shared application helper                | `shared/application/helpers/<unit>/`                                                                | `<unit>.helpers.ts`                                                                                                               | `.spec.ts`                                                                                         |
| Shared Zod validator                     | `shared/application/dto/zod/validators/<kind>/`                                                     | `<kind>.zod.validators.ts`                                                                                                        | `.spec.ts`, constants in `constants/`                                                              |
| Config validator                         | `src/infrastructure/api/config/validators/<unit>/`                                                  | `<unit>.validator.ts`                                                                                                             | `.spec.ts`, constants in `constants/`                                                              |
| Test                                     | next to source                                                                                      | `<source-basename>.spec.ts`                                                                                                       | —                                                                                                  |

Companion test mechanics, test naming, mock and faketory conventions live in [unit-tests.md](unit-tests.md), [mocks.md](mocks.md) and [faketories.md](faketories.md); do not duplicate them here.

### 8.2 Folder anatomy

- One artifact family per folder.
- **One spec-bearing unit per folder.** No directory holds two `*.spec.ts` files; the context module pair is the only exception. A kind folder holds either one spec-bearing unit (source, spec, `<unit>.*.types.ts`, local `constants/`) or one folder per unit, never a root unit beside unit folders. When a second unit appears, every unit moves to `<unit>/`. Aggregate-root artifacts (the aggregate mapper, aggregate Mongoose schema, aggregate rules and root pipeline) stay at the kind root.
- Kind subfolders: `constants/`, `types/`, `helpers/`, `mappers/`, `errors/`, `rules/`, `schemas/`, `pipelines/`.
- No loose constants, types or helpers beside a class file.
- A purely local type is colocated as `<source-basename>.types.ts`.
- A type shared by multiple files in one unit goes in `types/`.
- Constants go in the nearest `constants/`.
- Helpers go in the nearest `helpers/`.
- Specs are colocated; constants and types have no specs.
- Do not create empty kind folders.

### 8.3 Naming rules

- Files and directories are `kebab-case`; classes and types are `PascalCase`; functions and properties are `camelCase`; exported constants are `UPPER_CASE`.
- No default exports, barrel files, re-export-only files, or relative `./` / `../` imports in `src/`, `tests/` and `packages/schemas/src/`. `configs/` and `scripts/` may use relative imports. `packages/schemas` entrypoints are the only allowed barrels.
- One primary class per file. Functions and constants are declared first and exported at the end; DTO wrappers and Mongoose schemas declare their class then export it in an `export {}` block. Grouped infrastructure error files may contain closely related error classes.
- Context and domain directory names are never pluralized, even when the exported symbols name a collection.
- `CONTROLLER_PREFIX_ADMIN` and `CONTROLLER_PREFIX_HEALTH` (`shared/infrastructure/http/constants/controller-prefixes.constants.ts`) hold only truly shared route segments; context-specific route prefixes live in the owning context's controller constants. Enums are prohibited.
- Mongoose schemas always use the plural `schemas/` directory.
- Pipeline groups use `pipelines/<feature>/` without a `-pipeline` suffix.
- Context-internal Zod lives under `application/dto/zod/`; published contract Zod lives under `contracts/dto/zod/`.
- Mappers: aggregate mapper at the root; sub-mappers in `<unit>/`; published mappers in `contracts/dto/`.
- Commands live in `application/commands/`.
- DTO wrappers live in `infrastructure/http/dto/`; they may wrap an `application/dto` or `contracts/dto` shape.
- Repository contracts live in `domain/repositories/*.repository-contracts.types.ts`; published contracts live in `contracts/`. Do not use one term for both.

### 8.4 Source comments and JSDoc

- Source comments are limited to JSDoc on the public logic surfaces listed in [jsdoc.md](jsdoc.md), the two-line lint-disable pair described in [`AGENTS.md`](../AGENTS.md), and the `Description:` / `Usage:` header owned by `scripts/README.md` on a script entry point.
- Do not add explanatory comments, `TODO`/`FIXME` markers, section markers or commented-out code. Rename or restructure the code when it needs an explanation.

## 9. Aliases and imports

Path aliases are mandatory in `src/`, `tests/` and `packages/schemas/src/`; relative imports are forbidden there.

| Alias                    | Resolves to                                                                              |
|--------------------------|------------------------------------------------------------------------------------------|
| `@package-json`          | `package.json` (test-only; in `src/`, use `readPackageJson()` instead of importing JSON) |
| `@src/*`                 | `src/*`                                                                                  |
| `@app/*`                 | `src/app/*`                                                                              |
| `@shared/*`              | `src/shared/*`                                                                           |
| `@configs/*`             | `configs/*`                                                                              |
| `@question/*`            | `src/contexts/question/*`                                                                |
| `@question-theme/*`      | `src/contexts/question-theme/*`                                                          |
| `@unit-tests/*`          | `tests/unit/*`                                                                           |
| `@mocks/*`               | `tests/unit/utils/mocks/*`                                                               |
| `@faketories/*`          | `tests/shared/utils/faketories/*`                                                        |
| `@test-helpers/*`        | `tests/shared/utils/helpers/*`                                                           |
| `@acceptance-tests/*`    | `tests/acceptance/*`                                                                     |
| `@acceptance-features/*` | `tests/acceptance/features/*`                                                            |
| `@acceptance-support/*`  | `tests/acceptance/support/*`                                                             |

- Import groups are separated by blank lines: (1) `node:*`, (2) external packages, (3) internal aliases, (4) test aliases, (5) `import type`. `import-x/order` also files any import whose path ends in `.types` (for example `@acceptance-support/types/world.types`) in the last group, even when the import is a value import.
- When adding a new bounded context, register its alias in `configs/swc/swc.config.json`, `configs/typescript/tsconfig.app.json` and `configs/vitest/vitest.config.ts`.
- DTO wrapper classes and injected classes MUST stay value imports. Use `import type` only for type-only symbols. The linters keep `consistent-type-imports` off for this reason.
- Do not add a new alias for an existing area just for readability; `@src/*` remains the cross-cutting alias. Add a dedicated alias only through an approved design.

### 9.1 New context checklist

1. Register the context alias in `configs/swc/swc.config.json`, `configs/typescript/tsconfig.app.json` and `configs/vitest/vitest.config.ts`.
2. Define its published surface, if any; update §5.2 and the lint allowlist.
3. Add per-layer cross-context zones (domain, application, infrastructure, module) in the same PR.
4. Add a persistence module and a usage module when the context owns persistence or publishes a reverse dependency.
5. Add the context to the enforcement table in §12.1.

## 10. Tests

- Unit specs are colocated with their source as `<source-basename>.spec.ts`.
- Shared faketories, mocks and acceptance assets live under `tests/` (`tests/shared/utils/faketories/`, `tests/unit/utils/mocks/`, `tests/acceptance/`).
- Coverage is enforced at 100% (`pnpm run test:unit:cov`). Mutation testing runs through Stryker (`configs/stryker/`).
- Coverage and mutation exclude patterns are authoritative in `configs/vitest/vitest.config.ts` and `configs/stryker/stryker.config.mjs`; this guide states the policy and does not copy the lists.
- `*.module.ts` is in both coverage and mutation scope: every module has a colocated `.module.spec.ts` — see [unit-tests.md § Module wiring tests](unit-tests.md#module-wiring-tests).
- `*.dto.ts` stays under mutation testing; every `*.schema.ts` file, including `src/infrastructure/api/config/schemas/env.schema.ts`, is excluded from mutation.

| SUT        | Boundary to mock                          |
|------------|-------------------------------------------|
| Use case   | Repository **port** or published use case |
| Controller | Use case                                  |
| Repository | Mongoose model/collection                 |
| Acceptance | Real HTTP + real database                 |

Test mechanics live in [unit-tests.md](unit-tests.md), [mocks.md](mocks.md), [faketories.md](faketories.md) and [acceptance-tests.md](acceptance-tests.md).

## 11. Published package

`packages/schemas` is the publishable facade for `@goat-it/schemas`. Entrypoints and usage are documented in [packages/schemas/README.md](../packages/schemas/README.md).

Context `contracts/` are for **inter-context runtime** imports. `packages/schemas` is the **external package API**. The two surfaces may overlap, but they are different boundaries: adding to one does not automatically add to the other.

Rules:

- Only pure, framework-free modules may be re-exported: DTO shapes from `application/dto` or `contracts/dto`, constants, value objects, pure helpers and faketories.
- Every string-union type exported by the package ships with a matching `is<Concept>` runtime guard from the same entrypoint; guards accept `unknown`, match exactly and case-sensitively, and are covered by a spec.
- The shared API exception shape lives in `shared/application/dto`; it is pure. Its Nest wrapper stays in `shared/infrastructure/http/dto` and is never re-exported.
- Never export DTO wrappers, controllers, Nest modules, Mongoose schemas/repositories, application use cases or internal mappers.
- When a shape moves from `application/dto` to `contracts/dto`, the entrypoint source path updates but the exported symbol stays stable. That is not a breaking API change, but it changes the packed source-map paths and therefore still requires a **patch** changeset.
- Entrypoint `index.ts` files are the only allowed barrels. Use explicit named exports; no `export *`.
- `./testing/*` entrypoints and the `@faker-js/faker` peer dependency are intentional. Faketories must stay framework-free.
- The package bundles each entrypoint with tsdown and generates the `exports` map from the entry object. Never hand-edit the generated `exports` field.
- The changeset type is the decision; no per-change maintainer approval is required. Add a **patch** changeset for a fix to an existing export, a manifest-only change, or any change that alters the packed tarball without adding or removing API (including moving a shape between `application/dto` and `contracts/dto`); a **minor** changeset for a new export or subpath, a new optional field on a published shape, a new exported constant or value, or a new testing faketory; a **major** changeset for a removed or renamed export, a removed value from a published list, an optional field made required, or an incompatible type change. A major changeset is allowed on `0.x` and moves the package to `1.0.0`. Never edit the package `version` by hand. The full decision flow and the tarball gate live in [schemas-package.md](schemas-package.md).
- The package declares `zod` as a required peer and `@faker-js/faker` as an optional peer used only by `./testing/*`.

## 12. Enforcement

Path and package boundaries are enforced by ESLint. Relative imports are enforced by Oxlint's `eslint/no-restricted-imports` with `^\\./` and `^\\.\\./` regex patterns, scoped to `src/**`, `tests/**` and `packages/schemas/src/**`; `configs/` and `scripts/` may use relative imports. `pnpm run lint` runs both.

### 12.1 Path zones

| # | Target (files that must not import) | Forbidden `from` |
|---|---|---|---|
| 1 | `src/contexts/*/domain/**/!(*.spec).ts` | `src/contexts/*/application/**`, `src/contexts/*/infrastructure/**` |
| 2 | `src/contexts/*/application/**/!(*.spec).ts` | `src/contexts/*/infrastructure/**` |
| 3 | `src/contexts/**/!(*.spec).ts` | `src/app/**` |
| 4 | `src/shared/domain/**/!(*.spec).ts` | `src/shared/application/**`, `src/shared/infrastructure/**` |
| 5 | `src/shared/application/**/!(*.spec).ts` | `src/shared/infrastructure/**` |
| 6 | `src/shared/domain/**/!(*.spec).ts`, `src/shared/application/**/!(*.spec).ts` | `src/contexts/**`, `src/app/**` |
| 7 | `src/**/!(*.spec).ts` | `tests/**` |
| 8 | `src/infrastructure/**/!(*.spec).ts` | `src/contexts/**`, `src/app/**` |
| 9 | `src/shared/infrastructure/**/!(*.spec).ts` | `src/contexts/**`, `src/app/**` |
| 10a | `src/contexts/*/domain/**/!(*.spec).ts` | `src/shared/application/**`, `src/shared/infrastructure/**`, `src/contexts/*/contracts/**` |
| 10b | `src/contexts/*/application/**/!(*.spec).ts` | `src/shared/infrastructure/**` |
| 10c | `src/contexts/*/contracts/**/!(*.spec).ts` | `src/contexts/*/application/**`, `src/contexts/*/infrastructure/**`, `src/shared/infrastructure/**` |
| 11a | `src/contexts/question/domain/**/!(*.spec).ts` | `src/contexts/question-theme/**` except published theme domain |
| 11b | `src/contexts/question/application/**/!(*.spec).ts` | `src/contexts/question-theme/{domain,application,infrastructure}/**` except published theme domain and the two theme use cases |
| 11c | `src/contexts/question/infrastructure/**/!(*.spec).ts` | `src/contexts/question-theme/{domain,application,infrastructure}/**` except published theme domain |
| 11d | `src/contexts/question/question.module.ts`, `src/contexts/question/question-usage.module.ts` | `src/contexts/question-theme/**` except `question-theme.module.ts` and the two published theme use cases |
| 12a | `src/contexts/question-theme/application/**/!(*.spec).ts` | `src/contexts/question/{application,contracts,domain,infrastructure}/**` except the count use case |
| 12b | `src/contexts/question-theme/infrastructure/**/!(*.spec).ts` | `src/contexts/question/{application,contracts,domain,infrastructure}/**` except `contracts/persistence/**` |
| 12c | `src/contexts/question-theme/question-theme.module.ts` | `src/contexts/question/**` except `question-usage.module.ts` and the published count use case |
| 13 | `src/contexts/question-theme/domain/**/!(*.spec).ts` | `src/contexts/question/**` |
| 14 | `src/contexts/question/contracts/**/!(*.spec).ts` | `src/contexts/question-theme/**` |
| 15 | `src/contexts/question-theme/contracts/**/!(*.spec).ts` | `src/contexts/question/**` |
| 16 | `src/contexts/*/application/**/!(*.spec).ts`, `src/contexts/*/domain/**/!(*.spec).ts`, `src/shared/application/**/!(*.spec).ts`, `src/shared/domain/**/!(*.spec).ts` | `src/infrastructure/**` |

Do not add production boundary-rule disables.

When `from` is a glob, `except` entries MUST be glob patterns. Prefer directory-based `from` plus relative `except` entries for exact allowlists. The table is based on repository inspection; validate it with the actual `pnpm run lint:eslint` run before merge. New contexts add per-layer zones; see §9.1.

Zones 10c, 11b, 11c and 12b are implemented as one zone per provider subtree when the allowlist differs by subtree. Directory-based `from` keeps `except` relative and readable; the table states the logical rule, not the exact number of zone objects.

Zone 1 also catches any context's `application/**` or `infrastructure/**` imported from any context `domain/**`, including `question-theme`. Zone 11a is therefore specifically about the published **theme domain** surface; an import of a theme use case legitimately reports both zone 1 and zone 11a. Overlap is expected, not a configuration bug.

### 12.2 Package bans

| Scope | Forbidden |
|---|---|---|
| `src/contexts/*/domain/**`, `src/shared/domain/**` | `@nestjs/*`, `mongoose`, `fastify`, `nestjs-zod`, `zod` |
| `src/contexts/*/domain/**`, `src/shared/domain/**` | `node:*` |
| `src/contexts/*/application/**`, `src/shared/application/**` | `@nestjs/*`, `mongoose`, `fastify`, `nestjs-zod` |
| `src/contexts/*/contracts/**` | `@nestjs/*`, `mongoose`, `fastify`, `nestjs-zod`, own `application/**`, own `infrastructure/**` |

`zod` remains allowed in application and contracts; it is forbidden in domain. `shared/types` is type-only and usable everywhere.

Package bans use ESLint core `no-restricted-imports` in scoped flat-config blocks. Every block MUST be composed **after** `oxlint.buildFromOxlintConfigFile(...)` in `eslint.config.ts`: the Oxlint bridge emits a later `"no-restricted-imports": "off"` for `**/*.ts`, so a block placed before it is a silent no-op. Ban subpaths as well (`mongoose/*`, `fastify/*`, `nestjs-zod/*`) and exclude `**/*.spec.ts` / `**/*.d.ts` from the production ban blocks. The domain block covers `contexts/*/domain` and `shared/domain`; the application block covers `contexts/*/application` and `shared/application`; the contracts block covers `contexts/*/contracts`. The `scripts/ → src/` type-only edge is enforced by ESLint core `no-restricted-imports` with `allowTypeImports: true` in `configs/eslint/flat-configs/eslint-boundaries.flat-config.ts`, composed after the bridge; a value import fails lint while `import type` passes.

### 12.3 Rules

- Cycle detection is owned by Oxlint's native `import/no-cycle`. Every `import-x/*` rule that Oxlint also implements natively is intentionally absent from `eslint-import.flat-config.ts`: the Oxlint bridge disables rules under their native `import/*` name, which never matches the `import-x/*` prefix, so keeping them there would run each rule twice.
- Add a new zone only with a passing codebase or with a documented accepted exception.
- When adding a cross-context dependency, update the published surface and the per-layer allowlist in the same PR.
- When `from` is a glob, `except` entries MUST be glob patterns. Prefer directory-based `from` plus relative `except` entries.
- Path zones resolve imports, so they also catch `@src/*` imports of forbidden paths; alias-based bans alone are not sufficient.
- Do not move the Oxlint bridge above the package-ban block. That silently disables package bans.
- Prove a new zone with a temporary forbidden import and a temporary allowed import; a clean lint alone does not prove the rule resolves aliases.
- Prove the relative-import ban separately: `./foo` and `../foo` must fail in `src/`, while the same imports in `configs/` and `scripts/` must pass.
- No dependency-cruiser, custom architecture script or separate CI job. Enforcement runs through the existing `pnpm run lint` / `pnpm run lint:eslint`.
- Folder-per-unit placement has no ESLint rule: reviewers and the GOAT ARCH checks enforce it. Do not add a custom architecture script or CI job for it.

## 13. Accepted exceptions

| Exception                                                                                       | Rule                                              | Removal condition                                                                                       |
|-------------------------------------------------------------------------------------------------|---------------------------------------------------|---------------------------------------------------------------------------------------------------------|
| `shared/infrastructure` localization middleware imports `src/infrastructure` `AppConfigService` | Accepted because there is one infrastructure area | A second infrastructure area appears; then move the middleware or introduce a narrow shared-owned token |
| Root `migrations/` directory                                                                    | Approved top-level exception: the runner's default layout and the Docker `COPY` are simpler at the root, and the directory holds no application code | The runner supports a nested default layout without extra configuration |

Every accepted exception MUST name a removal condition. Do not add a silent exception to the guide. Non-boundary lint disables are tracked by the lint policy, not this register.

## 14. Framework references

- [NestJS modules](https://docs.nestjs.com/modules), [providers](https://docs.nestjs.com/providers), [controllers](https://docs.nestjs.com/controllers), [custom providers](https://docs.nestjs.com/fundamentals/custom-providers) and [testing](https://docs.nestjs.com/fundamentals/unit-testing).
- [Fastify](https://fastify.dev/docs/latest/) and the NestJS Fastify adapter.
- [Mongoose schemas](https://mongoosejs.com/docs/guide.html) and [NestJS MongoDB integration](https://docs.nestjs.com/techniques/mongodb).
- [Zod](https://zod.dev/) and [nestjs-zod](https://github.com/BenLorantfy/nestjs-zod).
- [Vitest](https://vitest.dev/) and [StrykerJS](https://stryker-mutator.io/).
- [Cucumber.js](https://github.com/cucumber/cucumber-js).
- [eslint-plugin-import-x `no-restricted-paths`](https://github.com/un-ts/eslint-plugin-import-x/blob/master/docs/rules/no-restricted-paths.md).

This guide owns placement, naming, dependency and boundary rules. Test mechanics live in `unit-tests.md`, `mocks.md`, `faketories.md` and `acceptance-tests.md`; CI in `ci-cd.md`; the release checklist in `release.md`; operations in `operations.md`; package usage in `packages/schemas/README.md` and its release lifecycle in `schemas-package.md`. Do not duplicate them here.

## 15. Agent and workflow compliance

The repository-wide audit contract lives in [`.agents/skills/goat-audit/SKILL.md`](../.agents/skills/goat-audit/SKILL.md): 18 categories, gap-free `[CODE-NN]` checks, diff and design triggers, and the `## GOAT audit decisions` protocol. `AGENTS.md` owns the workflow rules (DOD, quality gates, skills and commands); this guide stays the single source of truth for placement, layering and dependency direction. The GOAT reference checklists cite this document (`project: docs/architecture.md`) instead of copying its rules: when a rule here changes, the ARCH, STACK, CODE and AGENT checks are evaluated against the new text rather than amended in place. Agent definitions (`.opencode/agents/**`), commands (`.opencode/commands/**`) and skills (`.agents/skills/**`) are audited by the AGENT category. JSDoc scope and style are owned by [jsdoc.md](jsdoc.md); the CODE category audits their presence and shape (`[CODE-46]`).

## GOAT audit decisions

Recorded GOAT audit decisions. /goat-audit, final-reviewer and plan-writer honor these entries until their revisit condition is met.

### [CODE-15] The `inclusive` validation-detail field mirrors Zod's issue field — Accepted risk (2026-11-30)

- **Finding:** `src/shared/application/dto/api-response-exception/api-response-exception-validation-details/api-response-exception-validation-details.dto.shape.ts` declares the `inclusive: z.boolean()` field, the only boolean property without an allowed prefix.
- **Decision:** Keep `inclusive` unprefixed; it is a field name that comes from Zod's issue objects and is forwarded in the published 400 `validationDetails` contract.
- **Rationale:** The name is dictated by the library's issue shape and renaming it would change a client-visible contract for no behavioural gain.
- **Revisit when:** the validation-details contract is redesigned, or the field stops mirroring a Zod issue property.
- **Checklist change:** `[CODE-15]` criterion extended with "; a boolean field that mirrors a third-party library's published issue shape and is forwarded unchanged in the API contract is exempt". Original criterion, restored if the revisit condition is met: "A boolean variable, property or parameter starts with `is`, `has`, `can`, `should`, `was`, `were`, `are`, `does`, `did` or `must`; no boolean is named `active`, `enabled`, `valid` or `ready` without the prefix."
- **Recorded by:** /goat-audit (GOAT-AUDIT-2026-11-30)
