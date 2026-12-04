import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

type PublishChannel = "beta" | "latest";

type ReleasePlan = {
  releases: object[];
};

type PublishDecision = {
  channel: PublishChannel;
  distTag: PublishChannel;
  version: string;
  isPublish: boolean;
};

const SCHEMAS_PACKAGE_NAME = "@goat-it/schemas";
const SCHEMAS_PACKAGE_DIRECTORY = "packages/schemas";
const PACKAGE_JSON_FILENAME = "package.json";
const STATUS_FILE_NAME = "status.json";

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

function resolveChannel(referenceName: string, inputChannel: string): PublishChannel {
  if (inputChannel === "beta" || inputChannel === "latest") {
    return inputChannel;
  }

  if (referenceName === "develop") {
    return "beta";
  }

  if (referenceName === "main") {
    return "latest";
  }
  throw new Error(`Cannot resolve a publication channel for ref ${referenceName}.`);
}

function assertLatestChannelIsMain(channel: PublishChannel, referenceName: string): void {
  if (channel === "latest" && referenceName !== "main") {
    throw new Error(`The latest channel can only be published from main, not from ${referenceName}.`);
  }
}

function readLatestVersion(): string {
  const packageJsonPath = path.join(process.cwd(), SCHEMAS_PACKAGE_DIRECTORY, PACKAGE_JSON_FILENAME);
  const parsedPackageJson: unknown = JSON.parse(readFileSync(packageJsonPath, "utf8"));
  const version = isRecord(parsedPackageJson) ? Reflect.get(parsedPackageJson, "version") : undefined;

  if (typeof version !== "string" || version.length === 0) {
    throw new Error(`The ${SCHEMAS_PACKAGE_NAME} package.json has no version.`);
  }
  return version;
}

function resolveBetaVersion(statusFilePath: string, runNumber: string, runAttempt: string): string | undefined {
  const releasePlan = computeReleasePlan(statusFilePath);
  const schemasRelease = findSchemasRelease(releasePlan);

  if (schemasRelease === undefined) {
    return undefined;
  }

  const plannedVersion: unknown = Reflect.get(schemasRelease, "newVersion");

  if (typeof plannedVersion !== "string" || plannedVersion.length === 0) {
    return undefined;
  }
  return `${plannedVersion}-beta.${runNumber}.${runAttempt}`;
}

function doesVersionExist(version: string): boolean {
  try {
    execFileSync("npm", ["view", `${SCHEMAS_PACKAGE_NAME}@${version}`, "version", "--json"], { stdio: "ignore" });

    return true;
  } catch {
    return false;
  }
}

function shouldPublish(version: string, isDryRun: boolean): boolean {
  if (!doesVersionExist(version)) {
    return true;
  }

  if (isDryRun) {
    console.log(`::notice::${SCHEMAS_PACKAGE_NAME}@${version} is already published; the dry run reports no publication.`);

    return false;
  }
  throw new Error(
    `${SCHEMAS_PACKAGE_NAME}@${version} is already published. Bump the package version through the release changeset flow before publishing.`,
  );
}

function writeOutputs(decision: PublishDecision): void {
  const outputLines = [
    `channel=${decision.channel}`,
    `dist-tag=${decision.distTag}`,
    `version=${decision.version}`,
    `publish=${decision.isPublish}`,
  ];
  const outputPath = process.env.GITHUB_OUTPUT;

  if (outputPath !== undefined && outputPath.length > 0) {
    appendFileSync(outputPath, `${outputLines.join("\n")}\n`);

    return;
  }
  console.log(outputLines.join("\n"));
}

function readBetaVersion(runNumber: string, runAttempt: string): string | undefined {
  const temporaryDirectory = mkdtempSync(path.join(tmpdir(), "goat-it-schemas-publish-"));
  const statusFilePath = path.join(temporaryDirectory, STATUS_FILE_NAME);

  try {
    return resolveBetaVersion(statusFilePath, runNumber, runAttempt);
  } finally {
    rmSync(temporaryDirectory, { recursive: true, force: true });
  }
}

function resolveBetaDecision(channel: PublishChannel, isDryRun: boolean, runNumber: string, runAttempt: string): PublishDecision {
  const version = readBetaVersion(runNumber, runAttempt);

  if (version === undefined) {
    console.log(`::notice::No pending ${SCHEMAS_PACKAGE_NAME} changeset; nothing to publish.`);

    return { channel, distTag: channel, version: "", isPublish: false };
  }
  return { channel, distTag: channel, version, isPublish: shouldPublish(version, isDryRun) };
}

function resolveLatestDecision(channel: PublishChannel, isDryRun: boolean): PublishDecision {
  const version = readLatestVersion();

  return { channel, distTag: channel, version, isPublish: shouldPublish(version, isDryRun) };
}

function main(): void {
  const referenceName = process.env.REF_NAME ?? "";
  const inputChannel = process.env.INPUT_CHANNEL ?? "";
  const runNumber = process.env.RUN_NUMBER ?? "";
  const runAttempt = process.env.RUN_ATTEMPT ?? "";
  const isDryRun = process.env.DRY_RUN === "true";
  const channel = resolveChannel(referenceName, inputChannel);

  assertLatestChannelIsMain(channel, referenceName);

  const decision = channel === "beta" ? resolveBetaDecision(channel, isDryRun, runNumber, runAttempt) : resolveLatestDecision(channel, isDryRun);

  writeOutputs(decision);
}

try {
  main();
} catch(error) {
  const message = Error.isError(error) ? error.message : String(error);
  console.error(`::error::${message}`);
  process.exitCode = 1;
}