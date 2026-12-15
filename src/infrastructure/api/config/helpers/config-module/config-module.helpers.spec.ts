import { randomUUID } from "node:crypto";

import { ConfigModule } from "@nestjs/config";

import { APP_CONFIG_MODULE_READY, createAppEnvStore, getAppEnv, getAuthenticationConfig, getMongoDatabaseConfig } from "@src/infrastructure/api/config/helpers/config-module/config-module.helpers";

import { createFakeAppEnv } from "@faketories/infrastructure/api/config/env.faketory";

describe(createAppEnvStore, () => {
  it("should throw when the environment has not been validated yet.", () => {
    const store = createAppEnvStore();

    expect(() => store.getAppEnv()).toThrow(new Error("The application environment is not loaded yet"));
  });

  it("should throw when the authentication config is requested before the environment has been validated.", () => {
    const store = createAppEnvStore();

    expect(() => store.getAuthenticationConfig()).toThrow(new Error("The application environment is not loaded yet"));
  });

  it("should throw when the mongo database config is requested before the environment has been validated.", () => {
    const store = createAppEnvStore();

    expect(() => store.getMongoDatabaseConfig()).toThrow(new Error("The application environment is not loaded yet"));
  });

  it("should return the validated environment without the API secrets and MongoDB password when it has been validated.", () => {
    const store = createAppEnvStore();
    const runtimeAppEnv = store.validate({
      ...createFakeAppEnv({
        SERVER_HOST: "0.0.0.0",
        CORS_ORIGIN: "*",
        TRUST_PROXY: "127.0.0.1",
        MONGODB_HOST: "0.0.0.0",
        MONGODB_DATABASE: "goat-it-test",
        MONGODB_USERNAME: `user-${randomUUID()}`,
        MONGODB_PASSWORD: randomUUID(),
      }),
      SENTRY_DISABLED: "false",
      SWAGGER_ENABLED: "true",
    });

    expect(store.getAppEnv()).toStrictEqual(runtimeAppEnv);
  });

  it.each<string>([
    "API_KEY_HMAC_SECRET",
    "ADMIN_API_KEY",
    "GAME_API_KEY",
    "MONGODB_PASSWORD",
  ])("should not expose %s in the runtime environment when it has been validated.", apiSecretKey => {
    const store = createAppEnvStore();
    store.validate({
      ...createFakeAppEnv({
        SERVER_HOST: "0.0.0.0",
        CORS_ORIGIN: "*",
        TRUST_PROXY: "127.0.0.1",
        MONGODB_HOST: "0.0.0.0",
        MONGODB_DATABASE: "goat-it-test",
        MONGODB_USERNAME: `user-${randomUUID()}`,
        MONGODB_PASSWORD: randomUUID(),
      }),
      SENTRY_DISABLED: "false",
      SWAGGER_ENABLED: "true",
    });

    expect(store.getAppEnv()).not.toHaveProperty(apiSecretKey);
  });

  it("should derive the authentication config when the environment is validated.", () => {
    const store = createAppEnvStore();
    store.validate({
      ...createFakeAppEnv({
        SERVER_HOST: "0.0.0.0",
        CORS_ORIGIN: "*",
        TRUST_PROXY: "127.0.0.1",
        MONGODB_HOST: "0.0.0.0",
        MONGODB_DATABASE: "goat-it-test",
      }),
      SENTRY_DISABLED: "false",
      SWAGGER_ENABLED: "true",
    });

    expect(store.getAuthenticationConfig()).toStrictEqual({
      admin: {
        apiKeyValidator: expect.any(Function) as (receivedApiKey: unknown) => void,
      },
      game: {
        apiKeyValidator: expect.any(Function) as (receivedApiKey: unknown) => void,
      },
    });
  });

  it("should derive the mongo database config when the environment is validated.", () => {
    const store = createAppEnvStore();
    const mongodbUsername = `user-${randomUUID()}`;
    const mongodbPassword = randomUUID();
    store.validate({
      ...createFakeAppEnv({
        SERVER_HOST: "0.0.0.0",
        CORS_ORIGIN: "*",
        TRUST_PROXY: "127.0.0.1",
        MONGODB_HOST: "0.0.0.0",
        MONGODB_PORT: 27_018,
        MONGODB_DATABASE: "goat-it-test",
        MONGODB_USERNAME: mongodbUsername,
        MONGODB_PASSWORD: mongodbPassword,
      }),
      SENTRY_DISABLED: "false",
      SWAGGER_ENABLED: "true",
    });

    expect(store.getMongoDatabaseConfig()).toStrictEqual({
      host: "0.0.0.0",
      port: 27_018,
      database: "goat-it-test",
      username: mongodbUsername,
      password: mongodbPassword,
    });
  });

  it("should keep the validated proxy trust when the raw environment would serialize it as a string.", () => {
    const store = createAppEnvStore();
    store.validate({
      ...createFakeAppEnv({
        SERVER_HOST: "0.0.0.0",
        CORS_ORIGIN: "*",
        TRUST_PROXY: "",
        MONGODB_HOST: "0.0.0.0",
        MONGODB_DATABASE: "goat-it-test",
      }),
      SENTRY_DISABLED: "false",
      SWAGGER_ENABLED: "true",
    });

    expect(store.getAppEnv().TRUST_PROXY).toBe(false);
  });
});

describe("APP_CONFIG_MODULE_READY promise", () => {
  it("should resolve to the global config module when the module is loaded.", async() => {
    const dynamicModule = await APP_CONFIG_MODULE_READY;

    expect(dynamicModule).toStrictEqual(expect.objectContaining({
      global: true,
      module: ConfigModule,
    }));
  });

  it("should expose the validated environment when the config module is ready.", async() => {
    await APP_CONFIG_MODULE_READY;

    expect(getAppEnv().SERVER_PORT).toBe(4242);
  });

  it.each<string>(["API_KEY_HMAC_SECRET", "ADMIN_API_KEY", "GAME_API_KEY", "MONGODB_PASSWORD"])(
    "should not expose %s through the runtime environment when the config module is ready.",
    apiSecretKey => {
      expect(getAppEnv()).not.toHaveProperty(apiSecretKey);
    },
  );

  it("should expose the derived authentication config when the config module is ready.", async() => {
    await APP_CONFIG_MODULE_READY;

    expect(getAuthenticationConfig()).toStrictEqual({
      admin: {
        apiKeyValidator: expect.any(Function) as (receivedApiKey: unknown) => void,
      },
      game: {
        apiKeyValidator: expect.any(Function) as (receivedApiKey: unknown) => void,
      },
    });
  });

  it("should expose the derived mongo database config when the config module is ready.", async() => {
    await APP_CONFIG_MODULE_READY;
    const appEnv = getAppEnv();

    expect(getMongoDatabaseConfig()).toStrictEqual({
      host: appEnv.MONGODB_HOST,
      port: appEnv.MONGODB_PORT,
      database: appEnv.MONGODB_DATABASE,
      username: appEnv.MONGODB_USERNAME,
      password: expect.any(String) as string,
    });
  });
});