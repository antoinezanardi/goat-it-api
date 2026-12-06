import { HttpStatus } from "@nestjs/common";

const FASTIFY_BODY_LIMIT_BYTES = 524_288;

const FASTIFY_REQUEST_TIMEOUT_MS = 30_000;

const FASTIFY_RESPONSE_DEADLINE_MS = 15_000;

const NODE_HEADERS_TIMEOUT_MS = 30_000;

const NODE_CONNECTIONS_CHECKING_INTERVAL_MS = 5000;

const CONTENT_TYPE_HEADER_NAME = "Content-Type";

const CONTENT_LENGTH_HEADER_NAME = "Content-Length";

const CONNECTION_HEADER_NAME = "Connection";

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

const CLIENT_ERROR_RESPONSES = {
  ERR_HTTP_REQUEST_TIMEOUT: {
    statusCode: HttpStatus.REQUEST_TIMEOUT,
    statusText: "Request Timeout",
    body: JSON.stringify({ error: "Request Timeout", message: "Client Timeout", statusCode: HttpStatus.REQUEST_TIMEOUT }),
  },
  HPE_HEADER_OVERFLOW: {
    statusCode: HTTP_STATUS_REQUEST_HEADER_FIELDS_TOO_LARGE,
    statusText: "Request Header Fields Too Large",
    body: JSON.stringify({
      error: "Request Header Fields Too Large",
      message: "Exceeded maximum allowed HTTP header size",
      statusCode: HTTP_STATUS_REQUEST_HEADER_FIELDS_TOO_LARGE,
    }),
  },
} as const;

const DEFAULT_CLIENT_ERROR_RESPONSE = {
  statusCode: HttpStatus.BAD_REQUEST,
  statusText: "Bad Request",
  body: JSON.stringify({ error: "Bad Request", message: "Client Error", statusCode: HttpStatus.BAD_REQUEST }),
} as const;

const IS_FASTIFY_INBOUND_REQUEST_ID_HEADER_ENABLED = false;

export {
  CLIENT_ERROR_RESPONSES,
  CONNECTION_HEADER_NAME,
  CONTENT_LENGTH_HEADER_NAME,
  CONTENT_TYPE_HEADER_NAME,
  DEFAULT_CLIENT_ERROR_RESPONSE,
  FASTIFY_BODY_LIMIT_BYTES,
  FASTIFY_REQUEST_TIMEOUT_MS,
  FASTIFY_RESPONSE_DEADLINE_MS,
  FRAMEWORK_ERROR_BODIES,
  IS_FASTIFY_INBOUND_REQUEST_ID_HEADER_ENABLED,
  NODE_CONNECTIONS_CHECKING_INTERVAL_MS,
  NODE_HEADERS_TIMEOUT_MS,
  RESPONSE_TIMEOUT_BODY,
};