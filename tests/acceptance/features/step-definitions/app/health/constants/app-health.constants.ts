import { HttpStatus } from "@nestjs/common";
import { z } from "zod";

import { HEALTH_CHECK_UNAVAILABLE_MESSAGE } from "@src/infrastructure/api/health/constants/health.constants";

const APP_HEALTH_UNAVAILABLE_ERROR = "Service Unavailable";

const APP_HEALTH_UNAVAILABLE_BODY = {
  statusCode: HttpStatus.SERVICE_UNAVAILABLE,
  message: HEALTH_CHECK_UNAVAILABLE_MESSAGE,
  error: APP_HEALTH_UNAVAILABLE_ERROR,
} as const;

const APP_HEALTH_UNAVAILABLE_DTO = z.strictObject({
  statusCode: z.literal(HttpStatus.SERVICE_UNAVAILABLE),
  message: z.literal(HEALTH_CHECK_UNAVAILABLE_MESSAGE),
  error: z.literal(APP_HEALTH_UNAVAILABLE_ERROR),
});

export { APP_HEALTH_UNAVAILABLE_BODY, APP_HEALTH_UNAVAILABLE_DTO };