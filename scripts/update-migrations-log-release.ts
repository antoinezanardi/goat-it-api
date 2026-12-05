import { readFileSync, writeFileSync } from "node:fs";

const { RELEASE_VERSION } = process.env;

if (RELEASE_VERSION === undefined || RELEASE_VERSION === "") {
  throw new Error("RELEASE_VERSION is required");
}

const MIGRATIONS_LOG_PATH = "docs/migrations.md";
const PENDING_RELEASE_CELL = "| next release |";

const content = readFileSync(MIGRATIONS_LOG_PATH, "utf8");
const updatedContent = content.split(PENDING_RELEASE_CELL).join(`| v${RELEASE_VERSION} |`);

if (updatedContent !== content) {
  writeFileSync(MIGRATIONS_LOG_PATH, updatedContent);
}