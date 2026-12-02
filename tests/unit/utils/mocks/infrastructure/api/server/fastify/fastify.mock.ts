import type { Mock } from "vitest";
import type { Socket } from "node:net";
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";

type MockedFastifyInstance = {
  addHook: Mock<(name: string, hook: unknown) => void>;
};

type MockedFastifyReply = {
  statusCode: number;
  status: Mock<(status: number) => FastifyReply>;
  send: Mock<(response: unknown) => void>;
  getHeader: Mock<(name: string) => string | undefined>;
  header: Mock<(name: string, value: string) => void>;
  removeHeader: Mock<(name: string) => void>;
  hijack: Mock<() => void>;
  raw: {
    headersSent: boolean;
    writableEnded: boolean;
    getHeader: Mock<(name: string) => string | undefined>;
    setHeader: Mock<(name: string, value: string) => void>;
    removeHeader: Mock<(name: string) => void>;
    writeHead: Mock<(statusCode: number, headers?: Record<string, string>) => void>;
    end: Mock<(chunk?: string) => void>;
    once: Mock<(event: string, listener: () => void) => void>;
  };
};

type MockedFastifyReplyOverrides = Omit<Partial<MockedFastifyReply>, "raw"> & { raw?: Partial<MockedFastifyReply["raw"]> };

type MockedSocket = {
  writable: boolean;
  destroyed: boolean;
  write: Mock<(chunk: string) => boolean>;
  end: Mock<(chunk?: string) => void>;
  destroy: Mock<() => void>;
  destroySoon: Mock<() => void>;
};

type MockedFastifyRequest = {
  id: string;
  method: string;
  url: string;
};

function createMockedFastifyInstance(overrides: Partial<MockedFastifyInstance> = {}): FastifyInstance {
  const fastifyInstance = {
    addHook: vi.fn<(name: string, hook: unknown) => void>(),
    ...overrides,
  };

  // Acceptable as the factory exposes only the Fastify members the system under test reads.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  return fastifyInstance as unknown as FastifyInstance;
}

function createMockedFastifyReply(overrides: MockedFastifyReplyOverrides = {}): FastifyReply {
  const { raw: rawOverrides, ...replyOverrides } = overrides;
  const fastifyReply = {
    statusCode: 200,
    status: vi.fn<(status: number) => FastifyReply>().mockReturnThis(),
    send: vi.fn<(response: unknown) => void>(),
    getHeader: vi.fn<(name: string) => string | undefined>(),
    header: vi.fn<(name: string, value: string) => void>(),
    removeHeader: vi.fn<(name: string) => void>(),
    hijack: vi.fn<() => void>(),
    raw: {
      headersSent: false,
      writableEnded: false,
      getHeader: vi.fn<(name: string) => string | undefined>(),
      setHeader: vi.fn<(name: string, value: string) => void>(),
      removeHeader: vi.fn<(name: string) => void>(),
      writeHead: vi.fn<(statusCode: number, headers?: Record<string, string>) => void>(),
      end: vi.fn<(chunk?: string) => void>(),
      once: vi.fn<(event: string, listener: () => void) => void>(),
      ...rawOverrides,
    },
    ...replyOverrides,
  };

  // Acceptable as the factory exposes only the Fastify members the system under test reads.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  return fastifyReply as unknown as FastifyReply;
}

function createMockedSocket(overrides: Partial<MockedSocket> = {}): Socket {
  const socket = {
    writable: true,
    destroyed: false,
    write: vi.fn<(chunk: string) => boolean>().mockReturnValue(true),
    end: vi.fn<(chunk?: string) => void>(),
    destroy: vi.fn<() => void>(),
    destroySoon: vi.fn<() => void>(),
    ...overrides,
  };

  // Acceptable as the factory exposes only the socket members the system under test reads.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  return socket as unknown as Socket;
}

function createMockedFastifyRequest(overrides: Partial<MockedFastifyRequest> = {}): FastifyRequest {
  const fastifyRequest = {
    id: "request-id",
    method: "GET",
    url: "/",
    ...overrides,
  };

  // Acceptable as the factory exposes only the Fastify members the system under test reads.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  return fastifyRequest as unknown as FastifyRequest;
}

export {
  createMockedFastifyInstance,
  createMockedFastifyReply,
  createMockedFastifyRequest,
  createMockedSocket,
};

export type { MockedFastifyReply, MockedFastifyReplyOverrides, MockedSocket };