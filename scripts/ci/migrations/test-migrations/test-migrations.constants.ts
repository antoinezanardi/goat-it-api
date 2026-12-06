import path from "node:path";

import { ObjectId } from "mongodb";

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

export {
  MONGODB_HOST,
  MONGODB_PORT,
  REAL_DATABASE,
  PRE_CORRECTED_DATABASE,
  FIXTURE_DATABASE,
  MIGRATE_MONGO_BIN,
  CONFIG_FILE,
  FIXTURES_DIRECTORY,
  LEGACY_QUESTION_ID,
  LEGACY_SOURCE_URL,
  CORRECTED_SOURCE_URL,
  COMPOUND_INDEX_NAME,
  LEGACY_INDEX_NAME,
  MIGRATIONS_DIRECTORY,
  REAL_MIGRATION_FILE_PATTERN,
  FIXTURE_MIGRATION_FILE_NAME,
};