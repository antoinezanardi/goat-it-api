const SWAGGER_DOCUMENTATION_PATH = "/docs";

const SWAGGER_DOCUMENTATION_TITLE = "Goat It API Reference Documentation";

const SWAGGER_API_KEY_SCHEME_NAME = "goat-it-api-key";

const SWAGGER_ERROR_RESPONSE_DESCRIPTIONS = {
  BAD_REQUEST: "Invalid request payload, query or path parameter",
  UNAUTHORIZED: "Missing or invalid API key",
  NOT_FOUND: "The requested resource was not found",
  CONFLICT: "The request conflicts with the current state of the resource",
  TOO_MANY_REQUESTS: "Rate limit exceeded",
  INTERNAL_SERVER_ERROR: "Unexpected server error",
} as const;

const SWAGGER_TAGS = {
  APP: "🐐 App",
  ADMIN: "🛠️ Admin",
  QUESTIONS: "❓ Questions",
  QUESTION_THEMES: "🎨 Question Themes",
} as const;

export {
  SWAGGER_API_KEY_SCHEME_NAME,
  SWAGGER_DOCUMENTATION_TITLE,
  SWAGGER_DOCUMENTATION_PATH,
  SWAGGER_ERROR_RESPONSE_DESCRIPTIONS,
  SWAGGER_TAGS,
};