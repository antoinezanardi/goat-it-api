import { ConfigModule } from "@nestjs/config";
import { omit } from "radashi";

import { createAuthenticationConfigFromEnv } from "@src/infrastructure/api/auth/helpers/authentication-config/authentication-config.helpers";
import { getEnvFileOptions, validateEnv } from "@src/infrastructure/api/config/helpers/env/env.helpers";

import type { AuthenticationConfigFromEnv, MongoDatabaseConfigFromEnv } from "@src/infrastructure/api/config/types/config.types";
import type { AppEnv, RuntimeAppEnv } from "@src/infrastructure/api/config/types/env.types";

type AppEnvStore = {
  validate: (config: Record<string, unknown>) => RuntimeAppEnv;
  getAppEnv: () => RuntimeAppEnv;
  getAuthenticationConfig: () => AuthenticationConfigFromEnv;
  getMongoDatabaseConfig: () => MongoDatabaseConfigFromEnv;
};

/**
 * Creates an environment store that keeps the first validated configuration, derives the API-key validators and MongoDB connection settings, and exposes only the runtime environment.
 *
 * `ConfigModule.forRoot()` writes the validator output back into `process.env`, so a boolean becomes the string `"false"`;
 * the store lets startup read the validated value instead of re-validating that mutated environment. The three API secrets and
 * the MongoDB password are removed from the exposed environment when the validators are derived, and only the HMAC secret survives inside their closures.
 */
function createAppEnvStore(): AppEnvStore {
  const store: { appEnv?: RuntimeAppEnv; authenticationConfig?: AuthenticationConfigFromEnv; mongoDatabaseConfig?: MongoDatabaseConfigFromEnv } = {};

  function validateAndStoreAppEnv(config: Record<string, unknown>): RuntimeAppEnv {
    const appEnv = validateEnv(config);
    store.authenticationConfig = createAuthenticationConfigFromEnv(appEnv);
    store.mongoDatabaseConfig = createMongoDatabaseConfigFromEnv(appEnv);
    store.appEnv = omit(appEnv, ["API_KEY_HMAC_SECRET", "ADMIN_API_KEY", "GAME_API_KEY", "MONGODB_PASSWORD"] as const);

    return store.appEnv;
  }

  function getAppEnv(): RuntimeAppEnv {
    return getStoredValue(store.appEnv);
  }

  function getAuthenticationConfig(): AuthenticationConfigFromEnv {
    return getStoredValue(store.authenticationConfig);
  }

  function getMongoDatabaseConfig(): MongoDatabaseConfigFromEnv {
    return getStoredValue(store.mongoDatabaseConfig);
  }
  return {
    validate: validateAndStoreAppEnv,
    getAppEnv,
    getAuthenticationConfig,
    getMongoDatabaseConfig,
  };
}

function getStoredValue<T>(storedValue: T | undefined): T {
  if (storedValue === undefined) {
    throw new Error("The application environment is not loaded yet");
  }
  return storedValue;
}

function createMongoDatabaseConfigFromEnv(appEnv: AppEnv): MongoDatabaseConfigFromEnv {
  return {
    host: appEnv.MONGODB_HOST,
    port: appEnv.MONGODB_PORT,
    database: appEnv.MONGODB_DATABASE,
    username: appEnv.MONGODB_USERNAME,
    password: appEnv.MONGODB_PASSWORD,
  };
}

const APP_ENV_STORE = createAppEnvStore();

const APP_CONFIG_MODULE_READY = ConfigModule.forRoot({
  isGlobal: true,
  validate: APP_ENV_STORE.validate,
  ...getEnvFileOptions(),
});

/**
 * Returns the runtime environment validated by `APP_CONFIG_MODULE_READY`, without the three API secrets or the MongoDB password.
 *
 * @throws `Error` when the configuration module has not validated the environment yet.
 */
function getAppEnv(): RuntimeAppEnv {
  return APP_ENV_STORE.getAppEnv();
}

/**
 * Returns the API-key validators derived from the validated environment.
 *
 * @throws `Error` when the configuration module has not validated the environment yet.
 */
function getAuthenticationConfig(): AuthenticationConfigFromEnv {
  return APP_ENV_STORE.getAuthenticationConfig();
}

/**
 * Returns the MongoDB connection settings derived from the validated environment.
 *
 * @throws `Error` when the configuration module has not validated the environment yet.
 */
function getMongoDatabaseConfig(): MongoDatabaseConfigFromEnv {
  return APP_ENV_STORE.getMongoDatabaseConfig();
}

export {
  APP_CONFIG_MODULE_READY,
  createAppEnvStore,
  getAppEnv,
  getAuthenticationConfig,
  getMongoDatabaseConfig,
};