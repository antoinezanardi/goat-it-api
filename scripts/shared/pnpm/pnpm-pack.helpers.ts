import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";

import { isRecord } from "../guards/type-guards.helpers";

import type { PnpmPackOutput } from "./pnpm-pack.types";

function isPnpmPackOutput(value: unknown): value is PnpmPackOutput {
  return isRecord(value) && typeof Reflect.get(value, "filename") === "string";
}

function parsePnpmPackOutput(rawOutput: string): PnpmPackOutput {
  const parsedOutput: unknown = JSON.parse(rawOutput);

  if (!isPnpmPackOutput(parsedOutput)) {
    throw new Error("pnpm pack did not return a valid tarball entry.");
  }
  return parsedOutput;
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

export { isPnpmPackOutput, parsePnpmPackOutput, packWorkspacePackage, extractTarball };