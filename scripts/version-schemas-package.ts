import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

type ReleasePlan = {
  releases: object[];
};

const SCHEMAS_PACKAGE_NAME = "@goat-it/schemas";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isReleasePlan(value: unknown): value is ReleasePlan {
  return isRecord(value) && Array.isArray(Reflect.get(value, "releases"));
}

function readReleasePlan(statusFilePath: string): ReleasePlan {
  const rawPlan: unknown = JSON.parse(readFileSync(statusFilePath, "utf8"));

  if (!isReleasePlan(rawPlan)) {
    throw new Error("changeset status returned an unexpected release plan.");
  }
  return rawPlan;
}

function doesChangesetStatusSucceed(statusFilePath: string): boolean {
  try {
    execFileSync("pnpm", ["exec", "changeset", "status", "--output", statusFilePath], {
      stdio: "inherit",
    });

    return true;
  } catch {
    return false;
  }
}

function computeReleasePlan(statusFilePath: string): ReleasePlan {
  const isStatusSucceeded = doesChangesetStatusSucceed(statusFilePath);

  if (!existsSync(statusFilePath)) {
    throw new Error(isStatusSucceeded ? "changeset status did not write a release plan." : "changeset status failed without writing a release plan.");
  }
  return readReleasePlan(statusFilePath);
}

function findSchemasRelease(releasePlan: ReleasePlan): object | undefined {
  return releasePlan.releases.find(release => Reflect.get(release, "name") === SCHEMAS_PACKAGE_NAME);
}

function applySchemasRelease(statusFilePath: string): void {
  const releasePlan = computeReleasePlan(statusFilePath);
  const schemasRelease = findSchemasRelease(releasePlan);

  if (!schemasRelease) {
    console.log(`No pending ${SCHEMAS_PACKAGE_NAME} changeset; skipping the stable version bump.`);

    return;
  }

  const nextVersion: unknown = Reflect.get(schemasRelease, "newVersion");
  const nextVersionLabel = typeof nextVersion === "string" ? nextVersion : "unknown";

  console.log(`Applying the ${SCHEMAS_PACKAGE_NAME} changesets for stable version ${nextVersionLabel}.`);

  if (process.env.DRY_RUN === "true") {
    console.log("Dry run: skipping changeset version.");

    return;
  }

  execFileSync("pnpm", ["exec", "changeset", "version"], { stdio: "inherit" });
}

function main(): void {
  const temporaryDirectory = mkdtempSync(path.join(tmpdir(), "goat-it-schemas-changeset-"));
  const statusFilePath = path.join(temporaryDirectory, "status.json");

  try {
    applySchemasRelease(statusFilePath);
  } finally {
    rmSync(temporaryDirectory, { recursive: true, force: true });
  }
}

main();