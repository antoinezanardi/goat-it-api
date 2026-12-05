import type { Db } from "mongodb";

const QUESTIONS_COLLECTION = "questions";
const COMPOUND_INDEX_NAME = "themes.themeId_1_status_1";
const LEGACY_INDEX_NAME = "themes.themeId_1";

async function up(database: Db): Promise<void> {
  const questions = database.collection(QUESTIONS_COLLECTION);

  await questions.createIndex(
    { "themes.themeId": 1, "status": 1 },
    { name: COMPOUND_INDEX_NAME },
    {},
  );

  const indexes = await questions.indexes();

  if (indexes.some((index): boolean => index.name === LEGACY_INDEX_NAME)) {
    await questions.dropIndex(LEGACY_INDEX_NAME);
  }
}

async function down(database: Db): Promise<void> {
  await database.collection(QUESTIONS_COLLECTION).createIndex(
    { "themes.themeId": 1 },
    { name: LEGACY_INDEX_NAME },
    {},
  );
}

export { down, up };