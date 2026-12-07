import oxlint from "eslint-plugin-oxlint";

import { ESLINT_BOUNDARIES_APPLICATION_PACKAGE_BANS_FLAT_CONFIG, ESLINT_BOUNDARIES_CONTRACTS_PACKAGE_BANS_FLAT_CONFIG, ESLINT_BOUNDARIES_FLAT_CONFIG, ESLINT_BOUNDARIES_PACKAGE_BANS_FLAT_CONFIG, ESLINT_BOUNDARIES_SCRIPTS_IMPORTS_FLAT_CONFIG } from "./configs/eslint/flat-configs/eslint-boundaries.flat-config";
import { ESLINT_FIXTURES_FLAT_CONFIG } from "./configs/eslint/flat-configs/eslint-fixtures.flat-config";
import { ESLINT_UNIT_TESTS_MOCKS_FLAT_CONFIG } from "./configs/eslint/flat-configs/eslint-unit-tests-mocks.flat-config";
import { ESLINT_DECORATORS_FLAT_CONFIG } from "./configs/eslint/flat-configs/eslint-decorators.flat-config";
import { ESLINT_IGNORES } from "./configs/eslint/eslint.constants";
import { ESLINT_CONFIG_FILES_FLAT_CONFIG } from "./configs/eslint/flat-configs/eslint-config-files.flat-config";
import { ESLINT_K6_FLAT_CONFIG } from "./configs/eslint/flat-configs/eslint-k6.flat-config";
import { ESLINT_MIGRATIONS_FLAT_CONFIG } from "./configs/eslint/flat-configs/eslint-migrations.flat-config";
import { ESLINT_CONTROLLERS_FLAT_CONFIG } from "./configs/eslint/flat-configs/eslint-controllers.flat-config";
import { ESLINT_GLOBAL_FLAT_CONFIG } from "./configs/eslint/flat-configs/eslint-global.flat-config";
import { ESLINT_IMPORT_FLAT_CONFIG } from "./configs/eslint/flat-configs/eslint-import.flat-config";
import { ESLINT_MODULES_FLAT_CONFIG } from "./configs/eslint/flat-configs/eslint-modules.flat-config";
import { ESLINT_SENTRY_OBSERVABILITY_FLAT_CONFIG } from "./configs/eslint/flat-configs/eslint-sentry-observability.flat-config";
import { ESLINT_SERVICES_FLAT_CONFIG } from "./configs/eslint/flat-configs/eslint-services.flat-config";
import { ESLINT_STYLISTIC_FLAT_CONFIG } from "./configs/eslint/flat-configs/eslint-stylistic.flat-config";
import { ESLINT_UNICORN_FLAT_CONFIG } from "./configs/eslint/flat-configs/eslint-unicorn.flat-config";
import { ESLINT_UNIT_TESTS_FLAT_CONFIG } from "./configs/eslint/flat-configs/eslint-unit-tests.flat-config";
import { ESLINT_TYPESCRIPT_FLAT_CONFIG } from "./configs/eslint/flat-configs/eslint-typescript.flat-config";
import { ESLINT_TYPESCRIPT_DECLARATION_CONFIG } from "./configs/eslint/flat-configs/eslint.typescript-declaration-config";
import { ESLINT_CUCUMBER_STEPS_AND_HOOKS_FLAT_CONFIG } from "./configs/eslint/flat-configs/eslint-cucumber-steps-and-hooks.flat-config";

import type { Linter } from "eslint";

const ESLINT_FLAT_CONFIGS: Linter.Config[] = [
  {
    name: "global-ignores",
    ignores: ESLINT_IGNORES,
  },
  ESLINT_GLOBAL_FLAT_CONFIG,
  ESLINT_SENTRY_OBSERVABILITY_FLAT_CONFIG,
  ESLINT_BOUNDARIES_FLAT_CONFIG,
  ESLINT_UNICORN_FLAT_CONFIG,
  ESLINT_IMPORT_FLAT_CONFIG,
  ESLINT_TYPESCRIPT_FLAT_CONFIG,
  ESLINT_STYLISTIC_FLAT_CONFIG,
  ESLINT_CONFIG_FILES_FLAT_CONFIG,
  ESLINT_K6_FLAT_CONFIG,
  ESLINT_MIGRATIONS_FLAT_CONFIG,
  ESLINT_UNIT_TESTS_FLAT_CONFIG,
  ESLINT_MODULES_FLAT_CONFIG,
  ESLINT_CONTROLLERS_FLAT_CONFIG,
  ESLINT_SERVICES_FLAT_CONFIG,
  ESLINT_DECORATORS_FLAT_CONFIG,
  ESLINT_TYPESCRIPT_DECLARATION_CONFIG,
  ESLINT_CUCUMBER_STEPS_AND_HOOKS_FLAT_CONFIG,
  ESLINT_UNIT_TESTS_MOCKS_FLAT_CONFIG,
  ESLINT_FIXTURES_FLAT_CONFIG,
   
  ...(oxlint.buildFromOxlintConfigFile("./oxlint.config.jsonc") as Linter.Config[]),
  // Must come after the Oxlint bridge: it turns `no-restricted-imports` off for `**/*.ts`.
  ESLINT_BOUNDARIES_PACKAGE_BANS_FLAT_CONFIG,
  ESLINT_BOUNDARIES_APPLICATION_PACKAGE_BANS_FLAT_CONFIG,
  ESLINT_BOUNDARIES_CONTRACTS_PACKAGE_BANS_FLAT_CONFIG,
  ESLINT_BOUNDARIES_SCRIPTS_IMPORTS_FLAT_CONFIG,
];

export default ESLINT_FLAT_CONFIGS;