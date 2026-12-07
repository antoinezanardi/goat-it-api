import { NestFactory } from "@nestjs/core";
import { Logger } from "nestjs-pino";

import { initializeSentry } from "@src/infrastructure/api/observability/sentry/helpers/sentry/sentry.helpers";
import { setupResponseCachePolicy } from "@src/infrastructure/api/server/cache/helpers/cache.helpers";
import { AppConfigService } from "@src/infrastructure/api/config/providers/services/app-config.service";
import { NEST_APPLICATION_OPTIONS } from "@src/infrastructure/api/server/constants/server.constants";
import { createCorsConfig } from "@src/infrastructure/api/server/cors/helpers/cors.helpers";
import { createFastifyAdapter } from "@src/infrastructure/api/server/fastify/helpers/fastify/fastify.helpers";
import { setupResponseDeadline } from "@src/infrastructure/api/server/fastify/helpers/response-deadline/response-deadline.helpers";
import { setupRequestIdHooks } from "@src/infrastructure/api/server/request-id/helpers/request-id.helpers";
import { setupSecurityHeaders, setupSecurityHeadersRequestHook } from "@src/infrastructure/api/server/security-headers/helpers/security-headers.helpers";
import { SWAGGER_PRODUCTION_EXPOSURE_WARNING } from "@src/infrastructure/api/server/swagger/constants/swagger.constants";
import { getSwaggerUrl, setupSwaggerModule, shouldWarnAboutSwaggerProductionExposure } from "@src/infrastructure/api/server/swagger/helpers/swagger.helpers";

import type { Type } from "@nestjs/common";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { FastifyInstance } from "fastify";
import type { FastifyTrustProxy } from "@src/infrastructure/api/server/fastify/types/fastify.types";

function setupFastifyRootHooks(fastifyInstance: FastifyInstance): void {
  setupSecurityHeadersRequestHook(fastifyInstance);
  setupRequestIdHooks(fastifyInstance);
  setupResponseDeadline(fastifyInstance);
}

async function bootstrap(appModule: Type<unknown>, trustProxy: FastifyTrustProxy): Promise<NestFastifyApplication> {
  initializeSentry();

  const fastifyAdapter = createFastifyAdapter(trustProxy);
  setupFastifyRootHooks(fastifyAdapter.getInstance());

  const app = await NestFactory.create<NestFastifyApplication>(appModule, fastifyAdapter, NEST_APPLICATION_OPTIONS);

  const logger = app.get(Logger);
  const appConfigService = app.get<AppConfigService>(AppConfigService);

  const corsConfig = createCorsConfig(appConfigService.corsConfig);
  app.enableCors(corsConfig);

  setupSecurityHeaders(app);
  setupResponseCachePolicy(app);

  app.enableShutdownHooks();
  app.useLogger(logger);

  const { isSwaggerEnabled } = appConfigService;

  if (shouldWarnAboutSwaggerProductionExposure(isSwaggerEnabled)) {
    logger.warn(SWAGGER_PRODUCTION_EXPOSURE_WARNING);
  }

  if (isSwaggerEnabled) {
    setupSwaggerModule(app);
  }

  await app.listen(appConfigService.serverConfig);

  const appUrl = await app.getUrl();

  logger.log(`🐐 Goat It API is running on: ${appUrl}`);
  if (isSwaggerEnabled) {
    const documentationUrl = getSwaggerUrl(appUrl);
    logger.log(`📚 Swagger documentation is available on: ${documentationUrl}`);
  }
  return app;
}

export { bootstrap };