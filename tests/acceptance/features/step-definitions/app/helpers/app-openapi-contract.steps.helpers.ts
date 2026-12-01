import { API_KEY_HEADER } from "@src/infrastructure/api/auth/constants/auth.constants";
import { SWAGGER_API_KEY_SCHEME_NAME } from "@src/infrastructure/api/server/swagger/constants/swagger.constants";

import { isRecord } from "@test-helpers/object/object.helpers";

import {
  COMMON_ERROR_STATUSES,
  CONFLICT_OPERATIONS,
  GUARDED_PATH_PREFIXES,
  HTTP_METHODS,
  NOT_FOUND_OPERATIONS,
  SHARED_ERROR_SCHEMA_PROPERTIES,
} from "@acceptance-features/step-definitions/app/constants/app-openapi-contract.constants";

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

function getSecurityScheme(document: Record<string, unknown>): Record<string, unknown> | undefined {
  const components = isRecord(document.components) ? document.components : undefined;
  const securitySchemes = components && isRecord(components.securitySchemes) ? components.securitySchemes : undefined;
  const securityScheme = securitySchemes?.[SWAGGER_API_KEY_SCHEME_NAME];

  return isRecord(securityScheme) ? securityScheme : undefined;
}

function isApiKeyHeaderScheme(securityScheme: Record<string, unknown>): boolean {
  return securityScheme.type === "apiKey" && securityScheme.in === "header" && securityScheme.name === API_KEY_HEADER;
}

function findSecuritySchemeViolations(document: Record<string, unknown>): string[] {
  const violations: string[] = [];
  const securityScheme = getSecurityScheme(document);

  if (!securityScheme || !isApiKeyHeaderScheme(securityScheme)) {
    violations.push(`Missing or invalid "${SWAGGER_API_KEY_SCHEME_NAME}" API-key security scheme`);
  }
  violations.push(...getOpenApiPathOperations(document)
    .filter(([, operation]) => !hasApiKeySecurity(operation))
    .map(([operationName]) => `Missing API-key security requirement on ${operationName}`));

  return violations;
}

function findStatusResponseViolations(
  document: Record<string, unknown>,
  operationName: string,
  responses: Record<string, unknown>,
  statuses: readonly string[],
): string[] {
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

function findCommonErrorResponseViolations(document: Record<string, unknown>): string[] {
  const violations: string[] = [];

  for (const [operationName, operation] of getOpenApiPathOperations(document)) {
    violations.push(...findStatusResponseViolations(document, operationName, getResponseEntries(operation), COMMON_ERROR_STATUSES));
  }
  return violations;
}

function findRequiredStatusResponseViolations(
  document: Record<string, unknown>,
  status: string,
  requiredOperations: ReadonlySet<string>,
): string[] {
  const operations = getOpenApiPathOperations(document);
  const presentOperationNames = new Set(operations.map(([operationName]) => operationName));
  const violations = [...requiredOperations]
    .filter(operationName => !presentOperationNames.has(operationName))
    .map(operationName => `Missing operation ${operationName}`);

  for (const [operationName, operation] of operations) {
    const response = getResponseEntries(operation)[status];

    if (response !== undefined) {
      const errorSchema = getErrorSchema(document, response);

      if (!errorSchema || !hasSharedErrorProperties(errorSchema)) {
        violations.push(`The ${status} response on ${operationName} does not reference the shared error schema`);
      }
    } else if (requiredOperations.has(operationName)) {
      violations.push(`Missing ${status} response on ${operationName}`);
    }
  }
  return violations;
}

function findNotFoundResponseViolations(document: Record<string, unknown>): string[] {
  return findRequiredStatusResponseViolations(document, "404", NOT_FOUND_OPERATIONS);
}

function findConflictResponseViolations(document: Record<string, unknown>): string[] {
  return findRequiredStatusResponseViolations(document, "409", CONFLICT_OPERATIONS);
}

export {
  findCommonErrorResponseViolations,
  findConflictResponseViolations,
  findNotFoundResponseViolations,
  findSecuritySchemeViolations,
};