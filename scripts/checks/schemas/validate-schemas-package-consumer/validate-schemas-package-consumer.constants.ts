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

export {
  PACK_DIRECTORY_NAME,
  CONSUMER_DIRECTORY_NAME,
  CONSUMER_PACKAGE_JSON_FILENAME,
  CONSUMER_IMPORTS_FILENAME,
  CONSUMER_TYPESCRIPT_FILENAME,
  CONSUMER_TSCONFIG_FILENAME,
  CONSUMER_PACKAGE_JSON,
  CONSUMER_IMPORTS_MJS,
  CONSUMER_TYPESCRIPT,
  CONSUMER_TSCONFIG,
};