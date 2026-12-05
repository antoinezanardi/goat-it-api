import { execFileSync } from "node:child_process";
import { strict as assert } from "node:assert";
import { readdirSync } from "node:fs";
import path from "node:path";

import { MongoClient, ObjectId } from "mongodb";

import type { Db } from "mongodb";

const MONGODB_HOST = "127.0.0.1";
const MONGODB_PORT = "27019";
const REAL_DATABASE = "goat-it-migrations-test";
const PRE_CORRECTED_DATABASE = "goat-it-migrations-pre-corrected";
const FIXTURE_DATABASE = "goat-it-migrations-fixture";
const MIGRATE_MONGO_BIN = path.resolve("node_modules/.bin/migrate-mongo");
const CONFIG_FILE = "configs/migrations/migrate-mongo.config.mjs";
const FIXTURES_DIRECTORY = "scripts/ci/migrations/fixtures";
const LEGACY_QUESTION_ID = new ObjectId("6ade1fbd6d369fcd2011dce0");
const LEGACY_SOURCE_URL = "ttps://www.loc.gov/everyday-mysteries/technology/item/how-does-an-hourglass-measure-time/";
const CORRECTED_SOURCE_URL = "https://www.loc.gov/everyday-mysteries/technology/item/how-does-an-hourglass-measure-time/";
const COMPOUND_INDEX_NAME = "themes.themeId_1_status_1";
const LEGACY_INDEX_NAME = "themes.themeId_1";
const MIGRATIONS_DIRECTORY = "migrations";
const REAL_MIGRATION_FILE_PATTERN = /^\d{14}-.*\.ts$/u;
const FIXTURE_MIGRATION_FILE_NAME = "20261204000000-backfill-migration-smoke.ts";

function countRealMigrations(): number {
  return readdirSync(MIGRATIONS_DIRECTORY).filter((file): boolean => REAL_MIGRATION_FILE_PATTERN.test(file)).length;
}

const EXPECTED_REAL_MIGRATIONS = countRealMigrations();

type MigrationCommand = "status" | "up" | "down";

type MigrationSmokeDocument = {
  _id: string;
  processed?: boolean;
};

type MigrationDatabase = {
  client: MongoClient;
  database: Db;
};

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

async function seedRealMigrations(database: Db): Promise<void> {
  const questions = database.collection("questions");
  await questions.createIndex({ "themes.themeId": 1 }, { name: LEGACY_INDEX_NAME }, {});
  await questions.createIndex({ "themes.themeId": 1, "status": 1 }, { name: COMPOUND_INDEX_NAME }, {});
  await questions.insertOne({
    _id: LEGACY_QUESTION_ID,
    sourceUrls: [LEGACY_SOURCE_URL],
    status: "active",
  });
}

async function assertRealMigrationsApplied(database: Db): Promise<void> {
  const question = await database.collection("questions").findOne({ _id: LEGACY_QUESTION_ID });
  assert.deepStrictEqual(question?.sourceUrls, [CORRECTED_SOURCE_URL]);

  const indexes = await database.collection("questions").indexes();
  assert.ok(indexes.some((index): boolean => index.name === COMPOUND_INDEX_NAME));
  assert.ok(!indexes.some((index): boolean => index.name === LEGACY_INDEX_NAME));

  const changelogCount = await database.collection("migration_changelog").countDocuments();
  assert.equal(changelogCount, EXPECTED_REAL_MIGRATIONS);
}

async function assertRealMigrationsReverted(database: Db): Promise<void> {
  const question = await database.collection("questions").findOne({ _id: LEGACY_QUESTION_ID });
  assert.deepStrictEqual(question?.sourceUrls, [LEGACY_SOURCE_URL]);

  const indexes = await database.collection("questions").indexes();
  assert.ok(indexes.some((index): boolean => index.name === COMPOUND_INDEX_NAME));
  assert.ok(indexes.some((index): boolean => index.name === LEGACY_INDEX_NAME));

  const changelogCount = await database.collection("migration_changelog").countDocuments();
  assert.equal(changelogCount, 0);
}

function revertAllMigrations(databaseName: string): void {
  for (let index = 0; index < EXPECTED_REAL_MIGRATIONS; index += 1) {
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

async function assertPreCorrectedQuestionUnchanged(database: Db): Promise<void> {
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

async function seedFixture(database: Db): Promise<void> {
  await database.collection<MigrationSmokeDocument>("migration_smoke").insertMany([
    { _id: "a" },
    { _id: "b", processed: false },
  ]);
}

async function assertFixtureApplied(database: Db): Promise<void> {
  const documents = await database.collection<MigrationSmokeDocument>("migration_smoke").find({}).sort({ _id: 1 }).toArray();
  assert.deepStrictEqual(documents, [
    { _id: "a", processed: true },
    { _id: "b", processed: false },
  ]);
  const changelogCount = await database.collection("migration_changelog").countDocuments();
  assert.equal(changelogCount, 1);
}

async function assertFixtureReverted(database: Db): Promise<void> {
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