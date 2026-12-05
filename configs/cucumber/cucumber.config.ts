import { CUCUMBER_HEALTH_FAILURE_PROFILE } from "./cucumber.health-failure.config.ts";
import { CUCUMBER_LOW_LIMIT_PROFILE } from "./cucumber.low-limit.config.ts";
import { CUCUMBER_STANDARD_PROFILE } from "./cucumber.standard.config.ts";

import type { IConfiguration } from "@cucumber/cucumber";

function buildCucumberProfiles(): Record<string, Partial<IConfiguration>> {
  return {
    default: CUCUMBER_STANDARD_PROFILE,
    lowLimit: CUCUMBER_LOW_LIMIT_PROFILE,
    healthFailure: CUCUMBER_HEALTH_FAILURE_PROFILE,
  };
}

export default buildCucumberProfiles;