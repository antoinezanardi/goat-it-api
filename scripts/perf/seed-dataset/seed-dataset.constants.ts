import type { QUESTION_MONGOOSE_COLLECTION_NAME } from "@question/contracts/persistence/question.persistence.contracts.constants";
import type {
  QUESTION_THEME_ASSIGNMENTS_MAX_ITEMS as DOMAIN_QUESTION_THEME_ASSIGNMENTS_MAX_ITEMS,
  QUESTION_THEME_ASSIGNMENTS_MIN_ITEMS as DOMAIN_QUESTION_THEME_ASSIGNMENTS_MIN_ITEMS,
} from "@question/domain/constants/question.constants";
import type { QuestionAuthorRole, QuestionCategory, QuestionCognitiveDifficulty, QuestionRejectionType, QuestionStatus } from "@question/domain/types/question.value-objects";
import type { QUESTION_THEME_MONGOOSE_COLLECTION_NAME } from "@question-theme/contracts/persistence/question-theme.persistence.contracts.constants";
import type { QuestionThemeStatus } from "@question-theme/domain/types/question-theme.value-objects";
import type { Locale } from "@shared/domain/value-objects/locale/locale.types";
import type { ExhaustiveTuple } from "@shared/types/tuple.types";

const MONGODB_DEFAULT_HOST = "127.0.0.1";

const MONGODB_DEFAULT_PORT = 27_218;

const MONGODB_DEFAULT_DATABASE = "goat-it-capacity-tests";

const MONGODB_CONNECTION_STRING_PREFIX = "mongodb://";

const DEFAULT_QUESTION_COUNT = 20_000;

const DEFAULT_QUESTION_THEME_COUNT = 500;

const ACTIVE_RATIO_PERCENT = 80;

const FULLY_TRANSLATED_RATIO_PERCENT = 80;

const INSERT_BATCH_SIZE = 1000;

const DAY_IN_MILLISECONDS = 86_400_000;

const DATASET_AGE_IN_DAYS = 180;

const QUESTION_COLLECTION_NAME = "questions" satisfies typeof QUESTION_MONGOOSE_COLLECTION_NAME;

const QUESTION_THEME_COLLECTION_NAME = "question_themes" satisfies typeof QUESTION_THEME_MONGOOSE_COLLECTION_NAME;

const QUESTION_THEME_ASSIGNMENTS_MIN_ITEMS: typeof DOMAIN_QUESTION_THEME_ASSIGNMENTS_MIN_ITEMS = 1;

const QUESTION_THEME_ASSIGNMENTS_MAX_ITEMS: typeof DOMAIN_QUESTION_THEME_ASSIGNMENTS_MAX_ITEMS = 3;

const QUESTION_SOURCE_URLS_COUNT = 2;

const MINIMUM_POSITIVE_INTEGER = 1;

const PERCENT_TOTAL = 100;

const LOCALES = ["en", "fr", "es", "de", "it", "pt"] as const satisfies ExhaustiveTuple<Locale>;

const PARTIAL_LOCALES = ["en", "fr"] as const satisfies readonly Locale[];

const QUESTION_CATEGORIES = ["trivia", "lexicon", "riddle", "explanation"] as const satisfies ExhaustiveTuple<QuestionCategory>;

const QUESTION_COGNITIVE_DIFFICULTIES = ["easy", "medium", "hard"] as const satisfies ExhaustiveTuple<QuestionCognitiveDifficulty>;

const NON_ACTIVE_QUESTION_STATUSES = ["pending", "archived", "rejected"] as const satisfies ExhaustiveTuple<Exclude<QuestionStatus, "active">>;

const QUESTION_STATUS_ACTIVE = "active" satisfies QuestionStatus;

const QUESTION_STATUS_REJECTED = "rejected" satisfies QuestionStatus;

const QUESTION_AUTHOR_ROLE_ADMIN = "admin" satisfies QuestionAuthorRole;

const QUESTION_AUTHOR_NAME = "capacity-seed";

const QUESTION_THEME_STATUS_ACTIVE = "active" satisfies QuestionThemeStatus;

const QUESTION_REJECTION_TYPE_OTHER = "other" satisfies QuestionRejectionType;

const QUESTION_REJECTION_COMMENT = "capacity seed";

export {
  ACTIVE_RATIO_PERCENT,
  DATASET_AGE_IN_DAYS,
  DAY_IN_MILLISECONDS,
  DEFAULT_QUESTION_COUNT,
  DEFAULT_QUESTION_THEME_COUNT,
  FULLY_TRANSLATED_RATIO_PERCENT,
  INSERT_BATCH_SIZE,
  LOCALES,
  MINIMUM_POSITIVE_INTEGER,
  MONGODB_CONNECTION_STRING_PREFIX,
  MONGODB_DEFAULT_DATABASE,
  MONGODB_DEFAULT_HOST,
  MONGODB_DEFAULT_PORT,
  NON_ACTIVE_QUESTION_STATUSES,
  PARTIAL_LOCALES,
  PERCENT_TOTAL,
  QUESTION_AUTHOR_NAME,
  QUESTION_AUTHOR_ROLE_ADMIN,
  QUESTION_CATEGORIES,
  QUESTION_COGNITIVE_DIFFICULTIES,
  QUESTION_COLLECTION_NAME,
  QUESTION_REJECTION_COMMENT,
  QUESTION_REJECTION_TYPE_OTHER,
  QUESTION_SOURCE_URLS_COUNT,
  QUESTION_STATUS_ACTIVE,
  QUESTION_STATUS_REJECTED,
  QUESTION_THEME_ASSIGNMENTS_MAX_ITEMS,
  QUESTION_THEME_ASSIGNMENTS_MIN_ITEMS,
  QUESTION_THEME_COLLECTION_NAME,
  QUESTION_THEME_STATUS_ACTIVE,
};