import { HttpStatus } from "@nestjs/common";

const FASTIFY_BODY_LIMIT_BYTES = 524_288;

const FASTIFY_REQUEST_TIMEOUT_MS = 30_000;

const FASTIFY_RESPONSE_DEADLINE_MS = 15_000;

const NODE_HEADERS_TIMEOUT_MS = 30_000;

const NODE_CONNECTIONS_CHECKING_INTERVAL_MS = 5000;

const HTTP_STATUS_REQUEST_HEADER_FIELDS_TOO_LARGE = 431;

const RESPONSE_TIMEOUT_BODY = {
  statusCode: HttpStatus.SERVICE_UNAVAILABLE,
  message: "Request timed out",
  error: "Service Unavailable",
} as const;

const FRAMEWORK_ERROR_BODIES = {
  400: { message: "Invalid request URL", error: "Bad Request" },
  414: { message: "Request URI is too long", error: "URI Too Long" },
  500: { message: "Internal Server Error", error: "Internal Server Error" },
} as const;

const IS_FASTIFY_INBOUND_REQUEST_ID_HEADER_ENABLED = false;

export {
  FASTIFY_BODY_LIMIT_BYTES,
  FASTIFY_REQUEST_TIMEOUT_MS,
  FASTIFY_RESPONSE_DEADLINE_MS,
  FRAMEWORK_ERROR_BODIES,
  HTTP_STATUS_REQUEST_HEADER_FIELDS_TOO_LARGE,
  NODE_HEADERS_TIMEOUT_MS,
  NODE_CONNECTIONS_CHECKING_INTERVAL_MS,
  IS_FASTIFY_INBOUND_REQUEST_ID_HEADER_ENABLED,
  RESPONSE_TIMEOUT_BODY,
};