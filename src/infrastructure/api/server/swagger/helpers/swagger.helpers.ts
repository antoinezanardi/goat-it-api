import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { cleanupOpenApiDoc } from "nestjs-zod";

import { API_KEY_HEADER } from "@src/infrastructure/api/auth/constants/auth.constants";
import { DEPLOYMENT_NODE_ENV } from "@src/infrastructure/api/config/constants/env.constants";
import {
  SWAGGER_API_KEY_SCHEME_DESCRIPTION,
  SWAGGER_API_KEY_SCHEME_NAME,
  SWAGGER_DOCUMENTATION_PATH,
  SWAGGER_DOCUMENTATION_TITLE,
} from "@src/infrastructure/api/server/swagger/constants/swagger.constants";

import { readPackageJson } from "@shared/infrastructure/helpers/package-json/package-json.helpers";

import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { OpenAPIObject, SwaggerCustomOptions } from "@nestjs/swagger";

const packageJson = readPackageJson();

/**
 * Tells whether the boot warning about a publicly reachable documentation surface must be emitted.
 *
 * The warning fires only when Swagger is enabled in a production runtime; outside production the documentation routes are expected to stay open.
 */
function shouldWarnAboutSwaggerProductionExposure(isSwaggerEnabled: boolean): boolean {
  return isSwaggerEnabled && process.env.NODE_ENV === DEPLOYMENT_NODE_ENV;
}

/**
 * Resolves the documentation URL against the server origin, so the health probe targets the same path the Swagger module is mounted on.
 */
function getSwaggerUrl(appUrl: string): string {
  const url = new URL(SWAGGER_DOCUMENTATION_PATH, appUrl);

  return url.href;
}

/**
 * Builds the document metadata from the package description and version, and declares the `goat-it-api-key` security scheme.
 */
function getSwaggerConfig(): Omit<OpenAPIObject, "paths"> {
  const documentBuilder = new DocumentBuilder();

  return documentBuilder
    .setTitle(SWAGGER_DOCUMENTATION_TITLE)
    .setDescription(packageJson.description)
    .setVersion(packageJson.version)
    .addApiKey({ type: "apiKey", in: "header", name: API_KEY_HEADER, description: SWAGGER_API_KEY_SCHEME_DESCRIPTION }, SWAGGER_API_KEY_SCHEME_NAME)
    .build();
}

/**
 * Generates the OpenAPI document from the running app and cleans up the Zod-internal artefacts before it is served.
 */
function createSwaggerDocument(app: NestFastifyApplication): OpenAPIObject {
  const config = getSwaggerConfig();

  return cleanupOpenApiDoc(SwaggerModule.createDocument(app, config));
}

/**
 * Mounts the Swagger UI on the documentation path with the custom site title.
 */
function setupSwaggerModule(app: NestFastifyApplication): void {
  const swaggerOptions: SwaggerCustomOptions = {
    customSiteTitle: SWAGGER_DOCUMENTATION_TITLE,
  };

  SwaggerModule.setup(SWAGGER_DOCUMENTATION_PATH, app, createSwaggerDocument(app), swaggerOptions);
}

export {
  getSwaggerUrl,
  getSwaggerConfig,
  createSwaggerDocument,
  setupSwaggerModule,
  shouldWarnAboutSwaggerProductionExposure,
};