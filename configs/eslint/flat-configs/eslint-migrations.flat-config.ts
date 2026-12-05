import type { Linter } from "eslint";

const ESLINT_MIGRATIONS_FLAT_CONFIG: Linter.Config = {
  name: "migrations",
  files: [
    "migrations/**/*.ts",
    "configs/migrations/**/*.mjs",
    "scripts/ci/migrations/**/*.ts",
  ],
  rules: {
    "max-lines-per-function": "off",
    "no-magic-numbers": "off",
    "@typescript-eslint/no-magic-numbers": "off",
    "no-console": "off",
    "unicorn/no-process-exit": "off",
  },
} as const;

export { ESLINT_MIGRATIONS_FLAT_CONFIG };