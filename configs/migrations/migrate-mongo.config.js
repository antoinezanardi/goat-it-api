import { existsSync } from "node:fs";

const DEFAULT_MONGODB_HOST = "0.0.0.0";
const DEFAULT_MONGODB_PORT = 27_017;
const DEFAULT_MONGODB_DATABASE = "goat-it";
const MIGRATION_TIMEOUT_MS = 5000;
const ENV_FILE = process.env.NODE_ENV === "test" ? "env/.env.test" : "env/.env";

if (existsSync(ENV_FILE)) {
  process.loadEnvFile(ENV_FILE);
}

const mongodbHost = process.env.MONGODB_HOST ?? DEFAULT_MONGODB_HOST;
const mongodbPort = process.env.MONGODB_PORT ?? String(DEFAULT_MONGODB_PORT);
const mongodbDatabase = process.env.MONGODB_DATABASE ?? DEFAULT_MONGODB_DATABASE;

export default {
  mongodb: {
    url: `mongodb://${mongodbHost}:${mongodbPort}`,
    databaseName: mongodbDatabase,
    options: {
      appName: "goat-it-migrations",
      serverSelectionTimeoutMS: MIGRATION_TIMEOUT_MS,
      connectTimeoutMS: MIGRATION_TIMEOUT_MS,
      socketTimeoutMS: MIGRATION_TIMEOUT_MS,
    },
  },
  migrationsDir: "migrations",
  changelogCollectionName: "migration_changelog",
  lockTtl: 0,
  migrationFileExtension: ".ts",
  moduleSystem: "esm",
  useFileHash: false,
};