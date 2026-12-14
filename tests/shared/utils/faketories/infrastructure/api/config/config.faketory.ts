import { vi } from "vitest";

import { createFakeAppEnv } from "@faketories/infrastructure/api/config/env.faketory";

import type { AuthenticationConfigFromEnv, CorsConfigFromEnv, LocalizationConfigFromEnv, MongoDatabaseConfigFromEnv, ServerConfigFromEnv, ThrottlerConfigFromEnv } from "@src/infrastructure/api/config/types/config.types";

function createFakeServerConfigFromEnv(serverConfig: Partial<ServerConfigFromEnv> = {}): ServerConfigFromEnv {
  const fakeAppEnv = createFakeAppEnv();

  return {
    host: fakeAppEnv.SERVER_HOST,
    port: fakeAppEnv.SERVER_PORT,
    ...serverConfig,
  };
}

function createFakeCorsConfigFromEnv(corsConfig: Partial<CorsConfigFromEnv> = {}): CorsConfigFromEnv {
  const fakeAppEnv = createFakeAppEnv();

  return {
    origin: fakeAppEnv.CORS_ORIGIN,
    ...corsConfig,
  };
}

function createFakeMongoDatabaseConfigFromEnv(mongoDatabaseConfig: Partial<MongoDatabaseConfigFromEnv> = {}): MongoDatabaseConfigFromEnv {
  const fakeAppEnv = createFakeAppEnv();

  return {
    host: fakeAppEnv.MONGODB_HOST,
    port: fakeAppEnv.MONGODB_PORT,
    database: fakeAppEnv.MONGODB_DATABASE,
    username: fakeAppEnv.MONGODB_USERNAME,
    password: fakeAppEnv.MONGODB_PASSWORD,
    ...mongoDatabaseConfig,
  };
}

function createFakeLocalizationConfigFromEnv(localizationConfig: Partial<LocalizationConfigFromEnv> = {}): LocalizationConfigFromEnv {
  const fakeAppEnv = createFakeAppEnv();

  return {
    fallbackLocale: fakeAppEnv.FALLBACK_LOCALE,
    ...localizationConfig,
  };
}

function createFakeThrottlerConfigFromEnv(throttlerConfig: Partial<ThrottlerConfigFromEnv> = {}): ThrottlerConfigFromEnv {
  const fakeAppEnv = createFakeAppEnv();

  return {
    default: {
      ttlSeconds: fakeAppEnv.THROTTLER_DEFAULT_TTL_SECONDS,
      limit: fakeAppEnv.THROTTLER_DEFAULT_LIMIT,
    },
    sustained: {
      ttlSeconds: fakeAppEnv.THROTTLER_SUSTAINED_TTL_SECONDS,
      limit: fakeAppEnv.THROTTLER_SUSTAINED_LIMIT,
    },
    ...throttlerConfig,
  };
}

function createFakeAuthenticationConfigFromEnv(authenticationConfig: Partial<AuthenticationConfigFromEnv> = {}): AuthenticationConfigFromEnv {
  return {
    admin: {
      apiKeyValidator: vi.fn<(receivedApiKey: unknown) => void>(),
    },
    game: {
      apiKeyValidator: vi.fn<(receivedApiKey: unknown) => void>(),
    },
    ...authenticationConfig,
  };
}

export {
  createFakeServerConfigFromEnv,
  createFakeCorsConfigFromEnv,
  createFakeMongoDatabaseConfigFromEnv,
  createFakeLocalizationConfigFromEnv,
  createFakeThrottlerConfigFromEnv,
  createFakeAuthenticationConfigFromEnv,
};