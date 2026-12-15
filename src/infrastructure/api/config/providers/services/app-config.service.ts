import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { getAuthenticationConfig, getMongoDatabaseConfig } from "@src/infrastructure/api/config/helpers/config-module/config-module.helpers";

import type { AuthenticationConfigFromEnv, CorsConfigFromEnv, LocalizationConfigFromEnv, MongoDatabaseConfigFromEnv, ServerConfigFromEnv, ThrottlerConfigFromEnv } from "@src/infrastructure/api/config/types/config.types";

/**
 * Single access point to the validated environment configuration.
 *
 * The validated-environment store derives the admin and game API-key validators and the MongoDB connection settings at boot; the constructor
 * reads those caches and deletes `API_KEY_HMAC_SECRET`, `ADMIN_API_KEY`, `GAME_API_KEY` and `MONGODB_PASSWORD` from `process.env`. The runtime
 * environment exposed by `getAppEnv()` and the validated object held by `ConfigService` never contain the API secrets or the MongoDB password.
 */
@Injectable()
export class AppConfigService {
  private readonly authenticationConfigCache: AuthenticationConfigFromEnv;

  private readonly mongoDatabaseConfigCache: MongoDatabaseConfigFromEnv;

  public constructor(private readonly configService: ConfigService) {
    this.authenticationConfigCache = getAuthenticationConfig();
    this.mongoDatabaseConfigCache = getMongoDatabaseConfig();
    AppConfigService.removeSensitiveEnvVariables();
  }

  public get serverConfig(): ServerConfigFromEnv {
    return {
      host: this.configService.getOrThrow<ServerConfigFromEnv["host"]>("SERVER_HOST"),
      port: this.configService.getOrThrow<ServerConfigFromEnv["port"]>("SERVER_PORT"),
    };
  }

  /**
   * Returns the server origin, defaulting to an `http://` scheme when the configured host does not declare one.
   */
  public get serverBaseUrl(): string {
    const { host, port } = this.serverConfig;
    const normalizedHost = host.startsWith("http://") || host.startsWith("https://") ? host : `http://${host}`;
    const url = new URL(normalizedHost);
    url.port = String(port);

    return url.origin;
  }

  public get corsConfig(): CorsConfigFromEnv {
    return {
      origin: this.configService.getOrThrow<CorsConfigFromEnv["origin"]>("CORS_ORIGIN"),
    };
  }

  /**
   * Tells whether the Swagger UI and OpenAPI document are served in this environment.
   */
  public get isSwaggerEnabled(): boolean {
    return this.configService.getOrThrow<boolean>("SWAGGER_ENABLED");
  }

  public get mongoDbConfig(): MongoDatabaseConfigFromEnv {
    return this.mongoDatabaseConfigCache;
  }

  public get localizationConfig(): LocalizationConfigFromEnv {
    return {
      fallbackLocale: this.configService.getOrThrow<LocalizationConfigFromEnv["fallbackLocale"]>("FALLBACK_LOCALE"),
    };
  }

  public get throttlerConfig(): ThrottlerConfigFromEnv {
    return {
      default: {
        ttlSeconds: this.configService.getOrThrow<ThrottlerConfigFromEnv["default"]["ttlSeconds"]>("THROTTLER_DEFAULT_TTL_SECONDS"),
        limit: this.configService.getOrThrow<ThrottlerConfigFromEnv["default"]["limit"]>("THROTTLER_DEFAULT_LIMIT"),
      },
      sustained: {
        ttlSeconds: this.configService.getOrThrow<ThrottlerConfigFromEnv["sustained"]["ttlSeconds"]>("THROTTLER_SUSTAINED_TTL_SECONDS"),
        limit: this.configService.getOrThrow<ThrottlerConfigFromEnv["sustained"]["limit"]>("THROTTLER_SUSTAINED_LIMIT"),
      },
    };
  }

  /**
   * Returns the boot-time validators derived from the validated environment, so API keys are only ever compared as HMAC-SHA256 hashes against the stored digests.
   */
  public get authenticationConfig(): AuthenticationConfigFromEnv {
    return this.authenticationConfigCache;
  }

  private static removeSensitiveEnvVariables(): void {
    delete process.env.API_KEY_HMAC_SECRET;
    delete process.env.ADMIN_API_KEY;
    delete process.env.GAME_API_KEY;
    delete process.env.MONGODB_PASSWORD;
  }
}