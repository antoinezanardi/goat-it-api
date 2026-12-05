# Domain logic

The question and question-theme domain rules, invariants, repository contracts and domain error classes. It covers the pure domain of both bounded contexts and the shared kernel they depend on (`file:src/shared/domain/`); values are quoted from the constants and rules files, and every claim cites a repository file.

## Table of Contents

- [Audience](#audience)
- [Related guides](#related-guides)
- [Question invariants](#question-invariants)
- [Question-theme invariants](#question-theme-invariants)
- [Deduplication logic](#deduplication-logic)
- [Repository contracts](#repository-contracts)
- [Error classes](#error-classes)
- [Known limitations](#known-limitations)

## Audience

Contributors and reviewers of the domain rules.

## Related guides

- [architecture.md](architecture.md) — layer rules and placement.
- [api-contract.md](api-contract.md) — HTTP surface and error shape.
- [unit-tests.md](unit-tests.md) — repository and use-case specs.

## Question invariants

### Types, categories and difficulties

- A question is a free-text quiz item: `statement` + `answer` + optional `context`/`trivia`, one of 4 categories, one of 3 cognitive difficulties, one of 4 statuses (`file:src/contexts/question/domain/types/question.entities.ts`, `file:src/contexts/question/domain/types/question.value-objects.ts`).
- There are no multiple-choice / true-false / simple question types; nothing in the entities or constants models answer options.
- Categories: `trivia`, `lexicon`, `riddle`, `explanation` — `QUESTION_CATEGORIES` in `file:src/contexts/question/domain/constants/question.constants.ts`.
- Cognitive difficulties: `easy`, `medium`, `hard` — `QUESTION_COGNITIVE_DIFFICULTIES` (same file). The semantic sort order is `easy → medium → hard` (`QUESTION_COGNITIVE_DIFFICULTY_SORT_ORDER`, same file).
- Author roles: `admin`, `game`, `ai`; creation allows only `admin` and `ai` (`QUESTION_AUTHOR_ROLES`, `QUESTION_CREATION_AUTHOR_ROLES`, same file). The author display name is bounded to `QUESTION_AUTHOR_NAME_MIN_LENGTH = 3` .. `QUESTION_AUTHOR_NAME_MAX_LENGTH = 30` (same file), enforced in `file:src/contexts/question/application/dto/question-creation/question-author-creation/question-author-creation.dto.shape.ts`. A `game` author requires `gameId`; the Mongoose author sub-schema enforces the rule for direct/imported writes and rejects `gameId` on `admin`/`ai` (`file:src/contexts/question/infrastructure/persistence/mongoose/schemas/question-author/question-author.mongoose.schema.ts`).
- Statuses: `pending`, `active`, `archived`, `rejected` (`QUESTION_STATUSES`, same file); the semantic sort order is `pending → active → rejected → archived` (`QUESTION_STATUS_SORT_ORDER`, same file). Rejection types: `inappropriate-content`, `incorrect-information`, `poor-quality`, `duplicate-question`, `other` (`QUESTION_REJECTION_TYPES`, same file).
- **Creation status is not client-controlled.** It is derived from the author role by `computeQuestionStatusFromAuthorRole` (`file:src/contexts/question/domain/rules/question.rules.ts`): `admin` → `active`, any other creation role (`ai`) → `pending`; the rule is applied by `createQuestionCreationCommandFromDto` in `file:src/contexts/question/application/mappers/question.mappers.ts` and typed as `QuestionCreationStatus = pending | active` (`QUESTION_CREATION_STATUSES`, same constants file).

### Answer correctness rules

The API does **not** validate answer correctness: the answer is stored free text (`file:src/contexts/question/domain/types/question.value-objects.ts` — `QuestionContent.answer`). Nothing in `question.rules.ts` or the DTO validators compares answers or defines a correct-answer discriminator. Correctness is a game-side (consumer) concern, not an API invariant.

### Content and metadata limits

- Localized content: `statement` and `answer` are mandatory, `context` and `trivia` optional (`QuestionContent` in `file:src/contexts/question/domain/types/question.value-objects.ts`; the Mongoose schema mirrors it in `file:src/contexts/question/infrastructure/persistence/mongoose/schemas/question-content/question-content.mongoose.schema.ts`).
- Per-locale text entries: 1..500 characters after trim; per-locale `trivia` arrays: 1..10 items; every `LocalizedText`/`LocalizedTexts` must have at least one locale value (`LOCALIZED_TEXT_ENTRY_MIN_LENGTH`, `LOCALIZED_TEXT_ENTRY_MAX_LENGTH`, `LOCALIZED_TEXTS_MIN_LENGTH`, `LOCALIZED_TEXTS_MAX_LENGTH`, `LOCALIZED_TEXT_EMPTY_ERROR_MESSAGE` in `file:src/shared/application/dto/zod/validators/localization/constants/localization.zod.validators.constants.ts`; schemas in `file:src/shared/application/dto/zod/validators/localization/localization.zod.validators.ts`).
- Source URLs: `QUESTION_SOURCE_URLS_MIN_ITEMS = 1` .. `QUESTION_SOURCE_URLS_MAX_ITEMS = 5`, each an `http(s)` URL, all unique (`file:src/contexts/question/domain/constants/question.constants.ts`; enforced by `zQuestionSourceUrls` in `file:src/contexts/question/application/dto/zod/validators/question/question.dto.zod.validators.ts`).
- `isAdultContent` is a required boolean on creation (`file:src/contexts/question/application/dto/question-creation/question-creation.dto.shape.ts`); the persistence schema requires it and every stored document carries it, with no default (see [Data model § Migration posture](data-model.md#migration-posture)).

### Theme assignment rules

- A question holds `QUESTION_THEME_ASSIGNMENTS_MIN_ITEMS = 1` to `QUESTION_THEME_ASSIGNMENTS_MAX_ITEMS = 3` theme assignments, each `{ theme, isPrimary, isHint }` (`file:src/contexts/question/domain/constants/question.constants.ts`; `QuestionThemeAssignment` in `file:src/contexts/question/domain/types/question.value-objects.ts`).
- **Exactly one assignment must be primary** and theme IDs must be unique — `refine(hasExactlyOneByKey(themes, "isPrimary", true))` and `refine(areValuesUniqueByKey(themes, "themeId"))` in `file:src/contexts/question/application/dto/question-creation/question-creation.dto.shape.ts` (helpers in `file:src/shared/application/dto/zod/refinements/array/array.zod.refinements.ts`).
- Referenced themes must exist and must not be archived: `CreateQuestionUseCase.throwIfQuestionNotCreatable` loads the themes via the published `GetQuestionThemesByIdsOrThrowUseCase` and rejects with `ReferencedQuestionThemeArchivedError` when any is archived (`file:src/contexts/question/application/use-cases/create-question/create-question.use-case.ts`).
- Assigning a theme (`file:src/contexts/question/application/use-cases/question-theme-assignment/assign-theme-to-question/assign-theme-to-question.use-case.ts`): the use case checks that the theme is not already assigned (`QuestionThemeAssignmentAlreadyExistsError`), that the question is below the 3-theme maximum (`ensureQuestionThemeAssignmentsLimit`, `QuestionMaximumThemesError`) and that the theme is not archived. The repository then writes conditionally: the filter requires the question id, `themes.themeId != themeId` and fewer than 3 assignments. A lost race matches no document, and the use case re-evaluates the stored state to throw the same domain error.
- Removing a theme (`file:src/contexts/question/application/use-cases/question-theme-assignment/remove-theme-from-question/remove-theme-from-question.use-case.ts`): the use case requires the assignment to exist and not be primary (`ensureQuestionThemeAssignmentIsRemovable` in `file:src/contexts/question/domain/rules/question.rules.ts`) and the question to keep at least 1 theme (`QuestionMinimumThemesError`). The repository writes conditionally: the filter requires an existing non-primary assignment and more than 1 assignment. A lost race is re-evaluated floor-first, so `QuestionMinimumThemesError` wins when the floor blocked the write.
- Modifying an assignment (`file:src/contexts/question/application/use-cases/question-theme-assignment/modify-question-theme-assignment/modify-question-theme-assignment.use-case.ts`): the use case requires the assignment to exist. The modification contract only allows `isPrimary: true` (promotion, which demotes every other assignment in the same atomic update pipeline) and/or `isHint` — `QuestionThemeAssignmentModificationContract` in `file:src/contexts/question/domain/repositories/question.repository-contracts.types.ts`. A missing assignment matches no document and is re-evaluated to `QuestionThemeAssignmentAbsentError`.
- **Writes, not schema validators, are the authority.** The Mongoose `themes`/`sourceUrls` `validate` functions reject out-of-range documents on Mongoose-validated writes (`create`/`save`/`validate`); they are not enforced by `$push`/`$pull`/`$set` updates, and direct driver writes bypass them. The conditional filters and the single-document update pipelines enforce the duplicate, 1–3 and primary invariants (`file:src/contexts/question/infrastructure/persistence/mongoose/repository/question.mongoose.repository.ts`).

### Status transitions

| Aggregate | From | Event | To |
|---|---|---|---|
| Question | — (create, admin author) | create | `active` |
| Question | — (create, AI author) | create | `pending` |
| Question | `pending`, `active`, `rejected` | archive | `archived` |
| Question | `archived` | archive | refused with `QuestionAlreadyArchivedError` |
| Question theme | — (create) | create | `active` |
| Question theme | `active` | archive, only when no live question references it | `archived` |
| Question theme | `archived` | archive | refused with `QuestionThemeAlreadyArchivedError` |

- Creation status derives from the author role (see above). Archiving is the only status transition: `ArchiveQuestionUseCase` rejects an already-archived question (`QuestionAlreadyArchivedError`) and writes `status = archived` (`file:src/contexts/question/application/use-cases/archive-question/archive-question.use-case.ts`); `ArchiveQuestionThemeUseCase` does the same for themes.
- **Archive is terminal.** No unarchive, activate or reject transition exists. `rejected` is a stored/read status: it is accepted by the DTO, filters and stats, but no use case writes it.
- **Archived resources stay mutable.** `Modify`, `AssignTheme`, `RemoveTheme` and `ModifyThemeAssignment` apply no archived guard, so an archived question or theme can still be edited until an unarchive path exists. The choice is deliberate: archive is not a hard delete and an accidental archive must remain recoverable.
- **No hard delete.** No repository method and no HTTP route deletes a question or theme; the only `DELETE` route detaches a theme assignment. The cross-context `$lookup` therefore assumes referents exist; a manually deleted theme is mapped to `QuestionPersistenceMappingError` and answered with 500.

## Question-theme invariants

- Entity: `id`, `slug`, localized `label`/`aliases`/`description`, optional `color` (hex), `status`, timestamps (`file:src/contexts/question-theme/domain/types/question-theme.entities.ts`).
- Slug: kebab-case `SLUG_REGEX = /^[\da-z]+(?:-[\da-z]+)*$/u`, length `SLUG_MIN_LENGTH = 3` .. `SLUG_MAX_LENGTH = 50` (`file:src/shared/application/dto/zod/validators/string/constants/string.zod.validators.constants.ts`; wired in `file:src/contexts/question-theme/contracts/dto/zod/validators/question-theme/question-theme.dto.zod.validators.ts`).
- **Slug uniqueness is double-enforced**: `CreateQuestionThemeUseCase` and `ModifyQuestionThemeUseCase` check `findBySlug` first (`file:src/contexts/question-theme/application/use-cases/create-question-theme/create-question-theme.use-case.ts`, `file:src/contexts/question-theme/application/use-cases/modify-question-theme/modify-question-theme.use-case.ts`), and a unique Mongo index catches concurrent writes — duplicate key error code `MONGO_DUPLICATE_KEY_ERROR_CODE = 11000` is mapped to `QuestionThemeSlugAlreadyExistsError` (`file:src/contexts/question-theme/infrastructure/persistence/mongoose/repository/helpers/question-theme/question-theme.mongoose.helpers.ts`, `file:src/shared/infrastructure/persistence/mongoose/constants/mongoose.constants.ts`).
- Statuses: `active` (default) and `archived` (`DEFAULT_QUESTION_THEME_STATUS`, `QUESTION_THEME_STATUS_ARCHIVED` in `file:src/contexts/question-theme/domain/constants/question-theme.constants.ts`). Creation status is fixed to the default by the contract type `status: typeof DEFAULT_QUESTION_THEME_STATUS` (`file:src/contexts/question-theme/domain/repositories/question-theme.repository-contracts.types.ts`) — clients cannot submit a status.
- Archive protection: `ArchiveQuestionThemeUseCase` refuses to archive a theme referenced by live (`pending` + `active`) questions, via the published `CountLiveQuestionsByThemeIdUseCase` and `ensureNoLiveQuestionsReferenceTheme` (`file:src/contexts/question-theme/application/use-cases/archive-question-theme/archive-question-theme.use-case.ts`, `file:src/contexts/question-theme/domain/rules/question-theme.rules.ts`). Live counting matches `status in [pending, active]` in `file:src/contexts/question/infrastructure/persistence/mongoose/repository/question.mongoose.repository.ts` (`countLiveByThemeId`); see also `file:docs/architecture.md` §5.4 (live vs active distinction).
- `label`, `aliases` and `description` are required localized values on creation (`file:src/contexts/question-theme/application/dto/question-theme-creation/question-theme-creation.dto.shape.ts`).

## Deduplication logic

- **Theme IDs in question creation**: unique via `areValuesUniqueByKey` refinement (see above).
- **Source URLs**: unique via `areValuesUniqueFromStrings` refinement (`file:src/contexts/question/application/dto/zod/validators/question/question.dto.zod.validators.ts`).
- **Applicable locales**: unique locale codes, max `LOCALES.length = 6` (`zQuestionApplicableLocales`, same file).
- **Filter arrays** (`categories`, `cognitiveDifficulties`, `ids`, `excludedIds`): unique via `zCreateFilterArray` (`file:src/shared/application/dto/zod/validators/array/array.zod.validators.ts`).
- **Theme slugs**: use-case pre-check + unique index + duplicate-key error mapping (see above).
- Duplicate theme assignment at runtime: the conditional `themes.themeId != themeId` write filter is authoritative; the `findQuestionThemeAssignmentInQuestionByThemeId` check in the assign use case provides the fast error path (see above).

## Repository contracts

The domain ports are pure interfaces with symbol tokens; adapters live in infrastructure (`file:docs/architecture.md` §4.1, §4.3).

| Port | Token | Contract types | Key behaviours |
|---|---|---|---|
| `QuestionRepository` | `QUESTION_REPOSITORY_TOKEN` (`file:src/contexts/question/domain/repositories/question.repository.constants.ts`) | `QuestionCreationContract`, `QuestionModificationContract`, `QuestionThemeAssignmentCreationContract`, `QuestionThemeAssignmentModificationContract` (`file:src/contexts/question/domain/repositories/question.repository-contracts.types.ts`) | `findAll`, `findById`, `create`, `archive`, `assignTheme`, `removeTheme`, `modifyThemeAssignment`, `modify`, `countLiveByThemeId`, `findRandom`, `getStats` (`file:src/contexts/question/domain/repositories/question.repository.types.ts`); write methods return `Question \| undefined` when the conditional write matches no document or the adapter fails to re-read after writing, so the caller decides which error to surface |
| `QuestionThemeRepository` | `QUESTION_THEME_REPOSITORY_TOKEN` (`file:src/contexts/question-theme/domain/repositories/question-theme.repository.constants.ts`) | `QuestionThemeCreationContract`, `QuestionThemeModificationContract` (`file:src/contexts/question-theme/domain/repositories/question-theme.repository-contracts.types.ts`) | `findAll`, `findById`, `findByIds`, `findBySlug`, `create`, `modify`, `archive`, `getStats` (`file:src/contexts/question-theme/domain/repositories/question-theme.repository.types.ts`) |

Question reads load full theme snapshots through the cross-context `$lookup` pipeline (`file:src/contexts/question/infrastructure/persistence/mongoose/repository/pipelines/question-theme-assignment/question-theme-assignment.mongoose.repository.pipeline.ts`), published via the persistence contracts (`file:src/contexts/question/contracts/persistence/question.persistence.contracts.constants.ts`, `file:src/contexts/question-theme/contracts/persistence/question-theme.persistence.contracts.constants.ts`).

## Error classes

One class per subdirectory under `domain/errors/` (`file:docs/architecture.md` §7.4). Question context (`file:src/contexts/question/domain/errors/`): `QuestionAlreadyArchivedError`, `QuestionCreationError`, `QuestionMaximumThemesError`, `QuestionMinimumThemesError`, `QuestionNotFoundError`, `QuestionPrimaryThemeAssignmentNotRemovableError`, `QuestionThemeAssignmentAbsentError`, `QuestionThemeAssignmentAlreadyExistsError`, `QuestionThemeAssignmentCreationError`, `QuestionThemeAssignmentModificationError`, `QuestionThemeAssignmentRemovalError`, `ReferencedQuestionThemeArchivedError`. Question-theme context (`file:src/contexts/question-theme/domain/errors/`): `QuestionThemeAlreadyArchivedError`, `QuestionThemeNotFoundError`, `QuestionThemeReferencedByLiveQuestionsError`, `QuestionThemeSlugAlreadyExistsError`.

`QuestionThemeNotFoundError` is the only published theme error a consumer may throw (`file:docs/architecture.md` §5.3). The four write/read-back errors (`QuestionCreationError`, `QuestionThemeAssignmentCreationError`, `QuestionThemeAssignmentModificationError`, `QuestionThemeAssignmentRemovalError`) intentionally map to HTTP 500 and are locked by tests (`file:docs/architecture.md` §7.4); all other classes are client-actionable and mapped by the `GlobalExceptionFilter` (`file:src/app/filters/global-exception/global-exception.filter.ts`).

## Known limitations

- **No answer-correctness model.** Answers are free text; the API neither defines nor validates "correct". The consuming game owns correctness (verified against `QuestionContent` and `question.rules.ts`).
- **No per-theme question cap.** The only theme/question count rule is the archive protection (a theme referenced by any live question cannot be archived); there is no maximum number of questions per theme anywhere in `question.constants.ts` or the domain rules.
- **Write-time enforcement differs per path.** The 3-theme maximum is read-checked on assignment and validated by Zod on creation; the "exactly one primary" rule is enforced by creation Zod and preserved by the conditional write pipelines (there is no primary-count read-check). The Mongoose `themes`/`sourceUrls` `validate` functions (`file:src/contexts/question/infrastructure/persistence/mongoose/schemas/question.mongoose.schema.ts`) do not run on update pipelines or direct driver writes; `runValidators` is not used because the conditional filter is the authority. Direct driver writes are left to a collection-level `$jsonSchema` validator, deferred to the versioned migration procedure tracked by #1412. Assignment, removal and promotion are single-document atomic writes; no MongoDB transaction is involved.
- **Concurrent writes are proven at the repository layer.** The conditional filters and pipelines are pinned by repository specs (`file:src/contexts/question/infrastructure/persistence/mongoose/repository/question.mongoose.repository.spec.ts`), and the use-case specs simulate the interleaving, including the best-effort archive-vs-assign and archive-vs-create windows (`file:src/contexts/question-theme/application/use-cases/archive-question-theme/archive-question-theme.use-case.spec.ts`). The acceptance harness has no parallel-request support, so there is no end-to-end concurrency scenario; cross-context consistency (theme archive vs live questions, question creation/assignment vs theme status) remains best-effort.
- **Manual hard delete is unsupported.** No code deletes a question or theme. A manually deleted theme leaves an orphan reference that maps to `QuestionPersistenceMappingError` (500); it is not repaired automatically.
- **No un-archive / status transitions beyond archive.** Questions and themes can only move to `archived`; archived resources remain mutable. There is no activate or reject path in the domain rules.
- **Read-back failure is not idempotent.** A write can commit before the read-back fails, so the client may receive an error even though the mutation landed; a retry is a new mutation, and no idempotency-key mechanism exists. Revisit when idempotency keys or a transactional write path are introduced.
