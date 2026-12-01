import { isObject } from "radashi";

import { API_KEY_HEADER } from "@src/infrastructure/api/auth/constants/auth.constants";
import { SWAGGER_API_KEY_SCHEME_NAME } from "@src/infrastructure/api/server/swagger/constants/swagger.constants";

import { CONTROLLER_PREFIX_ADMIN } from "@shared/infrastructure/http/constants/controller-prefixes.constants";

import { QUESTION_ROUTE_PREFIX } from "@question/infrastructure/http/controllers/question/constants/question.constants";

import { QUESTION_THEME_ROUTE_PREFIX } from "@question-theme/infrastructure/http/controllers/question-theme/constants/question-theme.constants";

const GUARDED_PATH_PREFIXES = [
  `/${QUESTION_ROUTE_PREFIX}`,
  `/${CONTROLLER_PREFIX_ADMIN}/${QUESTION_ROUTE_PREFIX}`,
  `/${QUESTION_THEME_ROUTE_PREFIX}`,
  `/${CONTROLLER_PREFIX_ADMIN}/${QUESTION_THEME_ROUTE_PREFIX}`,
] as const;

const HTTP_METHODS = ["get", "post", "patch", "delete"] as const;

const COMMON_ERROR_STATUSES = ["400", "401", "429", "500"] as const;

const SHARED_ERROR_SCHEMA_PROPERTIES = ["statusCode", "message", "error"] as const;

const NOT_FOUND_OPERATIONS = new Set([
  "GET /admin/questions/{id}",
  "POST /admin/questions",
  "PATCH /admin/questions/{id}",
  "POST /admin/questions/{id}/archive",
  "POST /admin/questions/{id}/themes",
  "DELETE /admin/questions/{id}/themes/{themeId}",
  "PATCH /admin/questions/{id}/themes/{themeId}",
  "GET /questions/{id}",
  "GET /admin/question-themes/{id}",
  "PATCH /admin/question-themes/{id}",
  "POST /admin/question-themes/{id}/archive",
  "GET /question-themes/{id}",
]);

const CONFLICT_OPERATIONS = new Set([
  "POST /admin/questions/{id}/themes",
  "POST /admin/question-themes",
  "PATCH /admin/question-themes/{id}",
  "POST /admin/question-themes/{id}/archive",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return isObject(value);
}

function isGuardedPath(path: string): boolean {
  return GUARDED_PATH_PREFIXES.some(prefix => path === prefix || path.startsWith(`${prefix}/`));
}

function getOpenApiPathOperations(document: Record<string, unknown>): [string, Record<string, unknown>][] {
  if (!isRecord(document.paths)) {
    return [];
  }
  const operations: [string, Record<string, unknown>][] = [];

  for (const [path, pathItem] of Object.entries(document.paths)) {
    if (isGuardedPath(path) && isRecord(pathItem)) {
      for (const method of HTTP_METHODS) {
        const operation = pathItem[method];

        if (isRecord(operation)) {
          operations.push([`${method.toUpperCase()} ${path}`, operation]);
        }
      }
    }
  }
  return operations;
}

function getResponseEntries(operation: Record<string, unknown>): Record<string, unknown> {
  return isRecord(operation.responses) ? operation.responses : {};
}

function getErrorSchema(document: Record<string, unknown>, response: unknown): Record<string, unknown> | undefined {
  if (!isRecord(response) || !isRecord(response.content)) {
    return undefined;
  }
  const jsonContent = response.content["application/json"];

  if (!isRecord(jsonContent) || !isRecord(jsonContent.schema)) {
    return undefined;
  }
  const { schema } = jsonContent;
  const reference = schema.$ref;

  if (typeof reference !== "string") {
    return schema;
  }
  const schemaName = reference.replace("#/components/schemas/", "");
  const components = isRecord(document.components) ? document.components : undefined;
  const schemas = components && isRecord(components.schemas) ? components.schemas : undefined;
  const referencedSchema = schemas?.[schemaName];

  return isRecord(referencedSchema) ? referencedSchema : undefined;
}

function hasSharedErrorProperties(schema: Record<string, unknown>): boolean {
  const properties = isRecord(schema.properties) ? schema.properties : schema;

  return SHARED_ERROR_SCHEMA_PROPERTIES.every(property => Object.hasOwn(properties, property));
}

function hasApiKeySecurity(operation: Record<string, unknown>): boolean {
  return Array.isArray(operation.security) && operation.security.some(requirement => isRecord(requirement) && Object.hasOwn(requirement, SWAGGER_API_KEY_SCHEME_NAME));
}

function findSecuritySchemeViolations(document: Record<string, unknown>): string[] {
  const components = isRecord(document.components) ? document.components : undefined;
  const securitySchemes = components && isRecord(components.securitySchemes) ? components.securitySchemes : undefined;
  const securityScheme = securitySchemes?.[SWAGGER_API_KEY_SCHEME_NAME];

  if (isRecord(securityScheme) && securityScheme.type === "apiKey" && securityScheme.in === "header" && securityScheme.name === API_KEY_HEADER) {
    return [];
  }
  return [`Missing or invalid "${SWAGGER_API_KEY_SCHEME_NAME}" API-key security scheme`];
}

function findErrorResponseViolations(document: Record<string, unknown>, operationName: string, responses: Record<string, unknown>, statuses: readonly string[]): string[] {
  const violations: string[] = [];

  for (const status of statuses) {
    const response = responses[status];

    if (response === undefined) {
      violations.push(`Missing ${status} response on ${operationName}`);
    } else {
      const errorSchema = getErrorSchema(document, response);

      if (!errorSchema || !hasSharedErrorProperties(errorSchema)) {
        violations.push(`The ${status} response on ${operationName} does not reference the shared error schema`);
      }
    }
  }
  return violations;
}

function findOperationViolations(document: Record<string, unknown>, operationName: string, operation: Record<string, unknown>): string[] {
  const violations: string[] = [];
  const responses = getResponseEntries(operation);

  if (!hasApiKeySecurity(operation)) {
    violations.push(`Missing API-key security requirement on ${operationName}`);
  }
  violations.push(...findErrorResponseViolations(document, operationName, responses, COMMON_ERROR_STATUSES));
  if (NOT_FOUND_OPERATIONS.has(operationName) && responses["404"] === undefined) {
    violations.push(`Missing 404 response on ${operationName}`);
  }
  if (CONFLICT_OPERATIONS.has(operationName) && responses["409"] === undefined) {
    violations.push(`Missing 409 response on ${operationName}`);
  }
  const presentOptionalStatuses = ["404", "409"].filter(status => responses[status] !== undefined);

  violations.push(...findErrorResponseViolations(document, operationName, responses, presentOptionalStatuses));

  return violations;
}

function findOpenApiContractViolations(document: Record<string, unknown>): string[] {
  const violations = findSecuritySchemeViolations(document);

  for (const [operationName, operation] of getOpenApiPathOperations(document)) {
    violations.push(...findOperationViolations(document, operationName, operation));
  }
  return violations;
}

export { findOpenApiContractViolations };