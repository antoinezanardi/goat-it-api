import { applyDecorators, HttpStatus } from "@nestjs/common";
import { ApiResponse } from "@nestjs/swagger";

import { SWAGGER_ERROR_RESPONSE_DESCRIPTIONS } from "@src/infrastructure/api/server/swagger/constants/swagger.constants";

import { ApiResponseExceptionNestZodDto } from "@shared/infrastructure/http/dto/api-response-exception/api-response-exception.dto";

/**
 * Documents the error responses every API-key-protected operation returns: 400, 401, 429 and the generic 500.
 *
 * The throttler runs before the authentication guards, so 429 is reachable without a valid key. Apply it once on a guarded controller to cover every operation instead of repeating the four responses on each route.
 */
function ApiCommonErrorResponses(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: SWAGGER_ERROR_RESPONSE_DESCRIPTIONS.BAD_REQUEST,
      type: ApiResponseExceptionNestZodDto,
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: SWAGGER_ERROR_RESPONSE_DESCRIPTIONS.UNAUTHORIZED,
      type: ApiResponseExceptionNestZodDto,
    }),
    ApiResponse({
      status: HttpStatus.TOO_MANY_REQUESTS,
      description: SWAGGER_ERROR_RESPONSE_DESCRIPTIONS.TOO_MANY_REQUESTS,
      type: ApiResponseExceptionNestZodDto,
    }),
    ApiResponse({
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      description: SWAGGER_ERROR_RESPONSE_DESCRIPTIONS.INTERNAL_SERVER_ERROR,
      type: ApiResponseExceptionNestZodDto,
    }),
  );
}

/**
 * Documents a 404 response for an operation whose referenced question, question theme or theme assignment may be missing.
 */
function ApiNotFoundErrorResponse(): MethodDecorator & ClassDecorator {
  return applyDecorators(ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: SWAGGER_ERROR_RESPONSE_DESCRIPTIONS.NOT_FOUND,
    type: ApiResponseExceptionNestZodDto,
  }));
}

/**
 * Documents a 409 response for an operation that can conflict with the stored state, such as a duplicate slug or a referenced theme.
 */
function ApiConflictErrorResponse(): MethodDecorator & ClassDecorator {
  return applyDecorators(ApiResponse({
    status: HttpStatus.CONFLICT,
    description: SWAGGER_ERROR_RESPONSE_DESCRIPTIONS.CONFLICT,
    type: ApiResponseExceptionNestZodDto,
  }));
}

export { ApiCommonErrorResponses, ApiConflictErrorResponse, ApiNotFoundErrorResponse };