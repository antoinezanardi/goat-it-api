import type { ObjectId } from "mongodb";
import type { LOCALES, NON_ACTIVE_QUESTION_STATUSES, QUESTION_AUTHOR_ROLE_ADMIN, QUESTION_CATEGORIES, QUESTION_COGNITIVE_DIFFICULTIES, QUESTION_REJECTION_TYPE_OTHER, QUESTION_STATUS_ACTIVE, QUESTION_THEME_STATUS_ACTIVE } from "./seed-dataset.constants";

type Locale = typeof LOCALES[number];

type LocalizedText = Partial<Record<Locale, string>>;

type LocalizedTexts = Partial<Record<Locale, string[]>>;

type QuestionCategory = typeof QUESTION_CATEGORIES[number];

type QuestionCognitiveDifficulty = typeof QUESTION_COGNITIVE_DIFFICULTIES[number];

type QuestionStatus = typeof QUESTION_STATUS_ACTIVE | typeof NON_ACTIVE_QUESTION_STATUSES[number];

type QuestionAuthorRole = typeof QUESTION_AUTHOR_ROLE_ADMIN;

type QuestionRejectionType = typeof QUESTION_REJECTION_TYPE_OTHER;

type QuestionThemeStatus = typeof QUESTION_THEME_STATUS_ACTIVE;

type QuestionThemeAssignment = {
  themeId: ObjectId;
  isPrimary: boolean;
  isHint: boolean;
};

type QuestionContent = {
  statement: LocalizedText;
  answer: LocalizedText;
  context: LocalizedText;
  trivia: LocalizedTexts;
};

type QuestionAuthor = {
  role: QuestionAuthorRole;
  name: string;
};

type QuestionRejection = {
  type: QuestionRejectionType;
  comment: string;
};

type QuestionThemeDocument = {
  _id: ObjectId;
  slug: string;
  label: LocalizedText;
  aliases: LocalizedTexts;
  description: LocalizedText;
  status: QuestionThemeStatus;
  createdAt: Date;
  updatedAt: Date;
};

type QuestionDocument = {
  _id: ObjectId;
  themes: QuestionThemeAssignment[];
  content: QuestionContent;
  category: QuestionCategory;
  cognitiveDifficulty: QuestionCognitiveDifficulty;
  isAdultContent: boolean;
  author: QuestionAuthor;
  status: QuestionStatus;
  sourceUrls: string[];
  applicableLocales: Locale[];
  rejection?: QuestionRejection;
  createdAt: Date;
  updatedAt: Date;
};

type SeedConfiguration = {
  mongoHost: string;
  mongoPort: number;
  mongoDatabase: string;
  questionCount: number;
  questionThemeCount: number;
};

export type {
  Locale,
  LocalizedText,
  LocalizedTexts,
  QuestionAuthor,
  QuestionCategory,
  QuestionCognitiveDifficulty,
  QuestionContent,
  QuestionDocument,
  QuestionRejection,
  QuestionStatus,
  QuestionThemeAssignment,
  QuestionThemeDocument,
  SeedConfiguration,
};