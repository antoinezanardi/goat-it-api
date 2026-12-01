import { Then } from "@cucumber/cucumber";
import { expect } from "expect";

import { UPDATE_OPENAPI_BASELINE_ENABLED_VALUE } from "@acceptance-features/step-definitions/app/constants/app-openapi-contract.constants";
import { findOpenApiContractViolations } from "@acceptance-features/step-definitions/app/helpers/app-openapi-contract.steps.helpers";

import { normalizeOpenApiDocument, OPENAPI_DOCUMENT_SCHEMA, readOpenApiBaseline, writeOpenApiBaseline } from "@acceptance-support/helpers/openapi-baseline.helpers";

import type { GoatItWorld } from "@acceptance-support/types/world.types";

Then(/^the application reference docs JSON should match the committed OpenAPI baseline$/u, async function(this: GoatItWorld): Promise<void> {
  const document = this.expectLastResponseJson(OPENAPI_DOCUMENT_SCHEMA);
  const normalizedDocument = normalizeOpenApiDocument(document);

  if (process.env.UPDATE_OPENAPI_BASELINE === UPDATE_OPENAPI_BASELINE_ENABLED_VALUE) {
    await writeOpenApiBaseline(normalizedDocument);
  }
  expect(normalizedDocument).toStrictEqual(await readOpenApiBaseline());
});

Then(/^the application reference docs JSON should document the API-key security scheme and the shared error responses$/u, function(this: GoatItWorld): void {
  const document = this.expectLastResponseJson(OPENAPI_DOCUMENT_SCHEMA);
  const violations = findOpenApiContractViolations(document);

  expect(violations).toStrictEqual([]);
});