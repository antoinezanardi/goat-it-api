import { FASTIFY_RESPONSE_DEADLINE_MS, RESPONSE_TIMEOUT_BODY } from "@src/infrastructure/api/server/fastify/constants/fastify.constants";
import { writeJsonResponseToServerResponse } from "@src/infrastructure/api/server/fastify/helpers/fastify-response/fastify-response.helpers";

import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";

function hasResponseStarted(reply: FastifyReply): boolean {
  return reply.raw.headersSent || reply.raw.writableEnded;
}

/**
 * Writes the curated 503 timeout response on the raw reply when the handler has not started one.
 */
function writeResponseTimeout(reply: FastifyReply): void {
  if (hasResponseStarted(reply)) {
    return;
  }
  reply.hijack();
  writeJsonResponseToServerResponse(reply.raw, RESPONSE_TIMEOUT_BODY.statusCode, RESPONSE_TIMEOUT_BODY);
}

/**
 * Creates the request hook that owns the response deadline independently of the request body and clears it when the raw response closes.
 */
function createResponseDeadlineHook(timeoutMs: number): (request: FastifyRequest, reply: FastifyReply, done: () => void) => void {
  return (_request: FastifyRequest, reply: FastifyReply, done: () => void): void => {
    const timer = setTimeout(() => writeResponseTimeout(reply), timeoutMs);
    const clearTimer = (): void => {
      clearTimeout(timer);
    };
    reply.raw.once("finish", clearTimer);
    reply.raw.once("close", clearTimer);
    done();
  };
}

/**
 * Registers the response-owned deadline on the root Fastify instance before NestJS creates the app.
 */
function setupResponseDeadline(fastifyInstance: FastifyInstance, timeoutMs: number = FASTIFY_RESPONSE_DEADLINE_MS): void {
  fastifyInstance.addHook("onRequest", createResponseDeadlineHook(timeoutMs));
}

export { createResponseDeadlineHook, setupResponseDeadline, writeResponseTimeout };