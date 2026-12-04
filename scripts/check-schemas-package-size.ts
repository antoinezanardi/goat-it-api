import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

type SizeLimitCheck = {
  name?: string;
  size?: number;
  sizeLimit?: number;
  passed?: boolean;
};

type PackedTarballSummary = {
  size: number;
  unpackedSize: number;
  entryCount: number;
};

type SizeBaseline = {
  tolerancePercent: number;
  packedBytes: number;
  unpackedBytes: number;
  entryCount: number;
};

type PnpmPackOutput = {
  filename: string;
};

const SCHEMAS_PACKAGE_DIRECTORY = "packages/schemas";
const SIZE_BASELINE_FILENAME = "size-baseline.json";
const SIZE_REPORT_FILENAME = "schemas-size-report.json";
const JSON_INDENTATION = 2;
const BYTES_PER_KILOBYTE = 1000;
const DECIMAL_PLACES = 2;
const PERCENT_DIVISOR = 100;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSizeLimitCheck(value: unknown): value is SizeLimitCheck {
  return isRecord(value);
}

function isSizeLimitOutput(value: unknown): value is SizeLimitCheck[] {
  return Array.isArray(value) && value.every(isSizeLimitCheck);
}

function isSizeBaseline(value: unknown): value is SizeBaseline {
  return (
    isRecord(value) &&
    typeof Reflect.get(value, "tolerancePercent") === "number" &&
    typeof Reflect.get(value, "packedBytes") === "number" &&
    typeof Reflect.get(value, "unpackedBytes") === "number" &&
    typeof Reflect.get(value, "entryCount") === "number"
  );
}

function readCommandOutput(error: unknown): string | undefined {
  const output = isRecord(error) ? Reflect.get(error, "stdout") : undefined;

  if (Buffer.isBuffer(output)) {
    return output.toString("utf8");
  }
  return typeof output === "string" ? output : undefined;
}

function formatBytes(bytes: number | undefined): string {
  if (bytes === undefined) {
    return "n/a";
  }
  return `${(bytes / BYTES_PER_KILOBYTE).toFixed(DECIMAL_PLACES)} kB`;
}

function runSizeLimit(packageDirectory: string): { output: string; isFailed: boolean } {
  try {
    return {
      output: execFileSync("pnpm", ["exec", "size-limit", "--json"], {
        cwd: packageDirectory,
        encoding: "utf8",
      }),
      isFailed: false,
    };
  } catch(error) {
    const errorOutput = readCommandOutput(error);

    if (errorOutput === undefined) {
      throw error;
    }
    return { output: errorOutput, isFailed: true };
  }
}

function readSizeLimitChecks(packageDirectory: string): SizeLimitCheck[] {
  const { output, isFailed } = runSizeLimit(packageDirectory);
  const parsedOutput: unknown = JSON.parse(output);

  if (!isSizeLimitOutput(parsedOutput)) {
    throw new Error("size-limit returned an unexpected JSON payload.");
  }

  if (isFailed) {
    process.exitCode = 1;
  }
  return parsedOutput;
}

function parsePnpmPackOutput(rawOutput: string): PnpmPackOutput {
  const parsedOutput: unknown = JSON.parse(rawOutput);
  const filename = isRecord(parsedOutput) ? Reflect.get(parsedOutput, "filename") : undefined;

  if (typeof filename !== "string") {
    throw new TypeError("pnpm pack returned an unexpected JSON payload.");
  }
  return { filename };
}

function packPackage(packageDirectory: string, packDestination: string): string {
  const rawOutput = execFileSync("pnpm", ["pack", "--ignore-scripts", "--json", "--pack-destination", packDestination], {
    cwd: packageDirectory,
    encoding: "utf8",
  });
  const { filename } = parsePnpmPackOutput(rawOutput);

  return path.isAbsolute(filename) ? filename : path.join(packDestination, filename);
}

function extractTarball(tarballPath: string, destination: string): string {
  mkdirSync(destination, { recursive: true });
  execFileSync("tar", ["-xzf", tarballPath, "-C", destination], { stdio: "inherit" });

  return path.join(destination, "package");
}

function collectPackedFiles(directory: string): string[] {
  const entries = readdirSync(directory, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...collectPackedFiles(entryPath));
    } else if (entry.isFile()) {
      files.push(entryPath);
    }
  }
  return files;
}

function readPackSummary(packageDirectory: string, temporaryDirectory: string): PackedTarballSummary {
  const packDirectory = path.join(temporaryDirectory, "pack");
  mkdirSync(packDirectory, { recursive: true });
  const tarballPath = packPackage(packageDirectory, packDirectory);
  const extractedDirectory = extractTarball(tarballPath, path.join(temporaryDirectory, "extracted"));
  const files = collectPackedFiles(extractedDirectory);

  return {
    size: statSync(tarballPath).size,
    unpackedSize: files.reduce((total, filePath) => total + statSync(filePath).size, 0),
    entryCount: files.length,
  };
}

function readSizeBaseline(packageDirectory: string): SizeBaseline {
  const baselinePath = path.join(packageDirectory, SIZE_BASELINE_FILENAME);

  if (!existsSync(baselinePath)) {
    throw new Error(`Missing ${SIZE_BASELINE_FILENAME}. Create it with the measured packed size, unpacked size and entry count.`);
  }

  const rawBaseline: unknown = JSON.parse(readFileSync(baselinePath, "utf8"));

  if (!isSizeBaseline(rawBaseline)) {
    throw new Error(`${SIZE_BASELINE_FILENAME} must declare tolerancePercent, packedBytes, unpackedBytes and entryCount.`);
  }
  return rawBaseline;
}

function isOverBudget(current: number, baseline: number, tolerancePercent: number): boolean {
  return current > Math.floor(baseline * (1 + tolerancePercent / PERCENT_DIVISOR));
}

function buildSizeLimitRows(checks: SizeLimitCheck[]): string[] {
  const rows: string[] = [];

  for (const check of checks) {
    const status = check.passed === false ? "❌" : "✅";
    rows.push(`| ${check.name ?? "unnamed"} | ${formatBytes(check.size)} | ${formatBytes(check.sizeLimit)} | ${status} |`);
  }
  return rows;
}

function buildPackRows(packSummary: PackedTarballSummary, baseline: SizeBaseline): string[] {
  const packedStatus = isOverBudget(packSummary.size, baseline.packedBytes, baseline.tolerancePercent) ? "❌" : "✅";
  const unpackedStatus = isOverBudget(packSummary.unpackedSize, baseline.unpackedBytes, baseline.tolerancePercent) ? "❌" : "✅";
  const entryCountStatus = isOverBudget(packSummary.entryCount, baseline.entryCount, baseline.tolerancePercent) ? "❌" : "✅";

  return [
    `| Packed bytes | ${formatBytes(packSummary.size)} | ${formatBytes(baseline.packedBytes)} | ${baseline.tolerancePercent}% | ${packedStatus} |`,
    `| Unpacked bytes | ${formatBytes(packSummary.unpackedSize)} | ${formatBytes(baseline.unpackedBytes)} | ${baseline.tolerancePercent}% | ${unpackedStatus} |`,
    `| Entry count | ${packSummary.entryCount} | ${baseline.entryCount} | ${baseline.tolerancePercent}% | ${entryCountStatus} |`,
  ];
}

function buildMarkdownReport(checks: SizeLimitCheck[], packSummary: PackedTarballSummary, baseline: SizeBaseline): string[] {
  return [
    "### @goat-it/schemas package size",
    "",
    "| Entry | Brotli | Limit | Status |",
    "| --- | ---: | ---: | --- |",
    ...buildSizeLimitRows(checks),
    "",
    "| Tarball metric | Current | Baseline | Tolerance | Status |",
    "| --- | ---: | ---: | ---: | --- |",
    ...buildPackRows(packSummary, baseline),
  ];
}

function enforcePackBudget(packSummary: PackedTarballSummary, baseline: SizeBaseline): void {
  if (isOverBudget(packSummary.size, baseline.packedBytes, baseline.tolerancePercent)) {
    console.error("::error::The packed tarball exceeds its baseline tolerance.");
    process.exitCode = 1;
  }

  if (isOverBudget(packSummary.unpackedSize, baseline.unpackedBytes, baseline.tolerancePercent)) {
    console.error("::error::The unpacked tarball exceeds its baseline tolerance.");
    process.exitCode = 1;
  }

  if (!isOverBudget(packSummary.entryCount, baseline.entryCount, baseline.tolerancePercent)) {
    return;
  }

  console.error("::error::The tarball entry count exceeds its baseline tolerance.");
  process.exitCode = 1;
}

function writeJsonReport(checks: SizeLimitCheck[], packSummary: PackedTarballSummary, baseline: SizeBaseline): void {
  const reportPath = path.join(process.env.RUNNER_TEMP ?? tmpdir(), SIZE_REPORT_FILENAME);

  writeFileSync(reportPath, `${JSON.stringify({ checks, packSummary, baseline }, undefined, JSON_INDENTATION)}\n`);
  console.log(`::notice::The schemas package size report was written to ${reportPath}.`);
}

function reportSizeChecks(packageDirectory: string, temporaryDirectory: string): void {
  const checks = readSizeLimitChecks(packageDirectory);
  const packSummary = readPackSummary(packageDirectory, temporaryDirectory);
  const baseline = readSizeBaseline(packageDirectory);
  const reportLines = buildMarkdownReport(checks, packSummary, baseline);

  console.log(reportLines.join("\n"));

  const summaryPath = process.env.GITHUB_STEP_SUMMARY;

  if (summaryPath !== undefined && summaryPath.length > 0) {
    appendFileSync(summaryPath, `${reportLines.join("\n")}\n`);
  }

  writeJsonReport(checks, packSummary, baseline);

  if (checks.some(check => check.passed === false)) {
    console.error("::error::A size-limit entry budget is exceeded.");
    process.exitCode = 1;
  }

  enforcePackBudget(packSummary, baseline);
}

function main(): void {
  const packageDirectory = path.join(process.cwd(), SCHEMAS_PACKAGE_DIRECTORY);
  const temporaryDirectory = mkdtempSync(path.join(tmpdir(), "goat-it-schemas-size-"));

  try {
    reportSizeChecks(packageDirectory, temporaryDirectory);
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