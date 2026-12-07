# Performance

The indexing policy, query and aggregation patterns, measured capacity, pagination and page-size limits, payload guidance and response caching. Every claim cites the repository file it is based on.

## Table of Contents

- [Audience](#audience)
- [Related guides](#related-guides)
- [Indexing policy and current indexes](#indexing-policy-and-current-indexes)
- [Query patterns](#query-patterns)
- [Pagination and limits](#pagination-and-limits)
- [Payload size guidance](#payload-size-guidance)
- [Measured capacity](#measured-capacity)
- [Performance decisions in docs/architecture.md](#performance-decisions-in-docsarchitecturemd)
- [Response caching](#response-caching)
- [Known limitations](#known-limitations)
- [GOAT audit decisions](#goat-audit-decisions)

## Audience

Contributors and reviewers of query performance.

## Related guides

- [architecture.md](architecture.md) — persistence boundaries.
- [data-model.md](data-model.md) — schemas and indexes.
- [operations.md](operations.md) — runtime bounds and failure behaviour.

## Indexing policy and current indexes

The context that owns a collection owns its indexes; a cross-context consumer requests an index from the owner and never declares it. `DEFAULT_MONGOOSE_SCHEMA_OPTIONS` (`file:src/shared/infrastructure/persistence/mongoose/constants/mongoose.constants.ts`) enables `autoIndex`, so missing indexes are built at application startup. Measure with `explain` before adding one, and do not add speculative indexes.

| Collection | Index | Source |
|---|---|---|
| `question_themes` | unique index on `slug` | `@Prop({ unique: true, index: true })` in `file:src/contexts/question-theme/infrastructure/persistence/mongoose/schemas/question-theme.mongoose.schema.ts` |
| `question_themes` | index on `status` | `@Prop({ index: true })` in the same schema |
| `questions` | compound `{ themes.themeId: 1, status: 1 }` | `QUESTION_MONGOOSE_SCHEMA.index(...)` in `file:src/contexts/question/infrastructure/persistence/mongoose/schemas/question.mongoose.schema.ts` |
| `questions` | default `_id` index only otherwise | the schema declares no other top-level index |

The `slug` unique index doubles as the race-safe slug-deduplication backstop (duplicate key code `MONGO_DUPLICATE_KEY_ERROR_CODE = 11000`, same constants file, mapped in `file:src/contexts/question-theme/infrastructure/persistence/mongoose/repository/helpers/question-theme/question-theme.mongoose.helpers.ts`). The compound `questions` index is the indexed prefix for `countLiveByThemeId`, theme-filtered question lists and the theme-stats local/foreign join. The production-shaped data is entirely `active`, so a status-only index has no selectivity and is not added.

### Index plan verification

The index decisions were checked with `explain("executionStats")` against the acceptance MongoDB, not measured under production volume: the 60-document fixture proves the planner uses each index, not that the index was needed.

- `countLiveByThemeId` (`themes.$elemMatch.themeId` plus `status: { $in: [pending, active] }`) and theme-filtered question lists both select the compound `{ themes.themeId: 1, status: 1 }` (`themes.themeId_1_status_1`); the theme-stats `$lookup` reports `indexesUsed: ["themes.themeId_1_status_1"]`, zero collection scans and zero document fetches on the joined side.
- The admin theme list with a `status` filter selects `question_themes.status_1`, with `docsExamined` equal to the number of archived themes.
- A correlated `$expr`/`$in` sub-pipeline cannot use a multikey index, which is why the theme-stats join uses the `localField`/`foreignField` form.
- Reproduce against the acceptance MongoDB (`pnpm run docker:acceptance-tests:start`) with `db.questions.find({ themes: { $elemMatch: { themeId: <id> } }, status: { $in: ["pending", "active"] } }).explain("executionStats")` and read `winningPlan.indexName`, `totalDocsExamined` and `totalKeysExamined`. Re-measure when a collection grows materially or a query shape changes; an index the planner does not use is removed from the plan rather than kept speculatively.

## Query patterns

### Question reads (`file:src/contexts/question/infrastructure/persistence/mongoose/repository/question.mongoose.repository.ts`)

- `findAll` and `findById` run an aggregation: `$match` (filters from `file:src/contexts/question/infrastructure/persistence/mongoose/repository/helpers/question-filter/question-filter.mongoose.helpers.ts`) → the theme-resolution pipeline → sort → optional `$limit`.
- The theme-resolution pipeline (`file:src/contexts/question/infrastructure/persistence/mongoose/repository/pipelines/question-theme-assignment/question-theme-assignment.mongoose.repository.pipeline.ts`) does `$unwind` themes → `$lookup` on `question_themes` (`localField: "themes.themeId"`, `foreignField: "_id"`, so the joined `_id` is indexed) → `$unwind` → `$group` → `$replaceWith` → `$set` with `$sortArray` (primary first, then by theme slug). This is the accepted cross-context `$lookup` documented in `file:docs/architecture.md` §5.4: "revisit only if ... the join becomes a measurable performance bottleneck".
- Sorting: plain fields use a single `$sort` stage with `_id` as tiebreaker; semantic fields (`status`, `cognitiveDifficulty`) add an in-memory `_sortPriority` computed with `$indexOfArray` and are removed with `$unset` afterwards — `buildMongooseAggregationSortStages` in `file:src/shared/infrastructure/persistence/mongoose/helpers/mongoose/mongoose.helpers.ts`; orders come from `QUESTION_STATUS_SORT_ORDER` / `QUESTION_COGNITIVE_DIFFICULTY_SORT_ORDER` (`file:src/contexts/question/domain/constants/question.constants.ts`).
- `countLiveByThemeId`: `countDocuments` with `$elemMatch` on `themes.themeId` plus `status $in [pending, active]` — served by the compound `{ themes.themeId: 1, status: 1 }` index.
- `findRandom` (public game endpoint): `$match` (active status, filters, locale + per-locale translation-completeness conditions) → `$sample: { size: limit }` → theme pipeline → in-memory `shuffleArray`. `$sample` is inherently index-unfriendly.
- Stats: one `$facet` aggregation computing total, by status/category/difficulty/author-role/rejection-type and translation-completeness counts (`file:src/contexts/question/infrastructure/persistence/mongoose/repository/pipelines/question-stats/question-stats.mongoose.repository.pipeline.ts`).

### Question-theme reads (`file:src/contexts/question-theme/infrastructure/persistence/mongoose/repository/question-theme.mongoose.repository.ts`)

- `findAll` is a plain `find(filter).sort(criteria)` with an optional `.limit` (`buildMongooseSortCriteria` in `file:src/shared/infrastructure/persistence/mongoose/helpers/mongoose/mongoose.helpers.ts`); `findById`, `findByIds` (`$in`) and `findBySlug` are point/range queries.
- Stats run one pipeline that first performs a cross-collection `$lookup` into `questions` counting active questions per theme (`QUESTION_THEME_ACTIVE_QUESTION_COUNT_LOOKUP_STAGE` in `file:src/contexts/question-theme/infrastructure/persistence/mongoose/repository/pipelines/question-theme-stats/question-theme-stats.mongoose.repository.pipeline.ts`), then a `$facet`. The inner `$match` filters on `themes.themeId` and `status = active` using the published question persistence fields (`file:src/contexts/question/contracts/persistence/question.persistence.contracts.constants.ts`).

### Write patterns

- Question writes return a fully mapped entity by re-reading it with `findById` — a deliberate read-after-write double round trip (`file:src/contexts/question/infrastructure/persistence/mongoose/repository/question.mongoose.repository.ts`); the three conditional assignment writes skip that re-read when the filter matched no document and return `undefined` instead. The assignment writes use `updateOne` with a conditional filter and check `matchedCount`: a non-primary assignment is a conditional `$push`, a removal is a conditional `$pull`, and a primary assignment or promotion is one update pipeline (passed with `updatePipeline: true`) that demotes every other assignment and mutates the target in the same single-document write. The filter, not the schema validator or `runValidators`, enforces the duplicate, 1–3 and primary invariants.
- Question-theme writes return the updated document directly with `findByIdAndUpdate(..., { returnDocument: "after" })` (no extra read) and map duplicate-key errors (`file:src/contexts/question-theme/infrastructure/persistence/mongoose/repository/question-theme.mongoose.repository.ts`).

### N+1 risk assessment

No N+1 patterns were found: question lists resolve themes with a single `$lookup` per query (not per question), theme stats count questions in one `$lookup` per stats call, and question creation validates all theme IDs with one `findByIds` call (`file:src/contexts/question-theme/application/use-cases/get-question-themes-by-ids-or-throw/get-question-themes-by-ids-or-throw.use-case.ts`). The per-request overhead is the double round trip of question writes, documented above.

## Pagination and limits

- Shared list pagination is limit-only (`FindAllOptions` in `file:src/shared/domain/types/find/find.types.ts`; `createFindAllOptionsFromQueryDto` in `file:src/shared/application/mappers/find-all-query-dto/find-all-query-dto.mappers.ts`). There is no offset, cursor or page parameter anywhere in the find DTOs.
- `limit` query param (`file:src/shared/application/dto/zod/validators/limit/limit.zod.validators.ts`): coerced non-negative integer, `LIMIT_DEFAULT = 50`, `LIMIT_MINIMUM = 0`, `LIMIT_MAXIMUM = 200`. Public routes resolve `0` and values above `200` to `200`; admin routes keep `0` as unbounded and clamp positive values above `200` to `200` (`zLimit` and `zUnboundedZeroLimit`). `hasLimit` still treats `undefined` and `0` as no `$limit` stage, which only the admin routes can reach (`file:src/shared/domain/rules/limit/limit.rules.ts`).
- Random questions endpoint has its own bounded limit: `FIND_RANDOM_QUESTIONS_BODY_LIMIT_MINIMUM = 1`, `FIND_RANDOM_QUESTIONS_BODY_LIMIT_MAXIMUM = 50`, `FIND_RANDOM_QUESTIONS_BODY_LIMIT_DEFAULT = 20` (`file:src/contexts/question/application/dto/find-random-questions-body/constants/find-random-questions-body.dto.constants.ts`).
- Filter-size caps: `ids` filter `QUESTION_IDS_FILTER_MINIMUM = 1` .. `QUESTION_IDS_FILTER_MAXIMUM = 100` (`file:src/contexts/question/application/dto/shared/constants/question-ids-filter-query.dto.constants.ts`); random `excludedIds` `FIND_RANDOM_QUESTIONS_BODY_EXCLUDED_IDS_MINIMUM = 1` .. `FIND_RANDOM_QUESTIONS_BODY_EXCLUDED_IDS_MAXIMUM = 5000` (same random-body constants file). Both are unique-value filters (`file:src/contexts/question/application/dto/zod/validators/question/question.dto.zod.validators.ts`).
- Default sort: questions `createdAt` descending (`QUESTION_SORT_BY_DEFAULT`, `SORT_ORDER_DEFAULT` in `file:src/contexts/question/application/dto/shared/constants/question-sort.dto.constants.ts` and `file:src/shared/application/dto/zod/validators/sort/constants/sort.zod.validators.constants.ts`); themes `slug` ascending (`file:src/contexts/question-theme/application/dto/shared/constants/question-theme-sort.dto.constants.ts`).

## Payload size guidance

Document size is structurally bounded by the domain constants: ≤ 3 theme assignments and 1..5 source URLs per question; per-locale text entries ≤ 500 chars and per-locale text arrays ≤ 10 items across at most 6 locales (`file:src/contexts/question/domain/constants/question.constants.ts`, `file:src/shared/application/dto/zod/validators/localization/constants/localization.zod.validators.constants.ts`). Theme documents are tiny (slug + 3 localized fields + optional color). Responses embed full theme snapshots per assignment, so a question response carries up to 3 theme objects (`createQuestionDtoFromEntity` in `file:src/contexts/question/application/mappers/question.mappers.ts`).

### Request body cap

Request bodies are capped at 512 KiB (524,288 bytes) by Fastify's `bodyLimit` (`file:src/infrastructure/api/server/fastify/constants/fastify.constants.ts`). The largest documented bounded request is the random-question `excludedIds` payload: 5,000 24-character ObjectIds serialize to about 135 KB (131.9 KiB), leaving about 3.88× headroom under the cap.

The cap bounds **bytes only**. The random-search body's `themeIds` array still has no element-count maximum, so a payload that stays under 512 KiB can still carry an unbounded number of theme ids (see `docs/api-contract.md`); the cap does not replace the missing element-count bound.

### Translation-completeness filter cost

- Static mode (question themes, and the single-locale variant used by random questions) emits plain per-locale field conditions (`buildFieldCompleteCondition`) that regular indexes could serve (`file:src/shared/infrastructure/persistence/mongoose/helpers/translation-completeness/translation-completeness.mongoose.helpers.ts`).
- Dynamic mode (questions, and both stats pipelines) resolves each document's own `applicableLocales` inside an `$expr` with `$map`/`$getField`/`$allElementsTrue` (`buildDynamicFieldCompleteCondition`, same file) — not indexable, scans the collection.
- The question completeness specs check 4 fields (2 mandatory, 2 optional) and the theme specs 3 mandatory fields (constants files listed above); the number of per-field conditions scales with the locale count (up to 6).

### Read cost per endpoint

| Endpoint | Pattern | Cost drivers |
|---|---|---|
| `GET /questions`, `GET /admin/questions` | aggregation: match → theme `$lookup` → sort → limit | unindexed filter fields; `$lookup` into `question_themes` (uses indexed `_id` + `themes.themeId`) |
| `GET /questions/:id`, `GET /admin/questions/:id` | aggregation with single `_id` match | `_id` lookup is cheap; the `$lookup` still runs even for the admin response, which embeds themes |
| `GET /question-themes`, `GET /admin/question-themes` | plain `find().sort().limit()` | `status` filtering uses the new status index; sorting by `createdAt`/`status` still needs an in-memory sort because the `_id` tiebreaker prevents a pure index sort |
| `POST /questions/search/random` | match → `$sample` → theme `$lookup` → in-memory shuffle | `$sample` scan; unindexed match fields |
| `GET /admin/questions/stats`, `GET /admin/question-themes/stats` | single `$facet` aggregation | full scan per bucket group; dynamic completeness `$expr`; theme stats add an indexed local/foreign `$lookup` per theme row |

## Measured capacity

Last measured: 2026-12-06 from `f47e2e94` plus the capacity harness in this change, on an Apple M1 Pro host (8 vCPU, 16 GiB) with Docker Desktop 29.10.1 (8 vCPU and 7.7 GiB for the Docker VM). Re-run after any change to an index, an aggregation pipeline, a pagination bound, the Node/Mongoose major version or the deployment topology.

### Topology under test

The production image (root `file:Dockerfile`, `production` stage, single instance), `mongo:9.0.8` and `grafana/k6:2.4.0` on one Docker bridge network, per `file:docker/goat-it-api-capacity-tests/docker-compose.yml`. k6 runs inside the same network, so no proxied hop contributes to the measurement. The API runs with `THROTTLER_DEFAULT_LIMIT` and `THROTTLER_SUSTAINED_LIMIT` raised so the sweep measures the request path instead of the per-client policy; production defaults cap one client at 20 req/s burst and 300 req/min sustained (about 5 req/s average), so the random endpoint's 35 req/s ceiling requires multiple client IPs to reach while the list endpoint's 1 req/s measurement is within a single client's limits.

This approximates the production topology; the production host profile is not recorded in this repository, so absolute rates are host-bound and the endpoint ratios and the curve shape are the transferable results.

### Dataset

`file:scripts/perf/seed-dataset/seed-dataset.ts` inserts 20,000 questions across 500 themes: 80 % `active` and the rest split across `pending`/`archived`/`rejected`; 80 % fully translated in all six locales and 20 % in `en`/`fr` only; 1–3 theme assignments with exactly one primary; 2 source URLs; `createdAt` spread over 180 days. The count is an assumption because the production content volume is not recorded in this repository; both counts are overridable through `CAPACITY_QUESTION_COUNT` and `CAPACITY_QUESTION_THEME_COUNT`, and the assumption is repeated next to the tables.

### Method

One endpoint per k6 run, `constant-arrival-rate`, 60 seconds per rate. The stack is started and seeded once per `pnpm run perf:capacity` invocation, so every endpoint sweep in that invocation shares the same containers and dataset and a later endpoint runs on a warm stack. Sustainable rate = the highest tested arrival rate where actual RPS ≥ 95 % of the target, error rate < 0.1 %, dropped iterations = 0 and p95 ≤ 250 ms; the breaking point is the first rate above it where any criterion fails. Rates are adaptive: start at 5 req/s and double until a failure; when doubling would exceed `CAPACITY_MAX_RATE`, the maximum itself is tested once, and the search then refines with midpoints. The raw result lines are written under the git-ignored `docs/audits/capacity-tests/<timestamp>/`.

### Results — `GET /questions?limit=20` (`$lookup` path)

| Target rate (req/s) | Actual RPS | p50 (ms) | p95 (ms) | p99 (ms) | Error rate | Dropped |
|---|---|---|---|---|---|---|
| 1 | 1.00 | 780.26 | 835.77 | 978.49 | 0 % | 0 |
| 5 | 3.19 | 15,001.68 | 15,009.58 | 15,021.94 | 99.58 % | 62 |

The 1 req/s row is a targeted second run: the adaptive sweep's starting rate of 5 req/s already failed, so the low point was measured separately.

**Sustainable:** none at the 250 ms criterion. **Breaking point:** not a throughput cliff — the p95 is already 836 ms at 1 req/s, and at 5 req/s the API reaches the 15-second response deadline while the driver raises `MongoNetworkTimeoutError` at the 10-second socket timeout and 99.58 % of requests fail.

The list aggregation resolves themes for every matching question before applying `limit` (`file:src/contexts/question/infrastructure/persistence/mongoose/repository/question.mongoose.repository.ts`); the public list filter does not narrow by status, so the seeded collection matches all 20,000 questions, and with 1–3 assignments (about two on average) the request performs roughly 40,000 `$lookup` operations. The cost therefore scales with the matching collection rather than with the 20 returned rows. That is a measured finding, not an SLO: it is the trigger for a query optimization.

`pnpm run perf:capacity` exits non-zero when an endpoint does not bracket its breaking point; the raw result lines are still written. The list path is such a case: the default starting rate of 5 req/s already failed, so the 1 req/s point was measured with `CAPACITY_ENDPOINTS=list CAPACITY_START_RATE=1 CAPACITY_MAX_RATE=4 pnpm run perf:capacity`.

### Results — `POST /questions/search/random` (`$sample` path)

| Target rate (req/s) | Actual RPS | p50 (ms) | p95 (ms) | p99 (ms) | Error rate | Dropped |
|---|---|---|---|---|---|---|
| 5 | 5.01 | 51.54 | 71.79 | 142.76 | 0 % | 0 |
| 10 | 10.01 | 44.78 | 51.43 | 67.09 | 0 % | 0 |
| 20 | 20.00 | 42.00 | 48.66 | 63.32 | 0 % | 0 |
| 30 | 29.99 | 47.88 | 68.29 | 99.61 | 0 % | 0 |
| 35 | 34.99 | 51.55 | 75.41 | 125.37 | 0 % | 0 |
| 40 | 39.77 | 67.00 | 345.21 | 675.01 | 0 % | 0 |

**Sustainable:** 35 req/s at the 250 ms criterion. **Breaking point:** 40 req/s, where the actual rate is still delivered (39.77 req/s) and no request errors, but p95 reaches 345 ms and p99 675 ms.

### What these numbers mean

- The random path is the healthy one: it stays far below 250 ms through 35 req/s and breaks sharply at 40 req/s through latency, not errors or dropped iterations.
- The list path is the bottleneck at the assumed 20k scale: even 1 req/s takes 836 ms at p95, and 5 req/s overloads the server. Its `$lookup` runs before the limit, so the cost is per matching question (and per assignment), not per returned question. The production content count is unknown; a smaller collection reduces the join count linearly.
- The production per-client throttle (20 req/s burst, 300 req/min sustained, about 5 req/s average) does not bring a client within the list endpoint's limit: the random endpoint has a measured 35 req/s ceiling at the 250 ms criterion, while the list endpoint has no sustainable rate at that criterion, since 1 req/s already gives p95 836 ms. The measured numbers are server-side capacity: reaching the random endpoint's 35 req/s needs multiple client IPs, while a single client can drive the list endpoint's 1 req/s measurement within the production throttle.
- These are measurements, not SLOs: they describe what this build can serve, not a promise to API consumers. The latency target they constrain is recorded in the operations guide.

### Re-run triggers

- An index, aggregation-pipeline, pagination-bound, Node/Mongoose major or deployment-topology change.
- A change to the seed shape or count.
- A change to the throttler defaults or the capacity compose.

## Performance decisions in docs/architecture.md

- Cross-context `$lookup` is accepted because both contexts share one MongoDB deployment; the join must be revisited "if the database is split or the join becomes a measurable performance bottleneck" (`file:docs/architecture.md` §5.4).
- Cross-context calls are read-only validation/query calls with no distributed transaction; consistency is best-effort and races should be tested (`file:docs/architecture.md` §5.5).
- Intra-question assignment writes must stay atomic via conditional updates/update pipelines, not MongoDB transactions (`file:docs/architecture.md` §5.5).

## Response caching

No API response is cacheable. One root Fastify `onSend` hook (`file:src/infrastructure/api/server/cache/helpers/cache.helpers.ts`) sets `Cache-Control: no-store` and merges `Vary: Accept-Language` on every response, because the bodies vary by the `Accept-Language` header and by the API-key audience — the audience is covered by `no-store` and deliberately never becomes a cache-key component. The merge keeps an existing `Vary` value and never duplicates a token. The variance key set is therefore exactly `Accept-Language` for every non-static response.

The single exception is a successful (`200`, `206`) or revalidated (`304`) file response under `/public/` that still carries the `@fastify/static` signature (`Cache-Control: public, max-age=0` plus `ETag`/`Last-Modified`). Those responses keep the plugin headers, their validators and `Accept-Ranges`, and gain no `Vary`: asset filenames are not content-hashed, so a positive `max-age` or `immutable` would pin a stale file, while `max-age=0` lets a cache store the asset and revalidate it with one conditional request per use. A path prefix alone does not qualify — `/public/unknown` is a `404` and is `no-store`, and the Swagger assets under `/docs/**` are `no-store`.

Enabling any real caching later needs a per-route policy, validators, a reviewed `Vary` set and this section updated before the code changes.

## Known limitations

- **Only the compound theme-usage index exists on `questions`.** `status` alone, `category`, `cognitiveDifficulty`, `createdAt`, `isAdultContent`, `author.role` and the sort fields remain unindexed; growing collections rely on collection scans for those paths. Add an index only after an `explain` measurement shows it is used (`file:src/contexts/question/infrastructure/persistence/mongoose/schemas/question.mongoose.schema.ts`).
- **`is-fully-translated` on questions is an `$expr` over `$map`/`$getField`** (`buildDynamicFieldCompleteCondition` in `file:src/shared/infrastructure/persistence/mongoose/helpers/translation-completeness/translation-completeness.mongoose.helpers.ts`), which cannot use indexes — admin completeness filters and completeness stats scan the whole collection. Theme completeness filtering uses static per-field conditions instead, which is the indexable path (`buildFieldCompleteCondition`, same file).
- **Semantic sorts are in-memory**: `$indexOfArray` priorities are computed per result after filtering (`buildMongooseAggregationSortStages`), so `sort-by=status`/`cognitiveDifficulty` do not benefit from an index even if one existed.
- **Correlated `$expr` lookups cannot use multikey indexes.** The theme-stats pipeline therefore uses the indexed `localField`/`foreignField` form for `themes.themeId` and applies the `status` match in the sub-pipeline; a `$expr`/`$in` correlated form would scan `questions` per theme.
- **Concurrency is proven at the repository layer, not end-to-end.** The acceptance harness has no parallel-request helper, so the conditional filters and update pipelines are pinned by repository specs and the use-case interleaving tests; no acceptance scenario fires two simultaneous writes.
- **The question list joins themes before applying `limit`.** `findAll` runs the theme-resolution `$lookup` pipeline before `$sort` and `$limit`, so every matching question is joined even when only 20 are returned. At the assumed 20,000-question scale even 1 req/s exceeds the 250 ms criterion (p95 836 ms), and at 5 req/s the API reaches the 15-second response deadline; the measured bottleneck is recorded in [Measured capacity](#measured-capacity). Optimize only after an `explain` plan confirms the cost.
- **`$sample` random questions** cannot use indexes; the endpoint is bounded to 50 results but the pre-sample `$match` still scans unindexed filter fields.
- **Admin list endpoints remain unbounded at `limit=0`.** `GET /questions` and `GET /question-themes` resolve `0` and values above `LIMIT_MAXIMUM = 200` to `200`; `GET /admin/questions` and `GET /admin/question-themes` keep `0` as unbounded so the admin app can keep its current no-pagination behavior, while positive values above `200` are clamped (`file:src/shared/application/dto/zod/validators/limit/limit.zod.validators.ts` and its `constants/`). The admin cap or cursor pagination is tracked in #1543; `[PERF-20]` remains a GAP for those two routes until it lands.
- **Read-after-write double round trips** on every question write add latency by design (verified in the repository implementation).

## GOAT audit decisions

Recorded GOAT audit decisions. /goat-audit, final-reviewer and plan-writer honor these entries until their revisit condition is met.

### [PERF-20] Public lists are capped; admin `limit=0` stays unbounded until pagination — Accepted risk (2026-12-02)

- **Finding:** Every list endpoint accepted an unlimited result count; `limit=0` was unbounded on all four list routes and no server maximum existed (`file:src/shared/application/dto/zod/validators/limit/limit.zod.validators.ts`).
- **Decision:** Public list routes resolve `0` and values above `LIMIT_MAXIMUM = 200` to `200`. Admin list routes keep `limit=0` unbounded and clamp positive values above `200` to `200`, because the admin app has no pagination yet. `[PERF-20]` remains a GAP for the two admin routes; #1543 tracks the admin cap or cursor pagination.
- **Rationale:** Capping the game routes removes the unbounded public response without breaking the admin app before its pagination design lands; positive admin limits stay bounded so an accidental large value cannot turn into a full-collection response.
- **Revisit when:** admin pagination is designed, the admin app stops sending `limit=0`, or a public client needs more than 200 results per request.
- **Checklist change:** None; `[PERF-20]` stays `Target: reach` and is not waived for the admin routes.
- **Recorded by:** orchestrator final review (fix/api-response-bounds)
