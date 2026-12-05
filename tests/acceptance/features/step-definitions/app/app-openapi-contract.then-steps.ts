import { Then } from "@cucumber/cucumber";
import { expect } from "expect";

import { UPDATE_OPENAPI_BASELINE_ENABLED_VALUE } from "@acceptance-features/step-definitions/app/constants/app-openapi-contract.constants";
import {
  findCommonErrorResponseViolations,
  findConflictResponseViolations,
  findNotFoundResponseViolations,
  findSecuritySchemeViolations,
} from "@acceptance-features/step-definitions/app/helpers/app-openapi-contract.steps.helpers";

import { OPENAPI_DOCUMENT_SCHEMA } from "@acceptance-support/constants/openapi.constants";
import { normalizeOpenApiDocument, readOpenApiBaseline, writeOpenApiBaseline } from "@acceptance-support/helpers/openapi-baseline.helpers";

import type { GoatItWorld } from "@acceptance-support/types/world.types";

Then(/^the application reference docs JSON should match the committed OpenAPI baseline$/u, async function(this: GoatItWorld): Promise<void> {
  const document = this.expectLastResponseJson(OPENAPI_DOCUMENT_SCHEMA);
  const normalizedDocument = normalizeOpenApiDocument(document);

  if (process.env.UPDATE_OPENAPI_BASELINE === UPDATE_OPENAPI_BASELINE_ENABLED_VALUE) {
    await writeOpenApiBaseline(normalizedDocument);
  }
  expect(normalizedDocument).toStrictEqual(await readOpenApiBaseline());
});

Then(/^the application reference docs JSON should declare the API-key security scheme$/u, function(this: GoatItWorld): void {
  const document = this.expectLastResponseJson(OPENAPI_DOCUMENT_SCHEMA);

  expect(findSecuritySchemeViolations(document)).toStrictEqual([]);
});

Then(/^the application reference docs JSON should document the common error responses on every guarded operation$/u, function(this: GoatItWorld): void {
  const document = this.expectLastResponseJson(OPENAPI_DOCUMENT_SCHEMA);

  expect(findCommonErrorResponseViolations(document)).toStrictEqual([]);
});

Then(/^the application reference docs JSON should document the not-found responses on every resource-resolving operation$/u, function(this: GoatItWorld): void {
  const document = this.expectLastResponseJson(OPENAPI_DOCUMENT_SCHEMA);

  expect(findNotFoundResponseViolations(document)).toStrictEqual([]);
});

Then(/^the application reference docs JSON should document the conflict responses on conflict-capable operations$/u, function(this: GoatItWorld): void {
  const document = this.expectLastResponseJson(OPENAPI_DOCUMENT_SCHEMA);

  expect(findConflictResponseViolations(document)).toStrictEqual([]);
});