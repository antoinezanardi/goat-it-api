# Acceptance Tests — Guidelines

How to write, run and review the Cucumber acceptance suite: stack, directory layout, world, fixtures, payloads and step conventions.

## Table of Contents

- [Audience](#audience)
- [Related guides](#related-guides)
- [Purpose & Location](#purpose--location)
- [Stack & Config](#stack--config)
- [Directory Layout](#directory-layout)
- [How to Run](#how-to-run)
- [Lifecycle & Hooks](#lifecycle--hooks)
- [GoatItWorld (Custom World)](#goatitworld-custom-world)
- [Fixtures](#fixtures)
- [Payloads](#payloads)
- [Step Definitions](#step-definitions)
- [DataTable Helpers](#datatable-helpers)
- [Locale Helpers](#locale-helpers)
- [Request Helpers](#request-helpers)
- [Feature Files](#feature-files)
- [Logging & Debugging](#logging--debugging)
- [Path Aliases](#path-aliases)
- [How To: Add a New Acceptance Test](#how-to-add-a-new-acceptance-test)

## Audience

Contributors writing or reviewing acceptance tests.

## Related guides

- [unit-tests.md](unit-tests.md) — Vitest structure, assertions and mutation expectations.
- [mocks.md](mocks.md) — mock factory conventions.
- [faketories.md](faketories.md) — faketory conventions.
- [bruno.md](bruno.md) — manual API collection.
- [architecture.md](architecture.md) — file placement, naming and dependency direction.

## Purpose & Location

Acceptance tests verify end-to-end behavior of the HTTP API by exercising real HTTP endpoints against a running application backed by a real MongoDB test database. They complement unit tests by proving that all layers — controller, use-case, repository, database — integrate correctly.

Feature files live under `tests/acceptance/features/`. Support code (hooks, world, fixtures, payloads, helpers) lives under `tests/acceptance/support/`.

---

## Stack & Config

- **Framework**: [Cucumber.js](https://github.com/cucumber/cucumber-js) with BDD/Gherkin `.feature` files.
- **TypeScript transpilation**: `tsx/esm` (via `requireModule` in Cucumber config) — no separate compilation step required.
- **HTTP client**: `ofetch` (auto-serializes JSON, captures responses regardless of HTTP status). Oversized-body requests use a raw `node:http` request instead so they can read the early `413` before the body is written; see [Request Helpers](#request-helpers).
- **Assertions**: `expect` from the `expect` package (same API as Vitest/Jest).
- **Payload patching**: `radashi` (`crush` + `construct`) for deep-path overrides.
- **Cucumber config**: `configs/cucumber/cucumber.config.ts` composes the profiles defined in `cucumber.standard.config.ts` (the `default` profile for the standard phase, which excludes the `@rate-limit-429` and `@health-failure` scenarios), `cucumber.low-limit.config.ts` (the `lowLimit` profile for the serial low-limit phase, `parallel: 1`, selects only `@rate-limit-429`) and `cucumber.health-failure.config.ts` (the `healthFailure` profile for the serial readiness-failure phase, `parallel: 1`, selects only `@health-failure`), all sharing the settings in `cucumber.common.config.ts`. Cucumber loads this `.ts` config with Node's native type stripping before `tsx` is registered, so sibling imports must keep explicit `.ts` extensions and `cucumber.config.ts` must expose only the default profile function; `configs/typescript/tsconfig.spec.json` sets `allowImportingTsExtensions` and `rewriteRelativeImportExtensions` to typecheck that graph.
- **TypeScript config**: `configs/typescript/tsconfig.acceptance.json` (extends `tsconfig.app.json`; includes `src/**`, faketories, shared helpers, mock type stubs, and `tests/acceptance/**`).
- **Parallelism**: 4 Cucumber workers in the standard phase (`"parallel": 4`); the serial low-limit and health-failure phases each run one worker. Each worker spawns its own app process on port `4242 + CUCUMBER_WORKER_ID` and uses its own `goat-it-test-<workerId>` database; scenarios within a worker share that app process and database.
- **Reports output**: `tests/acceptance/reports/` — JUnit XML (`junit.xml`), JSON (`report.json`), and Cucumber message format (`message.json`). The low-limit phase writes the same three files under `tests/acceptance/reports/rate-limit/` and the health-failure phase under `tests/acceptance/reports/health-failure/`; `scripts/ci/reports/transform-cucumber-report-as-env-variables.sh` aggregates all three JUnit reports.

---

## Directory Layout

```text
tests/acceptance/
  features/
    app/                             # App-level features
      app-<name>.feature             # New app features: flat, as required by [FT8]
      health/ docs/ metadata/        # Legacy nested folders (predate [FT8])
      openapi/                       # Committed OpenAPI contract baseline (golden file, not a feature)
    contexts/
      question/                      # Question context features per audience
        admin/                       # Admin-facing question scenarios
        public/                      # Public-facing question scenarios
      question-theme/                # Question-theme context features per audience
        admin/                       # Admin-facing question-theme scenarios
        public/                      # Public-facing question-theme scenarios
    step-definitions/
      app/                           # Step implementations for app-level features
      contexts/
        question/
          admin/                     # Admin question Given/When/Then steps
          public/                    # Public question Given/When/Then steps
        question-theme/
          admin/                     # Admin question-theme Given/When/Then steps
          public/                    # Public question-theme Given/When/Then steps
      shared/
        locale/                      # Locale assertion helpers and datatable schemas
        request/                     # Shared Given/When/Then steps for request setup
  support/
    constants/                       # App URL, API keys, OpenAPI baseline URL and schema, HTTP status lists, logging consts, Mongo failpoint consts
    fixtures/
      constants/fixture.constants.ts # FIXTURE_REGISTRY + FIXTURE_INSERTERS
      helpers/fixture.helpers.ts     # loadFixture() with dependency resolution
      types/fixture.types.ts         # FixtureRegistry, FixtureDefinition, FixtureInserter types
      question/                      # question.fixtures.ts + sets/*.fixture-set.ts
      question-theme/                # question-theme.fixtures.ts + sets/*.fixture-set.ts
    helpers/
      datatable.helpers.ts           # zCoerceOptional* validators, validateDataTable* helpers
      openapi-baseline.helpers.ts    # normalize, read and write the OpenAPI contract baseline
      request.helpers.ts             # createFetchOptions(), createFetchHeaders(), fetchOversizedBodyResponse()
      setup/
        app.helpers.ts               # getAppBaseUrl(), getServerPort()
        build.helpers.ts             # buildAppForAcceptanceTests()
        env.helpers.ts               # loadEnvTestConfig()
        http.helpers.ts              # waitForAppToBeReady()
        logging.helpers.ts           # RingBuffer, flushAndPrintLogTail, log handlers
        process.helpers.ts           # killAppProcess()
        setup.helpers.ts             # serveAppForAcceptanceTests(), printDebugOnScenarioFailure(), flushAndPrintScenarioFailureDebug()
      test-database.helpers.ts       # connectToTestDatabase, resetTestDatabase, closeTestDatabaseConnection
    payloads/
      constants/payload.constants.ts # PAYLOADS registry keyed by scope/type/name
      types/payload.types.ts         # PayloadScope, PayloadType
      question/creation/             # COMPLETE_QUESTION_CREATION_PAYLOAD
      question/question-theme-assignment/ # PRIMARY_HISTORY_QUESTION_THEME_ASSIGNMENT_CREATE_PAYLOAD
      question-theme/creation/       # COMPLETE_QUESTION_THEME_CREATION_PAYLOAD
    types/
      app.types.ts                   # AppFetchOptions
      hooks.types.ts                 # AcceptanceHooksProcesses, AppLogsManager, AppLogsFlushResult
      world.types.ts                 # GoatItWorld class
  logs/                              # Per-run stdout/stderr of the app process (runtime only)
  plugins/html-reporter/             # HTML reporter plugin
  reports/                           # JUnit/JSON/message output files
    rate-limit/                      # Same three files for the serial low-limit phase
    health-failure/                  # Same three files for the serial health-failure phase
```

---

## How to Run

```bash
# Full acceptance suite: builds once, then runs all three phases (requires Docker services)
pnpm run test:acceptance

# Same three phases on the current dist/
pnpm run test:acceptance:skip-build

# Scoped run: every phase receives the selector and keeps its own tag constraint
pnpm run test:acceptance --tags "@app-rate-limit"

# Low-limit phase only: the exact @rate-limit-429 tag runs the serial profile alone
pnpm run test:acceptance --tags "@rate-limit-429"

# One feature file or one scenario line: every phase is filtered by the path
pnpm run test:acceptance tests/acceptance/features/app/app-rate-limit.feature:8
```

> **Prerequisites**: MongoDB must be running and reachable at the URL defined in `env/.env.test` (host port `27019`, published by the acceptance container). The suite builds the app (`pnpm run build`) unless `--skip-build` is passed.

### OpenAPI baseline

`app-openapi-contract.feature` diffs the generated `/docs-json` document against `tests/acceptance/features/app/openapi/openapi-contract.baseline.json`. The comparison normalizes key order and removes `info.version`, so a release bump never fails the gate. After an intentional contract change, regenerate the committed baseline with:

```bash
UPDATE_OPENAPI_BASELINE=1 pnpm run test:acceptance --tags @app-openapi-contract
```

The write mode runs the same normalization as the check, so the generated file is directly comparable on the next run. The semantic scenario pins the API-key scheme and the common, 404 and 409 error responses on the guarded operations listed in `tests/acceptance/features/step-definitions/app/constants/app-openapi-contract.constants.ts`; adding, renaming or removing a guarded route updates `GUARDED_PATH_PREFIXES`, `NOT_FOUND_OPERATIONS` and `CONFLICT_OPERATIONS` there.

### Three acceptance phases

`pnpm run test:acceptance` and `pnpm run test:acceptance:skip-build` both run the internal runner `scripts/tests/run-acceptance-tests.sh`. Every phase spawns the built `dist/main` against the Dockerized MongoDB for the application under test.

1. **Standard phase** — `configs/cucumber/cucumber.config.ts` with the `default` profile, four workers, every feature except the `@rate-limit-429` and `@health-failure` scenarios. `env/.env.test` sets `THROTTLER_DEFAULT_*` to `1` second / `1,000` requests and `THROTTLER_SUSTAINED_*` to `60` seconds / `100,000` requests, so the suite cannot throttle itself.
2. **Low-limit phase** — the same config file with the `lowLimit` profile (`--profile lowLimit`), one worker, only `@rate-limit-429`, started as a fresh Cucumber process whose environment sets a `60` second / `2` request default tier and keeps the sustained tier high. `env/.env.test` is loaded with dotenv, which never overrides an already-set process variable, so the overrides win. This phase spawns its own app on port `4242` with the `goat-it-test-0` database.
3. **Health-failure phase** — the same config file with the `healthFailure` profile (`--profile healthFailure`), one worker, only `@health-failure`, started as a fresh Cucumber process against the normal application and database. This phase is serial because the MongoDB failpoint it installs is server-wide.

Each phase starts with a banner naming the phase, its profile and its tag expression, so a combined run stays readable.

The runner fails closed: a non-zero exit from any phase fails the command. A scoped invocation runs all three phases in order and passes the selector to each one unchanged; each phase adds its own tag constraint on top — the standard phase composes it with `and not @rate-limit-429 and not @health-failure`, the `lowLimit` profile composes it with `and @rate-limit-429`, and the `healthFailure` profile composes it with `and @health-failure` — so each matching scenario runs in exactly one phase and no selector is dropped. Repeated `--tags` flags are composed with `and`, matching Cucumber's own merge, and a phase that matches no scenario exits successfully. The only single-phase shortcut is the exact `@rate-limit-429` expression, which runs the serial low-limit profile alone.

The 429 scenario reuses the shared public client steps; `ofetch` retries a `429` GET once by default with no delay, so the blocked request is attempted twice and the last response is still the 429.

### Health-failure injection

The `@health-failure` scenarios exercise the `503` branch without stopping MongoDB or replacing the application. The Given step `the application readiness probe is failing` calls `world.enableMongoReadinessFailpoint()`, which installs a one-shot MongoDB `failCommand` failpoint on the `ping` command with error code `2`. The real `MongooseHealthIndicator` then reports the database as down, and the real `GlobalExceptionFilter` returns the sanitized `503` response. `errorCode: 2` is a command error that leaves the connection usable, so the next ping succeeds and the app stays healthy for later scenarios; the `After` hook runs for every scenario and calls `world.disableMongoReadinessFailpoint()` to turn an unconsumed failpoint off.

The failpoint is server-wide, which is why the `healthFailure` profile runs serially. The health GET and HEAD steps set `retry: 0` so `ofetch` does not retry the first `503` and store a later `200`. The `503` scenarios assert the sanitized body and `Cache-Control: no-store`; the HEAD variant asserts the status and headers without a body.

### Docker services

The acceptance suite needs the Mongo container defined in `docker/goat-it-api-acceptance-tests/docker-compose.yml` (container port `27017` published on host port `27019`, so a local MongoDB on the default port never conflicts):

| Command                                      | Effect                                                                                                                                                              |
|----------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `pnpm run docker:acceptance-tests:start`     | Starts MongoDB, waits for its healthcheck (`docker compose up --wait`) and keeps the named `mongodb_data_container` volume.                                          |
| `pnpm run docker:acceptance-tests:stop`      | Removes the container and network, but keeps the named volume, so a later `start` resumes with the same data.                                                       |
| `pnpm run docker:acceptance-tests:reset`     | **Discards** the named `mongodb_data_container` volume (`docker compose down --volumes`), then starts a fresh MongoDB.                                              |

The container starts `mongod` with `--setParameter enableTestCommands=1`, which exposes the `failCommand` failpoint used by the health-failure phase. This flag is acceptance-only and must never be set on a production deployment. Its healthcheck uses `hello`, not `ping`, so the container probe never consumes the one-shot failpoint.

`reset` is the only command that throws the acceptance database away. Per-scenario `resetTestDatabase()` still drops and recreates every collection, so scenarios never depend on data from a previous run even across a `stop`/`start`; use `reset` when the volume itself may be corrupted or was migrated unexpectedly.

`pnpm run test:acceptance` also runs `pnpm run test:migrations` before the Cucumber phases. The migration test uses the acceptance MongoDB on port `27019` but its own databases, `goat-it-migrations-test` and `goat-it-migrations-fixture`; it never touches `goat-it-test`. A migration failure stops the acceptance gate. The procedure is in [migrations.md](migrations.md).

---

## Lifecycle & Hooks

All hooks live in `tests/acceptance/support/hooks.ts`. They execute in this order per test run:

### `BeforeAll`

1. Loads `env/.env.test` via `loadEnvTestConfig()`.
2. Connects to MongoDB via `connectToTestDatabase()`.
3. Spawns the built app directly (`node dist/main` with `NODE_ENV=test`, detached) and waits for the HTTP health endpoint to respond (`serveAppForAcceptanceTests()`). The app listens on `getAppBaseUrl()` (`http://0.0.0.0:<4242 + CUCUMBER_WORKER_ID>`). The build itself is produced by the `pnpm run test:acceptance` script before Cucumber starts.
4. Stores the child process reference and log manager in the `processes` object.

### `Before` (each scenario)

1. Drops and recreates all MongoDB collections via `resetTestDatabase()` — every scenario starts with a clean database.
2. Attaches the app `ChildProcess` to `this.appProcess` on the `GoatItWorld` instance.

### `After` (each scenario)

1. If the scenario **failed**, flushes the app's stdout/stderr ring buffer and prints the tail to the console, then prints the World state (last request, last payload, last response) via `flushAndPrintScenarioFailureDebug()`.
2. In a `finally` block, turns off the Mongo readiness failpoint when a health-failure scenario left it active (`disableMongoReadinessFailpoint()`), so cleanup runs even when diagnostics fail.

### `AfterAll`

1. Disconnects MongoDB via `closeTestDatabaseConnection()`.
2. Kills the app process via `killAppProcess()` — sends `SIGTERM` to the app's process group and escalates to `SIGKILL` after `APP_FORCE_KILL_TIMEOUT_MS`. The hook itself runs with an explicit `HOOKS_AFTER_ALL_TIMEOUT_MS` budget so the force-kill cannot collide with Cucumber's default 5s hook timeout.

---

## GoatItWorld (Custom World)

Defined in `tests/acceptance/support/types/world.types.ts`. Registered with `setWorldConstructor(GoatItWorld)` in hooks.

All step function bodies must declare `this: GoatItWorld`.

### Properties

| Property            | Type                                          | Description                                                                                               |
|---------------------|-----------------------------------------------|-----------------------------------------------------------------------------------------------------------|
| `lastFetchResponse` | `FetchResponse<unknown> \| undefined`         | The response from the last HTTP call: an `ofetch` response, or the early-response `node:http` response for oversized-body requests. |
| `appProcess`        | `ChildProcessWithoutNullStreams \| undefined` | Reference to the running app child process.                                                               |
| `models`            | `{ questions, questionThemes }`               | Mongoose `Model` instances for direct DB access in fixtures.                                              |
| `payload`           | `Record<string, unknown>`                     | The pending request body. Built by Given steps, consumed by When steps. Reset to `{}` after each request. |
| `lastPayload`       | `Record<string, unknown>`                     | Snapshot of `payload` taken just before each request fires.                                               |

### Methods

| Method                                                    | Description                                                                                                                                                            |
|-----------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `fetchAndStoreResponse(endpoint, fetchOptions?)`          | Fires the request via the `ofetch` instance. Swallows `ofetch` errors so that non-2xx responses are still stored in `lastFetchResponse` without throwing.              |
| `enableMongoReadinessFailpoint()`                         | Installs the one-shot `failCommand` failpoint on `ping` through the test-client MongoDB connection. Used by the health-failure scenarios.                             |
| `disableMongoReadinessFailpoint()`                        | Turns the readiness failpoint off when it was active; a no-op otherwise.                                                                                              |
| `fetchOversizedBodyAndStoreResponse(endpoint, options)`   | Sends only the request headers with a declared `Content-Length` above the body limit, then stores the early `413` response. Used by the oversized-body scenario to avoid the transport-level `EPIPE` race. |
| `expectLastResponseJson<T>(schema)`                       | Parses `lastFetchResponse._data` through the provided Zod schema and returns typed `T`. Throws if no response is stored.                                               |
| `expectLastResponseText()`                                | Returns `lastFetchResponse._data` as a raw string. Throws if the data is not a string.                                                                                 |
| `expectLastResponseHeaderToBe(headerName, value)`         | Reads the stored response's header and throws when it differs from the expected value, or when no response is stored. Used by HEAD scenarios that cannot parse a body. |
| `expectLastResponseHeaderToBeAbsent(headerName)`          | Reads the stored response's header and throws when it is present. Pins a header the API must never expose, such as `X-Powered-By`.                                     |
| `expectLastResponseHeaderToBePresent(headerName)`         | Reads the stored response's header and throws when it is absent. Pins a header that must always be emitted, such as a static-asset validator.                          |
| `expectLastResponseHeaderNotToContain(headerName, value)` | Reads the stored response's header and throws when one of its comma-separated tokens equals the forbidden value (case-insensitive); an absent header passes.           |

### Internal details

- The `ofetch` instance is created once per world with `baseURL` from `getAppBaseUrl()` (`http://0.0.0.0:<4242 + CUCUMBER_WORKER_ID>`).
- The readiness failpoint is installed through the test client's Mongoose connection (`models.questions.db.db.admin()`), not the application connection; the failpoint itself is server-wide.
- The `onRequest` hook clears `lastFetchResponse`, snapshots `payload` into `lastPayload`, and resets `payload` to `{}`.
- The `onResponse` hook stores the raw response in `lastFetchResponse`.
- Mongoose models are registered directly from source schemas (`QUESTION_MONGOOSE_SCHEMA`, `QUESTION_THEME_MONGOOSE_SCHEMA`) so the same schema definitions used by the app are reused.

---

## Fixtures

Fixtures are pre-built sets of Mongoose document stubs inserted into the test database by `Given` steps. They provide a deterministic, known state for scenarios to query or reference.

### Registry and inserters

`tests/acceptance/support/fixtures/constants/fixture.constants.ts` defines two constants:

- **`FIXTURE_REGISTRY`**: maps `domain → name → { data, dependencies? }`.
  - `data`: a `readonly` array of Mongoose document stubs built using faketories from `@faketories/...`.
  - `dependencies`: optional array of `[domain, name]` tuples that must be loaded before this fixture.
- **`FIXTURE_INSERTERS`**: maps each domain to an async function that calls `world.models.<collection>.insertMany(data)`.

### Loading fixtures: `loadFixture`

```ts
import { loadFixture } from "@acceptance-support/fixtures/helpers/fixture.helpers";

await loadFixture(world, "question-theme", "five-question-themes");
await loadFixture(world, "question", "five-questions"); // auto-loads its question-theme dependency first
```

- Dependencies are resolved recursively and in declared order.
- Circular dependency detection throws an error immediately.
- The `loadedKeys` parameter is internal — never pass it when calling externally.

### Available fixture sets

The registry in `tests/acceptance/support/fixtures/constants/fixture.constants.ts` is authoritative; the table below lists the common sets used in the examples.

| Domain           | Name                               | Dependencies                                      | Description                                              |
|------------------|------------------------------------|---------------------------------------------------|----------------------------------------------------------|
| `question-theme` | `five-question-themes`             | —                                                 | Five question themes (science, history, geography, …).   |
| `question-theme` | `two-english-only-question-themes` | —                                                 | Two themes with English labels only.                     |
| `question`       | `five-questions`                   | `question-theme/five-question-themes`             | Five questions referencing the five-question-themes set. |
| `question`       | `two-english-only-questions`       | `question-theme/two-english-only-question-themes` | Two questions with English content only.                 |

### Fixture entries

Individual document stubs within a set are exported as named constants (e.g., `FIVE_QUESTION_THEMES_FIXTURE_SCIENCE_ENTRY`) so that payloads can reference their `_id` values and assertions can compare specific records.

### Fixture file conventions

- Sets live under `support/fixtures/<domain>/sets/<set-name>.fixture-set.ts`.
- Each set is typed as `as const satisfies ReturnType<typeof createFake...Document>[]`.
- IDs are deterministic (hardcoded `Types.ObjectId` values) so payloads and assertions remain stable across runs.

### Adding a new fixture set

1. Create the set file under `support/fixtures/<domain>/sets/<set-name>.fixture-set.ts`.
2. Export individual entry constants you may need in payloads or assertions.
3. Register it in `FixtureRegistry` (type, `fixture.types.ts`) and `FIXTURE_REGISTRY` (constant, `fixture.constants.ts`).
4. Add a `FIXTURE_INSERTERS` entry if you are introducing a new domain.

---

## Payloads

Payloads are deterministic request body objects that are set by `Given` steps and consumed by `When` steps.

### Registry

`tests/acceptance/support/payloads/constants/payload.constants.ts` exports a `PAYLOADS` constant typed as:

```ts
Record<PayloadScope, Record<PayloadType, Record<string, object>>>
```

Addressed in feature files by three coordinates: **scope**, **type**, and **name**.

### Available payloads

The registry in `tests/acceptance/support/payloads/constants/payload.constants.ts` is authoritative; the table below lists the common payloads used in the examples.

| Scope                       | Type       | Name             | Description                                                                                                         |
|-----------------------------|------------|------------------|---------------------------------------------------------------------------------------------------------------------|
| `question`                  | `creation` | `complete`       | A complete valid question creation body. References `FIVE_QUESTION_THEMES_FIXTURE_SCIENCE_ENTRY._id` for theme IDs. |
| `question-theme`            | `creation` | `complete`       | A complete valid question-theme creation body.                                                                      |
| `question-theme-assignment` | `creation` | `primaryHistory` | A question-theme assignment body for the primary history theme.                                                     |

### Payload file conventions

- Files live under `support/payloads/<domain>/<type>/<name>-<domain>.<type>-payload.ts`.
- Payloads are built using faketories overridden with concrete, deterministic values (no `faker` randomness). Every faketory-randomised optional field must be overridden explicitly; use `applicableLocales: undefined` when the payload must stay unrestricted.
- Each payload file exports a `build<Name>` function and a frozen constant built from it. Register the builder in `support/payloads/constants/payload-builders.constants.ts`; the registry must mirror the `PAYLOADS` coordinates.
- `BeforeAll` runs `assertPayloadsAreDeterministic()` from `support/payloads/helpers/payload-determinism.helpers.ts`: it checks that every registered payload has a builder and rebuilds each builder 20 times, failing on any serialized difference.
- They reference fixture entry `_id`s (e.g., `FIVE_QUESTION_THEMES_FIXTURE_SCIENCE_ENTRY._id.toString()`) to match what will be in the database.

### Overriding payload values

The shared `When` step `the request payload is overridden with the following values:` deep-patches `world.payload` using a DataTable:

```gherkin
When the request payload is overridden with the following values:
| path           | type    | value     |
| author.role    | string  | ai        |
| author.name    | string  | GoatItGPT |
| themes[0].isPrimary | boolean | false  |
| optional       | undefined |         |
```

- **`path`**: dot-notation or bracket-notation path into the payload object.
- **`type`**: one of `string`, `integer`, `float`, `boolean`, `array`, `undefined`.
- **`value`**: the new value (parsed according to `type`; leave empty for `undefined`).
- `array` values must be valid JSON arrays (e.g., `["a", "b"]`).
- `string` values wrapped in `"..."` or `'...'` have their quotes stripped.

Patching uses `crush` (flatten to dot paths) from `radashi`, then rebuilds the nested object with the local
`reconstructPayloadWithUndefined` helper from `request.steps.helpers.ts` (which preserves explicit `undefined`
values, unlike `construct`), so you can target deeply nested fields and array indices safely.

---

## Step Definitions

### General Rules

- Step files are named `<domain>[-<sub>].<given|when|then>-steps.ts` and colocated under the matching `step-definitions/` subfolder.
- Step regex patterns use named capture groups: `/^the admin retrieves the question with id "(?<id>[^"]+)"$/u`.
- All step functions declare `this: GoatItWorld` as their first parameter.
- Step helpers (pure assertion/utility functions) live in `helpers/` subfolders next to the step files. They are **not** step definitions — they are called by Then steps to keep step bodies readable.
- DataTable schemas live in `datatables/` subfolders next to the step files.

### Given Steps

`Given` steps set up the preconditions for a scenario: database state and request payload.

**Loading a fixture set:**

```gherkin
Given the database is populated with question themes fixture set with name "five-question-themes"
Given the database is populated with question fixture set with name "five-questions"
```

These steps call `loadFixture(world, domain, name)`. Domain-specific `Given` steps live alongside the domain's step files.

**Setting the request payload:**

```gherkin
Given the request payload is set from scope "question", type "creation" and name "complete"
```

This shared step looks up `PAYLOADS[scope][type][name]` and assigns the result to `world.payload`. An error is thrown if the combination does not exist.

### When Steps

`When` steps fire HTTP requests. Each step builds a `FetchOptions` object via `createFetchOptions()` and calls `this.fetchAndStoreResponse(endpoint, options)`, except the documented oversized-body step, which uses the raw transport described in [Request Helpers](#request-helpers). When a step must send a header the typed options do not cover (for example `X-Forwarded-For` or a caller-supplied request ID), pass it through `extraHeaders`; overrides are applied last and case-insensitively, so they replace a generated header with the same name.

**Typical pattern:**

```ts
When(/^the admin creates a new question with the request payload$/u, async function (this: GoatItWorld) {
  const fetchOptions = createFetchOptions({
    apiKey: APP_ADMIN_API_KEY,
    method: "POST",
    body: this.payload,
  });
  await this.fetchAndStoreResponse("/admin/questions", fetchOptions);
});
```

**Overriding the payload (shared When step):**

```gherkin
When the request payload is overridden with the following values:
| path  | type   | value |
| ...   | ...    | ...   |
```

See [Payloads — Overriding payload values](#overriding-payload-values) for the full DataTable format.

### Then Steps

`Then` steps assert on the response. They call `this.expectLastResponseJson<T>(ZOD_SCHEMA)` to parse `lastFetchResponse._data`, then use `expect` to assert.

**Typical pattern:**

```ts
Then(/^the response should contain the following admin question:$/u, function (this: GoatItWorld, dataTable: DataTable) {
  const row = validateDataTableAndGetFirstRow(dataTable, ADMIN_QUESTION_DATATABLE_SCHEMA);
  const question = this.expectLastResponseJson<AdminQuestionDto>(ADMIN_QUESTION_DTO);
  expectAdminQuestionDtoToMatch(question, row);
});
```

**The `<SET>` placeholder:**

When a DataTable cell contains `<SET>`, it means the field is expected to be present (defined, non-null and
non-undefined), and its actual value is captured for reuse in later steps of the same scenario. This is used
for generated IDs where the exact value cannot be known at authoring time.

### Shared Steps

Shared step definitions live under `features/step-definitions/shared/` and are available to all feature files.

#### Shared `Given` steps (`shared/request/request.given-steps.ts`)

| Step                                                                               | Action                                             |
|------------------------------------------------------------------------------------|----------------------------------------------------|
| `the request payload is set from scope "<scope>", type "<type>" and name "<name>"` | Sets `world.payload` from the `PAYLOADS` registry. |

#### Shared `When` steps (`shared/request/request.when-steps.ts`)

| Step                                                           | Action                                                                        |
|----------------------------------------------------------------|-------------------------------------------------------------------------------|
| `the request payload is overridden with the following values:` | Deep-patches `world.payload` using a DataTable of `path / type / value` rows. |

#### Shared `Then` steps (`shared/request/request.then-steps.ts`)

| Step                                                                                                       | Action                                                                                                                                                                |
|------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `the request should have succeeded with status code <N>`                                                   | Asserts `lastFetchResponse.status === N`. Validates `N` is a known success code.                                                                                      |
| `the request should have failed with status code <N> and the response should contain the following error:` | Asserts HTTP status and the `ApiResponseExceptionDto` shape (error, message, statusCode, optionally validationDetails).                                               |
| `the failed request's response should contain the following validation details:`                           | Parses `validationDetails` array and asserts each entry's fields (code, message, path, expected, received, origin, format, note, pattern, minimum, maximum, inclusive, keys, values). |
| `the response should not be cacheable`                                                                     | Asserts `Cache-Control` is `no-store`.                                                                                                                                |
| `the response should vary on the "Accept-Language" header`                                                 | Asserts the `Vary` header contains `Accept-Language`.                                                                                                                 |

---

## DataTable Helpers

`tests/acceptance/support/helpers/datatable.helpers.ts`

All DataTable cells are raw strings. These helpers bridge the gap between Cucumber's string-only DataTable format and typed Zod schemas.

### Coercion validators

| Function                       | Returns                          | Behavior                                                                 |
|--------------------------------|----------------------------------|--------------------------------------------------------------------------|
| `zCoerceOptionalBoolean()`     | `ZodType<boolean \| undefined>`  | Empty string → `undefined`; `"true"` → `true`; `"false"` → `false`.      |
| `zCoerceOptionalString()`      | `ZodType<string \| undefined>`   | Empty string → `undefined`; any other string passes through.             |
| `zCoerceOptionalNumber()`      | `ZodType<number \| undefined>`   | Empty string → `undefined`; numeric string → `Number(value)`.            |
| `zCoerceOptionalStringArray()` | `ZodType<string[] \| undefined>` | Empty string → `undefined`; comma-separated string → trimmed `string[]`. |

### Row parsing helpers

```ts
// Parse all rows through schema, return T[]
validateDataTableAndGetRows(dataTable, SCHEMA);

// Parse only the first row, return T
validateDataTableAndGetFirstRow(dataTable, SCHEMA);
```

Both throw a descriptive error if the DataTable is empty or fails Zod validation.

### Defining a DataTable schema

```ts
import { z } from "zod";
import { zCoerceOptionalBoolean, zCoerceOptionalString } from "@acceptance-support/helpers/datatable.helpers";

const MY_DATATABLE_SCHEMA = z.strictObject({
  name: z.string(),
  isActive: zCoerceOptionalBoolean(),
  description: zCoerceOptionalString(),
});
```

Use `z.strictObject` to catch extra/misspelled columns at test time.

---

## Locale Helpers

`tests/acceptance/features/step-definitions/shared/locale/`

### `createZLocalizedDataTableRowSchema`

Creates a Zod schema for a DataTable where each row has a `locale` column and one localized field column:

```ts
const STATEMENT_ROW_SCHEMA = createZLocalizedDataTableRowSchema("statement");
// Produces: z.strictObject({ locale: z.enum(LOCALES), statement: z.string() })
```

Used for tables like:

```gherkin
| locale | statement                  |
| en     | Who discovered penicillin? |
| fr     | Qui a découvert ...        |
```

### Step helpers (`locale.steps.helpers.ts`)

- `expectLocalizedTextFieldToBe(entity, field, locale, expectedValue)` — asserts a single localized field matches an expected string.
- `expectLocalizedTextsFieldToBe(entity, field, locale, expectedValues)` — asserts an array-valued localized field (e.g. trivia) matches expected strings.

---

## Request Helpers

`tests/acceptance/support/helpers/request.helpers.ts`

### `createFetchOptions(options?)`

Builds an `ofetch` `FetchOptions` object from `AppFetchOptions`:

```ts
type AppFetchOptions = {
  apiKey?: string;       // If provided, sets the goat-it-api-key header
  locale?: Locale | "*"; // Sets Accept-Language header; defaults to "*"
  method?: "GET" | "HEAD" | "POST" | "PATCH" | "DELETE" | "OPTIONS"; // HTTP method; defaults to ofetch's default (GET)
  body?: Record<string, unknown>; // JSON-serialized as request body
  rawBody?: string;      // Sent verbatim, including ""; takes precedence over body
  contentType?: string;  // Forwarded verbatim as the Content-Type header
  query?: Record<string, string | string[]>;
  origin?: string;       // Forwarded verbatim as the Origin header
  accessControlRequestMethod?: string;  // Forwarded as Access-Control-Request-Method
  accessControlRequestHeaders?: string; // Forwarded as Access-Control-Request-Headers
  extraHeaders?: Record<string, string>; // Escape hatch for any header the typed options do not cover; applied last and case-insensitively replaces a generated header with the same name
  retry?: number | false; // ofetch retry count; OPTIONS requests default to 0
};
```

If `apiKey` is `undefined`, no API key header is sent (tests the unauthenticated path).
`rawBody` is never serialized: use it for malformed, empty or oversized payloads and for any body that must reach the server byte-for-byte. `ofetch` adds its own `content-type: application/json` only when no `Content-Type` is supplied, so always pair a raw body with `contentType` when the media type matters.

`origin`, `accessControlRequestMethod` and `accessControlRequestHeaders` are forwarded verbatim, so a CORS preflight is a typed, assertable request that does not touch the production CORS configuration: a scenario can ask permission for a header (for example `goat-it-api-key`) without sending a credential. `retry` overrides ofetch's retry count, which is `1` for a non-payload method such as `OPTIONS`; the helper sets it to `0` for `OPTIONS` so a preflight assertion always inspects the first attempt.

```ts
// Authenticated GET
createFetchOptions({ apiKey: APP_GAME_API_KEY });

// Authenticated POST with payload
createFetchOptions({
  apiKey: APP_GAME_API_KEY,
  method: "POST",
  body: this.payload
});

// Raw JSON body, sent byte-for-byte
createFetchOptions({
  apiKey: APP_GAME_API_KEY,
  method: "POST",
  rawBody: "{",
  contentType: "application/json"
});

// Unauthenticated (no API key header at all)
createFetchOptions();

// Scoped to a specific locale
createFetchOptions({
  apiKey: APP_GAME_API_KEY,
  locale: "fr"
});
```

### `fetchOversizedBodyResponse(endpoint, options)`

Sends only the request headers with a declared `Content-Length` derived from `rawBody`, then reads the response without transmitting the body. The scenario step calls `world.fetchOversizedBodyAndStoreResponse(...)`, which stores the resulting `413` response on the World like any other request.

This is deliberately not an `ofetch` call. When a client streams an oversized body, Fastify rejects it as soon as the declared `Content-Length` exceeds the body limit and closes the connection; a transport that is still writing can then fail with `write EPIPE` before it reads the `413`, making the scenario flaky. Fastify rejects on the declared length before parsing any body byte, so sending the headers alone exercises the same guard without the write-vs-response race. Do not replace this helper with a regular `fetch`/`ofetch` call for an oversized body.

---

## Feature Files

### Tagging convention

```gherkin
@question @create-question @admin

Feature: Create Question as Admin
```

Tags: `@<domain>`, `@<feature-slug>`, `@<audience>` (e.g. `@admin`, `@public`).

### Gherkin keyword semantics

| Keyword | Purpose                                                    |
|---------|------------------------------------------------------------|
| `Given` | Set up DB state (fixtures) and request payload.            |
| `When`  | Fire an HTTP request.                                      |
| `Then`  | Assert HTTP status code and response body.                 |
| `And`   | Continue the most recent `Given`, `When`, or `Then` block. |

### Standard scenario structure

```gherkin
Scenario: Creating a question with complete data as admin
Given the database is populated with question themes fixture set with name "five-question-themes"
And the request payload is set from scope "question", type "creation" and name "complete"
When the admin creates a new question with the request payload
Then the request should have succeeded with status code 201
And the response should contain the following admin question:
| id    | category | status |
| <SET> | trivia   | active |
```

### Validation error scenario structure

```gherkin
Scenario: Trying to create a question with empty English statement
Given the database is populated with question themes fixture set with name "five-question-themes"
And the request payload is set from scope "question", type "creation" and name "complete"
When the request payload is overridden with the following values:
| path                 | type   | value |
| content.statement.en | string |       |
And the admin creates a new question with the request payload
Then the request should have failed with status code 400 and the response should contain the following error:
| error       | statusCode | message                 | validationDetails |
| Bad Request | 400        | Invalid request payload | <SET>             |
And the failed request's response should contain the following validation details:
| code      | message                                           | path                 | origin | minimum | inclusive |
| too_small | Too small: expected string to have >=1 characters | content.statement.en | string | 1       | true      |
```

### `<SET>` placeholder

In a Then DataTable, `<SET>` in a cell means:

- The field must be present (defined, non-null and non-undefined).
- The actual value is captured and can be reused by subsequent steps (e.g. referencing the generated `id` in a follow-up `When` step).

---

## Logging & Debugging

The acceptance suite captures the app's stdout and stderr into a fixed-size ring buffer during a test run. On scenario failure the buffer is flushed and the last `N` lines of application logs are printed alongside the World debug dump (last request URL, last payload, last response body).

Log files written to `tests/acceptance/logs/` during a run contain the full stdout/stderr of the spawned app process.

To force log output even on passing scenarios, add a breakpoint or temporarily change the condition in `flushAndPrintScenarioFailureDebug()` (`tests/acceptance/support/helpers/setup/setup.helpers.ts`).

---

## Path Aliases

| Alias                    | Resolves to                       |
|--------------------------|-----------------------------------|
| `@acceptance-support/*`  | `tests/acceptance/support/*`      |
| `@acceptance-features/*` | `tests/acceptance/features/*`     |
| `@faketories/*`          | `tests/shared/utils/faketories/*` |
| `@mocks/*`               | `tests/unit/utils/mocks/*`        |
| `@src/*`                 | `src/*`                           |
| `@question/*`            | `src/contexts/question/*`         |
| `@shared/*`              | `src/shared/*`                    |

---

## How To: Add a New Acceptance Test

Follow these steps when adding acceptance coverage for a new or existing feature.

### 1. Write the feature file

Create `tests/acceptance/features/contexts/<context>/<audience>/<feature-slug>.feature`.

- Add tags: `@<domain> @<feature-slug> @<audience>`.
- Write a `Feature:` block describing the capability.
- Add one `Scenario:` per behavior (happy path, each error path, boundary cases).
- Use existing shared steps where possible (`the request payload is set...`, `the request should have succeeded...`, etc.).

### 2. Add or reuse a fixture set

If the scenario needs pre-existing database data:

- Check if an existing fixture set under `support/fixtures/<domain>/sets/` covers your needs.
- If not, create a new `.fixture-set.ts` file using faketories from `@faketories/...` with deterministic IDs.
- Register the set in `FixtureRegistry` (type) and `FIXTURE_REGISTRY` (constant), and add a `FIXTURE_INSERTERS` entry if introducing a new domain.
- Export individual entry constants for any documents your payload or assertions will reference by ID.

### 3. Add or reuse a payload

If the scenario sends a request body:

- Check if an existing payload under `support/payloads/<domain>/<type>/` covers your needs.
- If not, create a new `<name>-<domain>.<type>-payload.ts` file. Build it using faketories with concrete overrides (no randomness). Reference fixture entry `_id`s where needed.
- Register it in the `PAYLOADS` constant (`payload.constants.ts`) under the correct `scope / type / name`.

### 4. Write step definitions

If the feature uses steps not yet implemented:

- **Given steps**: add to `tests/acceptance/features/step-definitions/contexts/<context>/<audience>/*.given-steps.ts` (use the `*.given-steps.ts` filename glob so multiple files may coexist).
  - For DB setup: call `loadFixture(world, domain, name)`.
- **When steps**: add to `tests/acceptance/features/step-definitions/contexts/<context>/<audience>/*.when-steps.ts`.
  - Build fetch options via `createFetchOptions({ apiKey, method, body })`; add `rawBody` (and `contentType`) when the exact bytes or the media type matter, and `extraHeaders` when a step must send a header the typed options do not cover.
  - Call `this.fetchAndStoreResponse(endpoint, fetchOptions)`. For an oversized body, use the raw `node:http` path documented in [Request Helpers](#request-helpers) instead.
- **Then steps**: add to `tests/acceptance/features/step-definitions/contexts/<context>/<audience>/*.then-steps.ts`.
  - Parse response with `this.expectLastResponseJson<T>(ZOD_SCHEMA)`.
  - Assert with `expect(actual).toStrictEqual(expected)` or a helper from `helpers/`.
- **Constants**: put feature-specific step constants in a colocated `constants/<feature>.constants.ts` file; never declare module-level value constants in a step file.

### 5. Define DataTable schemas

For any new DataTable:

- Create or update `datatables/<domain>.datatables.schemas.ts` next to the step file.
- Use `z.strictObject({...})` so unknown columns fail fast.
- Use `zCoerceOptionalBoolean/String/Number/StringArray()` for optional columns (empty string → `undefined`).

### 6. Write step helpers (for Then steps)

For non-trivial response assertions:

- Create or update `helpers/<domain>.steps.helpers.ts` next to the step file.
- Helpers are pure functions — they take parsed DTO objects and DataTable rows, and use `expect` to assert. They do not register Cucumber steps.

### 7. Run the suite

```bash
pnpm run test:acceptance
```

Fix any failures before merging. Acceptance tests must pass in CI alongside lint, typecheck, and unit tests.
