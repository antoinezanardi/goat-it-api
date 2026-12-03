import type { Linter } from "eslint";

const ESLINT_CONFIG_FILES_FLAT_CONFIG: Linter.Config = {
  name: "config-files",
  files: [
    "eslint.config.ts",
    "release.config.ts",
    "configs/**/*.{js,mjs,ts}",
  ],

  languageOptions: { globals: { CustomMatchers: "readonly" } },
  rules: {
    "@typescript-eslint/no-restricted-imports": "off",
    "import-x/avoid-barrel-files": "off",
    "import-x/no-default-export": "off",
    "import-x/no-internal-modules": "off",
    "import-x/no-anonymous-default-export": "off",
    "unicorn/no-top-level-side-effects": "off",
  },
} as const;

export { ESLINT_CONFIG_FILES_FLAT_CONFIG };