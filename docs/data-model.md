# Data model

The persisted MongoDB data model: collections, fields, indexes, references, aggregation pipelines, connection setup, topology and migration posture. Every claim cites a repository path that exists; known gaps are recorded under Migration posture.

## Table of Contents

- [Audience](#audience)
- [Related guides](#related-guides)
- [Connection and bootstrap](#connection-and-bootstrap)
- [Collections](#collections)
- [`questions` collection](#questions-collection)
- [`question_themes` collection](#question_themes-collection)
- [Indexes](#indexes)
- [References and integrity](#references-and-integrity)
- [Aggregation pipelines](#aggregation-pipelines)
- [Document types and insert payloads](#document-types-and-insert-payloads)
- [Migration posture](#migration-posture)

## Audience

Contributors, reviewers and operators.

## Related guides

- [architecture.md](architecture.md) — placement and persistence boundaries.
- [performance.md](performance.md) — query plans and indexes.
- [operations.md](operations.md) — runtime, release and backups.

## Connection and bootstrap

- `DatabaseModule` (`src/infrastructure/database/database.module.ts`) registers `MongooseModule.forRootAsync` with `DatabaseService` (`src/infrastructure/database/providers/database.service.ts`), which builds the URI `mongodb://<MONGODB_HOST>:<MONGODB_PORT>` and sets `dbName` to `MONGODB_DATABASE` (default `"goat-it"`, `src/infrastructure/api/config/constants/env.constants.ts`).
- Connection options: `serverSelectionTimeoutMS: 5000`, `connectTimeoutMS: 5000`, `socketTimeoutMS: 10000`, `retryDelay: 3000`, `retryAttempts: 5` (`src/infrastructure/database/constants/database.constants.ts`) and `bufferCommands: false` (`src/infrastructure/database/providers/database.service.ts`); connection lifecycle listeners log "connected"/"disconnected" (`database.service.ts`). `socketTimeoutMS` (from `DATABASE_SOCKET_TIMEOUT_MS`) bounds inactivity on an established socket after the handshake — the handshake itself keeps the 5-second `connectTimeoutMS`. It is not a total query deadline: the driver may retry a read once, and a command with ongoing socket activity can outlast it. A socket timeout reaches the client as the generic sanitized `500`. Model-operation buffering is disabled: a query or write issued while MongoDB is unavailable fails within the 5-second `serverSelectionTimeoutMS` with the sanitized `500` when the driver cannot select a server, instead of waiting up to the Mongoose default buffering window. An operation sent on a socket the driver still considers usable waits up to `socketTimeoutMS` before it fails, and a retryable read may start another server-selection window; `/health` still answers `503` in about one second.
- Environment variables `MONGODB_HOST`, `MONGODB_PORT`, `MONGODB_DATABASE` are validated by `APP_ENV_SCHEMA` in `src/infrastructure/api/config/schemas/env.schema.ts` (port 1-65535, database name regex `^[\w-]+(?<!-)$`), mirrored in `env/.env.example`.
- Per-context persistence modules register exactly one Mongoose schema each: `QuestionPersistenceModule` (`src/contexts/question/infrastructure/persistence/question-persistence.module.ts`) and `QuestionThemePersistenceModule` (`src/contexts/question-theme/infrastructure/persistence/question-theme-persistence.module.ts`), both exporting their repository token.
- Acceptance tests run against a throwaway MongoDB: `docker/goat-it-api-acceptance-tests/docker-compose.yml` pins the `mongo` image tag (kept current by automated dependency updates), container `mongo-acceptance-tests`, container port 27017 published on host port 27019, `MONGO_INITDB_DATABASE: goat-it-api-acceptance-tests`, a named volume `mongodb_data_container:/data/db`, and a `mongosh` `hello` healthcheck; the container also starts with `--setParameter enableTestCommands=1` for the acceptance-only failpoint used by the health-failure phase, and the healthcheck deliberately uses `hello` rather than `ping` so it never consumes that one-shot failpoint. It is started by the `docker:acceptance-tests:*` scripts in `package.json`. The host port is not the default 27017 so a developer's local MongoDB never conflicts with the acceptance container. The volume survives `docker:acceptance-tests:stop` and is discarded by `docker:acceptance-tests:reset` (`down --volumes`). No production compose file exists in this repository; the private `goat-it-infra` repository owns the production and preproduction Compose stacks, and production MongoDB is external to the API container, configured by env.
- The target `goat-it-infra` runtime runs a single MongoDB node per environment on the same host, reachable only from the Compose network and publishing no port. There is no replica set, read preference or automatic failover: MongoDB is a single point of failure.
- A MongoDB restart or a host failure is a full API outage. The driver's 5-second `serverSelectionTimeoutMS` bounds the fast failure, while an established-socket operation keeps its 10-second `socketTimeoutMS`. Standalone MongoDB provides no retryable writes and no multi-document transactions.
- The private `goat-it-infra` repository owns the Compose stacks, host environment files and the backup/restore procedure; this repository ships neither the production Compose file nor the host secrets.

## Collections

Exactly two collections exist. `grep "collection:"` across `src/` matches only the two schema decorators below; the names are published constants (not inline strings):

| Collection | Constant | Published from |
|---|---|---|
| `questions` | `QUESTION_MONGOOSE_COLLECTION_NAME` | `src/contexts/question/contracts/persistence/question.persistence.contracts.constants.ts` |
| `question_themes` | `QUESTION_THEME_MONGOOSE_COLLECTION_NAME` | `src/contexts/question-theme/contracts/persistence/question-theme.persistence.contracts.constants.ts` |

All documents use `DEFAULT_MONGOOSE_SCHEMA_OPTIONS` (`src/shared/infrastructure/persistence/mongoose/constants/mongoose.constants.ts`): `timestamps: true` (adds `createdAt`/`updatedAt` `Date`s), `versionKey: false`, `_id: true`, `id: true`. Subdocuments use `DEFAULT_SUBDOCUMENT_MONGOOSE_SCHEMA_OPTIONS` (same base with `timestamps: false`, `_id: false`, `id: false`).

## `questions` collection

Schema: `src/contexts/question/infrastructure/persistence/mongoose/schemas/question.mongoose.schema.ts`, with sub-schemas in `schemas/question-theme-assignment/`, `schemas/question-content/`, `schemas/question-author/`, `schemas/question-rejection/` (all under `.../persistence/mongoose/schemas/`). Field bounds come from `src/contexts/question/domain/constants/question.constants.ts`.

| Field | Type | Constraints |
|---|---|---|
| `_id` | ObjectId | primary key from schema options (base type `MongooseCollectionSchemaBase`, `src/shared/infrastructure/persistence/mongoose/types/mongoose.types.ts`) |
| `themes` | array of `QuestionThemeAssignmentMongooseSchema` | required; custom `validate` enforces 1–3 items (`QUESTION_THEME_ASSIGNMENTS_MIN_ITEMS`/`_MAX_ITEMS`) |
| `themes[].themeId` | `Types.ObjectId` | required; no `ref` (nothing calls `populate()`; the pipeline resolves themes with `$lookup`) (`question-theme-assignment.mongoose.schema.ts`) |
| `themes[].isPrimary` | Boolean | required, default `false` |
| `themes[].isHint` | Boolean | required, default `false` |
| `content` | `QuestionContentMongooseSchema` | required (`question-content.mongoose.schema.ts`) |
| `content.statement` / `content.answer` | `LocalizedText` (en/fr/es/de/it/pt optional strings) | required |
| `content.context` | `LocalizedText` | optional |
| `content.trivia` | `LocalizedTexts` (locale → string arrays) | optional |
| `category` | String | required; enum `QUESTION_CATEGORIES = ["trivia", "lexicon", "riddle", "explanation"]` |
| `cognitiveDifficulty` | String | required; enum `["easy", "medium", "hard"]` |
| `isAdultContent` | Boolean | required; no default (every stored document carries it — see Migration posture) |
| `author` | `QuestionAuthorMongooseSchema` | required (`question-author.mongoose.schema.ts`) |
| `author.role` | String | required; enum `QUESTION_AUTHOR_ROLES = ["admin", "game", "ai"]` |
| `author.gameId` | `Types.ObjectId` | required when `author.role` is `game`; rejected on `admin`/`ai` |
| `author.name` | String | optional |
| `status` | String | required; enum `QUESTION_STATUSES = ["pending", "active", "archived", "rejected"]` |
| `sourceUrls` | String array | required; custom `validate` enforces 1–5 items (`QUESTION_SOURCE_URLS_MIN/MAX_ITEMS`); the API accepts only `http(s)` URLs |
| `applicableLocales` | String array | optional, default `undefined`; values enum `LOCALES` (`src/shared/domain/value-objects/locale/locale.constants.ts`) |
| `rejection` | `QuestionRejectionMongooseSchema` | optional (`question-rejection.mongoose.schema.ts`) |
| `rejection.type` | String | required when present; enum `QUESTION_REJECTION_TYPES = ["inappropriate-content", "incorrect-information", "poor-quality", "duplicate-question", "other"]` |
| `rejection.comment` | String | optional |
| `createdAt`, `updatedAt` | Date / Date | from schema options (base type `MongooseCollectionSchemaBase`, `src/shared/infrastructure/persistence/mongoose/types/mongoose.types.ts`) |

The shared localization sub-schemas are `LocalizedTextMongooseSchema` and `LocalizedTextsMongooseSchema` in `src/shared/infrastructure/persistence/mongoose/schemas/localized-text/` and `src/shared/infrastructure/persistence/mongoose/schemas/localized-texts/` (one optional `String` / `String[]` path per entry of `LOCALES`, `src/shared/domain/value-objects/locale/locale.constants.ts`), so adding a locale adds its storage path automatically.

## `question_themes` collection

Schema: `src/contexts/question-theme/infrastructure/persistence/mongoose/schemas/question-theme.mongoose.schema.ts`.

| Field | Type | Constraints |
|---|---|---|
| `_id` | ObjectId | primary key from schema options |
| `slug` | String | required; `unique: true`; `index: true` |
| `label` | `LocalizedText` | required (`Partial<LocalizedText>`) |
| `aliases` | `LocalizedTexts` | required |
| `description` | `LocalizedText` | required |
| `color` | String | optional (hex color validated at the API boundary; `SLUG_REGEX`/`HEX_COLOR_REGEX` live in `src/shared/application/dto/zod/validators/string/constants/string.zod.validators.constants.ts`) |
| `status` | String | required; enum `QUESTION_THEME_STATUSES = ["active", "archived"]`; default `DEFAULT_QUESTION_THEME_STATUS = "active"`; `index: true` (`src/contexts/question-theme/domain/constants/question-theme.constants.ts`) |
| `createdAt`, `updatedAt` | Date / Date | from schema options |

## Indexes

The context that owns a collection owns its indexes. Index declarations live only in the owning context's Mongoose schema; a cross-context `$lookup` consumer requests an index from the owner and never declares it. `DEFAULT_MONGOOSE_SCHEMA_OPTIONS` enables `autoIndex`, so missing indexes are built at application startup.

Declared indexes (locked by the colocated schema specs):

- `question_themes.slug` — `unique: true` + `index: true` (`question-theme.mongoose.schema.ts`). Backs the slug uniqueness rule; duplicate-key errors (`code 11000`, `MONGO_DUPLICATE_KEY_ERROR_CODE` in `mongoose.constants.ts`) are translated to `QuestionThemeSlugAlreadyExistsError` by `throwIfDuplicateKeyError` in `src/contexts/question-theme/infrastructure/persistence/mongoose/repository/helpers/question-theme/question-theme.mongoose.helpers.ts`.
- `question_themes.status` — `index: true` on the status path (`question-theme.mongoose.schema.ts`), backing the admin theme-list status filter.
- `questions { themes.themeId: 1, status: 1 }` — compound index declared on the parent schema (`question.mongoose.schema.ts`), backing `countLiveByThemeId`, theme-filtered question lists and the indexed theme-stats local/foreign join.
- Every collection also has the implicit `_id` index; no other index (compound, sparse, TTL) is declared anywhere. `questions.status` alone, `category`, `cognitiveDifficulty`, `author.role`, `isAdultContent` and the sort fields have no dedicated index — add one only after an `explain` measurement shows it is used.

The previous standalone `questions.themes.themeId` index is no longer declared: the compound index above has it as a prefix. Mongoose never drops indexes, so an existing deployment keeps `themes.themeId_1` until it is dropped manually after the compound index is built.

## References and integrity

- A question references its themes by `themes[].themeId` (`ObjectId`, indexed through the parent compound `{ themes.themeId: 1, status: 1 }` index), not by slug. The path declares **no** Mongoose `ref`: it is resolved by the `$lookup` on `question_themes` in `QUESTION_THEME_ASSIGNMENT_MONGOOSE_REPOSITORY_PIPELINE`, and the repository never calls `populate()`; a future `populate()` must add a `ref` naming the registered model (`QuestionThemeMongooseSchema`), never the collection. There is no back-reference: theme documents know nothing about questions; question usage is derived at query time.
- MongoDB has no foreign-key enforcement here, so integrity is application-enforced:
  - Theme existence on assignment is validated through the published `FindQuestionThemeByIdUseCase` / `GetQuestionThemesByIdsOrThrowUseCase` (published surface register, `docs/architecture.md` §5.2).
  - Archive protection: `QuestionThemeReferencedByLiveQuestionsError` (409 via `GlobalExceptionFilter`) when the theme still has live questions; `CountLiveQuestionsByThemeIdUseCase` counts `pending + active` (`src/contexts/question/infrastructure/persistence/mongoose/repository/question.mongoose.repository.ts` `countLiveByThemeId`).
  - Question creation rejects archived themes via `ReferencedQuestionThemeArchivedError` (`docs/architecture.md` §5.3).
  - The 3-theme maximum and 1-theme minimum are enforced by the conditional assignment writes; the domain read checks provide the fast error path. The schema `validate` functions reject out-of-range documents on Mongoose-validated writes (`create`/`save`/`validate`), but they are not update guards (`runValidators` is off) and direct driver inserts/restores bypass them; the conditional filters and the DTOs remain the authority for API writes (`docs/architecture.md` §5.5). A collection-level `$jsonSchema` validator would also reject direct driver writes; it is deferred to the versioned migration procedure tracked by #1412.
  - Cross-context consistency is deliberately best-effort (no distributed transaction, `docs/architecture.md` §5.5). Assignment and removal are conditional single-document writes: assignment filters on `_id`, the theme-not-assigned guard and the array-size bound; removal filters on `_id`, an existing non-primary assignment and the minimum-size bound. Primary assignment and promotion are single update pipelines that demote every other assignment in the same atomic write, so a reader never observes two primary themes. A no-match write returns `undefined` and the caller re-evaluates the stored state to surface the blocking invariant.
  - There is no hard delete: no repository method and no HTTP route deletes a question or theme. A manually deleted theme leaves an orphan reference; the question read throws `QuestionPersistenceMappingError` and the API answers 500 instead of a raw `TypeError`.

## Aggregation pipelines

- **Question reads.** `findAll`, `findById` and `findRandom` aggregate with `QUESTION_MONGOOSE_REPOSITORY_PIPELINE` (`src/contexts/question/infrastructure/persistence/mongoose/repository/pipelines/question.mongoose.repository.pipeline.ts`, composed of `QUESTION_THEME_ASSIGNMENT_MONGOOSE_REPOSITORY_PIPELINE` in `pipelines/question-theme-assignment/`): `$unwind themes` (preserving empty arrays) → `$lookup` into `question_themes` on `themes.themeId` → second `$unwind` → `$group` (keep `_root`, rebuild `themes` with `{ theme, isPrimary, isHint }`) → `$replaceWith` merge → `$set` `$sortArray` (primary first, then `theme.slug` ascending). `findAll` prepends filter `$match` stages (`buildQuestionAggregationFilterStages`, `.../repository/helpers/question-filter/question-filter.mongoose.helpers.ts`) and appends sort/limit stages; `findRandom` matches `status: "active"` + filters, then `$sample { size: limit }` before the pipeline, and shuffles the result client-side.
- **Sorting in aggregations.** `buildMongooseAggregationSortStages` (`src/shared/infrastructure/persistence/mongoose/helpers/mongoose/mongoose.helpers.ts`) emits a plain `$sort` (with `_id` tiebreaker) except for semantic fields, which use `$addFields { _sortPriority: { $indexOfArray: [...] } }` + `$sort` + `$unset`: `cognitiveDifficulty` and `status` for questions (`QUESTION_SEMANTIC_SORT_ORDERS`, `src/contexts/question/infrastructure/persistence/mongoose/constants/question.mongoose.constants.ts`).
- **Question stats** (`pipelines/question-stats/question-stats.mongoose.repository.pipeline.ts`): one `$facet` with a `$count` total, `$group`-then-`$replaceWith($arrayToObject)` rows for status/category/cognitiveDifficulty/author role/rejection type (rejection restricted to `status: "rejected"`), and fully/incompletely-translated counts via `buildIsFullyTranslatedMatchCondition` (`src/shared/infrastructure/persistence/mongoose/helpers/translation-completeness/translation-completeness.mongoose.helpers.ts`; mandatory fields `content.statement`/`content.answer`, optional `content.context`/`content.trivia` per `QUESTION_TRANSLATION_COMPLETENESS_FIELD_SPECS`).
- **Theme stats** (`src/contexts/question-theme/infrastructure/persistence/mongoose/repository/pipelines/question-theme-stats/question-theme-stats.mongoose.repository.pipeline.ts`): `$lookup` into `questions` with `localField: "_id"` / `foreignField` on the published theme-id field, then a sub-pipeline that matches `status: "active"` and counts the joined documents (field names via the published `QUESTION_THEME_USAGE_PERSISTENCE_FIELDS` contract, never hardcoded) → `$addFields activeQuestionCount` (`$ifNull`, default 0) → `$facet` (total, status rows, per-theme `byQuestionCount` sorted by slug projecting `themeId`/`themeSlug`/`activeQuestionCount`, translation-completeness counts with mandatory `label`/`aliases`/`description`). The local/foreign join can use the `questions { themes.themeId: 1, status: 1 }` index prefix; a correlated `$expr`/`$in` sub-pipeline could not, because MongoDB does not use multikey indexes under `$expr`.
- **Theme reads** do not aggregate: `findAll` uses `.find().sort().limit()` and `findById`/`findBySlug`/`findByIds` are direct queries (`src/contexts/question-theme/infrastructure/persistence/mongoose/repository/question-theme.mongoose.repository.ts`).

## Document types and insert payloads

- Document types: `QuestionMongooseDocument = HydratedDocument<QuestionMongooseSchema>` (`src/contexts/question/infrastructure/persistence/mongoose/types/question.mongoose.types.ts`) and `QuestionThemeMongooseDocument` (`.../question-theme/types/question-theme.mongoose.types.ts`); the aggregate shapes for `aggregate()` results (`QuestionAggregate`, `QuestionThemeAssignmentAggregate`) and the stats result shapes (`QuestionStatsAggregationResult`, `QuestionThemeStatsAggregationResult`) live in the same files.
- Insert payloads: `QuestionMongooseInsertPayload = Parameters<Model<...>["create"]>[0]` and `QuestionThemeAssignmentMongooseInsertPayload = QuestionMongooseDocument["themes"][number]` (`question.mongoose.types.ts`). `createQuestionMongooseInsertPayloadFromContract` (`src/contexts/question/infrastructure/persistence/mongoose/mappers/question.mongoose.mappers.ts`) converts contract `themeId` strings to `ObjectId`s and `sourceUrls` sets to arrays; theme inserts pass the creation contract to `model.create` directly (`question-theme.mongoose.repository.ts`).
- Writes are partial by design: `getCrushedDataForMongoPatchUpdate` flattens nested PATCH payloads into dot-notation `$set` fields, and Mongoose strips `undefined` keys, which is what makes the PATCH "omit ⇒ preserve" semantics work (`src/shared/infrastructure/persistence/mongoose/helpers/mongoose/mongoose.helpers.ts`).

## Migration posture

- **No migration tooling exists.** Grep for migration tooling (`migrate`/`migration` across `package.json`, `scripts/`, `src/`, `docker/`) finds nothing: no migrate-mongo, no Mongoose migrations module, no dedicated scripts. The docker-compose database is disposable acceptance-test infrastructure (`docker/goat-it-api-acceptance-tests/docker-compose.yml`), and production MongoDB is external via env.
- **Required-field compatibility — `questions.isAdultContent`.** The field was added as `required: true` with no default in `69444f71` (2026-09-25) and first shipped in v1.25.0 (2026-10-16), when the collection already existed. Both preproduction and production were verified to carry the field on every question, so no backfill was needed. A required field added to an existing collection must ship with a backfill (`$set` where the field is missing) or a safe default plus an aggregate read fallback: Mongoose defaults never apply to `aggregate()` results and `updateMany` never applies them. The versioned procedure is tracked by #1412.
- **Read-contract compatibility — `questions.sourceUrls`.** The API now accepts only `http(s)` source URLs and re-validates the same shape on response (`zQuestionSourceUrls`). Preproduction and production were verified to contain only `http(s)` values, so no document needs a rewrite. A legacy non-`http(s)` value would fail the strict response DTO and answer 500 until it is corrected; any future tightening of a response-validated field follows the same check-then-record rule.
- Consequently schema evolution relies on hand-coordinated data steps (a default, a backfill or both), and existing documents are never transformed in code. Adding or changing a schema field requires hand-coordinated changes to data, schema, mappers and consumers. Index changes follow the add-first / drop-manually rule recorded in Indexes: the declaration ships with the deployment, `autoIndex` builds it at startup, and a superseded index is dropped manually only after its replacement exists.
- Indexes are declared only in the schemas (see Indexes) and built at application startup through `autoIndex`. Nothing reconciles production indexes beyond that startup build: an index change ships with the deployment that needs it, and a large build must be scheduled with the release. Mongoose never drops an index, so a superseded index is dropped manually after its replacement exists. The operational procedure is in [operations.md § Database index builds](operations.md#database-index-builds).
