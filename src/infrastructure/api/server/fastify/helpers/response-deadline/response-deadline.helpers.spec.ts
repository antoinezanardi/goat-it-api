import { HttpStatus } from "@nestjs/common";
import Fastify from "fastify";
import { ofetch } from "ofetch";

import { setupResponseDeadline, createResponseDeadlineHook, writeResponseTimeout } from "@src/infrastructure/api/server/fastify/helpers/response-deadline/response-deadline.helpers";

import { createMockedFastifyInstance, createMockedFastifyReply, createMockedFastifyRequest } from "@mocks/infrastructure/api/server/fastify/fastify.mock";

import type { FastifyInstance, FastifyReply } from "fastify";

const RESPONSE_DEADLINE_TEST_MS = 50;

const SLOW_HANDLER_DELAY_MS = 200;

describe(writeResponseTimeout, () => {
  let mocks: {
    reply: FastifyReply;
  };

  beforeEach(() => {
    mocks = {
      reply: createMockedFastifyReply(),
    };
  });

  it("should hijack the reply when the response has not started.", () => {
    writeResponseTimeout(mocks.reply);

    expect(mocks.reply.hijack).toHaveBeenCalledExactlyOnceWith();
  });

  it("should write the timeout status when the response has not started.", () => {
    writeResponseTimeout(mocks.reply);

    expect(mocks.reply.raw.writeHead).toHaveBeenCalledWith(HttpStatus.SERVICE_UNAVAILABLE, expect.any(Object));
  });

  it("should end the response with the curated timeout body when the response has not started.", () => {
    writeResponseTimeout(mocks.reply);

    expect(mocks.reply.raw.end).toHaveBeenCalledExactlyOnceWith(JSON.stringify({ statusCode: 503, message: "Request timed out", error: "Service Unavailable" }));
  });

  it("should write the baseline security headers when the response has not started.", () => {
    writeResponseTimeout(mocks.reply);

    expect(mocks.reply.raw.setHeader).toHaveBeenCalledWith("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
  });

  it("should write the no-store cache header when the response has not started.", () => {
    writeResponseTimeout(mocks.reply);

    expect(mocks.reply.raw.setHeader).toHaveBeenCalledWith("Cache-Control", "no-store");
  });

  it("should not hijack the reply when the response headers were already sent.", () => {
    mocks.reply = createMockedFastifyReply({
      raw: {
        headersSent: true,
      },
    });

    writeResponseTimeout(mocks.reply);

    expect(mocks.reply.hijack).not.toHaveBeenCalled();
  });

  it("should not hijack the reply when the response already ended.", () => {
    mocks.reply = createMockedFastifyReply({
      raw: {
        writableEnded: true,
      },
    });

    writeResponseTimeout(mocks.reply);

    expect(mocks.reply.hijack).not.toHaveBeenCalled();
  });
});

describe(createResponseDeadlineHook, () => {
  let mocks: {
    reply: FastifyReply;
    done: () => void;
  };

  beforeEach(() => {
    vi.useFakeTimers();
    mocks = {
      reply: createMockedFastifyReply(),
      done: vi.fn<() => void>(),
    };
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("should register a finish listener on the raw response when the hook runs.", () => {
    createResponseDeadlineHook(RESPONSE_DEADLINE_TEST_MS)(createMockedFastifyRequest(), mocks.reply, mocks.done);

    expect(mocks.reply.raw.once).toHaveBeenCalledWith("finish", expect.any(Function));
  });

  it("should register a close listener on the raw response when the hook runs.", () => {
    createResponseDeadlineHook(RESPONSE_DEADLINE_TEST_MS)(createMockedFastifyRequest(), mocks.reply, mocks.done);

    expect(mocks.reply.raw.once).toHaveBeenCalledWith("close", expect.any(Function));
  });

  it("should continue the request when the hook runs.", () => {
    createResponseDeadlineHook(RESPONSE_DEADLINE_TEST_MS)(createMockedFastifyRequest(), mocks.reply, mocks.done);

    expect(mocks.done).toHaveBeenCalledExactlyOnceWith();
  });

  it("should write the timeout response when the deadline expires.", () => {
    createResponseDeadlineHook(RESPONSE_DEADLINE_TEST_MS)(createMockedFastifyRequest(), mocks.reply, mocks.done);
    vi.advanceTimersByTime(RESPONSE_DEADLINE_TEST_MS);

    expect(mocks.reply.hijack).toHaveBeenCalledExactlyOnceWith();
  });

  it("should not write the timeout response when the response finishes before the deadline.", () => {
    createResponseDeadlineHook(RESPONSE_DEADLINE_TEST_MS)(createMockedFastifyRequest(), mocks.reply, mocks.done);
    const finishListener = vi.mocked(mocks.reply.raw.once).mock.calls.find(([event]) => event === "finish")?.[1];
    finishListener?.();
    vi.advanceTimersByTime(RESPONSE_DEADLINE_TEST_MS);

    expect(mocks.reply.hijack).not.toHaveBeenCalled();
  });

  it("should not write the timeout response when the response closes before the deadline.", () => {
    createResponseDeadlineHook(RESPONSE_DEADLINE_TEST_MS)(createMockedFastifyRequest(), mocks.reply, mocks.done);
    const closeListener = vi.mocked(mocks.reply.raw.once).mock.calls.find(([event]) => event === "close")?.[1];
    closeListener?.();
    vi.advanceTimersByTime(RESPONSE_DEADLINE_TEST_MS);

    expect(mocks.reply.hijack).not.toHaveBeenCalled();
  });
});

describe(setupResponseDeadline, () => {
  it("should register the default response deadline request hook when no timeout is passed.", () => {
    const fastifyInstance = createMockedFastifyInstance();

    setupResponseDeadline(fastifyInstance);

    expect(fastifyInstance.addHook).toHaveBeenCalledWith("onRequest", expect.any(Function));
  });

  it("should register the response deadline request hook when called.", () => {
    const fastifyInstance = createMockedFastifyInstance();

    setupResponseDeadline(fastifyInstance, RESPONSE_DEADLINE_TEST_MS);

    expect(fastifyInstance.addHook).toHaveBeenCalledWith("onRequest", expect.any(Function));
  });
});

describe("response deadline integration", () => {
  let app: FastifyInstance;
  let baseUrl: string;

  beforeAll(async() => {
    app = Fastify();
    setupResponseDeadline(app, RESPONSE_DEADLINE_TEST_MS);
    app.post("/slow", async() => {
      await new Promise<void>(resolve => {
        setTimeout(resolve, SLOW_HANDLER_DELAY_MS);
      });

      return { ok: true };
    });
    await app.listen({ port: 0, host: "127.0.0.1" });
    const address = app.server.address();
    const port = typeof address === "object" && address ? address.port : 0;
    baseUrl = `http://127.0.0.1:${port}`;
  });

  afterAll(async() => {
    await app.close();
  });

  it("should answer 503 when a body-bearing handler outlives the deadline.", async() => {
    const response = await ofetch.raw(`${baseUrl}/slow`, {
      method: "POST",
      body: { hello: "world" },
      ignoreResponseError: true,
    });

    expect(response.status).toBe(HttpStatus.SERVICE_UNAVAILABLE);
  });

  it("should answer the curated timeout body when a body-bearing handler outlives the deadline.", async() => {
    const response = await ofetch.raw(`${baseUrl}/slow`, {
      method: "POST",
      body: { hello: "world" },
      ignoreResponseError: true,
    });

    // Acceptable as ofetch exposes the parsed response body through `_data`.
    // oxlint-disable-next-line eslint/no-underscore-dangle
    expect(response._data).toStrictEqual({ statusCode: 503, message: "Request timed out", error: "Service Unavailable" });
  });

  it("should answer the baseline security headers when a body-bearing handler outlives the deadline.", async() => {
    const response = await ofetch.raw(`${baseUrl}/slow`, {
      method: "POST",
      body: { hello: "world" },
      ignoreResponseError: true,
    });

    expect(response.headers.get("permissions-policy")).toBe("camera=(), microphone=(), geolocation=(), payment=(), usb=()");
  });
});