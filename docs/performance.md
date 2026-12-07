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
| `questions` | compound `{ createdAt: -1, _id: -1 }` | `QUESTION_MONGOOSE_SCHEMA.index(...)` in the same schema |
| `questions` | compound `{ updatedAt: -1, _id: -1 }` | `QUESTION_MONGOOSE_SCHEMA.index(...)` in the same schema |
| `questions` | compound `{ category: 1, _id: 1 }` | `QUESTION_MONGOOSE_SCHEMA.index(...)` in the same schema |

The `slug` unique index doubles as the race-safe slug-deduplication backstop (duplicate key code `MONGO_DUPLICATE_KEY_ERROR_CODE = 11000`, same constants file, mapped in `file:src/contexts/question-theme/infrastructure/persistence/mongoose/repository/helpers/question-theme/question-theme.mongoose.helpers.ts`). The compound `questions` index is the indexed prefix for `countLiveByThemeId`, theme-filtered question lists and the theme-stats local/foreign join. The three page-sort indexes back the bounded question list; every collection also has the implicit `_id` index and no other top-level index is declared. The production-shaped data is entirely `active`, so a status-only index has no selectivity and is not added.

### Index plan verification

The index decisions were checked with `explain("executionStats")` against the acceptance MongoDB, not measured under production volume: the 60-document fixture proves the planner uses each index, not that the index was needed. The three page-sort indexes were re-checked against the 20,000-question capacity dataset, because the page plan depends on collection size.

- `countLiveByThemeId` (`themes.$elemMatch.themeId` plus `status: { $in: [pending, active] }`) and theme-filtered question lists both select the compound `{ themes.themeId: 1, status: 1 }` (`themes.themeId_1_status_1`); the theme-stats `$lookup` reports `indexesUsed: ["themes.themeId_1_status_1"]`, zero collection scans and zero document fetches on the joined side.
- The admin theme list with a `status` filter selects `question_themes.status_1`, with `docsExamined` equal to the number of archived themes.
- A correlated `$expr`/`$in` sub-pipeline cannot use a multikey index, which is why the theme-stats join uses the `localField`/`foreignField` form.
- The bounded question list with its default `createdAt` sort selects `createdAt_-1__id_-1`: the plan is `IXSCAN → FETCH → LIMIT`, `totalKeysExamined` and `totalDocsExamined` equal the page size (20 at `limit=20`), and the cursor execution is 1–2 ms on the 20,000-question capacity dataset. The theme `$lookup` runs after the limit on that page only.
- `sort-by=updatedAt` and `sort-by=category` select `updatedAt_-1__id_-1` and `category_1__id_1` with the same 20-key/20-doc plan. Without their index they scan all 20,000 documents and block-sort (~15–17 ms).
- The default-sort filters the issue names (`category`, `cognitiveDifficulty`, `isAdultContent`, `author.role`) ride the page index: the planner scans it in order and evaluates the filter on fetched documents until the page is full (20 documents for the probe filters, 800 keys for the archived-status admin filter at `limit=50`). A standalone `status` index has no selectivity in the all-active production shape and does not serve the semantic status sort.
- `themeIds` filtering keeps the existing `{ themes.themeId: 1, status: 1 }` index as its filter index; the bounded default-sort plan prefers `createdAt_-1__id_-1` and examines 4,499 keys for a page of 20 in the probe. A theme-plus-`createdAt` page index was measured (20 keys) but not added: theme-filtered lists are not the measured endpoint and the extra multikey index would add write weight on the same path.
- The public locale filter (`$or` over `$exists: false`, `$size: 0` and equality) cannot be index-supported because `$size` cannot use an index; the planner still uses the page sort index and filters the fetched documents.
- The dynamic `is-fully-translated` `$expr` cannot use an index. On the 20,000-question dataset, the bounded admin list takes ~5 ms when the filter matches the first 50 documents and ~180 ms when it matches none and every key must be examined. It is admin-only and outside SLO-2 scope; no index is added.
- `$sample` after `$match` reads every matched document and random-sorts them; a `status` index only reduced the read set from 20,000 to 16,000 documents without improving the endpoint. The random path is recorded in [Measured capacity](#measured-capacity).
- Reproduce against the acceptance MongoDB (`pnpm run docker:acceptance-tests:start`) with `db.questions.find({ themes: { $elemMatch: { themeId: <id> } }, status: { $in: ["pending", "active"] } }).explain("executionStats")` and read `winningPlan.indexName`, `totalDocsExamined` and `totalKeysExamined`.
- Reproduce the page-sort plans on the seeded capacity dataset with `db.questions.explain("executionStats").aggregate([{ $match: { status: "active" } }, { $sort: { createdAt: -1, _id: -1 } }, { $limit: 20 }])` and read `winningPlan` for `IXSCAN` on `createdAt_-1__id_-1`, plus `totalKeysExamined` and `totalDocsExamined` equal to the page size. Add the public locale `$or` condition to reproduce the public shape. Re-measure when a collection grows materially or a query shape changes; an index the planner does not use is removed from the plan rather than kept speculatively.

## Query patterns

### Question reads (`file:src/contexts/question/infrastructure/persistence/mongoose/repository/question.mongoose.repository.ts`)

- `findAll` runs one aggregation. When `limit` is set (every public list and a bounded admin list), it is `$match` (filters from `file:src/contexts/question/infrastructure/persistence/mongoose/repository/helpers/question-filter/question-filter.mongoose.helpers.ts`) → sort → `$limit` → the theme-resolution pipeline → sort: the page is selected first, the theme `$lookup` runs for that page only, and the sort is re-applied because `$group` does not preserve document order. When `limit` is omitted or `0` (the unbounded admin list tracked by #1543), it is `$match` → the theme-resolution pipeline → sort, the pre-optimization shape. `findById` is a single `$match` on `_id` → the theme-resolution pipeline.
- The theme-resolution pipeline (`file:src/contexts/question/infrastructure/persistence/mongoose/repository/pipelines/question-theme-assignment/question-theme-assignment.mongoose.repository.pipeline.ts`) does `$unwind` themes → `$lookup` on `question_themes` (`localField: "themes.themeId"`, `foreignField: "_id"`, so the joined `_id` is indexed) → `$unwind` → `$group` → `$replaceWith` → `$set` with `$sortArray` (primary first, then by theme slug). This is the accepted cross-context `$lookup` documented in `file:docs/architecture.md` §5.4: "revisit only if ... the join becomes a measurable performance bottleneck".
- Sorting: plain fields use a single `$sort` stage with `_id` as tiebreaker; semantic fields (`status`, `cognitiveDifficulty`) add an in-memory `_sortPriority` computed with `$indexOfArray` and are removed with `$unset` afterwards — `buildMongooseAggregationSortStages` in `file:src/shared/infrastructure/persistence/mongoose/helpers/mongoose/mongoose.helpers.ts`; orders come from `QUESTION_STATUS_SORT_ORDER` / `QUESTION_COGNITIVE_DIFFICULTY_SORT_ORDER` (`file:src/contexts/question/domain/constants/question.constants.ts`). A bounded list applies the sort twice: once before `$limit` to select the page (index-backed for the plain sort fields) and once after the theme `$group` to restore order.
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
| `GET /questions`, `GET /admin/questions` | bounded: match → sort → limit → theme `$lookup` → sort; unbounded admin: match → theme `$lookup` → sort | page-sort index covers the plain sort fields; filters ride the page index; the theme `$lookup` runs on the returned page only (unbounded admin lists still join every matching question, #1543) |
| `GET /questions/:id`, `GET /admin/questions/:id` | aggregation with single `_id` match | `_id` lookup is cheap; the `$lookup` still runs even for the admin response, which embeds themes |
| `GET /question-themes`, `GET /admin/question-themes` | plain `find().sort().limit()` | `status` filtering uses the new status index; sorting by `createdAt`/`status` still needs an in-memory sort because the `_id` tiebreaker prevents a pure index sort |
| `POST /questions/search/random` | match → `$sample` → theme `$lookup` → in-memory shuffle | `$sample` scan; unindexed match fields |
| `GET /admin/questions/stats`, `GET /admin/question-themes/stats` | single `$facet` aggregation | full scan per bucket group; dynamic completeness `$expr`; theme stats add an indexed local/foreign `$lookup` per theme row |

## Measured capacity

Last measured: 2026-12-07 from `ac78d739` plus the list read-path change in this branch, on an Apple M1 Pro host (8 vCPU, 16 GiB) with Docker Desktop 29.10.1 (8 vCPU and 7.7 GiB for the Docker VM). Re-run after any change to an index, an aggregation pipeline, a pagination bound, the Node/Mongoose major version or the deployment topology.

### Topology under test

The production image (root `file:Dockerfile`, `production` stage, single instance), `mongo:9.0.8` and `grafana/k6:2.4.0` on one Docker bridge network, per `file:docker/goat-it-api-capacity-tests/docker-compose.yml`. k6 runs inside the same network, so no proxied hop contributes to the measurement. The API runs with `THROTTLER_DEFAULT_LIMIT` and `THROTTLER_SUSTAINED_LIMIT` raised so the sweep measures the request path instead of the per-client policy; production defaults cap one client at 20 req/s burst and 300 req/min sustained (about 5 req/s average), so any measured ceiling above 5 req/s needs multiple client IPs to reach in production. The numbers below are server-side capacity, not a single-client contract.

This approximates the production topology; the production host profile is not recorded in this repository, so absolute rates are host-bound and the endpoint ratios and the curve shape are the transferable results.

### Dataset

`file:scripts/perf/seed-dataset/seed-dataset.ts` inserts 20,000 questions across 500 themes: 80 % `active` and the rest split across `pending`/`archived`/`rejected`; 80 % fully translated in all six locales and 20 % in `en`/`fr` only; 1–3 theme assignments with exactly one primary; 2 source URLs; `createdAt` spread over 180 days. The count is a headroom assumption; the production data snapshot imported into the sandbox on 2026-12-07 has 1,100 questions across 17 themes and is recorded in [Production data snapshot](#production-data-snapshot-1100-questions). Both harness counts are overridable through `CAPACITY_QUESTION_COUNT` and `CAPACITY_QUESTION_THEME_COUNT`, and the assumption is repeated next to the tables.

### Method

One endpoint per k6 run, `constant-arrival-rate`, 60 seconds per rate. The stack is started and seeded once per `pnpm run perf:capacity` invocation, so every endpoint sweep in that invocation shares the same containers and dataset and a later endpoint runs on a warm stack; endpoint isolation is tracked in #1588. Sustainable rate = the highest tested arrival rate where actual RPS ≥ 95 % of the target, error rate < 0.1 %, dropped iterations = 0 and p95 ≤ 250 ms; the breaking point is the first rate above it where any criterion fails. Rates are adaptive: start at 5 req/s and double until a failure; when doubling would exceed `CAPACITY_MAX_RATE`, the maximum itself is tested once, and the search then refines with midpoints. The raw result lines are written under the git-ignored `docs/audits/capacity-tests/<timestamp>/`.

### Results — `GET /questions?limit=20` (bounded page path)

| Target rate (req/s) | Actual RPS | p50 (ms) | p95 (ms) | p99 (ms) | Error rate | Dropped |
|---|---|---|---|---|---|---|
| 5 | 5.02 | 10.24 | 29.65 | 48.33 | 0 % | 0 |
| 10 | 10.01 | 8.72 | 17.21 | 29.27 | 0 % | 0 |
| 20 | 20.00 | 7.41 | 18.49 | 37.42 | 0 % | 0 |
| 40 | 40.01 | 5.65 | 22.09 | 84.04 | 0 % | 0 |
| 80 | 80.01 | 3.70 | 11.92 | 32.31 | 0 % | 0 |
| 120 | 120.01 | 3.53 | 35.26 | 343.25 | 0 % | 0 |
| 140 | 140.01 | 3.21 | 6.99 | 18.44 | 0 % | 0 |
| 150 | 150.00 | 2.93 | 10.33 | 101.46 | 0 % | 0 |
| 160 | 158.72 | 3.05 | 117.60 | 1,538.49 | 0 % | 76 |

**Sustainable:** 150 req/s at the 250 ms criterion. **Breaking point:** 160 req/s, where the driver still delivers 158.72 req/s but 76 iterations are dropped because the API is saturated; the p95 stays under 250 ms, so dropped delivery, not latency, is the failing criterion. The list path moved from no sustainable rate at 1 req/s (p95 836 ms) to 150 req/s at p95 10.3 ms.

The bounded pipeline selects the page with the `createdAt` page index, then resolves themes for those 20 rows only (`file:src/contexts/question/infrastructure/persistence/mongoose/repository/question.mongoose.repository.ts`). The previous shape joined every matching question (~40,000 `$lookup` operations at the assumed 20k scale) before `$limit`; the reorder removes that scaling. The p95 values at 120 and 140 are noisy (35.26 ms at 120 versus 6.99 ms at 140) because the host was loaded during the sweep; every tested rate up to 150 still passes the 250 ms criterion and the delivery criterion.

`pnpm run perf:capacity` exits non-zero when an endpoint does not bracket its breaking point; this run completed with a bracket. The raw result lines are under the git-ignored `docs/audits/capacity-tests/<timestamp>/`.

### Results — `POST /questions/search/random` (`$sample` path)

The random implementation is unchanged by this work. Its 2026-12-07 run was taken after the long list sweep on a host with a load average of 7–9.6 (WebStorm, Chrome, WindowServer and the Docker VM), so the latency tail is not comparable to the 2026-12-06 baseline. The combined sweep measured:

| Target rate (req/s) | Actual RPS | p50 (ms) | p95 (ms) | p99 (ms) | Error rate | Dropped |
|---|---|---|---|---|---|---|
| 5 | 5.01 | 53.75 | 79.16 | 231.15 | 0 % | 0 |
| 10 | 10.01 | 47.21 | 109.59 | 177.88 | 0 % | 0 |
| 20 | 20.00 | 41.41 | 66.38 | 105.57 | 0 % | 0 |
| 25 | 24.32 | 51.91 | 1,956.92 | 2,800.37 | 0 % | 41 |
| 30 | 29.94 | 47.93 | 369.02 | 581.64 | 0 % | 0 |
| 40 | 37.24 | 2,014.94 | 3,113.76 | 3,393.56 | 0 % | 81 |

The adaptive search tested 40 req/s before refining at 30 and 25; the rows are shown in ascending rate order.

A second random-only run on a fresh stack, taken while the host was still loaded, measured 5 req/s at p95 180.67 ms (0 dropped) and 10 req/s at p95 273.48 ms (2 dropped). A targeted 35 req/s check also failed (p50 100.83 ms, p95 775.26 ms, 1 dropped) while the host load average was 7.6.

The random code path did not change. A direct probe on the seeded 20,000-question collection shows the same `COLLSCAN` plan with and without the three new page indexes, with a DB-side p50 of 41–44 ms and p95 of 55–102 ms — the same per-request cost as the 2026-12-06 baseline. The p50 stays near 50 ms at 5–20 req/s in every run; the p95-based sustainable rate collapses only when the host is saturated. The 2026-12-06 baseline measured 35 req/s sustainable, but that run did not record host load; the difference is consistent with host contention rather than a read-path change. The harness-isolation follow-up (#1588) and a quiet-host re-run are needed before publishing a new random ceiling. The 1,100-question production snapshot (below) measures 6–9 ms p50 / 11–25 ms p95, which is the game's actual scale.

### What these numbers mean

- The bounded list path is now the healthy one: `GET /questions?limit=20` sustains 150 req/s at p95 10.3 ms and breaks at 160 req/s through dropped iterations, not latency. Moving the theme join behind `$limit` removed the per-matching-question cost that made the 2026-12-06 list path fail at 1 req/s.
- The random path is unchanged and its per-request cost is stable (DB p50 41–44 ms on the 20k harness); its measured p95 ceiling on 2026-12-07 is host-bound and does not reproduce the 2026-12-06 35 req/s baseline, which did not record host load. The production snapshot at the game's real scale is 6–9 ms p50 / 11–25 ms p95, well inside the 250 ms criterion.
- The production per-client throttle (20 req/s burst, 300 req/min sustained, about 5 req/s average) still requires multiple client IPs for a single client to drive the `limit=20` list path at 150 req/s. The measured numbers are server-side capacity: reaching the list path's 150 req/s needs multiple client IPs, while the random path's real-scale figures are within a single client's limits.
- These are measurements, not SLOs: they describe what this build can serve, not a promise to API consumers. The latency target they constrain is recorded in the operations guide.

### Production data snapshot (1,100 questions)

The production data snapshot imported into the sandbox (`goat-it-sandbox`) on 2026-12-07 holds 1,100 questions across 17 themes: all `active`, 62 adult-content and 1,038 non-adult, 867 without an `applicableLocales` restriction (all locales), 229 `fr`-only and 4 with mixed locale lists; assignments average 1.31 per question. This is the real game data snapshot, not the capacity harness dataset; it changes when a new production export is imported.

Repeated `aggregate()` runs directly against the sandbox MongoDB (no k6, so the figures exclude the HTTP and serialization layers) measured:

| Shape | Current list pipeline | Reordered list pipeline (the snapshot MongoDB has no page index yet) |
|---|---:|---:|
| `GET /questions?limit=20`, `en` locale | p50 26 ms, p95 65 ms, max 200 ms | p50 11 ms, p95 25 ms, max 66 ms |

The snapshot MongoDB predates this branch, so it does not carry the three page-sort indexes yet; those are measured on the 20,000-question harness above and are built by `autoIndex` on the next deploy.

| Random shape (`limit=20`) | Eligible | p50 | p95 |
|---|---:|---:|---:|
| `en`, adult=false | 709 | 6 ms | 11 ms |
| `fr`, adult=false | 1,038 | 9 ms | 25 ms |
| `en`, adult=false, 50/100/200 excluded | — | ~5 ms | — |
| `en`, adult=true | 45 | ~12.5 ms | — |

The random query is already well inside the 250 ms criterion at the real dataset scale, which is why this change does not alter `findRandom`. A sample-first fast path was prototyped: it measured ~5–7 ms p50 but needs a second query, uses MongoDB's non-uniform pseudo-random cursor and was not a win at 1,100 questions, so it was not adopted.

### Re-run triggers

- An index, aggregation-pipeline, pagination-bound, Node/Mongoose major or deployment-topology change.
- A change to the seed shape or count, or to the production snapshot imported into the sandbox.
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

- **The `questions` collection carries the theme-usage index and three page-sort indexes.** `status` alone, `cognitiveDifficulty`, `isAdultContent`, `author.role`, `applicableLocales` and the semantic sort fields remain unindexed; the default-sort filters ride the `createdAt` page index (see [Index plan verification](#index-plan-verification)), and the rejected candidates are recorded there with their explain plans. Add an index only after an `explain` measurement shows it is used (`file:src/contexts/question/infrastructure/persistence/mongoose/schemas/question.mongoose.schema.ts`).
- **`is-fully-translated` on questions is an `$expr` over `$map`/`$getField`** (`buildDynamicFieldCompleteCondition` in `file:src/shared/infrastructure/persistence/mongoose/helpers/translation-completeness/translation-completeness.mongoose.helpers.ts`), which cannot use indexes — admin completeness filters and completeness stats scan the collection. At 20,000 questions the bounded admin list takes ~5 ms when the first 50 documents match and ~180 ms when the filter matches none. Theme completeness filtering uses static per-field conditions instead, which is the indexable path (`buildFieldCompleteCondition`, same file).
- **Semantic sorts are in-memory**: `$indexOfArray` priorities are computed per result after filtering (`buildMongooseAggregationSortStages`), so `sort-by=status`/`cognitiveDifficulty` do not benefit from an index even if one existed. They take ~29–30 ms at 20,000 questions. The admin status sort and the public difficulty sort are outside the game's flow (the game only calls the random endpoint); indexing them would require denormalized priority fields, which is not justified by the current scale.
- **Correlated `$expr` lookups cannot use multikey indexes.** The theme-stats pipeline therefore uses the indexed `localField`/`foreignField` form for `themes.themeId` and applies the `status` match in the sub-pipeline; a `$expr`/`$in` correlated form would scan `questions` per theme.
- **Concurrency is proven at the repository layer, not end-to-end.** The acceptance harness has no parallel-request helper, so the conditional filters and update pipelines are pinned by repository specs and the use-case interleaving tests; no acceptance scenario fires two simultaneous writes.
- **The unbounded admin list still joins themes for every matching question.** Bounded lists resolve themes for the returned page only and re-apply the sort because `$group` does not preserve document order. `GET /admin/questions?limit=0` keeps the unbounded behaviour tracked by #1543; positive admin limits use the bounded page path.
- **`$sample` random questions** cannot use indexes; the endpoint is bounded to 50 results but the pre-sample `$match` still scans unindexed filter fields, and `$sample` after `$match` reads every matched document and random-sorts it. On the 2026-12-07 production data snapshot (1,100 questions) direct `aggregate()` calls measure 6–9 ms p50 and 11–25 ms p95. Those database timings exclude HTTP and serialization, so they do not establish endpoint capacity at 35 req/s; the same-day targeted 35 req/s run failed. A sample-first fast path (~5–7 ms p50) was evaluated and not adopted: it adds a second query, uses the non-uniform pseudo-random cursor, and does not improve the current scale.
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
