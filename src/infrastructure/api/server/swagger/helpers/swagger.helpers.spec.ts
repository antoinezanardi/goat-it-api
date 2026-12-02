import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import { cleanupOpenApiDoc } from "nestjs-zod";

import packageJson from "@package-json" with { type: "json" };

import { API_KEY_HEADER } from "@src/infrastructure/api/auth/constants/auth.constants";
import { SWAGGER_API_KEY_SCHEME_DESCRIPTION, SWAGGER_API_KEY_SCHEME_NAME } from "@src/infrastructure/api/server/swagger/constants/swagger.constants";
import { createSwaggerDocument, getSwaggerConfig, getSwaggerUrl, setupSwaggerModule, shouldWarnAboutSwaggerProductionExposure } from "@src/infrastructure/api/server/swagger/helpers/swagger.helpers";

import type { OpenAPIObject, SwaggerCustomOptions } from "@nestjs/swagger";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { MockInstance } from "vitest";

describe(getSwaggerUrl, () => {
  it("should return correct swagger url when called.", () => {
    const appUrl = "http://localhost:3000";
    const expectedSwaggerUrl = "http://localhost:3000/docs";
    const swaggerUrl = getSwaggerUrl(appUrl);

    expect(swaggerUrl).toBe(expectedSwaggerUrl);
  });

  it("should not double-slash when base url ends with slash.", () => {
    expect(getSwaggerUrl("http://localhost:3000/")).toBe("http://localhost:3000/docs");
  });
});

describe(getSwaggerConfig, () => {
  let mocks: {
    DocumentBuilder: {
      setTitle: MockInstance;
      setDescription: MockInstance;
      setVersion: MockInstance;
      addApiKey: MockInstance;
      build: MockInstance;
    };
  };

  beforeEach(() => {
    mocks = {
      DocumentBuilder: {
        setTitle: vi.spyOn(DocumentBuilder.prototype, "setTitle").mockReturnThis(),
        setDescription: vi.spyOn(DocumentBuilder.prototype, "setDescription").mockReturnThis(),
        setVersion: vi.spyOn(DocumentBuilder.prototype, "setVersion").mockReturnThis(),
        addApiKey: vi.spyOn(DocumentBuilder.prototype, "addApiKey").mockReturnThis(),
        build: vi.spyOn(DocumentBuilder.prototype, "build").mockReturnValue({} as Omit<OpenAPIObject, "paths">),
      },
    };
  });

  it("should set title when called.", () => {
    getSwaggerConfig();

    expect(mocks.DocumentBuilder.setTitle).toHaveBeenCalledExactlyOnceWith("Goat It API Reference Documentation");
  });

  it("should set description when called.", () => {
    getSwaggerConfig();

    expect(mocks.DocumentBuilder.setDescription).toHaveBeenCalledExactlyOnceWith(packageJson.description);
  });

  it("should set version when called.", () => {
    getSwaggerConfig();

    expect(mocks.DocumentBuilder.setVersion).toHaveBeenCalledExactlyOnceWith(packageJson.version);
  });

  it("should declare the API key security scheme when called.", () => {
    getSwaggerConfig();

    expect(mocks.DocumentBuilder.addApiKey).toHaveBeenCalledExactlyOnceWith(
      { type: "apiKey", in: "header", name: API_KEY_HEADER, description: SWAGGER_API_KEY_SCHEME_DESCRIPTION },
      SWAGGER_API_KEY_SCHEME_NAME,
    );
  });

  it("should build document when called.", () => {
    getSwaggerConfig();

    expect(mocks.DocumentBuilder.build).toHaveBeenCalledExactlyOnceWith();
  });
});

describe(createSwaggerDocument, () => {
  let mocks: {
    DocumentBuilder: {
      setTitle: MockInstance;
      setDescription: MockInstance;
      setVersion: MockInstance;
      addApiKey: MockInstance;
      build: MockInstance;
    };
    SwaggerModule: {
      createDocument: MockInstance;
    };
  };

  beforeEach(() => {
    mocks = {
      DocumentBuilder: {
        setTitle: vi.spyOn(DocumentBuilder.prototype, "setTitle").mockReturnThis(),
        setDescription: vi.spyOn(DocumentBuilder.prototype, "setDescription").mockReturnThis(),
        setVersion: vi.spyOn(DocumentBuilder.prototype, "setVersion").mockReturnThis(),
        addApiKey: vi.spyOn(DocumentBuilder.prototype, "addApiKey").mockReturnThis(),
        build: vi.spyOn(DocumentBuilder.prototype, "build").mockReturnValue({} as Omit<OpenAPIObject, "paths">),
      },
      SwaggerModule: {
        createDocument: vi.spyOn(SwaggerModule, "createDocument").mockReturnValue({ openapi: "3.0.0", paths: {}, components: { schemas: {} } } as OpenAPIObject),
      },
    };
  });

  it("should create swagger document when called.", () => {
    const mockedApp = {} as NestFastifyApplication;
    createSwaggerDocument(mockedApp);

    expect(mocks.SwaggerModule.createDocument).toHaveBeenCalledExactlyOnceWith(mockedApp, {});
  });

  it("should clean up open api doc when called.", () => {
    const mockedApp = {} as NestFastifyApplication;
    const expectedDocument = { openapi: "3.0.0", paths: {}, components: { schemas: {} } } as OpenAPIObject;
    mocks.SwaggerModule.createDocument.mockReturnValue(expectedDocument);
    const result = createSwaggerDocument(mockedApp);

    expect(result).toStrictEqual(expectedDocument);
  });
});

describe(setupSwaggerModule, () => {
  let mocks: {
    DocumentBuilder: {
      setTitle: MockInstance;
      setDescription: MockInstance;
      setVersion: MockInstance;
      addApiKey: MockInstance;
      build: MockInstance;
    };
    SwaggerModule: {
      createDocument: MockInstance;
      setup: MockInstance;
    };
    cleanupOpenApiDoc: MockInstance;
  };

  beforeEach(() => {
    mocks = {
      DocumentBuilder: {
        setTitle: vi.spyOn(DocumentBuilder.prototype, "setTitle").mockReturnThis(),
        setDescription: vi.spyOn(DocumentBuilder.prototype, "setDescription").mockReturnThis(),
        setVersion: vi.spyOn(DocumentBuilder.prototype, "setVersion").mockReturnThis(),
        addApiKey: vi.spyOn(DocumentBuilder.prototype, "addApiKey").mockReturnThis(),
        build: vi.spyOn(DocumentBuilder.prototype, "build").mockReturnValue({} as Omit<OpenAPIObject, "paths">),
      },
      SwaggerModule: {
        createDocument: vi.spyOn(SwaggerModule, "createDocument").mockReturnValue({ openapi: "3.0.0", paths: {}, components: { schemas: {} } } as OpenAPIObject),
        setup: vi.spyOn(SwaggerModule, "setup").mockReturnValue(undefined),
      },
      cleanupOpenApiDoc: vi.mocked(cleanupOpenApiDoc),
    };
  });

  it("should setup Swagger module when called.", () => {
    const mockedApp = {} as NestFastifyApplication;
    const expectedDocument = { openapi: "3.0.0", paths: {}, components: { schemas: {} } } as OpenAPIObject;
    const expectedSwaggerOptions: SwaggerCustomOptions = {
      customSiteTitle: "Goat It API Reference Documentation",
    };
    mocks.cleanupOpenApiDoc.mockReturnValue(expectedDocument);
    setupSwaggerModule(mockedApp);

    expect(mocks.SwaggerModule.setup).toHaveBeenCalledExactlyOnceWith("/docs", mockedApp, expectedDocument, expectedSwaggerOptions);
  });
});

describe(shouldWarnAboutSwaggerProductionExposure, () => {
  const originalNodeEnv: { value?: string } = {};

  beforeEach(() => {
    originalNodeEnv.value = process.env.NODE_ENV;
  });

  afterEach(() => {
    if (originalNodeEnv.value === undefined) {
      Reflect.deleteProperty(process.env, "NODE_ENV");
    } else {
      process.env.NODE_ENV = originalNodeEnv.value;
    }
  });

  it.each<{
    test: string;
    isSwaggerEnabled: boolean;
    nodeEnv: string;
    expected: boolean;
  }>([
    {
      test: "should return true when swagger is enabled in production.",
      isSwaggerEnabled: true,
      nodeEnv: "production",
      expected: true,
    },
    {
      test: "should return false when swagger is disabled in production.",
      isSwaggerEnabled: false,
      nodeEnv: "production",
      expected: false,
    },
    {
      test: "should return false when swagger is enabled outside production.",
      isSwaggerEnabled: true,
      nodeEnv: "development",
      expected: false,
    },
    {
      test: "should return false when swagger is disabled outside production.",
      isSwaggerEnabled: false,
      nodeEnv: "development",
      expected: false,
    },
  ])("$test", ({ isSwaggerEnabled, nodeEnv, expected }) => {
    process.env.NODE_ENV = nodeEnv;

    expect(shouldWarnAboutSwaggerProductionExposure(isSwaggerEnabled)).toBe(expected);
  });
});