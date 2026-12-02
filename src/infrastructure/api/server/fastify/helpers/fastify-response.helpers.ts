import { Buffer } from "node:buffer";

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
    "Content-Type": "application/json",
    "Content-Length": String(Buffer.byteLength(serializedBody)),
  });
  response.end(serializedBody);
}

export { writeJsonResponseToServerResponse };