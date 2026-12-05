import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

import {
  EmitHint,
  ScriptKind,
  ScriptTarget,
  createPrinter,
  createSourceFile,
  isCallSignatureDeclaration,
  isConstructSignatureDeclaration,
  isFunctionDeclaration,
  isIndexSignatureDeclaration,
  isIntersectionTypeNode,
  isTypeLiteralNode,
  isUnionTypeNode,
  transform,
  visitEachChild,
} from "typescript";

import type { Node, SourceFile, Statement, TransformerFactory, TypeElement } from "typescript";

type PnpmPackOutput = {
  filename: string;
};

type FileDigests = Map<string, string>;

const SCHEMAS_PACKAGE_DIRECTORY = "packages/schemas";
const SCHEMAS_PACKAGE_NAME = "@goat-it/schemas";
const CHANGELOG_FILE_NAME = "CHANGELOG.md";
const HEAD_EXTRACTED_DIRECTORY_NAME = "head-extracted";
const BASELINE_EXTRACTED_DIRECTORY_NAME = "baseline-extracted";
const MAX_DISPLAYED_CHANGED_FILES = 40;
const DECLARATION_FILE_NAME = "declarations.d.mts";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPackEntry(value: unknown): value is PnpmPackOutput {
  return isRecord(value) && typeof Reflect.get(value, "filename") === "string";
}

function parsePnpmPackOutput(rawOutput: string): PnpmPackOutput {
  const parsedOutput: unknown = JSON.parse(rawOutput);

  if (!isPackEntry(parsedOutput)) {
    throw new Error("pnpm pack did not return a valid tarball entry.");
  }
  return { filename: parsedOutput.filename };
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

function sortNodesByText<TNode extends Node>(nodes: readonly TNode[], printNodeText: (node: Node) => string): TNode[] {
  return [...nodes].toSorted((firstNode, secondNode) => printNodeText(firstNode).localeCompare(printNodeText(secondNode)));
}

function getTypeElementSortKey(node: TypeElement, printNodeText: (node: Node) => string): string {
  if (isCallSignatureDeclaration(node) || isConstructSignatureDeclaration(node) || isIndexSignatureDeclaration(node) || node.name === undefined) {
    return "";
  }
  return printNodeText(node.name);
}

function getStatementSortKey(node: Statement, printNodeText: (node: Node) => string): string {
  if (isFunctionDeclaration(node) && node.name !== undefined) {
    return printNodeText(node.name);
  }
  return printNodeText(node);
}

function sortNodesByKey<TNode extends Node>(nodes: readonly TNode[], getKey: (node: TNode) => string): TNode[] {
  return [...nodes].toSorted((firstNode, secondNode) => getKey(firstNode).localeCompare(getKey(secondNode)));
}

function createDeclarationSortingTransformer(printNodeText: (node: Node) => string): TransformerFactory<SourceFile> {
  return context => rootNode => {
    const visitNode = (node: Node): Node => {
      const visitedNode = visitEachChild(node, visitNode, context);

      if (isTypeLiteralNode(visitedNode)) {
        return context.factory.updateTypeLiteralNode(
          visitedNode,
          context.factory.createNodeArray(sortNodesByKey(visitedNode.members, member => getTypeElementSortKey(member, printNodeText))),
        );
      }

      if (isUnionTypeNode(visitedNode)) {
        return context.factory.updateUnionTypeNode(visitedNode, context.factory.createNodeArray(sortNodesByText(visitedNode.types, printNodeText)));
      }

      if (isIntersectionTypeNode(visitedNode)) {
        return context.factory.updateIntersectionTypeNode(visitedNode, context.factory.createNodeArray(sortNodesByText(visitedNode.types, printNodeText)));
      }
      return visitedNode;
    };

    const visitedRootNode = visitEachChild(rootNode, visitNode, context);
    const sortedStatements = sortNodesByKey(visitedRootNode.statements, statement => getStatementSortKey(statement, printNodeText));

    return context.factory.updateSourceFile(visitedRootNode, sortedStatements);
  };
}

function canonicalizeDeclarationFile(content: string): string {
  const sourceFile = createSourceFile(DECLARATION_FILE_NAME, content, ScriptTarget.Latest, true, ScriptKind.TS);
  const printer = createPrinter();
  const printNodeText = (node: Node): string => printer.printNode(EmitHint.Unspecified, node, sourceFile);
  const transformationResult = transform(sourceFile, [createDeclarationSortingTransformer(printNodeText)]);

  try {
    return printer.printFile(transformationResult.transformed[0]);
  } finally {
    transformationResult.dispose();
  }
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

function packWorkspacePackage(packageDirectory: string, packDestination: string): string {
  mkdirSync(packDestination, { recursive: true });
  const rawOutput = execFileSync("pnpm", ["pack", "--ignore-scripts", "--json", "--pack-destination", packDestination], {
    cwd: packageDirectory,
    encoding: "utf8",
  });
  const packOutput = parsePnpmPackOutput(rawOutput);

  return path.isAbsolute(packOutput.filename) ? packOutput.filename : path.join(packDestination, packOutput.filename);
}

function extractTarball(tarballPath: string, destination: string): string {
  mkdirSync(destination, { recursive: true });
  execFileSync("tar", ["-xzf", tarballPath, "-C", destination], { stdio: "inherit" });

  return path.join(destination, "package");
}

function comparePackedTarballs(headTarball: string, baselineTarball: string, temporaryDirectory: string): string[] {
  const headPackageDirectory = extractTarball(headTarball, path.join(temporaryDirectory, HEAD_EXTRACTED_DIRECTORY_NAME));
  const baselinePackageDirectory = extractTarball(baselineTarball, path.join(temporaryDirectory, BASELINE_EXTRACTED_DIRECTORY_NAME));

  return diffDigests(collectDigests(headPackageDirectory), collectDigests(baselinePackageDirectory));
}

function assertDistributionExists(packageDirectory: string): void {
  const distributionDirectory = path.join(packageDirectory, "dist");

  if (!existsSync(distributionDirectory) || !statSync(distributionDirectory).isDirectory()) {
    throw new Error("The @goat-it/schemas dist directory is missing. Build the package before checking the tarball.");
  }
}

function appendToSummary(lines: string[]): void {
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;

  if (summaryPath !== undefined && summaryPath.length > 0) {
    appendFileSync(summaryPath, `${lines.join("\n")}\n`);
  }
}

function printChangedFiles(changedFiles: string[]): void {
  const displayedFiles = changedFiles.slice(0, MAX_DISPLAYED_CHANGED_FILES);
  const hiddenCount = changedFiles.length - displayedFiles.length;

  for (const filePath of displayedFiles) {
    console.log(`- ${filePath}`);
  }

  if (hiddenCount > 0) {
    console.log(`- ... and ${hiddenCount} more changed file(s)`);
  }
}

function buildChangedFilesSummary(changedFiles: string[]): string[] {
  const displayedFiles = changedFiles.slice(0, MAX_DISPLAYED_CHANGED_FILES).map(filePath => `- \`${filePath}\``);
  const hiddenCount = changedFiles.length - displayedFiles.length;

  if (hiddenCount > 0) {
    displayedFiles.push(`- ... and ${hiddenCount} more changed file(s)`);
  }
  return displayedFiles;
}

export {
  SCHEMAS_PACKAGE_DIRECTORY,
  SCHEMAS_PACKAGE_NAME,
  CHANGELOG_FILE_NAME,
  isRecord,
  assertDistributionExists,
  packWorkspacePackage,
  comparePackedTarballs,
  appendToSummary,
  printChangedFiles,
  buildChangedFilesSummary,
};