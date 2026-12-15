import { randomUUID } from "node:crypto";

import { ConfigService } from "@nestjs/config";
import { Test } from "@nestjs/testing";

import * as configModuleHelpers from "@src/infrastructure/api/config/helpers/config-module/config-module.helpers";
import { AppConfigService } from "@src/infrastructure/api/config/providers/services/app-config.service";

import { createMockedNestConfigService } from "@mocks/infrastructure/api/config/providers/services/nest-config.service.mock";

import { createFakeAuthenticationConfigFromEnv, createFakeCorsConfigFromEnv, createFakeLocalizationConfigFromEnv, createFakeMongoDatabaseConfigFromEnv, createFakeServerConfigFromEnv, createFakeThrottlerConfigFromEnv } from "@faketories/infrastructure/api/config/config.faketory";

import type { MockInstance } from "vitest";
import type { TestingModule } from "@nestjs/testing";
import type { AuthenticationConfigFromEnv, MongoDatabaseConfigFromEnv } from "@src/infrastructure/api/config/types/config.types";

describe(AppConfigService, () => {
  let services: { appConfig: AppConfigService };
  let mocks: {
    services: {
      nestConfig: ReturnType<typeof createMockedNestConfigService>;
    };
    authenticationConfig: AuthenticationConfigFromEnv;
    mongoDatabaseConfig: MongoDatabaseConfigFromEnv;
    spies: {
      getAuthenticationConfig: MockInstance<typeof configModuleHelpers.getAuthenticationConfig>;
      getMongoDatabaseConfig: MockInstance<typeof configModuleHelpers.getMongoDatabaseConfig>;
    };
  };

  beforeEach(async() => {
    const apiKeyHmacSecret = "valid-hmac-secret-of-sufficient-length";
    const adminApiKey = "valid-admin-api-key-of-sufficient-length";
    const gameApiKey = "valid-game-api-key-of-sufficient-length";
    const mongoUsername = `user-${randomUUID()}`;
    const mongoPassword = randomUUID();

    process.env.API_KEY_HMAC_SECRET = apiKeyHmacSecret;
    process.env.ADMIN_API_KEY = adminApiKey;
    process.env.GAME_API_KEY = gameApiKey;
    process.env.MONGODB_PASSWORD = mongoPassword;

    const authenticationConfig = createFakeAuthenticationConfigFromEnv();
    const mongoDatabaseConfig = createFakeMongoDatabaseConfigFromEnv({
      host: "mongo.internal",
      port: 27_020,
      database: "goat-it-cache-test",
      username: mongoUsername,
      password: mongoPassword,
    });

    mocks = {
      services: {
        nestConfig: createMockedNestConfigService({
          SERVER_HOST: "127.0.0.1",
          SERVER_PORT: 8080,
          CORS_ORIGIN: "everywhere",
          SWAGGER_ENABLED: true,
          MONGODB_HOST: "localhost",
          MONGODB_PORT: 27_018,
          MONGODB_DATABASE: "goat-it-test",
          FALLBACK_LOCALE: "en",
          THROTTLER_DEFAULT_TTL_SECONDS: 1,
          THROTTLER_DEFAULT_LIMIT: 20,
          THROTTLER_SUSTAINED_TTL_SECONDS: 60,
          THROTTLER_SUSTAINED_LIMIT: 300,
          API_KEY_HMAC_SECRET: apiKeyHmacSecret,
          ADMIN_API_KEY: adminApiKey,
          GAME_API_KEY: gameApiKey,
        }),
      },
      authenticationConfig,
      mongoDatabaseConfig,
      spies: {
        getAuthenticationConfig: vi.spyOn(configModuleHelpers, "getAuthenticationConfig")
          .mockReturnValue(authenticationConfig),
        getMongoDatabaseConfig: vi.spyOn(configModuleHelpers, "getMongoDatabaseConfig")
          .mockReturnValue(mongoDatabaseConfig),
      },
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AppConfigService,
        {
          provide: ConfigService,
          useValue: mocks.services.nestConfig,
        },
      ],
    }).compile();

    services = { appConfig: module.get<AppConfigService>(AppConfigService) };
  });

  describe("serverConfig", () => {
    it("should return server config from env when called.", () => {
      const expectedServerConfig = createFakeServerConfigFromEnv({
        host: "127.0.0.1",
        port: 8080,
      });

      expect(services.appConfig.serverConfig).toStrictEqual(expectedServerConfig);
    });

    it("should throw error when one of the required env vars is not defined.", () => {
      mocks.services.nestConfig.getOrThrow.mockImplementation(() => {
        throw new Error("SERVER_HOST is not defined");
      });

      expect(() => services.appConfig.serverConfig).toThrow("SERVER_HOST is not defined");
    });
  });

  describe("serverBaseUrl", () => {
    it("should return server base url when called.", () => {
      expect(services.appConfig.serverBaseUrl).toBe("http://127.0.0.1:8080");
    });

    it.each<{ test: string; host: string; expectedUrl: string }>([
      {
        test: "should return server base url with https when host includes https scheme.",
        host: "https://0.0.0.0",
        expectedUrl: "https://0.0.0.0:8080",
      },
      {
        test: "should return server base url with http when host includes http scheme.",
        host: "http://127.0.0.0",
        expectedUrl: "http://127.0.0.0:8080",
      },
    ])("$test", ({ host, expectedUrl }) => {
      mocks.services.nestConfig.getOrThrow.mockReturnValueOnce(host);
      mocks.services.nestConfig.getOrThrow.mockReturnValueOnce("8080");

      expect(services.appConfig.serverBaseUrl).toBe(expectedUrl);
    });
  });

  describe("corsConfig", () => {
    it("should return cors config from env when called.", () => {
      const expectedCorsConfig = createFakeCorsConfigFromEnv({
        origin: "everywhere",
      });

      expect(services.appConfig.corsConfig).toStrictEqual(expectedCorsConfig);
    });

    it("should throw error when one of the required env vars is not defined.", () => {
      mocks.services.nestConfig.getOrThrow.mockImplementation(() => {
        throw new Error("CORS_ORIGIN is not defined");
      });

      expect(() => services.appConfig.corsConfig).toThrow("CORS_ORIGIN is not defined");
    });
  });

  describe("isSwaggerEnabled", () => {
    it("should return the swagger flag from env when called.", () => {
      expect(services.appConfig.isSwaggerEnabled).toBe(true);
    });

    it("should throw error when the swagger flag is not defined.", () => {
      mocks.services.nestConfig.getOrThrow.mockImplementation(() => {
        throw new Error("SWAGGER_ENABLED is not defined");
      });

      expect(() => services.appConfig.isSwaggerEnabled).toThrow("SWAGGER_ENABLED is not defined");
    });
  });

  describe("mongoDbConfig", () => {
    it("should return the mongo database config cached from the validated environment when called.", () => {
      expect(services.appConfig.mongoDbConfig).toStrictEqual(mocks.mongoDatabaseConfig);
    });

    it("should read the mongo database config from the validated environment cache when created.", () => {
      expect(mocks.spies.getMongoDatabaseConfig).toHaveBeenCalledExactlyOnceWith();
    });
  });

  describe("localizationConfig", () => {
    it("should return localization config from env when called.", () => {
      const localizationConfig = createFakeLocalizationConfigFromEnv({
        fallbackLocale: "en",
      });

      expect(services.appConfig.localizationConfig).toStrictEqual(localizationConfig);
    });

    it("should throw error when one of the required env vars is not defined.", () => {
      mocks.services.nestConfig.getOrThrow.mockImplementation(() => {
        throw new Error("FALLBACK_LOCALE is not defined");
      });

      expect(() => services.appConfig.localizationConfig).toThrow("FALLBACK_LOCALE is not defined");
    });
  });

  describe("throttlerConfig", () => {
    it("should return throttler config from env when called.", () => {
      const expectedThrottlerConfig = createFakeThrottlerConfigFromEnv({
        default: { ttlSeconds: 1, limit: 20 },
        sustained: { ttlSeconds: 60, limit: 300 },
      });

      expect(services.appConfig.throttlerConfig).toStrictEqual(expectedThrottlerConfig);
    });

    it("should throw error when one of the required env vars is not defined.", () => {
      mocks.services.nestConfig.getOrThrow.mockImplementation(() => {
        throw new Error("THROTTLER_DEFAULT_TTL_SECONDS is not defined");
      });

      expect(() => services.appConfig.throttlerConfig).toThrow("THROTTLER_DEFAULT_TTL_SECONDS is not defined");
    });
  });

  describe("authenticationConfig", () => {
    it("should return the authentication config cached from the validated environment when called.", () => {
      expect(services.appConfig.authenticationConfig).toStrictEqual(mocks.authenticationConfig);
    });
  });

  it.each<string>(["API_KEY_HMAC_SECRET", "ADMIN_API_KEY", "GAME_API_KEY", "MONGODB_PASSWORD"])("should not read %s from ConfigService when created.", envKey => {
    expect(mocks.services.nestConfig.getOrThrow).not.toHaveBeenCalledWith(envKey);
  });

  // Acceptable as private method is accessed via bracket notation for symbol-based describe (U3/HP2).
  // oxlint-disable-next-line typescript/dot-notation
  describe(AppConfigService["removeSensitiveEnvVariables"], () => {
    it.each<{ test: string; envVarName: string }>([
      {
        test: "should delete api key hmac secret when the service is created.",
        envVarName: "API_KEY_HMAC_SECRET",
      },
      {
        test: "should delete admin api key when the service is created.",
        envVarName: "ADMIN_API_KEY",
      },
      {
        test: "should delete game api key when the service is created.",
        envVarName: "GAME_API_KEY",
      },
      {
        test: "should delete the MongoDB password when the service is created.",
        envVarName: "MONGODB_PASSWORD",
      },
    ])("$test", ({ envVarName }) => {
      expect(process.env[envVarName]).toBeUndefined();
    });
  });
});