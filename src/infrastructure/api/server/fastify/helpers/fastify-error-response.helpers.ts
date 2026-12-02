import { Buffer } from "node:buffer";

import { HttpStatus } from "@nestjs/common";

import { FRAMEWORK_ERROR_BODIES, HTTP_STATUS_REQUEST_HEADER_FIELDS_TOO_LARGE } from "@src/infrastructure/api/server/fastify/constants/fastify.constants";
import { writeJsonResponseToServerResponse } from "@src/infrastructure/api/server/fastify/helpers/fastify-response.helpers";
import { OPTIONS_RESPONSE_SECURITY_HEADERS } from "@src/infrastructure/api/server/security-headers/constants/security-headers.constants";

import { ACCEPT_LANGUAGE_VARY_VALUE, CACHE_CONTROL_HEADER_NAME, NO_STORE_CACHE_CONTROL_VALUE, VARY_HEADER_NAME } from "@shared/infrastructure/http/constants/cache-control.constants";

import type { FastifyClientError } from "@src/infrastructure/api/server/fastify/types/fastify.types";
import type { Socket } from "node:net";
import type { FastifyError, FastifyReply, FastifyRequest } from "fastify";

type ClientErrorResponse = {
  statusCode: number;
  statusText: string;
  body: string;
};

const CONTENT_TYPE_HEADER_NAME = "Content-Type";

const CONTENT_LENGTH_HEADER_NAME = "Content-Length";

const CONNECTION_HEADER_NAME = "Connection";

/**
 * Maps a raw client error to the Fastify-compatible status, reason phrase and body.
 */
function createClientErrorResponse(error: FastifyClientError): ClientErrorResponse {
  if (error.code === "ERR_HTTP_REQUEST_TIMEOUT") {
    return {
      statusCode: HttpStatus.REQUEST_TIMEOUT,
      statusText: "Request Timeout",
      body: JSON.stringify({ error: "Request Timeout", message: "Client Timeout", statusCode: HttpStatus.REQUEST_TIMEOUT }),
    };
  }
  if (error.code === "HPE_HEADER_OVERFLOW") {
    return {
      statusCode: HTTP_STATUS_REQUEST_HEADER_FIELDS_TOO_LARGE,
      statusText: "Request Header Fields Too Large",
      body: JSON.stringify({
        error: "Request Header Fields Too Large",
        message: "Exceeded maximum allowed HTTP header size",
        statusCode: HTTP_STATUS_REQUEST_HEADER_FIELDS_TOO_LARGE,
      }),
    };
  }
  return {
    statusCode: HttpStatus.BAD_REQUEST,
    statusText: "Bad Request",
    body: JSON.stringify({ error: "Bad Request", message: "Client Error", statusCode: HttpStatus.BAD_REQUEST }),
  };
}

/**
 * Writes a raw client error response with the baseline security and cache headers, then closes the socket.
 */
function writeClientErrorResponse(socket: Socket, error: FastifyClientError): void {
  if (socket.destroyed || !socket.writable) {
    return;
  }
  const { statusCode, statusText, body } = createClientErrorResponse(error);
  const responseHeaders: readonly (readonly [string, string])[] = [
    ...OPTIONS_RESPONSE_SECURITY_HEADERS,
    [CACHE_CONTROL_HEADER_NAME, NO_STORE_CACHE_CONTROL_VALUE],
    [VARY_HEADER_NAME, ACCEPT_LANGUAGE_VARY_VALUE],
    [CONTENT_TYPE_HEADER_NAME, "application/json"],
    [CONTENT_LENGTH_HEADER_NAME, String(Buffer.byteLength(body))],
    [CONNECTION_HEADER_NAME, "close"],
  ];
  const responseHead = responseHeaders.map(([headerName, headerValue]) => `${headerName}: ${headerValue}\r\n`).join("");

  socket.write(`HTTP/1.1 ${statusCode} ${statusText}\r\n${responseHead}\r\n`);
  socket.end(body);
}

/**
 * Handles a Fastify raw client error without entering the app reply pipeline.
 */
function handleClientError(error: FastifyClientError, socket: Socket): void {
  writeClientErrorResponse(socket, error);
}

/**
 * Handles a router-level framework error with the same security and cache headers as an app response.
 */
function handleFrameworkError(error: FastifyError, _request: FastifyRequest, reply: FastifyReply): void {
  const statusCode = error.statusCode === HttpStatus.BAD_REQUEST || error.statusCode === HttpStatus.URI_TOO_LONG ? error.statusCode : HttpStatus.INTERNAL_SERVER_ERROR;
  const responseBody = FRAMEWORK_ERROR_BODIES[statusCode];
  reply.hijack();
  writeJsonResponseToServerResponse(reply.raw, statusCode, { statusCode, ...responseBody });
}

export { createClientErrorResponse, handleClientError, handleFrameworkError, writeClientErrorResponse };