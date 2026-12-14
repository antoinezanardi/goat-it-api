import type { APP_ENV_SCHEMA } from "@src/infrastructure/api/config/schemas/env.schema";
import type { z } from "zod";

type AppEnv = z.infer<typeof APP_ENV_SCHEMA>;

/**
 * Validated environment exposed to the process: every parsed value except the three API secrets and the MongoDB password.
 */
type RuntimeAppEnv = Omit<AppEnv, "API_KEY_HMAC_SECRET" | "ADMIN_API_KEY" | "GAME_API_KEY" | "MONGODB_PASSWORD">;

export type { AppEnv, RuntimeAppEnv };