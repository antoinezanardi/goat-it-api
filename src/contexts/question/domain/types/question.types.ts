import type { ADMIN_QUESTION_SORTABLE_FIELDS } from "@question/domain/constants/question.constants";
import type { QuestionAuthorRole, QuestionCategory, QuestionCognitiveDifficulty, QuestionRejectionType, QuestionStatus } from "@question/domain/types/question.value-objects";
import type { TupleToUnion } from "@shared/types/tuple.types";
import type { Locale } from "@shared/domain/value-objects/locale/locale.types";
import type { TranslationCompletenessStats } from "@shared/domain/types/translation-completeness/translation-completeness.types";

type QuestionSortableField = TupleToUnion<typeof ADMIN_QUESTION_SORTABLE_FIELDS>;

type QuestionFilterOptions = {
  status: QuestionStatus;
  category: QuestionCategory;
  cognitiveDifficulty: QuestionCognitiveDifficulty;
  authorRole: QuestionAuthorRole;
  themeIds: string[];
  ids: string[];
  isFullyTranslated: boolean;
  isAdultContent?: boolean;
  locale?: Locale;
};

type PublicQuestionFilterOptions = Omit<QuestionFilterOptions, "status" | "isFullyTranslated">;

type FindRandomQuestionsOptions = {
  limit: number;
  excludedIds?: string[];
  categories?: QuestionCategory[];
  cognitiveDifficulties?: QuestionCognitiveDifficulty[];
  themeIds?: string[];
  isAdultContent?: boolean;
  locale: Locale;
};

type QuestionStats = {
  total: number;
  byStatus: Partial<Record<QuestionStatus, number>>;
  byCategory: Partial<Record<QuestionCategory, number>>;
  byCognitiveDifficulty: Partial<Record<QuestionCognitiveDifficulty, number>>;
  byAuthorRole: Partial<Record<QuestionAuthorRole, number>>;
  byRejectionType: Partial<Record<QuestionRejectionType, number>>;
  byTranslationCompleteness: TranslationCompletenessStats;
};

export type { QuestionSortableField, QuestionFilterOptions, PublicQuestionFilterOptions, FindRandomQuestionsOptions, QuestionStats };