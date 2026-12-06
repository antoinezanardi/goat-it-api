import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { SCHEMAS_PACKAGE_NAME } from "../schemas/schemas-package.constants";

import { CHANGESET_STATUS_TEMPORARY_DIRECTORY_PREFIX, STATUS_FILE_NAME } from "./changeset.constants";

import type { ChangesetRelease, ReleasePlan } from "./changeset.types";

function isChangesetRelease(value: unknown): value is ChangesetRelease {
  return typeof value === "object" && value !== null && typeof Reflect.get(value, "name") === "string";
}

function isReleasePlan(value: unknown): value is ReleasePlan {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const releases: unknown = Reflect.get(value, "releases");

  return Array.isArray(releases) && releases.every(isChangesetRelease);
}

function readReleasePlan(statusFilePath: string): ReleasePlan {
  const rawPlan: unknown = JSON.parse(readFileSync(statusFilePath, "utf8"));

  if (!isReleasePlan(rawPlan)) {
    throw new Error("changeset status returned an unexpected release plan.");
  }
  return rawPlan;
}

function doesChangesetStatusSucceed(statusFilePath: string, stdio: "inherit" | "ignore"): boolean {
  try {
    execFileSync("pnpm", ["exec", "changeset", "status", "--output", statusFilePath], { stdio });

    return true;
  } catch {
    return false;
  }
}

function computeReleasePlan(statusFilePath: string, stdio: "inherit" | "ignore" = "inherit"): ReleasePlan {
  const isStatusSucceeded = doesChangesetStatusSucceed(statusFilePath, stdio);

  if (!existsSync(statusFilePath)) {
    throw new Error(isStatusSucceeded ? "changeset status did not write a release plan." : "changeset status failed without writing a release plan.");
  }
  return readReleasePlan(statusFilePath);
}

function findSchemasRelease(releasePlan: ReleasePlan): ChangesetRelease | undefined {
  return releasePlan.releases.find(release => release.name === SCHEMAS_PACKAGE_NAME);
}

function runWithStatusFile<T>(task: (statusFilePath: string) => T): T {
  const temporaryDirectory = mkdtempSync(path.join(tmpdir(), CHANGESET_STATUS_TEMPORARY_DIRECTORY_PREFIX));
  const statusFilePath = path.join(temporaryDirectory, STATUS_FILE_NAME);

  try {
    return task(statusFilePath);
  } finally {
    rmSync(temporaryDirectory, { recursive: true, force: true });
  }
}

export { computeReleasePlan, findSchemasRelease, readReleasePlan, runWithStatusFile };