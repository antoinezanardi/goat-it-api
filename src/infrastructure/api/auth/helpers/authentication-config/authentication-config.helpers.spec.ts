import * as authHelpers from "@src/infrastructure/api/auth/helpers/auth/auth.helpers";
import { InvalidApiKeyError } from "@src/infrastructure/api/auth/errors/auth.errors";
import { createAuthenticationConfigFromEnv } from "@src/infrastructure/api/auth/helpers/authentication-config/authentication-config.helpers";

import { createFakeAppEnv } from "@faketories/infrastructure/api/config/env.faketory";

describe(createAuthenticationConfigFromEnv, () => {
  it("should hash the admin API key with the HMAC secret when called.", () => {
    const appEnv = createFakeAppEnv();
    const hashApiKeySpy = vi.spyOn(authHelpers, "hashApiKey").mockReturnValue("hashed-api-key");

    createAuthenticationConfigFromEnv(appEnv);

    expect(hashApiKeySpy).toHaveBeenNthCalledWith(1, appEnv.ADMIN_API_KEY, appEnv.API_KEY_HMAC_SECRET);
  });

  it("should hash the game API key with the HMAC secret when called.", () => {
    const appEnv = createFakeAppEnv();
    const hashApiKeySpy = vi.spyOn(authHelpers, "hashApiKey").mockReturnValue("hashed-api-key");

    createAuthenticationConfigFromEnv(appEnv);

    expect(hashApiKeySpy).toHaveBeenNthCalledWith(2, appEnv.GAME_API_KEY, appEnv.API_KEY_HMAC_SECRET);
  });

  it("should build the admin validator from the admin digest and the HMAC secret when called.", () => {
    const appEnv = createFakeAppEnv();
    vi.spyOn(authHelpers, "hashApiKey").mockReturnValueOnce("hashed-admin-api-key").mockReturnValueOnce("hashed-game-api-key");
    const createApiKeyValidatorSpy = vi.spyOn(authHelpers, "createApiKeyValidator").mockReturnValue(vi.fn());

    createAuthenticationConfigFromEnv(appEnv);

    expect(createApiKeyValidatorSpy).toHaveBeenNthCalledWith(1, "hashed-admin-api-key", appEnv.API_KEY_HMAC_SECRET);
  });

  it("should build the game validator from the game digest and the HMAC secret when called.", () => {
    const appEnv = createFakeAppEnv();
    vi.spyOn(authHelpers, "hashApiKey").mockReturnValueOnce("hashed-admin-api-key").mockReturnValueOnce("hashed-game-api-key");
    const createApiKeyValidatorSpy = vi.spyOn(authHelpers, "createApiKeyValidator").mockReturnValue(vi.fn());

    createAuthenticationConfigFromEnv(appEnv);

    expect(createApiKeyValidatorSpy).toHaveBeenNthCalledWith(2, "hashed-game-api-key", appEnv.API_KEY_HMAC_SECRET);
  });

  it("should build an admin validator that accepts the admin API key when called.", () => {
    const appEnv = createFakeAppEnv();
    const authenticationConfig = createAuthenticationConfigFromEnv(appEnv);

    expect(() => authenticationConfig.admin.apiKeyValidator(appEnv.ADMIN_API_KEY)).not.toThrow();
  });

  it("should build an admin validator that rejects the game API key when called.", () => {
    const appEnv = createFakeAppEnv();
    const authenticationConfig = createAuthenticationConfigFromEnv(appEnv);

    expect(() => authenticationConfig.admin.apiKeyValidator(appEnv.GAME_API_KEY)).toThrow(InvalidApiKeyError);
  });

  it("should build a game validator that accepts the game API key when called.", () => {
    const appEnv = createFakeAppEnv();
    const authenticationConfig = createAuthenticationConfigFromEnv(appEnv);

    expect(() => authenticationConfig.game.apiKeyValidator(appEnv.GAME_API_KEY)).not.toThrow();
  });

  it("should build a game validator that rejects the admin API key when called.", () => {
    const appEnv = createFakeAppEnv();
    const authenticationConfig = createAuthenticationConfigFromEnv(appEnv);

    expect(() => authenticationConfig.game.apiKeyValidator(appEnv.ADMIN_API_KEY)).toThrow(InvalidApiKeyError);
  });
});