import { Buffer } from "node:buffer";

import { CONTENT_LENGTH_HEADER_NAME, CONTENT_TYPE_HEADER_NAME } from "@src/infrastructure/api/server/fastify/constants/fastify.constants";
import { applyMissingSecurityHeadersToServerResponse } from "@src/infrastructure/api/server/security-headers/helpers/security-headers.helpers";

import { applyNoStoreResponseHeadersToServerResponse } from "@shared/infrastructure/helpers/response-headers/response-headers.helpers";

import type { ServerResponse } from "node:http";

/**
 * Writes a JSON response with the baseline security and cache headers on a raw Node response.
 */
function writeJsonResponseToServerResponse(response: ServerResponse, statusCode: number, body: unknown): void {
  const serializedBody = JSON.stringify(body);
  applyMissingSecurityHeadersToServerResponse(response);
  applyNoStoreResponseHeadersToServerResponse(response);
  response.writeHead(statusCode, {
    [CONTENT_TYPE_HEADER_NAME]: "application/json",
    [CONTENT_LENGTH_HEADER_NAME]: String(Buffer.byteLength(serializedBody)),
  });
  response.end(serializedBody);
}

export { writeJsonResponseToServerResponse };