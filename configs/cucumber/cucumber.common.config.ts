import type { IConfiguration } from "@cucumber/cucumber";

const CUCUMBER_COMMON_CONFIGURATION = {
  paths: ["tests/acceptance/features/**/*.feature"],
  requireModule: ["tsx/esm"],
  require: [
    "tests/acceptance/support/**/*.ts",
    "tests/acceptance/features/**/*.ts",
  ],
  publish: false,
} satisfies Partial<IConfiguration>;

export { CUCUMBER_COMMON_CONFIGURATION };