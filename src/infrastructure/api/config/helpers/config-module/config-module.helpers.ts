import { ConfigModule } from "@nestjs/config";
import { omit } from "radashi";

import { createAuthenticationConfigFromEnv } from "@src/infrastructure/api/auth/helpers/authentication-config/authentication-config.helpers";
import { getEnvFileOptions, validateEnv } from "@src/infrastructure/api/config/helpers/env/env.helpers";

import type { AuthenticationConfigFromEnv } from "@src/infrastructure/api/config/types/config.types";
import type { RuntimeAppEnv } from "@src/infrastructure/api/config/types/env.types";

type AppEnvStore = {
  validate: (config: Record<string, unknown>) => RuntimeAppEnv;
  getAppEnv: () => RuntimeAppEnv;
  getAuthenticationConfig: () => AuthenticationConfigFromEnv;
};

/**
 * Creates an environment store that keeps the first validated configuration, derives the API-key validators, and exposes only the runtime environment.
 *
 * `ConfigModule.forRoot()` writes the validator output back into `process.env`, so a boolean becomes the string `"false"`;
 * the store lets startup read the validated value instead of re-validating that mutated environment. The three API secrets are
 * removed from the exposed environment when the validators are derived, and only the HMAC secret survives inside their closures.
 */
function createAppEnvStore(): AppEnvStore {
  const store: { appEnv?: RuntimeAppEnv; authenticationConfig?: AuthenticationConfigFromEnv } = {};

  function validateAndStoreAppEnv(config: Record<string, unknown>): RuntimeAppEnv {
    const appEnv = validateEnv(config);
    store.authenticationConfig = createAuthenticationConfigFromEnv(appEnv);
    store.appEnv = omit(appEnv, ["API_KEY_HMAC_SECRET", "ADMIN_API_KEY", "GAME_API_KEY"] as const);

    return store.appEnv;
  }

  function getAppEnv(): RuntimeAppEnv {
    if (store.appEnv === undefined) {
      throw new Error("The application environment is not loaded yet");
    }
    return store.appEnv;
  }

  function getAuthenticationConfig(): AuthenticationConfigFromEnv {
    if (store.authenticationConfig === undefined) {
      throw new Error("The application environment is not loaded yet");
    }
    return store.authenticationConfig;
  }
  return {
    validate: validateAndStoreAppEnv,
    getAppEnv,
    getAuthenticationConfig,
  };
}

const APP_ENV_STORE = createAppEnvStore();

const APP_CONFIG_MODULE_READY = ConfigModule.forRoot({
  isGlobal: true,
  validate: APP_ENV_STORE.validate,
  ...getEnvFileOptions(),
});

/**
 * Returns the runtime environment validated by `APP_CONFIG_MODULE_READY`, without the three API secrets.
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

export {
  APP_CONFIG_MODULE_READY,
  createAppEnvStore,
  getAppEnv,
  getAuthenticationConfig,
};