import { ConfigModule, ConfigService } from "@nestjs/config";
import { Reflector } from "@nestjs/core";
import { Test } from "@nestjs/testing";

import { AppConfigModule } from "@src/infrastructure/api/config/config.module";
import { getAppEnv } from "@src/infrastructure/api/config/helpers/config-module/config-module.helpers";
import { AppConfigService } from "@src/infrastructure/api/config/providers/services/app-config.service";

import type { TestingModule } from "@nestjs/testing";

const originalEnvironmentVariables = vi.hoisted(() => {
  const randomSuffix = globalThis.crypto.randomUUID();
  const testEnvironmentVariables = {
    SERVER_HOST: "0.0.0.0",
    SERVER_PORT: "4242",
    CORS_ORIGIN: "*",
    MONGODB_HOST: "0.0.0.0",
    MONGODB_PORT: "27017",
    MONGODB_DATABASE: "goat-it-test",
    MONGODB_USERNAME: `user-${randomSuffix}`,
    MONGODB_PASSWORD: `secret-${randomSuffix}`,
    FALLBACK_LOCALE: "en",
    API_KEY_HMAC_SECRET: "test_hmac_secret_key_for_api_key_signing_1234",
    ADMIN_API_KEY: "test_admin_api_key_for_testing",
    GAME_API_KEY: "test_game_api_key_for_testing",
  };
  const originalVariables: Record<string, string | undefined> = {};

  for (const [name, value] of Object.entries(testEnvironmentVariables)) {
    originalVariables[name] = process.env[name];
    process.env[name] = value;
  }
  return originalVariables;
});

describe(AppConfigModule, () => {
  let module: TestingModule;

  beforeAll(async() => {
    await ConfigModule.envVariablesLoaded;
  });

  beforeEach(async() => {
    module = await Test.createTestingModule({ imports: [AppConfigModule] }).compile();
  });

  afterEach(async() => {
    await module.close();
  });

  afterAll(() => {
    for (const [name, value] of Object.entries(originalEnvironmentVariables)) {
      if (value === undefined) {
        Reflect.deleteProperty(process.env, name);
      } else {
        process.env[name] = value;
      }
    }
  });

  it("should resolve the app config service when the module graph is compiled.", () => {
    expect(module.get(AppConfigService)).toBeInstanceOf(AppConfigService);
  });

  it("should register the app config service as a provider when the module metadata is read.", () => {
    const reflector = new Reflector();

    expect(reflector.get("providers", AppConfigModule)).toContainEqual(AppConfigService);
  });

  it("should export the app config service when the module metadata is read.", () => {
    const reflector = new Reflector();

    expect(reflector.get("exports", AppConfigModule)).toContainEqual(AppConfigService);
  });

  it("should mark the app config module as global when the module metadata is read.", () => {
    const reflector = new Reflector();

    expect(reflector.get("__module:global__", AppConfigModule)).toBe(true);
  });

  it.each<string>([
    "API_KEY_HMAC_SECRET",
    "ADMIN_API_KEY",
    "GAME_API_KEY",
    "MONGODB_PASSWORD",
  ])("should not expose %s through ConfigService when the app module has booted.", apiSecretKey => {
    const configService = module.get(ConfigService);

    expect(configService.get(apiSecretKey)).toBeUndefined();
  });

  it.each<string>(["API_KEY_HMAC_SECRET", "ADMIN_API_KEY", "GAME_API_KEY", "MONGODB_PASSWORD"])(
    "should not expose %s through the runtime environment when the app module has booted.",
    apiSecretKey => {
      expect(getAppEnv()).not.toHaveProperty(apiSecretKey);
    },
  );

  it("should delete the MongoDB password from the process environment when the app module has booted.", () => {
    expect(process.env.MONGODB_PASSWORD).toBeUndefined();
  });

  it("should keep the admin API-key validator working with the boot secret when the app module has booted.", () => {
    const appConfig = module.get(AppConfigService);

    expect(() => appConfig.authenticationConfig.admin.apiKeyValidator("test_admin_api_key_for_testing")).not.toThrow();
  });
});