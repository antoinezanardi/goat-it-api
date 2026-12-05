import { CUCUMBER_COMMON_CONFIGURATION } from "./cucumber.common.config.ts";

import type { IConfiguration } from "@cucumber/cucumber";

const CUCUMBER_HEALTH_FAILURE_PROFILE = {
  ...CUCUMBER_COMMON_CONFIGURATION,
  format: [
    "summary",
    "progress-bar",
    "junit:tests/acceptance/reports/health-failure/junit.xml",
    "json:tests/acceptance/reports/health-failure/report.json",
    "message:tests/acceptance/reports/health-failure/message.json",
  ],
  parallel: 1,
  tags: "@health-failure",
} satisfies Partial<IConfiguration>;

export { CUCUMBER_HEALTH_FAILURE_PROFILE };