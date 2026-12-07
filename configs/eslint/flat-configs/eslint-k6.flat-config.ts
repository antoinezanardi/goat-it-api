import type { Linter } from "eslint";

const ESLINT_K6_FLAT_CONFIG: Linter.Config = {
  name: "k6",
  files: ["configs/k6/**/*.ts"],
  languageOptions: {
    globals: {
      __ENV: "readonly",
      __ITER: "readonly",
      __VU: "readonly",
    },
    parserOptions: {
      project: "./configs/typescript/tsconfig.k6.json",
    },
  },
  settings: {
    "import-x/resolver": {
      typescript: {
        project: ["./configs/typescript/tsconfig.k6.json"],
        alwaysTryTypes: true,
      },
      node: true,
    },
  },
  rules: {
    "import-x/no-extraneous-dependencies": "off",
  },
};

export { ESLINT_K6_FLAT_CONFIG };