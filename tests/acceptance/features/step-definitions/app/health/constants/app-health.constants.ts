import { HttpStatus } from "@nestjs/common";
import { z } from "zod";

const APP_HEALTH_UNAVAILABLE_ERROR = "Service Unavailable";

const APP_HEALTH_UNAVAILABLE_MESSAGE = "Application is not ready yet";

const APP_HEALTH_UNAVAILABLE_BODY = {
  statusCode: HttpStatus.SERVICE_UNAVAILABLE,
  message: APP_HEALTH_UNAVAILABLE_MESSAGE,
  error: APP_HEALTH_UNAVAILABLE_ERROR,
} as const;

const APP_HEALTH_UNAVAILABLE_DTO = z.strictObject({
  statusCode: z.literal(HttpStatus.SERVICE_UNAVAILABLE),
  message: z.literal(APP_HEALTH_UNAVAILABLE_MESSAGE),
  error: z.literal(APP_HEALTH_UNAVAILABLE_ERROR),
});

export { APP_HEALTH_UNAVAILABLE_BODY, APP_HEALTH_UNAVAILABLE_DTO };