/**
 * Description: Compares the packed @goat-it/schemas tarball with the last published beta.
 *
 * Usage: `pnpm run check:schemas-package:tarball`
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { appendToSummary } from "../../../shared/github-actions/github-actions.helpers";
import { isRecord } from "../../../shared/guards/type-guards.helpers";
import { packWorkspacePackage } from "../../../shared/pnpm/pnpm-pack.helpers";
import { SCHEMAS_PACKAGE_DIRECTORY, SCHEMAS_PACKAGE_NAME } from "../../../shared/schemas/schemas-package.constants";
import { assertDistributionExists, buildChangedFilesSummary, comparePackedTarballs, printChangedFiles } from "../../../shared/schemas/schemas-tarball.helpers";

import { BETA_PACK_DIRECTORY_NAME, HEAD_PACK_DIRECTORY_NAME, REGISTRY_WORKING_DIRECTORY_NAME } from "./check-schemas-tarball.constants";

import type { NpmPackEntry } from "./check-schemas-tarball.types";

function isNpmPackEntry(value: unknown): value is NpmPackEntry {
  return isRecord(value) && typeof Reflect.get(value, "filename") === "string";
}

function parseNpmPackOutput(rawOutput: string): NpmPackEntry[] {
  const parsedOutput: unknown = JSON.parse(rawOutput);

  if (!Array.isArray(parsedOutput) || parsedOutput.length === 0 || !parsedOutput.every(isNpmPackEntry)) {
    throw new Error("npm pack did not return a valid tarball entry.");
  }
  return parsedOutput;
}

function readErrorOutput(error: unknown, key: "stderr" | "stdout"): string {
  const output = isRecord(error) ? Reflect.get(error, key) : undefined;

  if (Buffer.isBuffer(output)) {
    return output.toString("utf8");
  }
  return typeof output === "string" ? output : "";
}

function isMissingBaselineError(error: unknown): boolean {
  const errorOutput = `${readErrorOutput(error, "stderr")}\n${readErrorOutput(error, "stdout")}`;

  return errorOutput.includes("E404") || errorOutput.includes("404 Not Found") || errorOutput.includes("No matching version");
}

function packPublishedBeta(workingDirectory: string, packDestination: string): string {
  mkdirSync(packDestination, { recursive: true });
  const rawOutput = execFileSync("npm", ["pack", `${SCHEMAS_PACKAGE_NAME}@beta`, "--json", "--ignore-scripts", "--pack-destination", packDestination], {
    cwd: workingDirectory,
    encoding: "utf8",
  });
  const [packEntry] = parseNpmPackOutput(rawOutput);

  return path.join(packDestination, packEntry.filename);
}

function rethrowUnlessMissingBaseline(error: unknown): void {
  if (!isMissingBaselineError(error)) {
    throw error;
  }
}

function packPublishedBetaOrUndefined(workingDirectory: string, packDestination: string): string | undefined {
  try {
    return packPublishedBeta(workingDirectory, packDestination);
  } catch(error) {
    rethrowUnlessMissingBaseline(error);
  }
  return undefined;
}

function reportRegistryComparison(changedFiles: string[]): void {
  if (changedFiles.length === 0) {
    console.log("The packed @goat-it/schemas tarball matches the last published beta.");
    appendToSummary(["### @goat-it/schemas tarball vs published beta", "", "The packed tarball matches the last published `@goat-it/schemas@beta`."]);

    return;
  }

  printChangedFiles(changedFiles);
  console.log(
    `::warning::The packed @goat-it/schemas tarball differs from the last published @goat-it/schemas@beta tarball in ${changedFiles.length} file(s). ` +
    "Publication can lag behind develop; this check does not fail the pull request.",
  );
  appendToSummary([
    "### @goat-it/schemas tarball vs published beta",
    "",
    `The packed tarball differs from the last published \`@goat-it/schemas@beta\` in ${changedFiles.length} file(s).`,
    "",
    "Publication can lag behind `develop`; the changeset requirement is evaluated against the pull request base by `check:schemas-package:changeset`.",
    "",
    ...buildChangedFilesSummary(changedFiles),
  ]);
}

function runRegistryComparison(packageDirectory: string, temporaryDirectory: string): void {
  const registryWorkingDirectory = path.join(temporaryDirectory, REGISTRY_WORKING_DIRECTORY_NAME);

  mkdirSync(registryWorkingDirectory, { recursive: true });

  const headTarball = packWorkspacePackage(packageDirectory, path.join(temporaryDirectory, HEAD_PACK_DIRECTORY_NAME));
  const betaTarball = packPublishedBetaOrUndefined(registryWorkingDirectory, path.join(temporaryDirectory, BETA_PACK_DIRECTORY_NAME));

  if (betaTarball === undefined) {
    console.log("No published @goat-it/schemas@beta baseline yet; skipping the registry comparison.");

    return;
  }

  reportRegistryComparison(comparePackedTarballs(headTarball, betaTarball, temporaryDirectory));
}

function main(): void {
  const packageDirectory = path.join(process.cwd(), SCHEMAS_PACKAGE_DIRECTORY);

  assertDistributionExists(packageDirectory);

  const temporaryDirectory = mkdtempSync(path.join(tmpdir(), "goat-it-schemas-registry-tarball-"));

  try {
    runRegistryComparison(packageDirectory, temporaryDirectory);
  } finally {
    rmSync(temporaryDirectory, { recursive: true, force: true });
  }
}

try {
  main();
} catch(error) {
  const message = Error.isError(error) ? error.message : String(error);
  console.error(`::error::${message}`);
  process.exitCode = 1;
}