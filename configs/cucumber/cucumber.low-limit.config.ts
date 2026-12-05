import { CUCUMBER_COMMON_CONFIGURATION } from "./cucumber.common.config.ts";

import type { IConfiguration } from "@cucumber/cucumber";

const CUCUMBER_LOW_LIMIT_PROFILE = {
  ...CUCUMBER_COMMON_CONFIGURATION,
  format: [
    "summary",
    "progress-bar",
    "junit:tests/acceptance/reports/rate-limit/junit.xml",
    "json:tests/acceptance/reports/rate-limit/report.json",
    "message:tests/acceptance/reports/rate-limit/message.json",
  ],
  parallel: 1,
  tags: "@rate-limit-429",
} satisfies Partial<IConfiguration>;

export { CUCUMBER_LOW_LIMIT_PROFILE };