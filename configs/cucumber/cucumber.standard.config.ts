import { CUCUMBER_COMMON_CONFIGURATION } from "./cucumber.common.config.ts";

import type { IConfiguration } from "@cucumber/cucumber";

const CUCUMBER_STANDARD_PROFILE = {
  ...CUCUMBER_COMMON_CONFIGURATION,
  format: [
    "summary",
    "progress-bar",
    "junit:tests/acceptance/reports/junit.xml",
    "json:tests/acceptance/reports/report.json",
    "message:tests/acceptance/reports/message.json",
  ],
  parallel: 4,
  tags: "not @rate-limit-429 and not @health-failure",
} satisfies Partial<IConfiguration>;

export { CUCUMBER_STANDARD_PROFILE };