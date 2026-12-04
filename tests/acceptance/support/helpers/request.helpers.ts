import { request } from "node:http";

import { API_KEY_HEADER } from "@src/infrastructure/api/auth/constants/auth.constants";

import { APP_EARLY_RESPONSE_TIMEOUT_MS } from "@acceptance-support/constants/app.constants";
import { getAppBaseUrl } from "@acceptance-support/helpers/setup/app.helpers";

import type { ClientRequest, IncomingMessage } from "node:http";
import type { FetchOptions, FetchResponse } from "ofetch";
import type { AppFetchOptions, AppOversizedBodyFetchOptions } from "@acceptance-support/types/app.types";

function createFetchHeaders(options: AppFetchOptions): Record<string, string> {
  const { locale = "*", apiKey, contentType, origin, accessControlRequestMethod, accessControlRequestHeaders, extraHeaders = {} } = options;
  const headers: Map<string, string> = new Map([["accept-language", locale]]);

  function setHeader(headerName: string, headerValue: string): void {
    headers.set(headerName.toLowerCase(), headerValue);
  }

  if (contentType !== undefined) {
    setHeader("Content-Type", contentType);
  }

  if (apiKey !== undefined) {
    setHeader(API_KEY_HEADER, apiKey);
  }

  if (origin !== undefined) {
    setHeader("Origin", origin);
  }

  if (accessControlRequestMethod !== undefined) {
    setHeader("Access-Control-Request-Method", accessControlRequestMethod);
  }

  if (accessControlRequestHeaders !== undefined) {
    setHeader("Access-Control-Request-Headers", accessControlRequestHeaders);
  }

  for (const [headerName, headerValue] of Object.entries(extraHeaders)) {
    setHeader(headerName, headerValue);
  }
  return Object.fromEntries(headers);
}

function createFetchOptions(options: AppFetchOptions = {}): FetchOptions {
  return {
    headers: createFetchHeaders(options),
    method: options.method,
    body: options.rawBody ?? (options.body ? JSON.stringify(options.body) : undefined),
    query: options.query,
    retry: options.retry ?? (options.method === "OPTIONS" ? 0 : undefined),
  };
}

function parseEarlyResponseBody(headers: Headers, body: string): unknown {
  const contentType = headers.get("content-type") ?? "";

  if (body !== "" && contentType.includes("application/json")) {
    return JSON.parse(body) as unknown;
  }
  return body;
}

function createEarlyFetchResponse(response: IncomingMessage, body: string): FetchResponse<unknown> {
  const { statusCode } = response;

  if (statusCode === undefined) {
    throw new Error("The HTTP response did not include a status code.");
  }
  const headers = new Headers();

  for (const [headerName, headerValue] of Object.entries(response.headers)) {
    if (headerValue !== undefined) {
      headers.set(headerName, Array.isArray(headerValue) ? headerValue.join(", ") : headerValue);
    }
  }
  const fetchResponse: FetchResponse<unknown> = new Response(body, { status: statusCode, headers });
  Object.assign(fetchResponse, { _data: parseEarlyResponseBody(headers, body) });

  return fetchResponse;
}

function resolveWithEarlyResponse(
  clientRequest: ClientRequest,
  response: IncomingMessage,
  resolve: (response: FetchResponse<unknown>) => void,
  reject: (reason?: unknown) => void,
): void {
  const chunks: string[] = [];
  response.setEncoding("utf8");
  response.on("data", (chunk: string): void => {
    chunks.push(chunk);
  });
  response.on("end", (): void => {
    clientRequest.destroy();
    try {
      resolve(createEarlyFetchResponse(response, chunks.join("")));
    } catch(error) {
      reject(error);
    }
  });
  response.on("error", reject);
}

function createOversizedBodyRequest(url: URL, options: AppOversizedBodyFetchOptions, onResponse: (response: IncomingMessage) => void): ClientRequest {
  return request(
    {
      hostname: url.hostname,
      port: url.port,
      path: `${url.pathname}${url.search}`,
      method: options.method ?? "GET",
      headers: {
        ...createFetchHeaders(options),
        "content-length": String(Buffer.byteLength(options.rawBody)),
      },
    },
    onResponse,
  );
}

async function fetchOversizedBodyResponse(endpoint: string, options: AppOversizedBodyFetchOptions): Promise<FetchResponse<unknown>> {
  const url = new URL(endpoint, getAppBaseUrl());

  return new Promise<FetchResponse<unknown>>((resolve, reject) => {
    const clientRequest = createOversizedBodyRequest(url, options, (response: IncomingMessage): void => {
      resolveWithEarlyResponse(clientRequest, response, resolve, reject);
    });

    clientRequest.on("error", reject);
    clientRequest.setTimeout(APP_EARLY_RESPONSE_TIMEOUT_MS, (): void => {
      clientRequest.destroy(new Error("Timed out while waiting for the early oversized-body response."));
    });
    clientRequest.flushHeaders();
  });
}

export {
  createFetchOptions,
  fetchOversizedBodyResponse,
};