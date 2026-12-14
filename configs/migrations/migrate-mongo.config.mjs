import { existsSync } from "node:fs";

const DEFAULT_MONGODB_HOST = "0.0.0.0";
const DEFAULT_MONGODB_PORT = 27_017;
const DEFAULT_MONGODB_DATABASE = "goat-it";
const ENV_FILE = process.env.NODE_ENV === "test" ? "env/.env.test" : "env/.env";

if (existsSync(ENV_FILE)) {
  process.loadEnvFile(ENV_FILE);
}

const mongodbHost = process.env.MONGODB_HOST ?? DEFAULT_MONGODB_HOST;
const mongodbPort = process.env.MONGODB_PORT ?? String(DEFAULT_MONGODB_PORT);
const mongodbDatabase = process.env.MONGODB_DATABASE ?? DEFAULT_MONGODB_DATABASE;
const mongodbUsername = process.env.MONGODB_USERNAME ?? "";
const mongodbPassword = process.env.MONGODB_PASSWORD ?? "";
const hasMongodbUsername = mongodbUsername !== "";
const hasMongodbPassword = mongodbPassword !== "";
if (hasMongodbUsername !== hasMongodbPassword) {
  throw new Error("MONGODB_USERNAME and MONGODB_PASSWORD must be set together");
}
const hasCredentials = hasMongodbUsername && hasMongodbPassword;
const credentials = hasCredentials ? `${encodeURIComponent(mongodbUsername)}:${encodeURIComponent(mongodbPassword)}@` : "";
const authSource = hasCredentials ? `?authSource=${encodeURIComponent(mongodbDatabase)}` : "";
const MIGRATION_CONNECTION_TIMEOUT_MS = 5000;

export default {
  mongodb: {
    url: `mongodb://${credentials}${mongodbHost}:${mongodbPort}${authSource}`,
    databaseName: mongodbDatabase,
    options: {
      appName: "goat-it-migrations",
      serverSelectionTimeoutMS: MIGRATION_CONNECTION_TIMEOUT_MS,
      connectTimeoutMS: MIGRATION_CONNECTION_TIMEOUT_MS,
    },
  },
  migrationsDir: "migrations",
  changelogCollectionName: "migration_changelog",
  lockTtl: 0,
  migrationFileExtension: ".ts",
  moduleSystem: "esm",
  useFileHash: false,
};