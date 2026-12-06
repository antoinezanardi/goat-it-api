/**
 * Description: Requires a @goat-it/schemas changeset when the pull request changes the packed tarball.
 *
 * Usage: `pnpm run check:schemas-package:changeset`
 */
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { parse as parseYaml } from "yaml";

import { appendToSummary } from "../../../shared/github-actions/github-actions.helpers";
import { isRecord } from "../../../shared/guards/type-guards.helpers";
import { getErrorMessage } from "../../../shared/helpers/error.helpers";
import { packWorkspacePackage } from "../../../shared/pnpm/pnpm-pack.helpers";
import { CHANGELOG_FILE_NAME, SCHEMAS_PACKAGE_DIRECTORY, SCHEMAS_PACKAGE_NAME } from "../../../shared/schemas/schemas-package.constants";
import { assertDistributionExists, buildChangedFilesSummary, comparePackedTarballs, printChangedFiles } from "../../../shared/schemas/schemas-tarball.helpers";

import {
  BASE_ARCHIVE_FILE_NAME,
  BASE_PACK_DIRECTORY_NAME,
  BASE_TREE_DIRECTORY_NAME,
  DEFAULT_BASE_REFERENCE,
  DEPENDENCY_MANIFEST_FILES,
  GIT_DIFF_STATUS_DIFFERENCES,
  GIT_DIFF_STATUS_NO_DIFFERENCES,
  HEAD_PACK_DIRECTORY_NAME,
  NODE_MODULES_DIRECTORY,
  QUALIFYING_CHANGESET_BUMPS,
  SHORT_SHA_LENGTH,
} from "./check-schemas-tarball-changeset.constants";

function hasGitReference(reference: string): boolean {
  try {
    execFileSync("git", ["rev-parse", "--verify", reference], { stdio: "ignore" });

    return true;
  } catch {
    return false;
  }
}

function resolveBaseReference(): string {
  const configuredBaseReference = process.env.BASE_REF ?? "";
  const baseReference = configuredBaseReference.length > 0 ? configuredBaseReference : DEFAULT_BASE_REFERENCE;
  const remoteBaseReference = `origin/${baseReference}`;

  if (hasGitReference(remoteBaseReference)) {
    return remoteBaseReference;
  }

  if (hasGitReference(baseReference)) {
    return baseReference;
  }

  throw new Error(`Cannot resolve the pull request base reference "${baseReference}". Fetch it (git fetch origin ${baseReference}) or set BASE_REF.`);
}

function resolveBaseRevision(baseReference: string): string {
  const mergeBaseResult = spawnSync("git", ["merge-base", baseReference, "HEAD"], { encoding: "utf8" });

  if (mergeBaseResult.status !== 0) {
    throw new Error(`Cannot compute the merge base between "${baseReference}" and HEAD. A full clone is required for this check.`);
  }

  const baseRevision = mergeBaseResult.stdout.trim();

  if (baseRevision.length === 0) {
    throw new Error(`The merge base between "${baseReference}" and HEAD is empty. A full clone is required for this check.`);
  }
  return baseRevision;
}

function areDependencyManifestsUnchanged(baseRevision: string): boolean {
  const diffResult = spawnSync("git", ["diff", "--quiet", baseRevision, "HEAD", "--", ...DEPENDENCY_MANIFEST_FILES], { encoding: "utf8" });

  if (diffResult.status === GIT_DIFF_STATUS_NO_DIFFERENCES) {
    return true;
  }

  if (diffResult.status === GIT_DIFF_STATUS_DIFFERENCES) {
    return false;
  }

  throw new Error(`Cannot compare the dependency manifests between ${baseRevision} and HEAD.`);
}

function linkHeadDependencies(baseTreeDirectory: string): void {
  const headNodeModulesDirectory = path.join(process.cwd(), NODE_MODULES_DIRECTORY);
  const headSchemasNodeModulesDirectory = path.join(process.cwd(), SCHEMAS_PACKAGE_DIRECTORY, NODE_MODULES_DIRECTORY);

  if (!existsSync(headNodeModulesDirectory) || !existsSync(headSchemasNodeModulesDirectory)) {
    throw new Error("The head node_modules directories are missing. Install the project before running the changeset check.");
  }

  symlinkSync(headNodeModulesDirectory, path.join(baseTreeDirectory, NODE_MODULES_DIRECTORY), "dir");
  symlinkSync(headSchemasNodeModulesDirectory, path.join(baseTreeDirectory, SCHEMAS_PACKAGE_DIRECTORY, NODE_MODULES_DIRECTORY), "dir");
}

function installDependencies(baseTreeDirectory: string): void {
  try {
    execFileSync("pnpm", ["install", "--frozen-lockfile", "--ignore-scripts"], { cwd: baseTreeDirectory, stdio: "inherit" });
  } catch(error) {
    throw new Error(`The base dependency installation failed: ${getErrorMessage(error)}`, { cause: error });
  }
}

function prepareBaseDependencies(baseRevision: string, baseTreeDirectory: string): void {
  if (areDependencyManifestsUnchanged(baseRevision)) {
    console.log("The dependency manifests are unchanged between the pull request base and the head; reusing the head node_modules.");
    linkHeadDependencies(baseTreeDirectory);

    return;
  }

  console.log("The dependency manifests changed between the pull request base and the head; installing the base dependencies.");
  installDependencies(baseTreeDirectory);
}

function extractRevision(baseRevision: string, temporaryDirectory: string): string {
  const archivePath = path.join(temporaryDirectory, BASE_ARCHIVE_FILE_NAME);
  const baseTreeDirectory = path.join(temporaryDirectory, BASE_TREE_DIRECTORY_NAME);

  execFileSync("git", ["archive", "--format=tar", `--output=${archivePath}`, baseRevision]);
  mkdirSync(baseTreeDirectory, { recursive: true });
  execFileSync("tar", ["-xf", archivePath, "-C", baseTreeDirectory]);

  return baseTreeDirectory;
}

function buildBasePackage(baseTreeDirectory: string): void {
  const basePackageDirectory = path.join(baseTreeDirectory, SCHEMAS_PACKAGE_DIRECTORY);

  try {
    execFileSync(path.join(basePackageDirectory, NODE_MODULES_DIRECTORY, ".bin", "tsdown"), [], { cwd: basePackageDirectory, stdio: "inherit" });
  } catch(error) {
    throw new Error(`The base @goat-it/schemas build failed: ${getErrorMessage(error)}`, { cause: error });
  }
  assertDistributionExists(basePackageDirectory);
}

function buildBaseTarball(baseRevision: string, temporaryDirectory: string): string {
  const baseTreeDirectory = extractRevision(baseRevision, temporaryDirectory);

  prepareBaseDependencies(baseRevision, baseTreeDirectory);
  buildBasePackage(baseTreeDirectory);

  return packWorkspacePackage(path.join(baseTreeDirectory, SCHEMAS_PACKAGE_DIRECTORY), path.join(temporaryDirectory, BASE_PACK_DIRECTORY_NAME));
}

function listChangedChangesetFiles(baseRevision: string): string[] {
  const changedFilesOutput = execFileSync("git", ["diff", "--name-only", "--diff-filter=AMR", baseRevision, "--", ".changeset"], {
    encoding: "utf8",
  });
  const untrackedFilesOutput = execFileSync("git", ["ls-files", "--others", "--exclude-standard", "--", ".changeset"], {
    encoding: "utf8",
  });
  const candidateFiles: Set<string> = new Set();

  for (const filePath of changedFilesOutput.split("\n")) {
    candidateFiles.add(filePath.trim());
  }

  for (const filePath of untrackedFilesOutput.split("\n")) {
    candidateFiles.add(filePath.trim());
  }

  const changesetFiles: string[] = [];

  for (const filePath of candidateFiles) {
    if (filePath.endsWith(".md") && path.basename(filePath) !== "README.md") {
      changesetFiles.push(filePath);
    }
  }
  return changesetFiles;
}

function parseChangesetFrontmatter(frontmatterContent: string, filePath: string): unknown {
  try {
    return parseYaml(frontmatterContent);
  } catch(error) {
    console.error(`::warning::Cannot parse the changeset frontmatter of ${filePath}: ${getErrorMessage(error)}`);

    return undefined;
  }
}

function isQualifyingSchemasChangeset(frontmatterContent: string | undefined, filePath: string): boolean {
  if (frontmatterContent === undefined) {
    return false;
  }

  const parsedFrontmatter = parseChangesetFrontmatter(frontmatterContent, filePath);

  if (!isRecord(parsedFrontmatter)) {
    return false;
  }

  const schemasBump = Reflect.get(parsedFrontmatter, SCHEMAS_PACKAGE_NAME);

  return typeof schemasBump === "string" && QUALIFYING_CHANGESET_BUMPS.has(schemasBump);
}

function hasSchemasChangeset(baseRevision: string): boolean {
  return listChangedChangesetFiles(baseRevision).some(filePath => {
    const changesetContent = readFileSync(filePath, "utf8");
    const frontmatter = (/^---\s*\n(?<frontmatter>[\s\S]*?)\n---/u).exec(changesetContent);

    return isQualifyingSchemasChangeset(frontmatter?.groups?.frontmatter, filePath);
  });
}

function isReleaseOnlyChange(changedFiles: string[]): boolean {
  return changedFiles.every(filePath => filePath === CHANGELOG_FILE_NAME);
}

function reportMissingChangeset(): void {
  console.error("::error::The packed @goat-it/schemas tarball differs from the pull request base but this pull request adds no changeset.");
  console.error("Run `pnpm changeset` and add a patch, minor or major entry for @goat-it/schemas.");
  appendToSummary([
    "### @goat-it/schemas changeset check",
    "",
    "The packed tarball differs from the pull request base, but the pull request adds no changeset for `@goat-it/schemas`.",
    "",
    "Run `pnpm changeset` before merging.",
  ]);
  process.exitCode = 1;
}

function reportChangesetGate(changedFiles: string[], baseRevision: string): void {
  if (changedFiles.length === 0) {
    console.log("The packed @goat-it/schemas tarball matches the pull request base; no changeset is required.");
    appendToSummary(["### @goat-it/schemas changeset check", "", "No schema content changed relative to the pull request base."]);

    return;
  }

  if (isReleaseOnlyChange(changedFiles)) {
    console.log("The packed tarball only differs by the release changelog; no new changeset is required.");
    appendToSummary(["### @goat-it/schemas changeset check", "", "The release changelog is the only tarball change; no new changeset is required."]);

    return;
  }

  printChangedFiles(changedFiles);

  if (!hasSchemasChangeset(baseRevision)) {
    reportMissingChangeset();

    return;
  }

  appendToSummary([
    "### @goat-it/schemas changeset check",
    "",
    "The packed tarball changed relative to the pull request base and the pull request adds a changeset.",
    "",
    ...buildChangedFilesSummary(changedFiles),
  ]);
}

function main(): void {
  const packageDirectory = path.join(process.cwd(), SCHEMAS_PACKAGE_DIRECTORY);

  assertDistributionExists(packageDirectory);

  const baseReference = resolveBaseReference();
  const baseRevision = resolveBaseRevision(baseReference);
  const temporaryDirectory = mkdtempSync(path.join(tmpdir(), "goat-it-schemas-changeset-tarball-"));

  console.log(`Comparing the packed @goat-it/schemas tarball with the pull request base ${baseRevision.slice(0, SHORT_SHA_LENGTH)} (${baseReference}).`);

  try {
    const baseTarball = buildBaseTarball(baseRevision, temporaryDirectory);
    const headTarball = packWorkspacePackage(packageDirectory, path.join(temporaryDirectory, HEAD_PACK_DIRECTORY_NAME));
    const changedFiles = comparePackedTarballs(headTarball, baseTarball, temporaryDirectory);

    reportChangesetGate(changedFiles, baseRevision);
  } finally {
    rmSync(temporaryDirectory, { recursive: true, force: true });
  }
}

try {
  main();
} catch(error) {
  console.error(`::error::${getErrorMessage(error)}`);
  process.exitCode = 1;
}