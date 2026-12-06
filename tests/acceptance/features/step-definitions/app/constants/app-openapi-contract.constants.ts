import { CONTROLLER_PREFIX_ADMIN } from "@shared/infrastructure/http/constants/controller-prefixes.constants";

import { QUESTION_ROUTE_PREFIX } from "@question/infrastructure/http/controllers/question/constants/question.constants";

import { QUESTION_THEME_ROUTE_PREFIX } from "@question-theme/infrastructure/http/controllers/question-theme/constants/question-theme.constants";

const GUARDED_PATH_PREFIXES = [
  `/${QUESTION_ROUTE_PREFIX}`,
  `/${CONTROLLER_PREFIX_ADMIN}/${QUESTION_ROUTE_PREFIX}`,
  `/${QUESTION_THEME_ROUTE_PREFIX}`,
  `/${CONTROLLER_PREFIX_ADMIN}/${QUESTION_THEME_ROUTE_PREFIX}`,
] as const;

const HTTP_METHODS = ["get", "post", "patch", "delete"] as const;

const COMMON_ERROR_STATUSES = ["400", "401", "429", "500"] as const;

const SHARED_ERROR_SCHEMA_PROPERTIES = ["statusCode", "message", "error"] as const;

const NOT_FOUND_OPERATIONS = new Set([
  "GET /admin/questions/{id}",
  "POST /admin/questions",
  "PATCH /admin/questions/{id}",
  "POST /admin/questions/{id}/archive",
  "POST /admin/questions/{id}/themes",
  "DELETE /admin/questions/{id}/themes/{themeId}",
  "PATCH /admin/questions/{id}/themes/{themeId}",
  "GET /questions/{id}",
  "GET /admin/question-themes/{id}",
  "PATCH /admin/question-themes/{id}",
  "POST /admin/question-themes/{id}/archive",
  "GET /question-themes/{id}",
]);

const CONFLICT_OPERATIONS = new Set([
  "POST /admin/questions/{id}/themes",
  "POST /admin/question-themes",
  "PATCH /admin/question-themes/{id}",
  "POST /admin/question-themes/{id}/archive",
]);

const UPDATE_OPENAPI_BASELINE_ENABLED_VALUE = "1";

export {
  COMMON_ERROR_STATUSES,
  CONFLICT_OPERATIONS,
  GUARDED_PATH_PREFIXES,
  HTTP_METHODS,
  NOT_FOUND_OPERATIONS,
  SHARED_ERROR_SCHEMA_PROPERTIES,
  UPDATE_OPENAPI_BASELINE_ENABLED_VALUE,
};