import { HttpStatus } from "@nestjs/common";

import { OPTIONS_RESPONSE_SECURITY_HEADERS } from "@src/infrastructure/api/server/security-headers/constants/security-headers.constants";
import { createClientErrorResponse, handleClientError, handleFrameworkError, writeClientErrorResponse } from "@src/infrastructure/api/server/fastify/helpers/fastify-error-response.helpers";

import { createMockedFastifyReply, createMockedFastifyRequest, createMockedSocket } from "@mocks/infrastructure/api/server/fastify/fastify.mock";

import type { FastifyClientError } from "@src/infrastructure/api/server/fastify/types/fastify.types";
import type { FastifyReply } from "fastify";

describe(createClientErrorResponse, () => {
  it("should map a request timeout to a 408 response when called.", () => {
    const error: FastifyClientError = Object.assign(new Error("timeout"), { code: "ERR_HTTP_REQUEST_TIMEOUT" });

    const response = createClientErrorResponse(error);

    expect(response).toStrictEqual({
      statusCode: HttpStatus.REQUEST_TIMEOUT,
      statusText: "Request Timeout",
      body: JSON.stringify({ error: "Request Timeout", message: "Client Timeout", statusCode: HttpStatus.REQUEST_TIMEOUT }),
    });
  });

  it("should map a header overflow to a 431 response when called.", () => {
    const error: FastifyClientError = Object.assign(new Error("overflow"), { code: "HPE_HEADER_OVERFLOW" });

    const response = createClientErrorResponse(error);

    expect(response).toStrictEqual({
      statusCode: 431,
      statusText: "Request Header Fields Too Large",
      body: JSON.stringify({ error: "Request Header Fields Too Large", message: "Exceeded maximum allowed HTTP header size", statusCode: 431 }),
    });
  });

  it("should map an unknown client error to a 400 response when called.", () => {
    const error: FastifyClientError = Object.assign(new Error("parse error"), { code: "HPE_INVALID_HEADER_TOKEN" });

    const response = createClientErrorResponse(error);

    expect(response).toStrictEqual({
      statusCode: HttpStatus.BAD_REQUEST,
      statusText: "Bad Request",
      body: JSON.stringify({ error: "Bad Request", message: "Client Error", statusCode: HttpStatus.BAD_REQUEST }),
    });
  });
});

describe(writeClientErrorResponse, () => {
  let mocks: {
    socket: ReturnType<typeof createMockedSocket>;
  };

  const clientError: FastifyClientError = Object.assign(new Error("timeout"), { code: "ERR_HTTP_REQUEST_TIMEOUT" });

  beforeEach(() => {
    mocks = {
      socket: createMockedSocket(),
    };
  });

  it("should write the status line when the socket is writable.", () => {
    writeClientErrorResponse(mocks.socket, clientError);

    expect(mocks.socket.write).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("HTTP/1.1 408 Request Timeout\r\n"));
  });

  it("should write every header line separated by a single CRLF when the socket is writable.", () => {
    const expectedHeaderLines = [
      ...OPTIONS_RESPONSE_SECURITY_HEADERS.map(([headerName, headerValue]) => `${headerName}: ${headerValue}\r\n`),
      "Cache-Control: no-store\r\n",
      "Vary: Accept-Language\r\n",
      "Content-Type: application/json\r\n",
      "Content-Length: 71\r\n",
      "Connection: close\r\n",
    ].join("");

    writeClientErrorResponse(mocks.socket, clientError);

    expect(mocks.socket.write).toHaveBeenCalledExactlyOnceWith(`HTTP/1.1 408 Request Timeout\r\n${expectedHeaderLines}\r\n`);
  });

  it("should write the JSON content type header when the socket is writable.", () => {
    writeClientErrorResponse(mocks.socket, clientError);

    expect(mocks.socket.write).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("Content-Type: application/json\r\n"));
  });

  it("should write the content length header when the socket is writable.", () => {
    writeClientErrorResponse(mocks.socket, clientError);

    expect(mocks.socket.write).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("Content-Length: 71\r\n"));
  });

  it("should write the connection close header when the socket is writable.", () => {
    writeClientErrorResponse(mocks.socket, clientError);

    expect(mocks.socket.write).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("Connection: close\r\n"));
  });

  it("should write the baseline security headers when the socket is writable.", () => {
    writeClientErrorResponse(mocks.socket, clientError);

    expect(mocks.socket.write).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()\r\n"));
  });

  it("should write the cache headers when the socket is writable.", () => {
    writeClientErrorResponse(mocks.socket, clientError);

    expect(mocks.socket.write).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("Cache-Control: no-store\r\n"));
  });

  it("should write the vary header when the socket is writable.", () => {
    writeClientErrorResponse(mocks.socket, clientError);

    expect(mocks.socket.write).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("Vary: Accept-Language\r\n"));
  });

  it("should end the socket with the response body when the socket is writable.", () => {
    writeClientErrorResponse(mocks.socket, clientError);

    expect(mocks.socket.end).toHaveBeenCalledExactlyOnceWith(JSON.stringify({ error: "Request Timeout", message: "Client Timeout", statusCode: 408 }));
  });

  it("should not write a response when the socket is destroyed.", () => {
    mocks.socket = createMockedSocket({ destroyed: true });

    writeClientErrorResponse(mocks.socket, clientError);

    expect(mocks.socket.write).not.toHaveBeenCalled();
  });

  it("should not write a response when the socket is not writable.", () => {
    mocks.socket = createMockedSocket({ writable: false });

    writeClientErrorResponse(mocks.socket, clientError);

    expect(mocks.socket.write).not.toHaveBeenCalled();
  });
});

describe(handleClientError, () => {
  it("should write the client error response when called.", () => {
    const socket = createMockedSocket();
    const error: FastifyClientError = Object.assign(new Error("parse error"), { code: "HPE_INVALID_HEADER_TOKEN" });

    handleClientError(error, socket);

    expect(socket.end).toHaveBeenCalledExactlyOnceWith(JSON.stringify({ error: "Bad Request", message: "Client Error", statusCode: 400 }));
  });
});

describe(handleFrameworkError, () => {
  let mocks: {
    reply: FastifyReply;
  };

  const frameworkError = Object.assign(new Error("URI too long"), { code: "FST_ERR_MAX_PARAM_LENGTH", statusCode: 414 });

  beforeEach(() => {
    mocks = {
      reply: createMockedFastifyReply(),
    };
  });

  it("should hijack the reply when called.", () => {
    handleFrameworkError(frameworkError, createMockedFastifyRequest(), mocks.reply);

    expect(mocks.reply.hijack).toHaveBeenCalledExactlyOnceWith();
  });

  it("should write the security headers on the raw response when called.", () => {
    handleFrameworkError(frameworkError, createMockedFastifyRequest(), mocks.reply);

    expect(mocks.reply.raw.setHeader).toHaveBeenCalledWith("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
  });

  it("should write the no-store cache header on the raw response when called.", () => {
    handleFrameworkError(frameworkError, createMockedFastifyRequest(), mocks.reply);

    expect(mocks.reply.raw.setHeader).toHaveBeenCalledWith("Cache-Control", "no-store");
  });

  it("should write the accept language vary header on the raw response when called.", () => {
    handleFrameworkError(frameworkError, createMockedFastifyRequest(), mocks.reply);

    expect(mocks.reply.raw.setHeader).toHaveBeenCalledWith("Vary", "Accept-Language");
  });

  it("should remove the powered by header when the raw response carries it.", () => {
    const rawHeaders: Record<string, string | undefined> = { "X-Powered-By": "Nest" };
    vi.mocked(mocks.reply.raw.getHeader).mockImplementation((headerName: string): string | undefined => rawHeaders[headerName]);

    handleFrameworkError(frameworkError, createMockedFastifyRequest(), mocks.reply);

    expect(mocks.reply.raw.removeHeader).toHaveBeenCalledExactlyOnceWith("X-Powered-By");
  });

  it("should write the framework error status on the raw response when called.", () => {
    handleFrameworkError(frameworkError, createMockedFastifyRequest(), mocks.reply);

    expect(mocks.reply.raw.writeHead).toHaveBeenCalledWith(414, expect.any(Object));
  });

  it("should write the framework error envelope on the raw response when called.", () => {
    const expectedBody = JSON.stringify({ statusCode: 414, message: "Request URI is too long", error: "URI Too Long" });

    handleFrameworkError(frameworkError, createMockedFastifyRequest(), mocks.reply);

    expect(mocks.reply.raw.end).toHaveBeenCalledExactlyOnceWith(expectedBody);
  });

  it("should write the curated 400 envelope when the framework error is a bad URL.", () => {
    const badUrlError = Object.assign(new Error("bad url"), { code: "FST_ERR_BAD_URL", statusCode: 400 });
    const expectedBody = JSON.stringify({ statusCode: 400, message: "Invalid request URL", error: "Bad Request" });

    handleFrameworkError(badUrlError, createMockedFastifyRequest(), mocks.reply);

    expect(mocks.reply.raw.end).toHaveBeenCalledExactlyOnceWith(expectedBody);
  });

  it("should fall back to a 500 response when the framework error has no status code.", () => {
    const unknownError = Object.assign(new Error("framework error"), { code: "FST_ERR_UNKNOWN" });
    const expectedBody = JSON.stringify({ statusCode: 500, message: "Internal Server Error", error: "Internal Server Error" });

    handleFrameworkError(unknownError, createMockedFastifyRequest(), mocks.reply);

    expect(mocks.reply.raw.end).toHaveBeenCalledExactlyOnceWith(expectedBody);
  });

  it("should fall back to a 500 response when the framework error has an unknown status code.", () => {
    const unknownStatusError = Object.assign(new Error("framework error"), { code: "FST_ERR_UNKNOWN", statusCode: 599 });
    const expectedBody = JSON.stringify({ statusCode: 500, message: "Internal Server Error", error: "Internal Server Error" });

    handleFrameworkError(unknownStatusError, createMockedFastifyRequest(), mocks.reply);

    expect(mocks.reply.raw.end).toHaveBeenCalledExactlyOnceWith(expectedBody);
  });
});