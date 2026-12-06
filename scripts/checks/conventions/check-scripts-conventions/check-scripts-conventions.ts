/**
 * Description: Enforces the repository script layout, description headers, TypeScript constants/types colocation and path references.
 *
 * Usage: `pnpm run check:scripts`
 */
import { accessSync, constants, existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import {
  isEnumDeclaration,
  isInterfaceDeclaration,
  isModuleDeclaration,
  isTypeAliasDeclaration,
  isVariableStatement,
  createSourceFile,
  ScriptKind,
  ScriptTarget,
} from "typescript";

import { EXIT_CODE_ERROR, EXIT_CODE_FINDINGS } from "../../../shared/constants/exit-codes.constants";
import { isRecord } from "../../../shared/guards/type-guards.helpers";
import { getErrorMessage } from "../../../shared/helpers/error.helpers";

import {
  ALLOWED_TOP_LEVEL_DIRECTORIES,
  ALLOWED_TOP_LEVEL_FILES,
  DESCRIPTION_PATTERN,
  DOCKERFILE_NAME,
  ENTRY_TYPESCRIPT_SUFFIXES,
  FIXTURES_DIRECTORY,
  GITHUB_DIRECTORY,
  HUSKY_DIRECTORY,
  MAX_HEADER_LINES,
  PACKAGE_JSON_FILENAME,
  SCRIPT_PATH_PATTERN,
  SCRIPTS_DIRECTORY,
  SHARED_DIRECTORY,
  SHELL_SHEBANGS,
  SHELL_STRICT_COMMANDS,
} from "./check-scripts-conventions.constants";

import type { ConventionViolation, ScriptEntry } from "./check-scripts-conventions.types";

function toPosixPath(filePath: string): string {
  return filePath.split(path.sep).join("/");
}

function collectFiles(directory: string): string[] {
  if (!existsSync(directory)) {
    return [];
  }
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry): string[] => {
    const entryPath = path.join(directory, entry.name);

    return entry.isDirectory() ? collectFiles(entryPath) : [entryPath];
  });
}

function isUnderSharedDirectory(relativePath: string): boolean {
  return relativePath.startsWith(`${SCRIPTS_DIRECTORY}/${SHARED_DIRECTORY}/`);
}

function isUnderFixturesDirectory(relativePath: string): boolean {
  return relativePath.split("/").includes(FIXTURES_DIRECTORY);
}

function isEntryTypeScript(relativePath: string): boolean {
  return relativePath.endsWith(".ts") &&
    ENTRY_TYPESCRIPT_SUFFIXES.every(suffix => !relativePath.endsWith(suffix)) &&
    !isUnderSharedDirectory(relativePath) &&
    !isUnderFixturesDirectory(relativePath);
}

function isEntryFile(relativePath: string): boolean {
  return relativePath.endsWith(".sh") || isEntryTypeScript(relativePath);
}

function getScriptEntries(relativePaths: string[]): ScriptEntry[] {
  return relativePaths
    .filter(isEntryFile)
    .map(filePath => {
      const extension = path.extname(filePath);

      return {
        filePath,
        baseName: path.basename(filePath, extension),
        directory: path.dirname(filePath),
      };
    });
}

function checkTopLevelLayout(): ConventionViolation[] {
  const violations: ConventionViolation[] = [];
  const entries = readdirSync(SCRIPTS_DIRECTORY, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.isDirectory() && !(ALLOWED_TOP_LEVEL_DIRECTORIES as readonly string[]).includes(entry.name)) {
      violations.push({ filePath: `${SCRIPTS_DIRECTORY}/${entry.name}`, message: "is not an allowed scripts category directory." });
    }

    if (entry.isFile() && !(ALLOWED_TOP_LEVEL_FILES as readonly string[]).includes(entry.name)) {
      violations.push({ filePath: `${SCRIPTS_DIRECTORY}/${entry.name}`, message: "must live under a scripts category directory." });
    }
  }
  return violations;
}

function checkDescription(entry: ScriptEntry): ConventionViolation[] {
  const content = readFileSync(entry.filePath, "utf8");
  const headerLines = content.split("\n").slice(0, MAX_HEADER_LINES);
  const hasDescription = headerLines.some(line => DESCRIPTION_PATTERN.test(line));

  if (hasDescription) {
    return [];
  }
  return [{ filePath: entry.filePath, message: "must declare a `Description:` line in its first header block." }];
}

function checkTypeScriptConstantsAndTypes(entry: ScriptEntry): ConventionViolation[] {
  if (!entry.filePath.endsWith(".ts")) {
    return [];
  }

  const content = readFileSync(entry.filePath, "utf8");
  const sourceFile = createSourceFile(entry.filePath, content, ScriptTarget.Latest, true, ScriptKind.TS);
  const violations: ConventionViolation[] = [];

  for (const statement of sourceFile.statements) {
    const isForbiddenDeclaration =
      isTypeAliasDeclaration(statement) ||
      isInterfaceDeclaration(statement) ||
      isEnumDeclaration(statement) ||
      isModuleDeclaration(statement) ||
      isVariableStatement(statement);

    if (isForbiddenDeclaration) {
      violations.push({ filePath: entry.filePath, message: "must move top-level types, constants and variables to colocated files or `scripts/shared/`." });
    }
  }
  return violations;
}

function hasCompanionFiles(entry: ScriptEntry): boolean {
  const extension = path.extname(entry.filePath);
  const baseName = path.basename(entry.filePath, extension);
  const siblings = readdirSync(entry.directory, { withFileTypes: true });

  return siblings.some(sibling => {
    if (sibling.name === path.basename(entry.filePath)) {
      return false;
    }

    if (sibling.isDirectory()) {
      return ["constants", "types", "helpers"].includes(sibling.name);
    }
    return sibling.name.startsWith(`${baseName}.`);
  });
}

function checkMultiFileUnit(entry: ScriptEntry): ConventionViolation[] {
  if (!hasCompanionFiles(entry) || path.basename(entry.directory) === entry.baseName) {
    return [];
  }
  return [{ filePath: entry.filePath, message: `has companion files and must live in a unit folder named \`${entry.baseName}/\`.` }];
}

function checkShellSkeleton(entry: ScriptEntry): ConventionViolation[] {
  if (!entry.filePath.endsWith(".sh")) {
    return [];
  }

  const content = readFileSync(entry.filePath, "utf8");
  const lines = content.split("\n");
  const violations: ConventionViolation[] = [];

  if (!(SHELL_SHEBANGS as readonly string[]).includes(lines[0]?.trim() ?? "")) {
    violations.push({ filePath: entry.filePath, message: "must start with `#!/usr/bin/env bash` or `#!/bin/sh`." });
  }

  if (SHELL_STRICT_COMMANDS.every(command => !content.includes(command))) {
    violations.push({ filePath: entry.filePath, message: "must enable strict mode (`set -euo pipefail` or `set -eu`)." });
  }

  try {
    accessSync(entry.filePath, constants.X_OK);
  } catch {
    violations.push({ filePath: entry.filePath, message: "must be executable." });
  }
  return violations;
}

function checkReferences(referenceFile: string, content: string): ConventionViolation[] {
  const violations: ConventionViolation[] = [];

  for (const match of content.matchAll(SCRIPT_PATH_PATTERN)) {
    const referencedPath = match[0];

    if (!existsSync(referencedPath)) {
      violations.push({ filePath: referenceFile, message: `references missing script path \`${referencedPath}\`.` });
    }
  }
  return violations;
}

function checkPackageJsonReferences(): ConventionViolation[] {
  const packageJsonPath = path.join(process.cwd(), PACKAGE_JSON_FILENAME);
  const parsedPackageJson: unknown = JSON.parse(readFileSync(packageJsonPath, "utf8"));

  if (!isRecord(parsedPackageJson) || !isRecord(parsedPackageJson.scripts)) {
    return [{ filePath: PACKAGE_JSON_FILENAME, message: "has no readable scripts object." }];
  }
  return Object.values(parsedPackageJson.scripts)
    .filter((script): script is string => typeof script === "string")
    .flatMap(script => checkReferences(PACKAGE_JSON_FILENAME, script));
}

function checkGitHubReferences(): ConventionViolation[] {
  const githubFiles = collectFiles(GITHUB_DIRECTORY).filter(filePath => filePath.endsWith(".yml") || filePath.endsWith(".yaml"));
  const huskyFiles = collectFiles(HUSKY_DIRECTORY);

  return [...githubFiles, ...huskyFiles].flatMap(filePath => checkReferences(toPosixPath(filePath), readFileSync(filePath, "utf8")));
}

function checkDockerfileReferences(): ConventionViolation[] {
  if (!existsSync(DOCKERFILE_NAME)) {
    return [];
  }

  const copyLines = readFileSync(DOCKERFILE_NAME, "utf8")
    .split("\n")
    .filter(line => line.trimStart().startsWith("COPY "));

  return copyLines.flatMap(line => checkReferences(DOCKERFILE_NAME, line));
}

function printViolations(violations: ConventionViolation[]): void {
  console.error(`\u{274C} ${violations.length} script convention violation(s):\n`);

  for (const violation of violations) {
    console.error(`  - ${violation.filePath}: ${violation.message}`);
  }
}

function main(): void {
  const relativePaths = collectFiles(SCRIPTS_DIRECTORY).map(toPosixPath);
  const entries = getScriptEntries(relativePaths);
  const violations = [
    ...checkTopLevelLayout(),
    ...entries.flatMap(entry => [
      ...checkDescription(entry),
      ...checkTypeScriptConstantsAndTypes(entry),
      ...checkMultiFileUnit(entry),
      ...checkShellSkeleton(entry),
    ]),
    ...checkPackageJsonReferences(),
    ...checkGitHubReferences(),
    ...checkDockerfileReferences(),
  ];

  if (violations.length > 0) {
    printViolations(violations);
    process.exitCode = EXIT_CODE_FINDINGS;

    return;
  }

  console.log(`\u{2705} ${entries.length} script entr${entries.length === 1 ? "y" : "ies"} follow the repository conventions.`);
}

try {
  main();
} catch(error: unknown) {
  console.error(`\u{274C} ${getErrorMessage(error)}`);
  process.exitCode = EXIT_CODE_ERROR;
}