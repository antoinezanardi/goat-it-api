const SWAGGER_DOCUMENTATION_PATH = "/docs";

const SWAGGER_DOCUMENTATION_TITLE = "Goat It API Reference Documentation";

const SWAGGER_API_KEY_SCHEME_NAME = "goat-it-api-key";

const SWAGGER_API_KEY_SCHEME_DESCRIPTION = "Admin operations require the admin API key; game operations require the game API key. The documentation routes require no key.";

const SWAGGER_PRODUCTION_EXPOSURE_WARNING =
  "Swagger is enabled with NODE_ENV=production: /docs and /docs-json are publicly reachable without authentication. " +
  "Set SWAGGER_ENABLED=false unless this exposure is intended.";

const SWAGGER_ERROR_RESPONSE_DESCRIPTIONS = {
  BAD_REQUEST: "Invalid request payload, query or path parameter",
  UNAUTHORIZED: "Missing or invalid API key",
  NOT_FOUND: "The requested resource was not found",
  CONFLICT: "The request conflicts with the current state of the resource",
  TOO_MANY_REQUESTS: "Rate limit exceeded",
  INTERNAL_SERVER_ERROR: "Unexpected server error",
} as const;

const SWAGGER_RETRY_AFTER_HEADER_DESCRIPTION = "Seconds until the rate-limit window resets, after which the client can retry";

const SWAGGER_TAGS = {
  APP: "🐐 App",
  ADMIN: "🛠️ Admin",
  QUESTIONS: "❓ Questions",
  QUESTION_THEMES: "🎨 Question Themes",
} as const;

export {
  SWAGGER_API_KEY_SCHEME_DESCRIPTION,
  SWAGGER_API_KEY_SCHEME_NAME,
  SWAGGER_DOCUMENTATION_TITLE,
  SWAGGER_DOCUMENTATION_PATH,
  SWAGGER_ERROR_RESPONSE_DESCRIPTIONS,
  SWAGGER_PRODUCTION_EXPOSURE_WARNING,
  SWAGGER_RETRY_AFTER_HEADER_DESCRIPTION,
  SWAGGER_TAGS,
};