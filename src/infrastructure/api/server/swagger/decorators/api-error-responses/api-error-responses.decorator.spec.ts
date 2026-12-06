import { Reflector } from "@nestjs/core";

import {
  SWAGGER_ERROR_RESPONSE_DESCRIPTIONS,
  SWAGGER_RETRY_AFTER_HEADER_DESCRIPTION,
} from "@src/infrastructure/api/server/swagger/constants/swagger.constants";
import { ApiCommonErrorResponses, ApiConflictErrorResponse, ApiNotFoundErrorResponse } from "@src/infrastructure/api/server/swagger/decorators/api-error-responses/api-error-responses.decorator";
import { MINIMUM_RETRY_AFTER_SECONDS, RETRY_AFTER_HEADER_NAME } from "@src/infrastructure/api/server/throttler/constants/throttler.constants";

import { ApiResponseExceptionNestZodDto } from "@shared/infrastructure/http/dto/api-response-exception/api-response-exception.dto";

import type { Type } from "@nestjs/common";

const SWAGGER_API_RESPONSE_METADATA_KEY = "swagger/apiResponse";

type SwaggerApiResponseMetadata = Record<number, {
  type: Type<unknown>;
  isArray: boolean;
  description: string;
  headers?: Record<string, {
    description: string;
    schema: {
      type: string;
      minimum: number;
    };
  }>;
}>;

@ApiCommonErrorResponses()
class StubController {
  private readonly isHandlerReachable = true;

  @ApiNotFoundErrorResponse()
  public notFoundHandler(): boolean {
    return this.isHandlerReachable;
  }

  @ApiConflictErrorResponse()
  public conflictHandler(): boolean {
    return this.isHandlerReachable;
  }
}

describe(ApiCommonErrorResponses, () => {
  it("should document the common error responses when applied to a controller.", () => {
    const reflector = new Reflector();
    const responses = reflector.get<SwaggerApiResponseMetadata>(SWAGGER_API_RESPONSE_METADATA_KEY, StubController);

    expect(responses).toStrictEqual<SwaggerApiResponseMetadata>({
      400: {
        type: ApiResponseExceptionNestZodDto,
        isArray: false,
        description: SWAGGER_ERROR_RESPONSE_DESCRIPTIONS.BAD_REQUEST,
      },
      401: {
        type: ApiResponseExceptionNestZodDto,
        isArray: false,
        description: SWAGGER_ERROR_RESPONSE_DESCRIPTIONS.UNAUTHORIZED,
      },
      429: {
        type: ApiResponseExceptionNestZodDto,
        isArray: false,
        description: SWAGGER_ERROR_RESPONSE_DESCRIPTIONS.TOO_MANY_REQUESTS,
        headers: {
          [RETRY_AFTER_HEADER_NAME]: {
            description: SWAGGER_RETRY_AFTER_HEADER_DESCRIPTION,
            schema: {
              type: "integer",
              minimum: MINIMUM_RETRY_AFTER_SECONDS,
            },
          },
        },
      },
      500: {
        type: ApiResponseExceptionNestZodDto,
        isArray: false,
        description: SWAGGER_ERROR_RESPONSE_DESCRIPTIONS.INTERNAL_SERVER_ERROR,
      },
    });
  });
});

describe(ApiNotFoundErrorResponse, () => {
  it("should document the not found error response when applied to a route.", () => {
    const reflector = new Reflector();
    const responses = reflector.get<SwaggerApiResponseMetadata>(SWAGGER_API_RESPONSE_METADATA_KEY, StubController.prototype.notFoundHandler);

    expect(responses).toStrictEqual<SwaggerApiResponseMetadata>({
      404: {
        type: ApiResponseExceptionNestZodDto,
        isArray: false,
        description: SWAGGER_ERROR_RESPONSE_DESCRIPTIONS.NOT_FOUND,
      },
    });
  });
});

describe(ApiConflictErrorResponse, () => {
  it("should document the conflict error response when applied to a route.", () => {
    const reflector = new Reflector();
    const responses = reflector.get<SwaggerApiResponseMetadata>(SWAGGER_API_RESPONSE_METADATA_KEY, StubController.prototype.conflictHandler);

    expect(responses).toStrictEqual<SwaggerApiResponseMetadata>({
      409: {
        type: ApiResponseExceptionNestZodDto,
        isArray: false,
        description: SWAGGER_ERROR_RESPONSE_DESCRIPTIONS.CONFLICT,
      },
    });
  });
});