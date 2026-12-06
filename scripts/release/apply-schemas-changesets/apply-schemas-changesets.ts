/**
 * Description: Applies pending @goat-it/schemas changesets during release preparation.
 *
 * Usage: `pnpm run script:apply-schemas-changesets`
 */
import { execFileSync } from "node:child_process";

import { computeReleasePlan, findSchemasRelease, runWithStatusFile } from "../../shared/changeset/changeset.helpers";
import { EXIT_CODE_FINDINGS } from "../../shared/constants/exit-codes.constants";
import { getErrorMessage } from "../../shared/helpers/error.helpers";
import { SCHEMAS_PACKAGE_NAME } from "../../shared/schemas/schemas-package.constants";

import { CHECK_PENDING_FLAG } from "./apply-schemas-changesets.constants";

import type { ReleasePlan } from "../../shared/changeset/changeset.types";

function hasPendingSchemasRelease(statusFilePath: string): boolean {
  return findSchemasRelease(computeReleasePlan(statusFilePath, "ignore")) !== undefined;
}

function applySchemasRelease(statusFilePath: string): void {
  const releasePlan: ReleasePlan = computeReleasePlan(statusFilePath);
  const schemasRelease = findSchemasRelease(releasePlan);

  if (!schemasRelease) {
    console.log(`No pending ${SCHEMAS_PACKAGE_NAME} changeset; skipping the stable version bump.`);

    return;
  }

  const nextVersion: unknown = Reflect.get(schemasRelease, "newVersion");
  const nextVersionLabel = typeof nextVersion === "string" ? nextVersion : "unknown";

  console.log(`Applying the ${SCHEMAS_PACKAGE_NAME} changesets for stable version ${nextVersionLabel}.`);

  execFileSync("pnpm", ["exec", "changeset", "version"], { stdio: "inherit" });
}

function reportPendingChangeset(statusFilePath: string): void {
  console.log(hasPendingSchemasRelease(statusFilePath) ? "pending" : "none");
}

function main(): void {
  if (process.argv.includes(CHECK_PENDING_FLAG)) {
    runWithStatusFile(reportPendingChangeset);

    return;
  }

  runWithStatusFile(applySchemasRelease);
}

try {
  main();
} catch(error) {
  console.error(`::error::${getErrorMessage(error)}`);
  process.exitCode = EXIT_CODE_FINDINGS;
}