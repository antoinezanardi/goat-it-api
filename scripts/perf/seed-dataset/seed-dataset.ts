/**
 * Description: Seeds a production-shaped MongoDB dataset for the capacity sweep.
 *
 * Usage: `MONGODB_PORT=27218 pnpm exec tsx scripts/perf/seed-dataset/seed-dataset.ts`
 */
import { MongoClient, ObjectId } from "mongodb";

import {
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
} from "./seed-dataset.constants";

import type { Collection } from "mongodb";
import type { Locale, LocalizedText, LocalizedTexts, QuestionContent, QuestionDocument, QuestionStatus, QuestionThemeAssignment, QuestionThemeDocument, SeedConfiguration } from "./seed-dataset.types";

function readPositiveInteger(variableName: string, fallbackValue: number): number {
  const rawValue = process.env[variableName];

  if (rawValue === undefined || rawValue === "") {
    return fallbackValue;
  }

  const parsedValue = Math.trunc(Number(rawValue));

  if (!Number.isSafeInteger(parsedValue) || parsedValue < MINIMUM_POSITIVE_INTEGER) {
    throw new Error(`${variableName} must be a positive integer, received "${rawValue}"`);
  }
  return parsedValue;
}

function readConfiguration(): SeedConfiguration {
  return {
    mongoHost: process.env.MONGODB_HOST ?? MONGODB_DEFAULT_HOST,
    mongoPort: readPositiveInteger("MONGODB_PORT", MONGODB_DEFAULT_PORT),
    mongoDatabase: process.env.MONGODB_DATABASE ?? MONGODB_DEFAULT_DATABASE,
    questionCount: readPositiveInteger("CAPACITY_QUESTION_COUNT", DEFAULT_QUESTION_COUNT),
    questionThemeCount: readPositiveInteger("CAPACITY_QUESTION_THEME_COUNT", DEFAULT_QUESTION_THEME_COUNT),
  };
}

function buildLocalizedText(value: string, locales: readonly Locale[]): LocalizedText {
  const localizedText: LocalizedText = {};

  for (const locale of locales) {
    localizedText[locale] = value;
  }
  return localizedText;
}

function buildLocalizedTexts(values: string[], locales: readonly Locale[]): LocalizedTexts {
  const localizedTexts: LocalizedTexts = {};

  for (const locale of locales) {
    localizedTexts[locale] = values;
  }
  return localizedTexts;
}

function buildThemeDocuments(themeCount: number, createdAt: Date): QuestionThemeDocument[] {
  const themeDocuments: QuestionThemeDocument[] = [];

  for (let index = 0; index < themeCount; index++) {
    const label = `Capacity theme ${index}`;

    themeDocuments.push({
      _id: new ObjectId(),
      slug: `capacity-theme-${index}`,
      label: buildLocalizedText(label, LOCALES),
      aliases: buildLocalizedTexts([`capacity-theme-${index}`], LOCALES),
      description: buildLocalizedText(`${label} description`, LOCALES),
      status: QUESTION_THEME_STATUS_ACTIVE,
      createdAt,
      updatedAt: createdAt,
    });
  }
  return themeDocuments;
}

function buildQuestionStatus(index: number): QuestionStatus {
  if (index % PERCENT_TOTAL < ACTIVE_RATIO_PERCENT) {
    return QUESTION_STATUS_ACTIVE;
  }
  return NON_ACTIVE_QUESTION_STATUSES[index % NON_ACTIVE_QUESTION_STATUSES.length];
}

function buildQuestionThemes(index: number, themeIds: readonly ObjectId[]): QuestionThemeAssignment[] {
  const assignmentCount = Math.min(QUESTION_THEME_ASSIGNMENTS_MIN_ITEMS + index % QUESTION_THEME_ASSIGNMENTS_MAX_ITEMS, themeIds.length);
  const themes: QuestionThemeAssignment[] = [];

  for (let assignmentIndex = 0; assignmentIndex < assignmentCount; assignmentIndex++) {
    themes.push({
      themeId: themeIds[(index + assignmentIndex) % themeIds.length],
      isPrimary: assignmentIndex === 0,
      isHint: false,
    });
  }
  return themes;
}

function buildQuestionContent(index: number, locales: readonly Locale[]): QuestionContent {
  return {
    statement: buildLocalizedText(`Capacity statement ${index}`, locales),
    answer: buildLocalizedText(`Capacity answer ${index}`, locales),
    context: buildLocalizedText(`Capacity context ${index}`, locales),
    trivia: buildLocalizedTexts([`Capacity trivia ${index}`], locales),
  };
}

function buildQuestionSourceUrls(index: number): string[] {
  return Array.from({ length: QUESTION_SOURCE_URLS_COUNT }, (_value, sourceIndex): string => `https://example.com/capacity/${index}/${sourceIndex}`);
}

function buildQuestionDocument(index: number, themeIds: readonly ObjectId[], createdAt: Date): QuestionDocument {
  const hasFullTranslations = index % PERCENT_TOTAL < FULLY_TRANSLATED_RATIO_PERCENT;
  const locales = hasFullTranslations ? [...LOCALES] : [...PARTIAL_LOCALES];
  const status = buildQuestionStatus(index);
  const questionDocument: QuestionDocument = {
    _id: new ObjectId(),
    themes: buildQuestionThemes(index, themeIds),
    content: buildQuestionContent(index, locales),
    category: QUESTION_CATEGORIES[index % QUESTION_CATEGORIES.length],
    cognitiveDifficulty: QUESTION_COGNITIVE_DIFFICULTIES[index % QUESTION_COGNITIVE_DIFFICULTIES.length],
    isAdultContent: false,
    author: { role: QUESTION_AUTHOR_ROLE_ADMIN, name: QUESTION_AUTHOR_NAME },
    status,
    sourceUrls: buildQuestionSourceUrls(index),
    applicableLocales: locales,
    createdAt,
    updatedAt: createdAt,
  };

  if (status === QUESTION_STATUS_REJECTED) {
    questionDocument.rejection = { type: QUESTION_REJECTION_TYPE_OTHER, comment: QUESTION_REJECTION_COMMENT };
  }
  return questionDocument;
}

async function insertThemeDocuments(collection: Collection<QuestionThemeDocument>, themeDocuments: QuestionThemeDocument[]): Promise<void> {
  await collection.deleteMany({});
  await collection.insertMany(themeDocuments);
  console.log(`Inserted ${themeDocuments.length} question themes`);
}

async function insertQuestionDocuments(collection: Collection<QuestionDocument>, questionCount: number, themeIds: readonly ObjectId[], now: number): Promise<void> {
  await collection.deleteMany({});

  for (let offset = 0; offset < questionCount; offset += INSERT_BATCH_SIZE) {
    const batchEnd = Math.min(offset + INSERT_BATCH_SIZE, questionCount);
    const batch: QuestionDocument[] = [];

    for (let index = offset; index < batchEnd; index++) {
      const createdAt = new Date(now - index % DATASET_AGE_IN_DAYS * DAY_IN_MILLISECONDS);

      batch.push(buildQuestionDocument(index, themeIds, createdAt));
    }

    // Acceptable as batches are inserted sequentially to bound memory and connection use
    // oxlint-disable-next-line eslint/no-await-in-loop
    await collection.insertMany(batch);
    console.log(`Inserted questions ${offset + 1}..${batchEnd} / ${questionCount}`);
  }
}

async function seedCapacityTestDataset(): Promise<void> {
  const configuration = readConfiguration();
  await using client = new MongoClient(`${MONGODB_CONNECTION_STRING_PREFIX}${configuration.mongoHost}:${configuration.mongoPort}`);

  await client.connect();
  const database = client.db(configuration.mongoDatabase);
  const now = Date.now();
  const themeDocuments = buildThemeDocuments(configuration.questionThemeCount, new Date(now));
  const themeIds = themeDocuments.map(themeDocument => themeDocument._id);

  await insertThemeDocuments(database.collection<QuestionThemeDocument>(QUESTION_THEME_COLLECTION_NAME), themeDocuments);
  await insertQuestionDocuments(database.collection<QuestionDocument>(QUESTION_COLLECTION_NAME), configuration.questionCount, themeIds, now);
  console.log(`Seeded ${configuration.questionCount} questions across ${configuration.questionThemeCount} themes in ${configuration.mongoDatabase}`);
}

async function run(): Promise<void> {
  try {
    await seedCapacityTestDataset();
  } catch(error: unknown) {
    console.error(error);
    process.exitCode = 1;
  }
}

// Acceptable as the seeder is an ESM script run by tsx, never require()d
// oxlint-disable-next-line node/no-top-level-await
await run();