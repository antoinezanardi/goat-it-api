import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

type NpmPackEntry = {
  filename: string;
};

type PnpmPackOutput = {
  filename: string;
};

type FileDigests = Map<string, string>;

const SCHEMAS_PACKAGE_NAME = "@goat-it/schemas";
const SCHEMAS_PACKAGE_DIRECTORY = "packages/schemas";
const CHANGELOG_FILE_NAME = "CHANGELOG.md";
const MAX_DISPLAYED_CHANGED_FILES = 40;
const OPENING_BRACKETS = new Set(["{", "(", "["]);
const CLOSING_BRACKETS = new Set(["}", ")", "]"]);
const COMMENT_OR_STRING_PATTERN = /\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/gu;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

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

function parsePnpmPackOutput(rawOutput: string): PnpmPackOutput {
  const parsedOutput: unknown = JSON.parse(rawOutput);

  if (!isNpmPackEntry(parsedOutput)) {
    throw new Error("pnpm pack did not return a valid tarball entry.");
  }
  return { filename: parsedOutput.filename };
}

function packHeadPackage(workingDirectory: string, packDestination: string): string {
  const rawOutput = execFileSync("pnpm", ["pack", "--ignore-scripts", "--json", "--pack-destination", packDestination], {
    cwd: workingDirectory,
    encoding: "utf8",
  });
  const packOutput = parsePnpmPackOutput(rawOutput);

  return path.isAbsolute(packOutput.filename) ? packOutput.filename : path.join(packDestination, packOutput.filename);
}

function packBaselinePackage(workingDirectory: string, packDestination: string): string {
  const rawOutput = execFileSync("npm", ["pack", `${SCHEMAS_PACKAGE_NAME}@beta`, "--json", "--ignore-scripts", "--pack-destination", packDestination], {
    cwd: workingDirectory,
    encoding: "utf8",
  });
  const [packEntry] = parseNpmPackOutput(rawOutput);

  return path.join(packDestination, packEntry.filename);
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

function stableStringify(value: unknown): string {
  if (value === undefined) {
    return "undefined";
  }

  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }

  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(",")}]`;
  }

  const keys = Object.keys(value).toSorted((firstKey, secondKey) => firstKey.localeCompare(secondKey));
  const entries = keys.map(key => `${JSON.stringify(key)}:${stableStringify(Reflect.get(value, key))}`);

  return `{${entries.join(",")}}`;
}

function normalizePackageJson(packageJsonPath: string): string {
  const rawPackageJson: unknown = JSON.parse(readFileSync(packageJsonPath, "utf8"));

  if (!isRecord(rawPackageJson)) {
    throw new Error(`Invalid package.json at ${packageJsonPath}.`);
  }

  const normalizedPackageJson = Object.fromEntries(
    Object.entries(rawPackageJson).filter(([key]) => key !== "version"),
  );

  return stableStringify(normalizedPackageJson);
}

function stripCommentsAndStrings(content: string): string {
  return content.replaceAll(COMMENT_OR_STRING_PATTERN, match => match.replaceAll(/[^\n]/gu, " "));
}

function countBracketDepth(cleanedLine: string): number {
  let depth = 0;

  for (const character of cleanedLine) {
    if (OPENING_BRACKETS.has(character)) {
      depth += 1;
    } else if (CLOSING_BRACKETS.has(character)) {
      depth -= 1;
    }
  }
  return depth;
}

function isDeclarationTerminated(cleanedLine: string, depth: number): boolean {
  const trimmedLine = cleanedLine.trim();

  return depth <= 0 && (trimmedLine.endsWith(";") || trimmedLine.endsWith("}"));
}

function canonicalizeDeclarationFile(content: string): string {
  const originalLines = content.split("\n");
  const cleanedLines = stripCommentsAndStrings(content).split("\n");
  const groups: string[][] = [];
  let currentGroup: string[] = [];
  let depth = 0;

  for (const [index, line] of originalLines.entries()) {
    if (line.trim().length > 0) {
      currentGroup.push(line);
    }
    const cleanedLine = cleanedLines[index] ?? "";
    depth += countBracketDepth(cleanedLine);

    if (currentGroup.length > 0 && isDeclarationTerminated(cleanedLine, depth)) {
      groups.push(currentGroup);
      currentGroup = [];
    }
  }

  if (currentGroup.length > 0) {
    groups.push(currentGroup);
  }
  return groups
    .map(group => group.join("\n"))
    .toSorted((firstGroup, secondGroup) => firstGroup.localeCompare(secondGroup))
    .join("\n");
}

function readFileContent(filePath: string, relativePath: string): string | Buffer {
  if (relativePath === "package.json") {
    return normalizePackageJson(filePath);
  }

  if (relativePath.endsWith(".d.mts")) {
    return canonicalizeDeclarationFile(readFileSync(filePath, "utf8"));
  }
  return readFileSync(filePath);
}

function hashFile(filePath: string, relativePath: string): string {
  return createHash("sha256").update(readFileContent(filePath, relativePath)).digest("hex");
}

function collectFilePaths(directory: string, rootDirectory = directory): string[] {
  const filePaths: string[] = [];
  const entries = readdirSync(directory, { withFileTypes: true });

  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      filePaths.push(...collectFilePaths(entryPath, rootDirectory));
    } else if (entry.isSymbolicLink()) {
      throw new Error(`Unexpected symbolic link in the packed tarball: ${path.relative(rootDirectory, entryPath)}.`);
    } else if (entry.isFile()) {
      const relativePath = path.relative(rootDirectory, entryPath).split(path.sep).join("/");
      filePaths.push(relativePath);
    }
  }
  return filePaths;
}

function collectDigests(packageDirectory: string): FileDigests {
  const digests: FileDigests = new Map();

  for (const relativePath of collectFilePaths(packageDirectory)) {
    digests.set(relativePath, hashFile(path.join(packageDirectory, ...relativePath.split("/")), relativePath));
  }
  return digests;
}

function diffDigests(headDigests: FileDigests, baselineDigests: FileDigests): string[] {
  const allPaths: Set<string> = new Set(headDigests.keys());

  for (const filePath of baselineDigests.keys()) {
    allPaths.add(filePath);
  }

  const changedFiles: string[] = [];

  for (const filePath of allPaths) {
    if (headDigests.get(filePath) !== baselineDigests.get(filePath)) {
      changedFiles.push(filePath);
    }
  }
  return changedFiles.toSorted((firstFile, secondFile) => firstFile.localeCompare(secondFile));
}

function hasGitReference(reference: string): boolean {
  try {
    execFileSync("git", ["rev-parse", "--verify", reference], { stdio: "ignore" });

    return true;
  } catch {
    return false;
  }
}

function resolveBaseReference(): string {
  const baseReference = process.env.BASE_REF ?? "develop";
  const remoteBaseReference = `origin/${baseReference}`;

  return hasGitReference(remoteBaseReference) ? remoteBaseReference : baseReference;
}

function listChangedChangesetFiles(): string[] {
  const changedFilesOutput = execFileSync("git", ["diff", "--name-only", "--diff-filter=AMR", resolveBaseReference(), "--", ".changeset"], {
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

function hasSchemasChangeset(): boolean {
  return listChangedChangesetFiles().some(filePath => {
    const changesetContent = readFileSync(filePath, "utf8");
    const frontmatter = (/^---\s*\n(?<frontmatter>[\s\S]*?)\n---/u).exec(changesetContent);
    const frontmatterContent = frontmatter?.groups?.frontmatter;

    return frontmatterContent !== undefined && (/"@goat-it\/schemas"\s*:\s*(?:patch|minor|major)/u).test(frontmatterContent);
  });
}

function extractTarball(tarballPath: string, destination: string): string {
  mkdirSync(destination, { recursive: true });
  execFileSync("tar", ["-xzf", tarballPath, "-C", destination], { stdio: "inherit" });

  return path.join(destination, "package");
}

function appendToSummary(lines: string[]): void {
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;

  if (summaryPath !== undefined && summaryPath.length > 0) {
    appendFileSync(summaryPath, `${lines.join("\n")}\n`);
  }
}

function printChangedFiles(changedFiles: string[]): void {
  if (changedFiles.length === 0) {
    console.log("Packed tarball content is identical to the last published beta.");

    return;
  }

  const displayedFiles = changedFiles.slice(0, MAX_DISPLAYED_CHANGED_FILES);
  const hiddenCount = changedFiles.length - displayedFiles.length;

  for (const filePath of displayedFiles) {
    console.log(`- ${filePath}`);
  }

  if (hiddenCount > 0) {
    console.log(`- ... and ${hiddenCount} more changed file(s)`);
  }
}

function isReleaseOnlyChange(changedFiles: string[]): boolean {
  return changedFiles.every(filePath => filePath === CHANGELOG_FILE_NAME);
}

function buildChangedFilesSummary(changedFiles: string[]): string[] {
  const displayedFiles = changedFiles.slice(0, MAX_DISPLAYED_CHANGED_FILES).map(filePath => `- \`${filePath}\``);
  const hiddenCount = changedFiles.length - displayedFiles.length;

  if (hiddenCount > 0) {
    displayedFiles.push(`- ... and ${hiddenCount} more changed file(s)`);
  }
  return displayedFiles;
}

function reportMissingChangeset(): void {
  console.error("::error::The packed @goat-it/schemas tarball changed but this pull request adds no changeset.");
  console.error("Run `pnpm changeset` and add a patch, minor or major entry for @goat-it/schemas.");
  appendToSummary([
    "### @goat-it/schemas tarball",
    "",
    "The packed tarball changed, but the pull request adds no changeset for `@goat-it/schemas`.",
    "",
    "Run `pnpm changeset` before merging.",
  ]);
  process.exitCode = 1;
}

function handleChangedFiles(changedFiles: string[]): void {
  if (changedFiles.length === 0) {
    console.log("Packed tarball content is identical to the last published beta.");
    appendToSummary(["### @goat-it/schemas tarball", "", "No schema content changed in this pull request."]);

    return;
  }

  if (isReleaseOnlyChange(changedFiles)) {
    console.log("The packed tarball only differs by the release changelog; no new changeset is required.");
    appendToSummary(["### @goat-it/schemas tarball", "", "The release changelog is the only tarball change; no new changeset is required."]);

    return;
  }

  printChangedFiles(changedFiles);

  if (!hasSchemasChangeset()) {
    reportMissingChangeset();

    return;
  }

  appendToSummary([
    "### @goat-it/schemas tarball",
    "",
    "The packed tarball changed and the pull request adds a changeset.",
    "",
    ...buildChangedFilesSummary(changedFiles),
  ]);
}

function packBaseline(baselineWorkingDirectory: string, baselinePackDirectory: string): string | undefined {
  try {
    return packBaselinePackage(baselineWorkingDirectory, baselinePackDirectory);
  } catch(error) {
    if (isMissingBaselineError(error)) {
      return undefined;
    }

    throw error;
  }
}

function compareTarballs(headTarball: string, baselineTarball: string, temporaryDirectory: string): string[] {
  const headPackageDirectory = extractTarball(headTarball, path.join(temporaryDirectory, "head-extracted"));
  const baselinePackageDirectory = extractTarball(baselineTarball, path.join(temporaryDirectory, "baseline-extracted"));

  return diffDigests(collectDigests(headPackageDirectory), collectDigests(baselinePackageDirectory));
}

function assertDistributionExists(packageDirectory: string): void {
  const distributionDirectory = path.join(packageDirectory, "dist");

  if (!existsSync(distributionDirectory) || !statSync(distributionDirectory).isDirectory()) {
    throw new Error("The @goat-it/schemas dist directory is missing. Build the package before checking the tarball.");
  }
}

function runTarballCheck(packageDirectory: string, temporaryDirectory: string): void {
  const headPackDirectory = path.join(temporaryDirectory, "head");
  const baselinePackDirectory = path.join(temporaryDirectory, "baseline");
  const baselineWorkingDirectory = path.join(temporaryDirectory, "registry");
  mkdirSync(headPackDirectory, { recursive: true });
  mkdirSync(baselinePackDirectory, { recursive: true });
  mkdirSync(baselineWorkingDirectory, { recursive: true });

  const headTarball = packHeadPackage(packageDirectory, headPackDirectory);
  const baselineTarball = packBaseline(baselineWorkingDirectory, baselinePackDirectory);

  if (baselineTarball === undefined) {
    console.log(`No published ${SCHEMAS_PACKAGE_NAME}@beta baseline yet; skipping the tarball comparison.`);

    return;
  }

  handleChangedFiles(compareTarballs(headTarball, baselineTarball, temporaryDirectory));
}

function main(): void {
  const packageDirectory = path.join(process.cwd(), SCHEMAS_PACKAGE_DIRECTORY);
  assertDistributionExists(packageDirectory);
  const temporaryDirectory = mkdtempSync(path.join(tmpdir(), "goat-it-schemas-tarball-"));

  try {
    runTarballCheck(packageDirectory, temporaryDirectory);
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