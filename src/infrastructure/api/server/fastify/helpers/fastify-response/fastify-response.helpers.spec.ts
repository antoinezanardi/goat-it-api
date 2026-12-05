import { writeJsonResponseToServerResponse } from "@src/infrastructure/api/server/fastify/helpers/fastify-response/fastify-response.helpers";

import { createMockedFastifyReply } from "@mocks/infrastructure/api/server/fastify/fastify.mock";

describe(writeJsonResponseToServerResponse, () => {
  let mocks: {
    response: ReturnType<typeof createMockedFastifyReply>["raw"];
  };

  beforeEach(() => {
    mocks = {
      response: createMockedFastifyReply().raw,
    };
  });

  it("should write the response status and the JSON content headers when called.", () => {
    writeJsonResponseToServerResponse(mocks.response, 418, { message: "teapot" });

    expect(mocks.response.writeHead).toHaveBeenCalledWith(418, { "Content-Type": "application/json", "Content-Length": "20" });
  });

  it("should write the security headers when called.", () => {
    writeJsonResponseToServerResponse(mocks.response, 418, { message: "teapot" });

    expect(mocks.response.setHeader).toHaveBeenCalledWith("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
  });

  it("should write the no-store cache header when called.", () => {
    writeJsonResponseToServerResponse(mocks.response, 418, { message: "teapot" });

    expect(mocks.response.setHeader).toHaveBeenCalledWith("Cache-Control", "no-store");
  });

  it("should end the response with the serialized body when called.", () => {
    writeJsonResponseToServerResponse(mocks.response, 418, { message: "teapot" });

    expect(mocks.response.end).toHaveBeenCalledExactlyOnceWith(JSON.stringify({ message: "teapot" }));
  });
});