import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

type PeerDependency = {
  name: string;
  range: string;
};

const SCHEMAS_PACKAGE_DIRECTORY = "packages/schemas";
const PACK_DIRECTORY_NAME = "pack";
const CONSUMER_DIRECTORY_NAME = "consumer";
const CONSUMER_PACKAGE_JSON_FILENAME = "package.json";
const CONSUMER_IMPORTS_FILENAME = "imports.mjs";
const CONSUMER_TYPESCRIPT_FILENAME = "consumer.ts";
const CONSUMER_TSCONFIG_FILENAME = "tsconfig.json";

const CONSUMER_PACKAGE_JSON = `{
  "name": "schemas-consumer",
  "private": true,
  "type": "module"
}
`;

const CONSUMER_IMPORTS_MJS = `const subpaths = [
  "question",
  "question-theme",
  "shared/locale",
  "shared/error",
  "shared/constants",
  "testing/question",
  "testing/question-theme",
  "testing/shared",
];

for (const subpath of subpaths) {
  const module = await import(\`@goat-it/schemas/\${subpath}\`);
  const exportCount = Object.keys(module).length;

  if (exportCount === 0) {
    throw new Error(\`No exports found for @goat-it/schemas/\${subpath}.\`);
  }

  console.log(\`\${subpath}: \${exportCount} exports\`);
}
`;

const CONSUMER_TYPESCRIPT = `import { QUESTION_DTO, QUESTION_STATUS_ACTIVE, isQuestionAuthorRole, isQuestionCategory, isQuestionCognitiveDifficulty, isQuestionCreationAuthorRole, isQuestionCreationStatus, isQuestionRejectionType, isQuestionStatus } from "@goat-it/schemas/question";
import type { QuestionDto, QuestionStatus } from "@goat-it/schemas/question";
import { QUESTION_THEME_DTO, isQuestionThemeStatus } from "@goat-it/schemas/question-theme";
import type { QuestionThemeDto, QuestionThemeStatus } from "@goat-it/schemas/question-theme";
import { LOCALES, isValidLocale } from "@goat-it/schemas/shared/locale";
import type { Locale } from "@goat-it/schemas/shared/locale";
import { API_RESPONSE_EXCEPTION_DTO } from "@goat-it/schemas/shared/error";
import type { ApiResponseExceptionDto } from "@goat-it/schemas/shared/error";
import { SLUG_MIN_LENGTH, isSortOrder } from "@goat-it/schemas/shared/constants";
import type { SortOrder } from "@goat-it/schemas/shared/constants";
import { createFakeQuestionDto } from "@goat-it/schemas/testing/question";
import { createFakeQuestionThemeDto } from "@goat-it/schemas/testing/question-theme";
import { createFakeLocalizedText } from "@goat-it/schemas/testing/shared";

const locale: Locale = LOCALES[0];
const question: QuestionDto = createFakeQuestionDto();
const questionTheme: QuestionThemeDto = createFakeQuestionThemeDto();
const localizedText = createFakeLocalizedText();
const exception: ApiResponseExceptionDto = {
  statusCode: 400,
  message: "Bad request",
  error: "Bad Request",
};
const rawStatus: unknown = QUESTION_STATUS_ACTIVE;
const questionStatus: QuestionStatus | undefined = isQuestionStatus(rawStatus) ? rawStatus : undefined;
const rawThemeStatus: unknown = "active";
const questionThemeStatus: QuestionThemeStatus | undefined = isQuestionThemeStatus(rawThemeStatus) ? rawThemeStatus : undefined;
const rawSortOrder: unknown = "asc";
const sortOrder: SortOrder | undefined = isSortOrder(rawSortOrder) ? rawSortOrder : undefined;
const rawLocale: unknown = "en";
const validatedLocale: Locale | undefined = isValidLocale(rawLocale) ? rawLocale : undefined;
const guards = [
  isQuestionAuthorRole("game"),
  isQuestionCreationAuthorRole("ai"),
  isQuestionCategory("trivia"),
  isQuestionCognitiveDifficulty("easy"),
  isQuestionCreationStatus("pending"),
  isQuestionRejectionType("other"),
] as const;

export const schemas = [
  QUESTION_DTO,
  QUESTION_STATUS_ACTIVE,
  QUESTION_THEME_DTO,
  API_RESPONSE_EXCEPTION_DTO,
  SLUG_MIN_LENGTH,
  locale,
  question,
  questionTheme,
  localizedText,
  exception,
  questionStatus,
  questionThemeStatus,
  sortOrder,
  validatedLocale,
  guards,
] as const;
`;

const CONSUMER_TSCONFIG = `{
  "compilerOptions": {
    "target": "ES2021",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "skipLibCheck": false,
    "noEmit": true
  },
  "include": ["consumer.ts"]
}
`;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parsePnpmPackOutput(rawOutput: string): string {
  const parsedOutput: unknown = JSON.parse(rawOutput);
  const filename = isRecord(parsedOutput) ? Reflect.get(parsedOutput, "filename") : undefined;

  if (typeof filename !== "string") {
    throw new TypeError("pnpm pack returned an unexpected JSON payload.");
  }
  return filename;
}

function packSchemasPackage(packDestination: string): string {
  const rawOutput = execFileSync("pnpm", ["pack", "--ignore-scripts", "--json", "--pack-destination", packDestination], {
    cwd: path.join(process.cwd(), SCHEMAS_PACKAGE_DIRECTORY),
    encoding: "utf8",
  });
  const filename = parsePnpmPackOutput(rawOutput);

  return path.isAbsolute(filename) ? filename : path.join(packDestination, filename);
}

function readPeerDependencies(): PeerDependency[] {
  const packageJsonPath = path.join(process.cwd(), SCHEMAS_PACKAGE_DIRECTORY, CONSUMER_PACKAGE_JSON_FILENAME);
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
    path.join(process.cwd(), "node_modules", packageName, CONSUMER_PACKAGE_JSON_FILENAME),
    path.join(process.cwd(), SCHEMAS_PACKAGE_DIRECTORY, "node_modules", packageName, CONSUMER_PACKAGE_JSON_FILENAME),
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
    const tarballPath = packSchemasPackage(packDirectory);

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