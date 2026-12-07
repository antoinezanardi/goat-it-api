/**
 * Description: Resolves the @goat-it/schemas publication channel, version and publish flag.
 *
 * Usage: `pnpm run --silent script:resolve-schemas-publish`
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

import { computeReleasePlan, findSchemasRelease, runWithStatusFile } from "../../../shared/changeset/changeset.helpers";
import { writeGitHubOutputs } from "../../../shared/github-actions/github-actions.helpers";
import { isRecord } from "../../../shared/guards/type-guards.helpers";
import { getErrorMessage } from "../../../shared/helpers/error.helpers";
import { PACKAGE_JSON_FILENAME, SCHEMAS_PACKAGE_DIRECTORY, SCHEMAS_PACKAGE_NAME } from "../../../shared/schemas/schemas-package.constants";

import { BETA_CHANNEL, DEVELOP_REFERENCE, LATEST_CHANNEL, MAIN_REFERENCE } from "./resolve-schemas-package-publish.constants";

import type { PublishChannel, PublishDecision } from "./resolve-schemas-package-publish.types";

function resolveChannel(referenceName: string, inputChannel: string): PublishChannel {
  if (inputChannel === BETA_CHANNEL || inputChannel === LATEST_CHANNEL) {
    return inputChannel;
  }

  if (referenceName === DEVELOP_REFERENCE) {
    return BETA_CHANNEL;
  }

  if (referenceName === MAIN_REFERENCE) {
    return LATEST_CHANNEL;
  }
  throw new Error(`Cannot resolve a publication channel for ref ${referenceName}.`);
}

function assertLatestChannelIsMain(channel: PublishChannel, referenceName: string): void {
  if (channel === LATEST_CHANNEL && referenceName !== MAIN_REFERENCE) {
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

function shouldPublish(version: string): boolean {
  if (!doesVersionExist(version)) {
    return true;
  }

  console.log(`::notice::${SCHEMAS_PACKAGE_NAME}@${version} is already published; skipping publication.`);

  return false;
}

function writeOutputs(decision: PublishDecision): void {
  writeGitHubOutputs({
    "channel": decision.channel,
    "dist-tag": decision.distTag,
    "version": decision.version,
    "publish": String(decision.isPublish),
  });
}

function readBetaVersion(runNumber: string, runAttempt: string): string | undefined {
  return runWithStatusFile(statusFilePath => resolveBetaVersion(statusFilePath, runNumber, runAttempt));
}

function resolveBetaDecision(channel: PublishChannel, runNumber: string, runAttempt: string): PublishDecision {
  const version = readBetaVersion(runNumber, runAttempt);

  if (version === undefined) {
    console.log(`::notice::No pending ${SCHEMAS_PACKAGE_NAME} changeset; nothing to publish.`);

    return { channel, distTag: channel, version: "", isPublish: false };
  }
  return { channel, distTag: channel, version, isPublish: shouldPublish(version) };
}

function resolveLatestDecision(channel: PublishChannel): PublishDecision {
  const version = readLatestVersion();

  return { channel, distTag: channel, version, isPublish: shouldPublish(version) };
}

function main(): void {
  const referenceName = process.env.REF_NAME ?? "";
  const inputChannel = process.env.INPUT_CHANNEL ?? "";
  const runNumber = process.env.RUN_NUMBER ?? "";
  const runAttempt = process.env.RUN_ATTEMPT ?? "";
  const channel = resolveChannel(referenceName, inputChannel);

  assertLatestChannelIsMain(channel, referenceName);

  const decision = channel === BETA_CHANNEL ? resolveBetaDecision(channel, runNumber, runAttempt) : resolveLatestDecision(channel);

  writeOutputs(decision);
}

try {
  main();
} catch(error) {
  console.error(`::error::${getErrorMessage(error)}`);
  process.exitCode = 1;
}