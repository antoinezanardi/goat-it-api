import { Body, Controller, Delete, Get, HttpStatus, Param, Patch, Post, Query } from "@nestjs/common";
import { ApiOperation, ApiSecurity } from "@nestjs/swagger";
import { ZodResponse } from "nestjs-zod";

import { AdminAuth } from "@src/infrastructure/api/auth/providers/decorators/admin-auth/admin-auth.decorator";
import { SWAGGER_API_KEY_SCHEME_NAME, SWAGGER_TAGS } from "@src/infrastructure/api/server/swagger/constants/swagger.constants";
import { ApiCommonErrorResponses, ApiConflictErrorResponse, ApiNotFoundErrorResponse } from "@src/infrastructure/api/server/swagger/decorators/api-error-responses/api-error-responses.decorator";

import { createFindAllOptionsFromQueryDto } from "@shared/application/mappers/find-all-query-dto/find-all-query-dto.mappers";
import { CONTROLLER_PREFIX_ADMIN } from "@shared/infrastructure/http/constants/controller-prefixes.constants";
import { MongoIdPipe } from "@shared/infrastructure/http/pipes/mongo/mongo-id/mongo-id.pipe";

import { QUESTION_ROUTE_PREFIX } from "@question/infrastructure/http/controllers/question/constants/question.constants";
import { createQuestionFilterOptionsFromQueryDto } from "@question/application/mappers/question-filter-query-dto/question-filter-query-dto.mappers";
import { QuestionModificationNestZodDto } from "@question/infrastructure/http/dto/question-modification/question-modification.dto";
import { QuestionCreationNestZodDto } from "@question/infrastructure/http/dto/question-creation/question-creation.dto";
import { QuestionThemeAssignmentCreationNestZodDto } from "@question/infrastructure/http/dto/question-creation/question-theme-assignment-creation/question-theme-assignment-creation.dto";
import { QuestionThemeAssignmentModificationNestZodDto } from "@question/infrastructure/http/dto/question-theme-assignment-modification/question-theme-assignment-modification.dto";
import { AdminFindQuestionsQueryNestZodDto } from "@question/infrastructure/http/dto/admin-find-questions-query/admin-find-questions-query.dto";
import { RemoveThemeFromQuestionUseCase } from "@question/application/use-cases/question-theme-assignment/remove-theme-from-question/remove-theme-from-question.use-case";
import { createQuestionThemeAssignmentCreationCommandFromDto, createQuestionThemeAssignmentModificationCommandFromDto } from "@question/application/mappers/question-theme-assignment/question-theme-assignment.mappers";
import { AssignThemeToQuestionUseCase } from "@question/application/use-cases/question-theme-assignment/assign-theme-to-question/assign-theme-to-question.use-case";
import { ModifyQuestionThemeAssignmentUseCase } from "@question/application/use-cases/question-theme-assignment/modify-question-theme-assignment/modify-question-theme-assignment.use-case";
import { ArchiveQuestionUseCase } from "@question/application/use-cases/archive-question/archive-question.use-case";
import { ModifyQuestionUseCase } from "@question/application/use-cases/modify-question/modify-question.use-case";
import { createQuestionModificationCommandFromDto, createQuestionCreationCommandFromDto, createAdminQuestionDtoFromEntity } from "@question/application/mappers/question.mappers";
import { CreateQuestionUseCase } from "@question/application/use-cases/create-question/create-question.use-case";
import { FindQuestionByIdUseCase } from "@question/application/use-cases/find-question-by-id/find-question-by-id.use-case";
import { GetQuestionStatsUseCase } from "@question/application/use-cases/get-question-stats/get-question-stats.use-case";
import { AdminQuestionNestZodDto } from "@question/infrastructure/http/dto/admin-question/admin-question.dto";
import { QuestionStatsNestZodDto } from "@question/infrastructure/http/dto/question-stats/question-stats.dto";
import { FindQuestionsUseCase } from "@question/application/use-cases/find-questions/find-questions.use-case";

import type { AdminQuestionDto } from "@question/application/dto/admin-question/admin-question.dto.shape";
import type { QuestionStatsDto } from "@question/application/dto/question-stats/question-stats.dto.shape";

@ApiSecurity(SWAGGER_API_KEY_SCHEME_NAME)
@ApiCommonErrorResponses()
@AdminAuth()
@Controller(`${CONTROLLER_PREFIX_ADMIN}/${QUESTION_ROUTE_PREFIX}`)
export class AdminQuestionController {
  public constructor(
    private readonly findQuestionsUseCase: FindQuestionsUseCase,
    private readonly getQuestionStatsUseCase: GetQuestionStatsUseCase,
    private readonly findQuestionByIdUseCase: FindQuestionByIdUseCase,
    private readonly createQuestionUseCase: CreateQuestionUseCase,
    private readonly archiveQuestionUseCase: ArchiveQuestionUseCase,
    private readonly modifyQuestionUseCase: ModifyQuestionUseCase,
    private readonly assignThemeToQuestionUseCase: AssignThemeToQuestionUseCase,
    private readonly removeThemeFromQuestionUseCase: RemoveThemeFromQuestionUseCase,
    private readonly modifyQuestionThemeAssignmentUseCase: ModifyQuestionThemeAssignmentUseCase,
  ) {}

  @Get()
  @ApiOperation({
    tags: [
      SWAGGER_TAGS.ADMIN,
      SWAGGER_TAGS.QUESTIONS,
    ],
    summary: "Get all questions for backend administration",
    description: "Get the list of all questions available in the database with detailed structure for backend administration.",
  })
  @ZodResponse({
    status: HttpStatus.OK,
    type: [AdminQuestionNestZodDto],
  })
  public async findQuestions(@Query() queryDto: AdminFindQuestionsQueryNestZodDto): Promise<AdminQuestionDto[]> {
    const findAllOptions = createFindAllOptionsFromQueryDto(queryDto, createQuestionFilterOptionsFromQueryDto);
    const questions = await this.findQuestionsUseCase.list(findAllOptions);

    return questions.map(question => createAdminQuestionDtoFromEntity(question));
  }

  @Get("/stats")
  @ApiOperation({
    tags: [
      SWAGGER_TAGS.ADMIN,
      SWAGGER_TAGS.QUESTIONS,
    ],
    summary: "Get question statistics for dashboard",
    description: "Returns aggregated statistics about questions including counts by status, category, cognitive difficulty, author role, and rejection type.",
  })
  @ZodResponse({
    status: HttpStatus.OK,
    type: QuestionStatsNestZodDto,
  })
  public async getQuestionStats(): Promise<QuestionStatsDto> {
    return this.getQuestionStatsUseCase.getStats();
  }

  @Get("/:id")
  @ApiOperation({
    tags: [
      SWAGGER_TAGS.ADMIN,
      SWAGGER_TAGS.QUESTIONS,
    ],
    summary: "Get question by ID for backend administration",
    description: "Get a specific question by its unique identifier with detailed structure for backend administration.",
  })
  @ApiNotFoundErrorResponse()
  @ZodResponse({
    status: HttpStatus.OK,
    type: AdminQuestionNestZodDto,
  })
  public async findQuestionById(@Param("id", MongoIdPipe) id: string): Promise<AdminQuestionDto> {
    const question = await this.findQuestionByIdUseCase.getById(id);

    return createAdminQuestionDtoFromEntity(question);
  }

  @Post()
  @ApiOperation({
    tags: [
      SWAGGER_TAGS.ADMIN,
      SWAGGER_TAGS.QUESTIONS,
    ],
    summary: "Create a new question for backend administration",
    description: "Create a new question in the database with the provided details for backend administration.",
  })
  @ApiNotFoundErrorResponse()
  @ZodResponse({
    status: HttpStatus.CREATED,
    type: AdminQuestionNestZodDto,
  })
  public async createQuestion(@Body() questionCreationDto: QuestionCreationNestZodDto): Promise<AdminQuestionDto> {
    const questionCreationCommand = createQuestionCreationCommandFromDto(questionCreationDto);
    const question = await this.createQuestionUseCase.create(questionCreationCommand);

    return createAdminQuestionDtoFromEntity(question);
  }

  @Patch("/:id")
  @ApiOperation({
    tags: [
      SWAGGER_TAGS.ADMIN,
      SWAGGER_TAGS.QUESTIONS,
    ],
    summary: "Modify a question",
    description: "Partially modify a question's fields. Only provided fields are updated; an empty nested object is ignored. Content fields deep-merge by locale.",
  })
  @ApiNotFoundErrorResponse()
  @ZodResponse({
    status: HttpStatus.OK,
    type: AdminQuestionNestZodDto,
  })
  public async modifyQuestion(
    @Param("id", MongoIdPipe) id: string,
    @Body() questionModificationDto: QuestionModificationNestZodDto,
  ): Promise<AdminQuestionDto> {
    const questionModificationCommand = createQuestionModificationCommandFromDto(id, questionModificationDto);
    const modifiedQuestion = await this.modifyQuestionUseCase.modify(questionModificationCommand);

    return createAdminQuestionDtoFromEntity(modifiedQuestion);
  }

  @Post("/:id/archive")
  @ApiOperation({
    tags: [
      SWAGGER_TAGS.ADMIN,
      SWAGGER_TAGS.QUESTIONS,
    ],
    summary: "Archive a question",
    description: `Archive a specific question by its unique identifier. Returns the archived question with detailed structure for backend administration. An already archived question cannot be archived again.`,
  })
  @ApiNotFoundErrorResponse()
  @ZodResponse({
    status: HttpStatus.OK,
    type: AdminQuestionNestZodDto,
  })
  public async archiveQuestion(@Param("id", MongoIdPipe) id: string): Promise<AdminQuestionDto> {
    const archivedQuestion = await this.archiveQuestionUseCase.archive(id);

    return createAdminQuestionDtoFromEntity(archivedQuestion);
  }

  @Post("/:id/themes")
  @ApiOperation({
    tags: [
      SWAGGER_TAGS.ADMIN,
      SWAGGER_TAGS.QUESTIONS,
    ],
    summary: "Assign a theme to a question",
    description: `Assign a specific theme to a question by its unique identifier. Returns the updated question with detailed structure for backend administration.`,
  })
  @ApiNotFoundErrorResponse()
  @ApiConflictErrorResponse()
  @ZodResponse({
    status: HttpStatus.CREATED,
    type: AdminQuestionNestZodDto,
  })
  public async assignThemeToQuestion(
    @Param("id", MongoIdPipe) questionId: string,
    @Body() questionThemeAssignmentCreationDto: QuestionThemeAssignmentCreationNestZodDto,
  ): Promise<AdminQuestionDto> {
    const questionThemeAssignmentCreationCommand = createQuestionThemeAssignmentCreationCommandFromDto(questionId, questionThemeAssignmentCreationDto);
    const updatedQuestion = await this.assignThemeToQuestionUseCase.assign(questionThemeAssignmentCreationCommand);

    return createAdminQuestionDtoFromEntity(updatedQuestion);
  }

  @Delete("/:id/themes/:themeId")
  @ApiOperation({
    tags: [
      SWAGGER_TAGS.ADMIN,
      SWAGGER_TAGS.QUESTIONS,
    ],
    summary: "Remove a theme from a question",
    description: `Remove a specific theme from a question by its unique identifier. Returns the updated question with detailed structure for backend administration.`,
  })
  @ApiNotFoundErrorResponse()
  @ZodResponse({
    status: HttpStatus.OK,
    type: AdminQuestionNestZodDto,
  })
  public async removeThemeFromQuestion(
    @Param("id", MongoIdPipe) questionId: string,
    @Param("themeId", MongoIdPipe) themeId: string,
  ): Promise<AdminQuestionDto> {
    const updatedQuestion = await this.removeThemeFromQuestionUseCase.remove({
      questionId,
      themeId,
    });

    return createAdminQuestionDtoFromEntity(updatedQuestion);
  }

  @Patch("/:id/themes/:themeId")
  @ApiOperation({
    tags: [
      SWAGGER_TAGS.ADMIN,
      SWAGGER_TAGS.QUESTIONS,
    ],
    summary: "Modify a theme assignment on a question",
    description: `Modify a specific theme assignment on a question. Can change isPrimary and isHint flags. Setting isPrimary to true will automatically demote the current primary theme.`,
  })
  @ApiNotFoundErrorResponse()
  @ZodResponse({
    status: HttpStatus.OK,
    type: AdminQuestionNestZodDto,
  })
  public async modifyQuestionThemeAssignment(
    @Param("id", MongoIdPipe) questionId: string,
    @Param("themeId", MongoIdPipe) themeId: string,
    @Body() questionThemeAssignmentModificationDto: QuestionThemeAssignmentModificationNestZodDto,
  ): Promise<AdminQuestionDto> {
    const command = createQuestionThemeAssignmentModificationCommandFromDto(questionId, themeId, questionThemeAssignmentModificationDto);
    const updatedQuestion = await this.modifyQuestionThemeAssignmentUseCase.modify(command);

    return createAdminQuestionDtoFromEntity(updatedQuestion);
  }
}