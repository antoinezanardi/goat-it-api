/**
 * Description: Runs the versioned migrations against disposable MongoDB databases.
 *
 * Usage: `pnpm run test:migrations`
 */
import { execFileSync } from "node:child_process";
import { strict as assert } from "node:assert";
import { readdirSync } from "node:fs";

import { MongoClient } from "mongodb";

import {
  COMPOUND_INDEX_NAME,
  CONFIG_FILE,
  CORRECTED_SOURCE_URL,
  FIXTURE_DATABASE,
  FIXTURE_MIGRATION_FILE_NAME,
  FIXTURES_DIRECTORY,
  LEGACY_INDEX_NAME,
  LEGACY_QUESTION_ID,
  LEGACY_SOURCE_URL,
  MIGRATE_MONGO_BIN,
  MIGRATIONS_DIRECTORY,
  MONGODB_HOST,
  MONGODB_PORT,
  PRE_CORRECTED_DATABASE,
  REAL_DATABASE,
  REAL_MIGRATION_FILE_PATTERN,
} from "./test-migrations.constants";

import type { MigrationCommand, MigrationDatabase, MigrationSmokeDocument } from "./test-migrations.types";

function countRealMigrations(): number {
  return readdirSync(MIGRATIONS_DIRECTORY).filter((file): boolean => REAL_MIGRATION_FILE_PATTERN.test(file)).length;
}

function runMigrateMongo(database: string, command: MigrationCommand, migrationsDirectory?: string): void {
  const commandArguments = [command, "--file", CONFIG_FILE];
  if (migrationsDirectory !== undefined) {
    commandArguments.push("--migrations-dir", migrationsDirectory);
  }
  execFileSync(MIGRATE_MONGO_BIN, commandArguments, {
    stdio: "inherit",
    env: {
      ...process.env,
      NODE_ENV: "test",
      MONGODB_HOST,
      MONGODB_PORT,
      MONGODB_DATABASE: database,
    },
  });
}

async function connectDatabase(databaseName: string): Promise<MigrationDatabase> {
  const client = new MongoClient(`mongodb://${MONGODB_HOST}:${MONGODB_PORT}`);
  await client.connect();

  return { client, database: client.db(databaseName) };
}

async function resetDatabase(databaseName: string): Promise<void> {
  const { client, database } = await connectDatabase(databaseName);
  try {
    await database.dropDatabase();
  } finally {
    await client.close();
  }
}

async function seedRealMigrations(database: MigrationDatabase["database"]): Promise<void> {
  const questions = database.collection("questions");
  await questions.createIndex({ "themes.themeId": 1 }, { name: LEGACY_INDEX_NAME }, {});
  await questions.createIndex({ "themes.themeId": 1, "status": 1 }, { name: COMPOUND_INDEX_NAME }, {});
  await questions.insertOne({
    _id: LEGACY_QUESTION_ID,
    sourceUrls: [LEGACY_SOURCE_URL],
    status: "active",
  });
}

async function assertRealMigrationsApplied(database: MigrationDatabase["database"]): Promise<void> {
  const question = await database.collection("questions").findOne({ _id: LEGACY_QUESTION_ID });
  assert.deepStrictEqual(question?.sourceUrls, [CORRECTED_SOURCE_URL]);

  const indexes = await database.collection("questions").indexes();
  assert.ok(indexes.some((index): boolean => index.name === COMPOUND_INDEX_NAME));
  assert.ok(!indexes.some((index): boolean => index.name === LEGACY_INDEX_NAME));

  const changelogCount = await database.collection("migration_changelog").countDocuments();
  assert.equal(changelogCount, countRealMigrations());
}

async function assertRealMigrationsReverted(database: MigrationDatabase["database"]): Promise<void> {
  const question = await database.collection("questions").findOne({ _id: LEGACY_QUESTION_ID });
  assert.deepStrictEqual(question?.sourceUrls, [LEGACY_SOURCE_URL]);

  const indexes = await database.collection("questions").indexes();
  assert.ok(indexes.some((index): boolean => index.name === COMPOUND_INDEX_NAME));
  assert.ok(indexes.some((index): boolean => index.name === LEGACY_INDEX_NAME));

  const changelogCount = await database.collection("migration_changelog").countDocuments();
  assert.equal(changelogCount, 0);
}

function revertAllMigrations(databaseName: string): void {
  for (let index = 0; index < countRealMigrations(); index += 1) {
    runMigrateMongo(databaseName, "down");
  }
}

async function runRealMigrationsScenario(): Promise<void> {
  await resetDatabase(REAL_DATABASE);
  const { client, database } = await connectDatabase(REAL_DATABASE);
  try {
    await seedRealMigrations(database);

    runMigrateMongo(REAL_DATABASE, "status");
    runMigrateMongo(REAL_DATABASE, "up");
    await assertRealMigrationsApplied(database);

    runMigrateMongo(REAL_DATABASE, "up");
    await assertRealMigrationsApplied(database);

    revertAllMigrations(REAL_DATABASE);
    await assertRealMigrationsReverted(database);
  } finally {
    await client.close();
  }

  await resetDatabase(REAL_DATABASE);
}

async function assertPreCorrectedQuestionUnchanged(database: MigrationDatabase["database"]): Promise<void> {
  const question = await database.collection("questions").findOne({ _id: LEGACY_QUESTION_ID });
  assert.deepStrictEqual(question?.sourceUrls, [CORRECTED_SOURCE_URL]);
}

async function runPreCorrectedScenario(): Promise<void> {
  await resetDatabase(PRE_CORRECTED_DATABASE);
  const { client, database } = await connectDatabase(PRE_CORRECTED_DATABASE);
  try {
    await database.collection("questions").insertOne({
      _id: LEGACY_QUESTION_ID,
      sourceUrls: [CORRECTED_SOURCE_URL],
      status: "active",
    });
    runMigrateMongo(PRE_CORRECTED_DATABASE, "up");
    revertAllMigrations(PRE_CORRECTED_DATABASE);
    await assertPreCorrectedQuestionUnchanged(database);
  } finally {
    await client.close();
  }

  await resetDatabase(PRE_CORRECTED_DATABASE);
}

async function seedFixture(database: MigrationDatabase["database"]): Promise<void> {
  await database.collection<MigrationSmokeDocument>("migration_smoke").insertMany([
    { _id: "a" },
    { _id: "b", processed: false },
  ]);
}

async function assertFixtureApplied(database: MigrationDatabase["database"]): Promise<void> {
  const documents = await database.collection<MigrationSmokeDocument>("migration_smoke").find({}).sort({ _id: 1 }).toArray();
  assert.deepStrictEqual(documents, [
    { _id: "a", processed: true },
    { _id: "b", processed: false },
  ]);
  const changelogCount = await database.collection("migration_changelog").countDocuments();
  assert.equal(changelogCount, 1);
}

async function assertFixtureReverted(database: MigrationDatabase["database"]): Promise<void> {
  const documents = await database.collection<MigrationSmokeDocument>("migration_smoke").find({}).sort({ _id: 1 }).toArray();
  assert.deepStrictEqual(documents, [
    { _id: "a" },
    { _id: "b", processed: false },
  ]);
  const changelogCount = await database.collection("migration_changelog").countDocuments();
  assert.equal(changelogCount, 0);
}

async function runFixtureScenario(): Promise<void> {
  await resetDatabase(FIXTURE_DATABASE);
  const { client, database } = await connectDatabase(FIXTURE_DATABASE);
  try {
    await seedFixture(database);

    runMigrateMongo(FIXTURE_DATABASE, "status", FIXTURES_DIRECTORY);
    runMigrateMongo(FIXTURE_DATABASE, "up", FIXTURES_DIRECTORY);
    await assertFixtureApplied(database);

    runMigrateMongo(FIXTURE_DATABASE, "up", FIXTURES_DIRECTORY);
    await assertFixtureApplied(database);

    const { deletedCount } = await database.collection("migration_changelog").deleteMany({ fileName: FIXTURE_MIGRATION_FILE_NAME });
    assert.equal(deletedCount, 1);
    runMigrateMongo(FIXTURE_DATABASE, "up", FIXTURES_DIRECTORY);
    await assertFixtureApplied(database);

    runMigrateMongo(FIXTURE_DATABASE, "down", FIXTURES_DIRECTORY);
    await assertFixtureReverted(database);
  } finally {
    await client.close();
  }

  await resetDatabase(FIXTURE_DATABASE);
}

async function main(): Promise<void> {
  await runRealMigrationsScenario();
  await runPreCorrectedScenario();
  await runFixtureScenario();
  console.log("Migration tests passed.");
}

async function run(): Promise<void> {
  try {
    await main();
  } catch(error: unknown) {
    console.error(error);
    process.exitCode = 1;
  }
}

// Acceptable as the CI harness is an ESM script run by tsx, never require()d
// oxlint-disable-next-line node/no-top-level-await
await run();