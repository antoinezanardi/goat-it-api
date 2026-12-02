import { Given } from "@cucumber/cucumber";

import { FASTIFY_DEFAULT_MAX_PARAM_LENGTH } from "@acceptance-support/constants/acceptance.constants";

import type { GoatItWorld } from "@acceptance-support/types/world.types";

Given(/^the client retrieves an unknown application route$/u, async function(this: GoatItWorld): Promise<void> {
  await this.fetchAndStoreResponse("/unknown-route");
});

Given(/^the client retrieves a question with an overlong identifier$/u, async function(this: GoatItWorld): Promise<void> {
  await this.fetchAndStoreResponse(`/questions/${"a".repeat(FASTIFY_DEFAULT_MAX_PARAM_LENGTH + 1)}`);
});

Given(/^the client retrieves the application metadata with an invalid locale$/u, async function(this: GoatItWorld): Promise<void> {
  await this.fetchAndStoreResponse("/", { headers: { "Accept-Language": "invalid-locale" } });
});