import { createApiKeyValidator, hashApiKey } from "@src/infrastructure/api/auth/helpers/auth/auth.helpers";

import type { AuthenticationConfigFromEnv } from "@src/infrastructure/api/config/types/config.types";
import type { AppEnv } from "@src/infrastructure/api/config/types/env.types";

/**
 * Builds the admin and game API-key validators from the validated environment, hashing each key with the HMAC secret.
 *
 * The plaintext admin and game keys are not retained beyond this call; the returned validators close over the HMAC secret.
 */
function createAuthenticationConfigFromEnv(appEnv: AppEnv): AuthenticationConfigFromEnv {
  const { API_KEY_HMAC_SECRET: hmacSecret, ADMIN_API_KEY: adminApiKey, GAME_API_KEY: gameApiKey } = appEnv;
  const hashedAdminApiKey = hashApiKey(adminApiKey, hmacSecret);
  const hashedGameApiKey = hashApiKey(gameApiKey, hmacSecret);

  return {
    admin: {
      apiKeyValidator: createApiKeyValidator(hashedAdminApiKey, hmacSecret),
    },
    game: {
      apiKeyValidator: createApiKeyValidator(hashedGameApiKey, hmacSecret),
    },
  };
}

export { createAuthenticationConfigFromEnv };