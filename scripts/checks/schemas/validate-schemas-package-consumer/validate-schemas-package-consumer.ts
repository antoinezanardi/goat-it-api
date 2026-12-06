/**
 * Description: Packs @goat-it/schemas and validates it in a throwaway consumer project.
 *
 * Usage: `pnpm run check:schemas-package:consumer`
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { isRecord } from "../../../shared/guards/type-guards.helpers";
import { packWorkspacePackage } from "../../../shared/pnpm/pnpm-pack.helpers";
import { PACKAGE_JSON_FILENAME, SCHEMAS_PACKAGE_DIRECTORY } from "../../../shared/schemas/schemas-package.constants";

import {
  CONSUMER_DIRECTORY_NAME,
  CONSUMER_IMPORTS_FILENAME,
  CONSUMER_IMPORTS_MJS,
  CONSUMER_PACKAGE_JSON,
  CONSUMER_PACKAGE_JSON_FILENAME,
  CONSUMER_TSCONFIG,
  CONSUMER_TSCONFIG_FILENAME,
  CONSUMER_TYPESCRIPT,
  CONSUMER_TYPESCRIPT_FILENAME,
  PACK_DIRECTORY_NAME,
} from "./validate-schemas-package-consumer.constants";

import type { PeerDependency } from "./validate-schemas-package-consumer.types";

function readPeerDependencies(): PeerDependency[] {
  const packageJsonPath = path.join(process.cwd(), SCHEMAS_PACKAGE_DIRECTORY, PACKAGE_JSON_FILENAME);
  const parsedPackageJson: unknown = JSON.parse(readFileSync(packageJsonPath, "utf8"));

  if (!isRecord(parsedPackageJson)) {
    throw new Error("The @goat-it/schemas package.json is not an object.");
  }

  const peerDependencies = Reflect.get(parsedPackageJson, "peerDependencies");
  const peerDependencyList: PeerDependency[] = [];

  if (!isRecord(peerDependencies)) {
    return peerDependencyList;
  }

  for (const [name, range] of Object.entries(peerDependencies)) {
    if (typeof range === "string") {
      peerDependencyList.push({ name, range });
    }
  }
  return peerDependencyList.toSorted((firstDependency, secondDependency) => firstDependency.name.localeCompare(secondDependency.name));
}

function writeConsumerFiles(consumerDirectory: string): void {
  writeFileSync(path.join(consumerDirectory, CONSUMER_PACKAGE_JSON_FILENAME), CONSUMER_PACKAGE_JSON);
  writeFileSync(path.join(consumerDirectory, CONSUMER_IMPORTS_FILENAME), CONSUMER_IMPORTS_MJS);
  writeFileSync(path.join(consumerDirectory, CONSUMER_TYPESCRIPT_FILENAME), CONSUMER_TYPESCRIPT);
  writeFileSync(path.join(consumerDirectory, CONSUMER_TSCONFIG_FILENAME), CONSUMER_TSCONFIG);
}

function readVersionFromPackageJson(packageJsonPath: string): string | undefined {
  const parsedPackageJson: unknown = JSON.parse(readFileSync(packageJsonPath, "utf8"));

  if (!isRecord(parsedPackageJson)) {
    return undefined;
  }

  const version = Reflect.get(parsedPackageJson, "version");

  return typeof version === "string" ? version : undefined;
}

function readInstalledVersion(packageName: string): string | undefined {
  const candidatePaths = [
    path.join(process.cwd(), "node_modules", packageName, PACKAGE_JSON_FILENAME),
    path.join(process.cwd(), SCHEMAS_PACKAGE_DIRECTORY, "node_modules", packageName, PACKAGE_JSON_FILENAME),
  ];
  const installedVersions = candidatePaths
    .filter(candidatePath => existsSync(candidatePath))
    .map(candidatePath => readVersionFromPackageJson(candidatePath));

  return installedVersions.find(installedVersion => installedVersion !== undefined);
}

function resolvePeerDependencySpec(peerDependency: PeerDependency): string {
  const installedVersion = readInstalledVersion(peerDependency.name);
  const versionOrRange = installedVersion ?? peerDependency.range;

  return `${peerDependency.name}@${versionOrRange}`;
}

function installConsumerDependencies(consumerDirectory: string, tarballPath: string): void {
  const peerDependencySpecs = readPeerDependencies().map(peerDependency => resolvePeerDependencySpec(peerDependency));

  execFileSync(
    "npm",
    [
      "install",
      "--prefix",
      consumerDirectory,
      "--no-package-lock",
      "--no-audit",
      "--no-fund",
      "--ignore-scripts",
      tarballPath,
      ...peerDependencySpecs,
    ],
    { stdio: "inherit" },
  );
}

function runConsumerChecks(consumerDirectory: string): void {
  execFileSync("node", [path.join(consumerDirectory, CONSUMER_IMPORTS_FILENAME)], { stdio: "inherit" });
  execFileSync("pnpm", ["exec", "tsc", "--noEmit", "--project", path.join(consumerDirectory, CONSUMER_TSCONFIG_FILENAME)], {
    cwd: process.cwd(),
    stdio: "inherit",
  });
}

function main(): void {
  const temporaryDirectory = mkdtempSync(path.join(tmpdir(), "goat-it-schemas-consumer-"));
  const packDirectory = path.join(temporaryDirectory, PACK_DIRECTORY_NAME);
  const consumerDirectory = path.join(temporaryDirectory, CONSUMER_DIRECTORY_NAME);

  try {
    mkdirSync(packDirectory, { recursive: true });
    mkdirSync(consumerDirectory, { recursive: true });
    writeConsumerFiles(consumerDirectory);
    const tarballPath = packWorkspacePackage(path.join(process.cwd(), SCHEMAS_PACKAGE_DIRECTORY), packDirectory);

    installConsumerDependencies(consumerDirectory, tarballPath);
    runConsumerChecks(consumerDirectory);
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