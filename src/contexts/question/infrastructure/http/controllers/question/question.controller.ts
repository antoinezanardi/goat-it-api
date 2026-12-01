import { Body, Controller, Get, HttpStatus, Param, Post, Query } from "@nestjs/common";
import { ApiOperation, ApiSecurity } from "@nestjs/swagger";
import { ZodResponse } from "nestjs-zod";

import { GameAuth } from "@src/infrastructure/api/auth/providers/decorators/game-auth/game-auth.decorator";
import { SWAGGER_API_KEY_SCHEME_NAME, SWAGGER_TAGS } from "@src/infrastructure/api/server/swagger/constants/swagger.constants";
import { ApiCommonErrorResponses, ApiNotFoundErrorResponse } from "@src/infrastructure/api/server/swagger/decorators/api-error-responses/api-error-responses.decorator";

import { createFindAllOptionsFromQueryDto } from "@shared/application/mappers/find-all-query-dto/find-all-query-dto.mappers";
import { MongoIdPipe } from "@shared/infrastructure/http/pipes/mongo/mongo-id/mongo-id.pipe";
import { Localization } from "@shared/infrastructure/http/decorators/localization/localization.decorator";

import { QUESTION_ROUTE_PREFIX } from "@question/infrastructure/http/controllers/question/constants/question.constants";
import { createPublicQuestionFilterOptionsFromQueryDto } from "@question/application/mappers/question-filter-query-dto/question-filter-query-dto.mappers";
import { FindRandomQuestionsBodyNestZodDto } from "@question/infrastructure/http/dto/find-random-questions-body/find-random-questions-body.dto";
import { FindQuestionsQueryNestZodDto } from "@question/infrastructure/http/dto/find-questions-query/find-questions-query.dto";
import { FindQuestionByIdUseCase } from "@question/application/use-cases/find-question-by-id/find-question-by-id.use-case";
import { FindRandomQuestionsUseCase } from "@question/application/use-cases/find-random-questions/find-random-questions.use-case";
import { createFindRandomQuestionsOptionsFromBodyDto } from "@question/application/mappers/find-random-options/find-random-options.mappers";
import { createQuestionDtoFromEntity } from "@question/application/mappers/question.mappers";
import { FindQuestionsUseCase } from "@question/application/use-cases/find-questions/find-questions.use-case";
import { QuestionNestZodDto } from "@question/infrastructure/http/dto/question/question.dto";

import type { QuestionDto } from "@question/application/dto/question/question.dto.shape";
import type { FindQuestionsQueryDto } from "@question/application/dto/find-questions-query/find-questions-query.dto.shape";
import type { LocalizationOptions } from "@shared/domain/value-objects/locale/locale.types";

@ApiSecurity(SWAGGER_API_KEY_SCHEME_NAME)
@ApiCommonErrorResponses()
@GameAuth()
@Controller(QUESTION_ROUTE_PREFIX)
export class QuestionController {
  public constructor(
    private readonly findQuestionsUseCase: FindQuestionsUseCase,
    private readonly findRandomQuestionsUseCase: FindRandomQuestionsUseCase,
    private readonly findQuestionByIdUseCase: FindQuestionByIdUseCase,
  ) {}

  @Get()
  @ApiOperation({
    tags: [SWAGGER_TAGS.QUESTIONS],
    summary: "Get all questions",
    description: "Get the list of all questions available in the database in the desired localization.",
  })
  @ZodResponse({
    status: HttpStatus.OK,
    type: [QuestionNestZodDto],
  })
  public async findQuestions(
    @Query() queryDto: FindQuestionsQueryNestZodDto,
    @Localization() localization: LocalizationOptions,
  ): Promise<QuestionDto[]> {
    const findAllOptions = createFindAllOptionsFromQueryDto(queryDto, (dto: FindQuestionsQueryDto) => createPublicQuestionFilterOptionsFromQueryDto(dto, localization.locale));
    const questions = await this.findQuestionsUseCase.list(findAllOptions);

    return questions.map(question => createQuestionDtoFromEntity(question, localization));
  }

  @Post("/search/random")
  @ApiOperation({
    tags: [SWAGGER_TAGS.QUESTIONS],
    summary: "Get random questions",
    description: "Get a random set of active questions for the game in the desired localization.",
  })
  @ZodResponse({
    status: HttpStatus.OK,
    type: [QuestionNestZodDto],
  })
  public async findRandomQuestions(
    @Body() bodyDto: FindRandomQuestionsBodyNestZodDto,
    @Localization() localization: LocalizationOptions,
  ): Promise<QuestionDto[]> {
    const findRandomOptions = createFindRandomQuestionsOptionsFromBodyDto(bodyDto, localization.locale);
    const questions = await this.findRandomQuestionsUseCase.list(findRandomOptions);

    return questions.map(question => createQuestionDtoFromEntity(question, localization));
  }

  @Get("/:id")
  @ApiOperation({
    tags: [SWAGGER_TAGS.QUESTIONS],
    summary: "Get question by ID",
    description: "Get a specific question by its unique identifier in the desired localization.",
  })
  @ApiNotFoundErrorResponse()
  @ZodResponse({
    status: HttpStatus.OK,
    type: QuestionNestZodDto,
  })
  public async findQuestionById(
    @Param("id", MongoIdPipe) id: string,
    @Localization() localization: LocalizationOptions,
  ): Promise<QuestionDto> {
    const question = await this.findQuestionByIdUseCase.getById(id);

    return createQuestionDtoFromEntity(question, localization);
  }
}