import { getModelToken } from "@nestjs/mongoose";
import { Test } from "@nestjs/testing";
import { Types } from "mongoose";

import { buildMongooseAggregationSortStages } from "@shared/infrastructure/persistence/mongoose/helpers/mongoose/mongoose.helpers";
import { LOCALES } from "@shared/domain/value-objects/locale/locale.constants";

import * as arrayHelpers from "@question/infrastructure/persistence/mongoose/repository/helpers/array/array.helpers";
import * as questionMongooseMappers from "@question/infrastructure/persistence/mongoose/mappers/question.mongoose.mappers";
import { QUESTION_MONGOOSE_REPOSITORY_PIPELINE } from "@question/infrastructure/persistence/mongoose/repository/pipelines/question.mongoose.repository.pipeline";
import { QUESTION_STATS_MONGOOSE_REPOSITORY_PIPELINE } from "@question/infrastructure/persistence/mongoose/repository/pipelines/question-stats/question-stats.mongoose.repository.pipeline";
import { QuestionMongooseRepository } from "@question/infrastructure/persistence/mongoose/repository/question.mongoose.repository";
import { QuestionMongooseSchema } from "@question/infrastructure/persistence/mongoose/schemas/question.mongoose.schema";
import { QUESTION_STATUS_ACTIVE, QUESTION_STATUS_ARCHIVED, QUESTION_STATUS_PENDING, QUESTION_SORTABLE_FIELDS, QUESTION_THEME_ASSIGNMENTS_MAX_ITEMS } from "@question/domain/constants/question.constants";
import { QUESTION_SEMANTIC_SORT_ORDERS } from "@question/infrastructure/persistence/mongoose/constants/question.mongoose.constants";

import { createMockedQuestionMongooseModel } from "@mocks/contexts/question/infrastructure/persistence/mongoose/question.mongoose.model.mock";

import { createFakeQuestionDocument } from "@faketories/contexts/question/mongoose/mongoose-document/question.mongoose-document.faketory";
import { createFakeQuestion, createFakeQuestionThemeAssignment } from "@faketories/contexts/question/entity/question.entity.faketory";
import { createFakeQuestionTheme } from "@faketories/contexts/question-theme/entity/question-theme.entity.faketory";
import { createFakeQuestionAggregate } from "@faketories/contexts/question/aggregate/question.aggregate.faketory";
import { createFakeQuestionCreationContract } from "@faketories/contexts/question/repository-contracts/question.repository-contracts.faketory";
import { createFakeQuestionModificationContract } from "@faketories/contexts/question/repository-contracts/question-modification/question-modification.repository-contracts.faketory";
import { createFakeQuestionMongooseInsertPayload, createFakeQuestionThemeAssignmentMongooseInsertPayload } from "@faketories/contexts/question/mongoose/mongoose-insert-payload/question.mongoose-insert-payload.faketory";
import { createFakeQuestionThemeAssignmentCreationContract } from "@faketories/contexts/question/repository-contracts/question-theme-assignment/question-theme-assignment.repository-contracts.faketory";
import { createFakeFindAllOptions } from "@faketories/shared/domain/find-all-options.faketory";
import { createFakeFindRandomQuestionsOptions } from "@faketories/contexts/question/domain/find-random-questions-options.faketory";

import type { QuestionCategory, QuestionCognitiveDifficulty } from "@question/domain/types/question.value-objects";
import type { UpdateQuery } from "mongoose";
import type { Mock } from "vitest";
import type { TestingModule } from "@nestjs/testing";
import type { FindAllOptions } from "@shared/domain/types/find/find.types";
import type { Locale } from "@shared/domain/value-objects/locale/locale.types";
import type { QuestionFilterOptions, QuestionSortableField } from "@question/domain/types/question.types";
import type { QuestionMongooseDocument, QuestionStatsAggregationResult } from "@question/infrastructure/persistence/mongoose/types/question.mongoose.types";

describe(QuestionMongooseRepository, () => {
  let repositories: { question: QuestionMongooseRepository };
  let mocks: {
    models: {
      question: ReturnType<typeof createMockedQuestionMongooseModel>;
    };
    mappers: {
      question: {
        createQuestionFromAggregate: Mock;
        createQuestionMongooseInsertPayloadFromContract: Mock;
        createQuestionThemeAssignmentMongooseInsertPayloadFromContract: Mock;
      };
    };
  };

  beforeEach(async() => {
    mocks = {
      models: {
        question: createMockedQuestionMongooseModel(),
      },
      mappers: {
        question: {
          createQuestionFromAggregate: vi.spyOn(questionMongooseMappers, "createQuestionFromAggregate").mockImplementation(vi.fn()),
          createQuestionMongooseInsertPayloadFromContract: vi.spyOn(questionMongooseMappers, "createQuestionMongooseInsertPayloadFromContract").mockImplementation(vi.fn()),
          createQuestionThemeAssignmentMongooseInsertPayloadFromContract: vi.spyOn(
            questionMongooseMappers,
            "createQuestionThemeAssignmentMongooseInsertPayloadFromContract",
          ).mockImplementation(vi.fn()),
        },
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        {
          provide: getModelToken(QuestionMongooseSchema.name),
          useValue: mocks.models.question,
        },
        QuestionMongooseRepository,
      ],
    }).compile();

    repositories = { question: module.get<QuestionMongooseRepository>(QuestionMongooseRepository) };
  });

  describe(QuestionMongooseRepository.prototype.findAll, () => {
    let findAllOptions: FindAllOptions<QuestionSortableField, QuestionFilterOptions>;

    beforeEach(() => {
      findAllOptions = createFakeFindAllOptions(QUESTION_SORTABLE_FIELDS, { sort: { sortBy: "createdAt", sortOrder: "asc" }, limit: undefined });
    });

    it("should aggregate with pipeline and ascending sort stage when sort order is asc.", async() => {
      findAllOptions = createFakeFindAllOptions(QUESTION_SORTABLE_FIELDS, { sort: { sortOrder: "asc", sortBy: "createdAt" }, limit: undefined });
      await repositories.question.findAll(findAllOptions);
      const expectedSortStages = buildMongooseAggregationSortStages(findAllOptions.sort, QUESTION_SEMANTIC_SORT_ORDERS);
      const expectedPipeline = [...QUESTION_MONGOOSE_REPOSITORY_PIPELINE, ...expectedSortStages];

      expect(mocks.models.question.aggregate).toHaveBeenCalledExactlyOnceWith(expectedPipeline);
    });

    it("should aggregate with pipeline and descending sort stage when sort order is desc.", async() => {
      findAllOptions = createFakeFindAllOptions(QUESTION_SORTABLE_FIELDS, { sort: { sortOrder: "desc", sortBy: "category" }, limit: undefined });
      await repositories.question.findAll(findAllOptions);
      const expectedSortStages = buildMongooseAggregationSortStages(findAllOptions.sort, QUESTION_SEMANTIC_SORT_ORDERS);
      const expectedPipeline = [...QUESTION_MONGOOSE_REPOSITORY_PIPELINE, ...expectedSortStages];

      expect(mocks.models.question.aggregate).toHaveBeenCalledExactlyOnceWith(expectedPipeline);
    });

    it("should aggregate with pipeline and semantic sort stages when sort field has a semantic order.", async() => {
      findAllOptions = createFakeFindAllOptions(QUESTION_SORTABLE_FIELDS, { sort: { sortOrder: "asc", sortBy: "status" }, limit: undefined });
      await repositories.question.findAll(findAllOptions);
      const expectedSortStages = buildMongooseAggregationSortStages(findAllOptions.sort, QUESTION_SEMANTIC_SORT_ORDERS);
      const expectedPipeline = [...QUESTION_MONGOOSE_REPOSITORY_PIPELINE, ...expectedSortStages];

      expect(mocks.models.question.aggregate).toHaveBeenCalledExactlyOnceWith(expectedPipeline);
    });

    it("should aggregate with pipeline and semantic sort stages in descending order when sort field has a semantic order and direction is desc.", async() => {
      findAllOptions = createFakeFindAllOptions(QUESTION_SORTABLE_FIELDS, { sort: { sortOrder: "desc", sortBy: "cognitiveDifficulty" }, limit: undefined });
      await repositories.question.findAll(findAllOptions);
      const expectedSortStages = buildMongooseAggregationSortStages(findAllOptions.sort, QUESTION_SEMANTIC_SORT_ORDERS);
      const expectedPipeline = [...QUESTION_MONGOOSE_REPOSITORY_PIPELINE, ...expectedSortStages];

      expect(mocks.models.question.aggregate).toHaveBeenCalledExactlyOnceWith(expectedPipeline);
    });

    it("should map and return questions when called.", async() => {
      const questions = await repositories.question.findAll(findAllOptions);

      expect(mocks.mappers.question.createQuestionFromAggregate).toHaveBeenCalledTimes(questions.length);
    });

    it("should call the mapper with every aggregate returned from model when called.", async() => {
      const questionAggregates = [
        createFakeQuestionAggregate(),
        createFakeQuestionAggregate(),
      ];
      mocks.models.question.aggregate.mockResolvedValueOnce(questionAggregates);
      await repositories.question.findAll(findAllOptions);

      expect(mocks.mappers.question.createQuestionFromAggregate).toHaveBeenNthCalledWith(1, questionAggregates[0], 0, questionAggregates);
      // Acceptable as testing multiple calls to the mapper function requires multiple expects in a single block
      // oxlint-disable-next-line vitest/max-expects
      expect(mocks.mappers.question.createQuestionFromAggregate).toHaveBeenNthCalledWith(2, questionAggregates[1], 1, questionAggregates);
    });

    it("should return mapped questions from model when called.", async() => {
      const expectedQuestions = [
        createFakeQuestion(),
        createFakeQuestion(),
        createFakeQuestion(),
      ];

      mocks.mappers.question.createQuestionFromAggregate
        .mockReturnValueOnce(expectedQuestions[0])
        .mockReturnValueOnce(expectedQuestions[1])
        .mockReturnValueOnce(expectedQuestions[2]);

      const actualQuestions = await repositories.question.findAll(findAllOptions);

      expect(actualQuestions).toStrictEqual(expectedQuestions);
    });

    it("should not include $limit stage when limit is not set.", async() => {
      findAllOptions = createFakeFindAllOptions(QUESTION_SORTABLE_FIELDS, { sort: { sortOrder: "asc", sortBy: "createdAt" }, limit: undefined });
      await repositories.question.findAll(findAllOptions);
      const expectedSortStages = buildMongooseAggregationSortStages(findAllOptions.sort, QUESTION_SEMANTIC_SORT_ORDERS);
      const expectedPipeline = [...QUESTION_MONGOOSE_REPOSITORY_PIPELINE, ...expectedSortStages];

      expect(mocks.models.question.aggregate).toHaveBeenCalledExactlyOnceWith(expectedPipeline);
    });

    it("should paginate before the theme pipeline and re-apply the sort when limit is set.", async() => {
      findAllOptions = createFakeFindAllOptions(QUESTION_SORTABLE_FIELDS, { sort: { sortOrder: "asc", sortBy: "createdAt" }, limit: 5 });
      await repositories.question.findAll(findAllOptions);
      const expectedSortStages = buildMongooseAggregationSortStages(findAllOptions.sort, QUESTION_SEMANTIC_SORT_ORDERS);
      const expectedPipeline = [...expectedSortStages, { $limit: 5 }, ...QUESTION_MONGOOSE_REPOSITORY_PIPELINE, ...expectedSortStages];

      expect(mocks.models.question.aggregate).toHaveBeenCalledExactlyOnceWith(expectedPipeline);
    });

    it("should paginate before the theme pipeline and re-apply the semantic sort when limit is set and the sort field is semantic.", async() => {
      findAllOptions = createFakeFindAllOptions(QUESTION_SORTABLE_FIELDS, { sort: { sortOrder: "desc", sortBy: "cognitiveDifficulty" }, limit: 5 });
      await repositories.question.findAll(findAllOptions);
      const expectedSortStages = buildMongooseAggregationSortStages(findAllOptions.sort, QUESTION_SEMANTIC_SORT_ORDERS);
      const expectedPipeline = [...expectedSortStages, { $limit: 5 }, ...QUESTION_MONGOOSE_REPOSITORY_PIPELINE, ...expectedSortStages];

      expect(mocks.models.question.aggregate).toHaveBeenCalledExactlyOnceWith(expectedPipeline);
    });

    it("should not include $limit stage when limit is 0 (unlimited).", async() => {
      findAllOptions = createFakeFindAllOptions(QUESTION_SORTABLE_FIELDS, { sort: { sortOrder: "asc", sortBy: "createdAt" }, limit: 0 });
      await repositories.question.findAll(findAllOptions);
      const expectedSortStages = buildMongooseAggregationSortStages(findAllOptions.sort, QUESTION_SEMANTIC_SORT_ORDERS);
      const expectedPipeline = [...QUESTION_MONGOOSE_REPOSITORY_PIPELINE, ...expectedSortStages];

      expect(mocks.models.question.aggregate).toHaveBeenCalledExactlyOnceWith(expectedPipeline);
    });

    it("should aggregate with pipeline including _id $in match stage when filters.ids is provided.", async() => {
      const ids = ["618c1f4b3a2f000000000020", "618c1f4b3a2f000000000021"];
      findAllOptions = createFakeFindAllOptions(QUESTION_SORTABLE_FIELDS, { sort: { sortOrder: "asc", sortBy: "createdAt" }, limit: undefined, filters: { ids } });
      await repositories.question.findAll(findAllOptions);
      const expectedSortStages = buildMongooseAggregationSortStages(findAllOptions.sort, QUESTION_SEMANTIC_SORT_ORDERS);
      const expectedMatchStage = {
        $match: { _id: { $in: ids.map(id => new Types.ObjectId(id)) } },
      };
      const expectedPipeline = [expectedMatchStage, ...QUESTION_MONGOOSE_REPOSITORY_PIPELINE, ...expectedSortStages];

      expect(mocks.models.question.aggregate).toHaveBeenCalledExactlyOnceWith(expectedPipeline);
    });

    it("should aggregate with pipeline including an isAdultContent match stage when filters.isAdultContent is false.", async() => {
      findAllOptions = createFakeFindAllOptions(QUESTION_SORTABLE_FIELDS, {
        sort: { sortOrder: "asc", sortBy: "createdAt" },
        limit: undefined,
        filters: { isAdultContent: false },
      });
      await repositories.question.findAll(findAllOptions);
      const expectedSortStages = buildMongooseAggregationSortStages(findAllOptions.sort, QUESTION_SEMANTIC_SORT_ORDERS);
      const expectedMatchStage = { $match: { isAdultContent: false } };
      const expectedPipeline = [expectedMatchStage, ...QUESTION_MONGOOSE_REPOSITORY_PIPELINE, ...expectedSortStages];

      expect(mocks.models.question.aggregate).toHaveBeenCalledExactlyOnceWith(expectedPipeline);
    });
  });

  describe(QuestionMongooseRepository.prototype.findById, () => {
    it("should aggregate with pipeline when called.", async() => {
      const questionId = "618c1f4b3a2f000000000001";
      const expectedMatchStage = { $match: { _id: new Types.ObjectId(questionId) } };
      const expectedPipeline = [expectedMatchStage, ...QUESTION_MONGOOSE_REPOSITORY_PIPELINE];
      await repositories.question.findById(questionId);

      expect(mocks.models.question.aggregate).toHaveBeenCalledExactlyOnceWith(expectedPipeline);
    });

    it("should map and return question when aggregate returns one.", async() => {
      const questionId = "618c1f4b3a2f000000000002";
      const foundAggregate = createFakeQuestionAggregate();
      mocks.models.question.aggregate.mockResolvedValue([foundAggregate]);

      await repositories.question.findById(questionId);

      expect(mocks.mappers.question.createQuestionFromAggregate).toHaveBeenCalledExactlyOnceWith(foundAggregate);
    });

    it("should return undefined when aggregate returns empty array.", async() => {
      const questionId = "618c1f4b3a2f000000000003";
      mocks.models.question.aggregate.mockResolvedValue([]);

      const actualQuestion = await repositories.question.findById(questionId);

      expect(actualQuestion).toBeUndefined();
    });

    it("should not call the mapper when aggregate returns empty array.", async() => {
      const questionId = "618c1f4b3a2f000000000004";
      mocks.models.question.aggregate.mockResolvedValue([]);
      await repositories.question.findById(questionId);

      expect(mocks.mappers.question.createQuestionFromAggregate).not.toHaveBeenCalled();
    });
  });

  describe(QuestionMongooseRepository.prototype.create, () => {
    it("should call model.create with mapped when called.", async() => {
      const questionCreationContract = createFakeQuestionCreationContract();
      const expectedInsertPayload = createFakeQuestionMongooseInsertPayload();
      mocks.mappers.question.createQuestionMongooseInsertPayloadFromContract.mockReturnValueOnce(expectedInsertPayload);
      await repositories.question.create(questionCreationContract);

      expect(mocks.models.question.create).toHaveBeenCalledExactlyOnceWith(expectedInsertPayload);
    });

    it("should call findById with created id when called.", async() => {
      const questionCreationContract = createFakeQuestionCreationContract();
      const createdDocument = createFakeQuestionDocument();
      mocks.models.question.create.mockResolvedValueOnce(createdDocument);
      const expectedQuestion = createFakeQuestion();
      const findByIdSpy = vi.spyOn(repositories.question, "findById").mockResolvedValueOnce(expectedQuestion);

      await repositories.question.create(questionCreationContract);

      expect(findByIdSpy).toHaveBeenCalledExactlyOnceWith(createdDocument._id.toString());
    });

    it("should return the question returned by findById when called.", async() => {
      const questionCreationContract = createFakeQuestionCreationContract();
      const createdDocument = createFakeQuestionDocument();
      mocks.models.question.create.mockResolvedValueOnce(createdDocument);
      const expectedQuestion = createFakeQuestion();
      vi.spyOn(repositories.question, "findById").mockResolvedValueOnce(expectedQuestion);

      const actualQuestion = await repositories.question.create(questionCreationContract);

      expect(actualQuestion).toStrictEqual(expectedQuestion);
    });
  });

  describe(QuestionMongooseRepository.prototype.archive, () => {
    it("should call model.findByIdAndUpdate with archived status when called.", async() => {
      const questionId = "618c1f4b3a2f000000000010";
      const expectedUpdate: UpdateQuery<QuestionMongooseDocument> = { status: QUESTION_STATUS_ARCHIVED };

      await repositories.question.archive(questionId);

      expect(mocks.models.question.findByIdAndUpdate).toHaveBeenCalledExactlyOnceWith(questionId, expectedUpdate);
    });

    it("should return undefined when model.findByIdAndUpdate returns null.", async() => {
      const questionId = "618c1f4b3a2f000000000011";
      mocks.models.question.findByIdAndUpdate.mockResolvedValueOnce(null);

      const actual = await repositories.question.archive(questionId);

      expect(actual).toBeUndefined();
    });

    it("should call findById with the question id when called.", async() => {
      const questionId = "618c1f4b3a2f000000000012";
      const createdDocument = createFakeQuestionDocument();
      mocks.models.question.findByIdAndUpdate.mockResolvedValueOnce(createdDocument);
      const findByIdSpy = vi.spyOn(repositories.question, "findById").mockResolvedValueOnce(createFakeQuestion());

      await repositories.question.archive(questionId);

      expect(findByIdSpy).toHaveBeenCalledExactlyOnceWith(questionId);
    });

    it("should return the question returned by findById when called.", async() => {
      const questionId = "618c1f4b3a2f000000000013";
      const createdDocument = createFakeQuestionDocument();
      mocks.models.question.findByIdAndUpdate.mockResolvedValueOnce(createdDocument);
      const expectedQuestion = createFakeQuestion();
      vi.spyOn(repositories.question, "findById").mockResolvedValueOnce(expectedQuestion);

      const actual = await repositories.question.archive(questionId);

      expect(actual).toStrictEqual(expectedQuestion);
    });
  });

  describe(QuestionMongooseRepository.prototype.assignTheme, () => {
    beforeEach(() => {
      mocks.mappers.question.createQuestionThemeAssignmentMongooseInsertPayloadFromContract.mockReturnValue(createFakeQuestionThemeAssignmentMongooseInsertPayload());
    });

    it("should call model.updateOne with the duplicate guard and 1–3 bound push filter and push update when the contract is not primary.", async() => {
      const questionId = "618c1f4b3a2f000000000020";
      const contract = createFakeQuestionThemeAssignmentCreationContract({ isPrimary: false });
      const expectedInsert = createFakeQuestionThemeAssignmentMongooseInsertPayload();
      mocks.mappers.question.createQuestionThemeAssignmentMongooseInsertPayloadFromContract.mockReturnValueOnce(expectedInsert);
      const expectedFilter = {
        "_id": new Types.ObjectId(questionId),
        "themes.themeId": { $ne: expectedInsert.themeId },
        "$expr": { $lt: [{ $size: "$themes" }, QUESTION_THEME_ASSIGNMENTS_MAX_ITEMS] },
      };

      await repositories.question.assignTheme(questionId, contract);

      expect(mocks.models.question.updateOne).toHaveBeenCalledExactlyOnceWith(expectedFilter, { $push: { themes: expectedInsert } }, { updatePipeline: false });
    });

    it("should call model.updateOne with the duplicate and 1–3 bound push filter and exactly-one-primary demote-and-append pipeline when the contract is primary.", async() => {
      const questionId = "618c1f4b3a2f000000000050";
      const contract = createFakeQuestionThemeAssignmentCreationContract({ isPrimary: true });
      const expectedInsert = createFakeQuestionThemeAssignmentMongooseInsertPayload();
      mocks.mappers.question.createQuestionThemeAssignmentMongooseInsertPayloadFromContract.mockReturnValueOnce(expectedInsert);
      const expectedFilter = {
        "_id": new Types.ObjectId(questionId),
        "themes.themeId": { $ne: expectedInsert.themeId },
        "$expr": { $lt: [{ $size: "$themes" }, QUESTION_THEME_ASSIGNMENTS_MAX_ITEMS] },
      };
      const expectedPipeline = [
        {
          $set: {
            themes: {
              $concatArrays: [
                {
                  $map: {
                    input: "$themes",
                    as: "themeAssignment",
                    in: { $mergeObjects: ["$$themeAssignment", { isPrimary: false }] },
                  },
                },
                [expectedInsert],
              ],
            },
          },
        },
      ];

      await repositories.question.assignTheme(questionId, contract);

      expect(mocks.models.question.updateOne).toHaveBeenCalledExactlyOnceWith(expectedFilter, expectedPipeline, { updatePipeline: true });
    });

    it("should return undefined when model.updateOne matches no document.", async() => {
      const questionId = "618c1f4b3a2f000000000021";
      mocks.models.question.updateOne.mockResolvedValueOnce({ matchedCount: 0 });

      const actual = await repositories.question.assignTheme(questionId, createFakeQuestionThemeAssignmentCreationContract({ isPrimary: false }));

      expect(actual).toBeUndefined();
    });

    it("should not call findById when model.updateOne matches no document.", async() => {
      const questionId = "618c1f4b3a2f000000000024";
      mocks.models.question.updateOne.mockResolvedValueOnce({ matchedCount: 0 });
      const findByIdSpy = vi.spyOn(repositories.question, "findById");

      await repositories.question.assignTheme(questionId, createFakeQuestionThemeAssignmentCreationContract({ isPrimary: true }));

      expect(findByIdSpy).not.toHaveBeenCalled();
    });

    it("should call findById with the question id when the update matches a document.", async() => {
      const questionId = "618c1f4b3a2f000000000022";
      const findByIdSpy = vi.spyOn(repositories.question, "findById").mockResolvedValueOnce(createFakeQuestion());

      await repositories.question.assignTheme(questionId, createFakeQuestionThemeAssignmentCreationContract({ isPrimary: false }));

      expect(findByIdSpy).toHaveBeenCalledExactlyOnceWith(questionId);
    });

    it("should return the question returned by findById when the non-primary update matches a document.", async() => {
      const questionId = "618c1f4b3a2f000000000023";
      const expectedQuestion = createFakeQuestion();
      vi.spyOn(repositories.question, "findById").mockResolvedValueOnce(expectedQuestion);

      const actual = await repositories.question.assignTheme(questionId, createFakeQuestionThemeAssignmentCreationContract({ isPrimary: false }));

      expect(actual).toStrictEqual(expectedQuestion);
    });

    it("should return the question returned by findById when the primary update matches a document.", async() => {
      const questionId = "618c1f4b3a2f000000000025";
      const expectedQuestion = createFakeQuestion();
      vi.spyOn(repositories.question, "findById").mockResolvedValueOnce(expectedQuestion);

      const actual = await repositories.question.assignTheme(questionId, createFakeQuestionThemeAssignmentCreationContract({ isPrimary: true }));

      expect(actual).toStrictEqual(expectedQuestion);
    });
  });

  describe(QuestionMongooseRepository.prototype.removeTheme, () => {
    it("should call model.updateOne with the 1–3 floor and non-primary removal filter and pull update when called.", async() => {
      const questionId = "618c1f4b3a2f000000000030";
      const themeId = "618c1f4b3a2f000000000031";
      const themeObjectId = new Types.ObjectId(themeId);
      const expectedFilter = {
        "_id": new Types.ObjectId(questionId),
        "themes": { $elemMatch: { themeId: themeObjectId, isPrimary: false } },
        "themes.1": { $exists: true },
      };

      await repositories.question.removeTheme(questionId, themeId);

      expect(mocks.models.question.updateOne).toHaveBeenCalledExactlyOnceWith(expectedFilter, { $pull: { themes: { themeId: themeObjectId } } });
    });

    it("should return undefined when model.updateOne matches no document.", async() => {
      const questionId = "618c1f4b3a2f000000000032";
      const themeId = "618c1f4b3a2f000000000033";
      mocks.models.question.updateOne.mockResolvedValueOnce({ matchedCount: 0 });

      const actual = await repositories.question.removeTheme(questionId, themeId);

      expect(actual).toBeUndefined();
    });

    it("should not call findById when model.updateOne matches no document.", async() => {
      const questionId = "618c1f4b3a2f000000000038";
      const themeId = "618c1f4b3a2f000000000039";
      mocks.models.question.updateOne.mockResolvedValueOnce({ matchedCount: 0 });
      const findByIdSpy = vi.spyOn(repositories.question, "findById");

      await repositories.question.removeTheme(questionId, themeId);

      expect(findByIdSpy).not.toHaveBeenCalled();
    });

    it("should call findById with the question id when the update matches a document.", async() => {
      const questionId = "618c1f4b3a2f000000000034";
      const themeId = "618c1f4b3a2f000000000035";
      const findByIdSpy = vi.spyOn(repositories.question, "findById").mockResolvedValueOnce(createFakeQuestion());

      await repositories.question.removeTheme(questionId, themeId);

      expect(findByIdSpy).toHaveBeenCalledExactlyOnceWith(questionId);
    });

    it("should return the question returned by findById when the update matches a document.", async() => {
      const questionId = "618c1f4b3a2f000000000036";
      const themeId = "618c1f4b3a2f000000000037";
      const expectedQuestion = createFakeQuestion();
      vi.spyOn(repositories.question, "findById").mockResolvedValueOnce(expectedQuestion);

      const actual = await repositories.question.removeTheme(questionId, themeId);

      expect(actual).toStrictEqual(expectedQuestion);
    });
  });

  describe(QuestionMongooseRepository.prototype.modifyThemeAssignment, () => {
    it("should call model.updateOne with the conditional assignment filter and set update for isHint when contract has isHint.", async() => {
      const questionId = "618c1f4b3a2f000000000040";
      const themeId = "618c1f4b3a2f000000000041";
      const contract = { isHint: true };
      const expectedFilter = {
        "_id": new Types.ObjectId(questionId),
        "themes.themeId": new Types.ObjectId(themeId),
      };

      await repositories.question.modifyThemeAssignment(questionId, themeId, contract);

      const expectedUpdate = {
        $set: { "themes.$[elem].isHint": true },
      };
      const expectedOptions = {
        arrayFilters: [{ "elem.themeId": new Types.ObjectId(themeId) }],
      };

      expect(mocks.models.question.updateOne).toHaveBeenCalledExactlyOnceWith(expectedFilter, expectedUpdate, expectedOptions);
    });

    it("should not call model.updateOne when contract has no fields.", async() => {
      const questionId = "618c1f4b3a2f000000000060";
      const themeId = "618c1f4b3a2f000000000061";
      const contract = {};

      await repositories.question.modifyThemeAssignment(questionId, themeId, contract);

      expect(mocks.models.question.updateOne).not.toHaveBeenCalled();
    });

    it("should call model.updateOne with the assignment filter and the exactly-one-primary promotion pipeline when contract has isPrimary true.", async() => {
      const questionId = "618c1f4b3a2f000000000042";
      const themeId = "618c1f4b3a2f000000000043";
      const contract = { isPrimary: true as const };
      const expectedFilter = {
        "_id": new Types.ObjectId(questionId),
        "themes.themeId": new Types.ObjectId(themeId),
      };
      const expectedPipeline = [
        {
          $set: {
            themes: {
              $map: {
                input: "$themes",
                as: "themeAssignment",
                in: {
                  $cond: [
                    { $eq: ["$$themeAssignment.themeId", new Types.ObjectId(themeId)] },
                    { $mergeObjects: ["$$themeAssignment", { isPrimary: true }] },
                    { $mergeObjects: ["$$themeAssignment", { isPrimary: false }] },
                  ],
                },
              },
            },
          },
        },
      ];

      await repositories.question.modifyThemeAssignment(questionId, themeId, contract);

      expect(mocks.models.question.updateOne).toHaveBeenCalledExactlyOnceWith(expectedFilter, expectedPipeline, { updatePipeline: true });
    });

    it("should not include isHint in the promotion pipeline when contract has isPrimary true and isHint is undefined.", async() => {
      const questionId = "618c1f4b3a2f000000000066";
      const themeId = "618c1f4b3a2f000000000067";
      const expectedPipeline = [
        {
          $set: {
            themes: {
              $map: {
                input: "$themes",
                as: "themeAssignment",
                in: {
                  $cond: [
                    { $eq: ["$$themeAssignment.themeId", new Types.ObjectId(themeId)] },
                    { $mergeObjects: ["$$themeAssignment", { isPrimary: true }] },
                    { $mergeObjects: ["$$themeAssignment", { isPrimary: false }] },
                  ],
                },
              },
            },
          },
        },
      ];

      await repositories.question.modifyThemeAssignment(questionId, themeId, { isPrimary: true });

      expect(mocks.models.question.updateOne).toHaveBeenCalledExactlyOnceWith(
        {
          "_id": new Types.ObjectId(questionId),
          "themes.themeId": new Types.ObjectId(themeId),
        },
        expectedPipeline,
        { updatePipeline: true },
      );
    });

    it("should include isHint in the promotion pipeline when contract has isPrimary true and isHint is defined.", async() => {
      const questionId = "618c1f4b3a2f000000000044";
      const themeId = "618c1f4b3a2f000000000045";
      const contract = { isPrimary: true as const, isHint: false };
      const expectedPipeline = [
        {
          $set: {
            themes: {
              $map: {
                input: "$themes",
                as: "themeAssignment",
                in: {
                  $cond: [
                    { $eq: ["$$themeAssignment.themeId", new Types.ObjectId(themeId)] },
                    { $mergeObjects: ["$$themeAssignment", { isPrimary: true, isHint: false }] },
                    { $mergeObjects: ["$$themeAssignment", { isPrimary: false }] },
                  ],
                },
              },
            },
          },
        },
      ];

      await repositories.question.modifyThemeAssignment(questionId, themeId, contract);

      expect(mocks.models.question.updateOne).toHaveBeenCalledExactlyOnceWith(
        {
          "_id": new Types.ObjectId(questionId),
          "themes.themeId": new Types.ObjectId(themeId),
        },
        expectedPipeline,
        { updatePipeline: true },
      );
    });

    it("should return undefined when model.updateOne matches no document.", async() => {
      const questionId = "618c1f4b3a2f000000000053";
      const themeId = "618c1f4b3a2f000000000054";
      mocks.models.question.updateOne.mockResolvedValueOnce({ matchedCount: 0 });

      const actual = await repositories.question.modifyThemeAssignment(questionId, themeId, { isHint: true });

      expect(actual).toBeUndefined();
    });

    it("should return undefined when the primary promotion update matches no document.", async() => {
      const questionId = "618c1f4b3a2f000000000055";
      const themeId = "618c1f4b3a2f000000000056";
      mocks.models.question.updateOne.mockResolvedValueOnce({ matchedCount: 0 });

      const actual = await repositories.question.modifyThemeAssignment(questionId, themeId, { isPrimary: true });

      expect(actual).toBeUndefined();
    });

    it("should not call findById when the primary promotion matches no document.", async() => {
      const questionId = "618c1f4b3a2f000000000068";
      const themeId = "618c1f4b3a2f000000000069";
      mocks.models.question.updateOne.mockResolvedValueOnce({ matchedCount: 0 });
      const findByIdSpy = vi.spyOn(repositories.question, "findById");

      await repositories.question.modifyThemeAssignment(questionId, themeId, { isPrimary: true });

      expect(findByIdSpy).not.toHaveBeenCalled();
    });

    it("should not call findById when model.updateOne matches no document.", async() => {
      const questionId = "618c1f4b3a2f000000000057";
      const themeId = "618c1f4b3a2f000000000058";
      mocks.models.question.updateOne.mockResolvedValueOnce({ matchedCount: 0 });
      const findByIdSpy = vi.spyOn(repositories.question, "findById");

      await repositories.question.modifyThemeAssignment(questionId, themeId, { isHint: true });

      expect(findByIdSpy).not.toHaveBeenCalled();
    });

    it("should return the re-read question when the empty modification still holds the assignment.", async() => {
      const questionId = "618c1f4b3a2f000000000062";
      const themeId = "618c1f4b3a2f000000000063";
      const expectedQuestion = createFakeQuestion({
        themes: [createFakeQuestionThemeAssignment({ theme: createFakeQuestionTheme({ id: themeId }) })],
      });
      vi.spyOn(repositories.question, "findById").mockResolvedValueOnce(expectedQuestion);

      const actual = await repositories.question.modifyThemeAssignment(questionId, themeId, {});

      expect(actual).toStrictEqual(expectedQuestion);
    });

    it("should return undefined when the empty modification re-reads a question without the assignment.", async() => {
      const questionId = "618c1f4b3a2f0000000000c1";
      const themeId = "618c1f4b3a2f0000000000c2";
      const question = createFakeQuestion({
        themes: [createFakeQuestionThemeAssignment({ theme: createFakeQuestionTheme({ id: "618c1f4b3a2f0000000000c3" }) })],
      });
      vi.spyOn(repositories.question, "findById").mockResolvedValueOnce(question);

      const actual = await repositories.question.modifyThemeAssignment(questionId, themeId, {});

      expect(actual).toBeUndefined();
    });

    it("should return undefined when the empty modification re-reads no question.", async() => {
      const questionId = "618c1f4b3a2f0000000000c4";
      const themeId = "618c1f4b3a2f0000000000c5";
      vi.spyOn(repositories.question, "findById").mockResolvedValueOnce(undefined);

      const actual = await repositories.question.modifyThemeAssignment(questionId, themeId, {});

      expect(actual).toBeUndefined();
    });

    it("should return the question returned by findById when the primary promotion matches a document.", async() => {
      const questionId = "618c1f4b3a2f000000000064";
      const themeId = "618c1f4b3a2f000000000065";
      const expectedQuestion = createFakeQuestion();
      vi.spyOn(repositories.question, "findById").mockResolvedValueOnce(expectedQuestion);

      const actual = await repositories.question.modifyThemeAssignment(questionId, themeId, { isPrimary: true });

      expect(actual).toStrictEqual(expectedQuestion);
    });

    it("should call findById with the question id when the update matches a document.", async() => {
      const questionId = "618c1f4b3a2f000000000046";
      const themeId = "618c1f4b3a2f000000000047";
      const findByIdSpy = vi.spyOn(repositories.question, "findById").mockResolvedValueOnce(createFakeQuestion());

      await repositories.question.modifyThemeAssignment(questionId, themeId, { isHint: true });

      expect(findByIdSpy).toHaveBeenCalledExactlyOnceWith(questionId);
    });

    it("should return the question returned by findById when the update matches a document.", async() => {
      const questionId = "618c1f4b3a2f000000000048";
      const themeId = "618c1f4b3a2f000000000049";
      const expectedQuestion = createFakeQuestion();
      vi.spyOn(repositories.question, "findById").mockResolvedValueOnce(expectedQuestion);

      const actual = await repositories.question.modifyThemeAssignment(questionId, themeId, { isHint: true });

      expect(actual).toStrictEqual(expectedQuestion);
    });
  });

  describe(QuestionMongooseRepository.prototype.modify, () => {
    it("should call model.findByIdAndUpdate with crushed data when called.", async() => {
      const questionId = "618c1f4b3a2f000000000070";
      const contract = { category: "lexicon" as const, content: { statement: { fr: "Nouvelle question" } } };

      await repositories.question.modify(questionId, contract);

      const expectedUpdate = {
        $set: {
          "category": "lexicon",
          "content.statement.fr": "Nouvelle question",
        },
      };

      expect(mocks.models.question.findByIdAndUpdate).toHaveBeenCalledExactlyOnceWith(questionId, expectedUpdate);
    });

    it("should not set any field when the modification contract only contains empty nested objects.", async() => {
      const questionId = "618c1f4b3a2f000000000074";
      const contract = { content: {} };

      await repositories.question.modify(questionId, contract);

      const expectedUpdate = { $set: {} };

      expect(mocks.models.question.findByIdAndUpdate).toHaveBeenCalledExactlyOnceWith(questionId, expectedUpdate);
    });

    it("should call findById with the question id when called.", async() => {
      const questionId = "618c1f4b3a2f000000000071";
      const contract = createFakeQuestionModificationContract();
      const findByIdSpy = vi.spyOn(repositories.question, "findById").mockResolvedValueOnce(createFakeQuestion());

      await repositories.question.modify(questionId, contract);

      expect(findByIdSpy).toHaveBeenCalledExactlyOnceWith(questionId);
    });

    it("should return the question returned by findById when called.", async() => {
      const questionId = "618c1f4b3a2f000000000072";
      const contract = createFakeQuestionModificationContract();
      const expectedQuestion = createFakeQuestion();
      vi.spyOn(repositories.question, "findById").mockResolvedValueOnce(expectedQuestion);

      const actual = await repositories.question.modify(questionId, contract);

      expect(actual).toStrictEqual(expectedQuestion);
    });

    it("should return undefined when findById returns undefined.", async() => {
      const questionId = "618c1f4b3a2f000000000073";
      const contract = createFakeQuestionModificationContract();
      vi.spyOn(repositories.question, "findById").mockResolvedValueOnce(undefined);

      const actual = await repositories.question.modify(questionId, contract);

      expect(actual).toBeUndefined();
    });
  });

  describe(QuestionMongooseRepository.prototype.findRandom, () => {
    const expectedLocaleCompletenessCondition = (locale: Locale): Record<string, unknown> => ({
      $and: [
        { [`content.statement.${locale}`]: { $ne: null } },
        { [`content.answer.${locale}`]: { $ne: null } },
        {
          $or: [
            { "content.context": null },
            { [`content.context.${locale}`]: { $ne: null } },
          ],
        },
        {
          $or: [
            { "content.trivia": null },
            { [`content.trivia.${locale}`]: { $ne: null } },
          ],
        },
      ],
    });

    beforeEach(() => {
      vi.spyOn(arrayHelpers, "shuffleArray").mockImplementation(items => [...items]);
    });

    it.each<number>([5, 10])("should aggregate with match, sample and pipeline stages when limit is %s.", async limit => {
      const locale = LOCALES[0];
      const options = createFakeFindRandomQuestionsOptions({
        limit,
        excludedIds: undefined,
        categories: undefined,
        cognitiveDifficulties: undefined,
        themeIds: undefined,
        isAdultContent: undefined,
        locale,
      });
      const expectedPipeline = [
        {
          $match: {
            status: QUESTION_STATUS_ACTIVE,
            $or: [
              { applicableLocales: { $exists: false } },
              { applicableLocales: { $size: 0 } },
              { applicableLocales: locale },
            ],
            ...expectedLocaleCompletenessCondition(locale),
          },
        },
        { $sample: { size: limit } },
        ...QUESTION_MONGOOSE_REPOSITORY_PIPELINE,
      ];

      await repositories.question.findRandom(options);

      expect(mocks.models.question.aggregate).toHaveBeenCalledExactlyOnceWith(expectedPipeline);
    });

    it.each<boolean>([true, false])("should add isAdultContent %s to the match stage when provided.", async isAdultContent => {
      const locale = LOCALES[0];
      const options = createFakeFindRandomQuestionsOptions({
        limit: 5,
        isAdultContent,
        excludedIds: undefined,
        categories: undefined,
        cognitiveDifficulties: undefined,
        themeIds: undefined,
        locale,
      });
      const expectedPipeline = [
        {
          $match: {
            status: QUESTION_STATUS_ACTIVE,
            isAdultContent,
            $or: [
              { applicableLocales: { $exists: false } },
              { applicableLocales: { $size: 0 } },
              { applicableLocales: locale },
            ],
            ...expectedLocaleCompletenessCondition(locale),
          },
        },
        { $sample: { size: 5 } },
        ...QUESTION_MONGOOSE_REPOSITORY_PIPELINE,
      ];

      await repositories.question.findRandom(options);

      expect(mocks.models.question.aggregate).toHaveBeenCalledExactlyOnceWith(expectedPipeline);
    });

    it("should build locale conditions with the requested locale when it is not the first supported locale.", async() => {
      const locale: Locale = "it";
      const options = createFakeFindRandomQuestionsOptions({
        limit: 5,
        excludedIds: undefined,
        categories: undefined,
        cognitiveDifficulties: undefined,
        themeIds: undefined,
        isAdultContent: undefined,
        locale,
      });
      const expectedPipeline = [
        {
          $match: {
            status: QUESTION_STATUS_ACTIVE,
            $or: [
              { applicableLocales: { $exists: false } },
              { applicableLocales: { $size: 0 } },
              { applicableLocales: locale },
            ],
            ...expectedLocaleCompletenessCondition(locale),
          },
        },
        { $sample: { size: 5 } },
        ...QUESTION_MONGOOSE_REPOSITORY_PIPELINE,
      ];

      await repositories.question.findRandom(options);

      expect(mocks.models.question.aggregate).toHaveBeenCalledExactlyOnceWith(expectedPipeline);
    });

    it("should add excluded ids to match stage as ObjectId $nin when provided.", async() => {
      const locale = LOCALES[0];
      const excludedIds = ["618c1f4b3a2f000000000001", "618c1f4b3a2f000000000002"];
      const options = createFakeFindRandomQuestionsOptions({
        limit: 5,
        excludedIds,
        categories: undefined,
        cognitiveDifficulties: undefined,
        themeIds: undefined,
        isAdultContent: undefined,
        locale,
      });
      const expectedPipeline = [
        {
          $match: {
            status: QUESTION_STATUS_ACTIVE,
            _id: { $nin: excludedIds.map(id => new Types.ObjectId(id)) },
            $or: [
              { applicableLocales: { $exists: false } },
              { applicableLocales: { $size: 0 } },
              { applicableLocales: locale },
            ],
            ...expectedLocaleCompletenessCondition(locale),
          },
        },
        { $sample: { size: 5 } },
        ...QUESTION_MONGOOSE_REPOSITORY_PIPELINE,
      ];

      await repositories.question.findRandom(options);

      expect(mocks.models.question.aggregate).toHaveBeenCalledExactlyOnceWith(expectedPipeline);
    });

    it("should add categories to match stage as $in when provided.", async() => {
      const locale = LOCALES[0];
      const categories: QuestionCategory[] = ["trivia", "riddle"];
      const options = createFakeFindRandomQuestionsOptions({
        limit: 5,
        categories,
        excludedIds: undefined,
        cognitiveDifficulties: undefined,
        themeIds: undefined,
        isAdultContent: undefined,
        locale,
      });
      const expectedPipeline = [
        {
          $match: {
            status: QUESTION_STATUS_ACTIVE,
            category: { $in: categories },
            $or: [
              { applicableLocales: { $exists: false } },
              { applicableLocales: { $size: 0 } },
              { applicableLocales: locale },
            ],
            ...expectedLocaleCompletenessCondition(locale),
          },
        },
        { $sample: { size: 5 } },
        ...QUESTION_MONGOOSE_REPOSITORY_PIPELINE,
      ];

      await repositories.question.findRandom(options);

      expect(mocks.models.question.aggregate).toHaveBeenCalledExactlyOnceWith(expectedPipeline);
    });

    it("should add cognitive difficulties to match stage as $in when provided.", async() => {
      const locale = LOCALES[0];
      const cognitiveDifficulties: QuestionCognitiveDifficulty[] = ["easy", "hard"];
      const options = createFakeFindRandomQuestionsOptions({
        limit: 5,
        cognitiveDifficulties,
        excludedIds: undefined,
        categories: undefined,
        themeIds: undefined,
        isAdultContent: undefined,
        locale,
      });
      const expectedPipeline = [
        {
          $match: {
            status: QUESTION_STATUS_ACTIVE,
            cognitiveDifficulty: { $in: cognitiveDifficulties },
            $or: [
              { applicableLocales: { $exists: false } },
              { applicableLocales: { $size: 0 } },
              { applicableLocales: locale },
            ],
            ...expectedLocaleCompletenessCondition(locale),
          },
        },
        { $sample: { size: 5 } },
        ...QUESTION_MONGOOSE_REPOSITORY_PIPELINE,
      ];

      await repositories.question.findRandom(options);

      expect(mocks.models.question.aggregate).toHaveBeenCalledExactlyOnceWith(expectedPipeline);
    });

    it("should add theme ids to match stage as ObjectId $in on nested themeId when provided.", async() => {
      const locale = LOCALES[0];
      const themeIds = ["618c1f4b3a2f000000000001", "618c1f4b3a2f000000000002"];
      const options = createFakeFindRandomQuestionsOptions({
        limit: 5,
        themeIds,
        excludedIds: undefined,
        categories: undefined,
        cognitiveDifficulties: undefined,
        isAdultContent: undefined,
        locale,
      });
      const expectedPipeline = [
        {
          $match: {
            "status": QUESTION_STATUS_ACTIVE,
            "themes.themeId": { $in: themeIds.map(id => new Types.ObjectId(id)) },
            "$or": [
              { applicableLocales: { $exists: false } },
              { applicableLocales: { $size: 0 } },
              { applicableLocales: locale },
            ],
            ...expectedLocaleCompletenessCondition(locale),
          },
        },
        { $sample: { size: 5 } },
        ...QUESTION_MONGOOSE_REPOSITORY_PIPELINE,
      ];

      await repositories.question.findRandom(options);

      expect(mocks.models.question.aggregate).toHaveBeenCalledExactlyOnceWith(expectedPipeline);
    });

    it("should compose all filters in a single match stage when all options are provided.", async() => {
      const locale = LOCALES[0];
      const excludedIds = ["618c1f4b3a2f000000000001"];
      const categories: QuestionCategory[] = ["trivia"];
      const cognitiveDifficulties: QuestionCognitiveDifficulty[] = ["easy"];
      const themeIds = ["618c1f4b3a2f000000000002"];
      const options = createFakeFindRandomQuestionsOptions({ limit: 5, excludedIds, categories, cognitiveDifficulties, themeIds, isAdultContent: undefined, locale });
      const expectedPipeline = [
        {
          $match: {
            "status": QUESTION_STATUS_ACTIVE,
            "_id": { $nin: excludedIds.map(id => new Types.ObjectId(id)) },
            "category": { $in: categories },
            "cognitiveDifficulty": { $in: cognitiveDifficulties },
            "themes.themeId": { $in: themeIds.map(id => new Types.ObjectId(id)) },
            "$or": [
              { applicableLocales: { $exists: false } },
              { applicableLocales: { $size: 0 } },
              { applicableLocales: locale },
            ],
            ...expectedLocaleCompletenessCondition(locale),
          },
        },
        { $sample: { size: 5 } },
        ...QUESTION_MONGOOSE_REPOSITORY_PIPELINE,
      ];

      await repositories.question.findRandom(options);

      expect(mocks.models.question.aggregate).toHaveBeenCalledExactlyOnceWith(expectedPipeline);
    });

    it("should not add filter to match stage when provided array is empty.", async() => {
      const locale = LOCALES[0];
      const options = createFakeFindRandomQuestionsOptions({
        limit: 5,
        excludedIds: [],
        categories: [],
        cognitiveDifficulties: [],
        themeIds: [],
        isAdultContent: undefined,
        locale,
      });
      const expectedPipeline = [
        {
          $match: {
            status: QUESTION_STATUS_ACTIVE,
            $or: [
              { applicableLocales: { $exists: false } },
              { applicableLocales: { $size: 0 } },
              { applicableLocales: locale },
            ],
            ...expectedLocaleCompletenessCondition(locale),
          },
        },
        { $sample: { size: 5 } },
        ...QUESTION_MONGOOSE_REPOSITORY_PIPELINE,
      ];

      await repositories.question.findRandom(options);

      expect(mocks.models.question.aggregate).toHaveBeenCalledExactlyOnceWith(expectedPipeline);
    });

    it("should map and return questions when called.", async() => {
      const options = createFakeFindRandomQuestionsOptions({
        limit: 3,
        excludedIds: undefined,
        categories: undefined,
        cognitiveDifficulties: undefined,
        themeIds: undefined,
        isAdultContent: undefined,
        locale: LOCALES[0],
      });
      const questionAggregates = [
        createFakeQuestionAggregate(),
        createFakeQuestionAggregate(),
      ];
      mocks.models.question.aggregate.mockResolvedValueOnce(questionAggregates);

      await repositories.question.findRandom(options);

      expect(mocks.mappers.question.createQuestionFromAggregate).toHaveBeenCalledTimes(questionAggregates.length);
    });

    it("should call the mapper with every aggregate returned from model when called.", async() => {
      const options = createFakeFindRandomQuestionsOptions({
        limit: 2,
        excludedIds: undefined,
        categories: undefined,
        cognitiveDifficulties: undefined,
        themeIds: undefined,
        isAdultContent: undefined,
        locale: LOCALES[0],
      });
      const questionAggregates = [
        createFakeQuestionAggregate(),
        createFakeQuestionAggregate(),
      ];
      mocks.models.question.aggregate.mockResolvedValueOnce(questionAggregates);

      await repositories.question.findRandom(options);

      expect(mocks.mappers.question.createQuestionFromAggregate).toHaveBeenNthCalledWith(1, questionAggregates[0], 0, questionAggregates);
      // Acceptable as testing multiple calls to the mapper function requires multiple expects in a single block
      // oxlint-disable-next-line vitest/max-expects
      expect(mocks.mappers.question.createQuestionFromAggregate).toHaveBeenNthCalledWith(2, questionAggregates[1], 1, questionAggregates);
    });

    it("should return mapped questions from model when called.", async() => {
      const options = createFakeFindRandomQuestionsOptions({
        limit: 2,
        excludedIds: undefined,
        categories: undefined,
        cognitiveDifficulties: undefined,
        themeIds: undefined,
        isAdultContent: undefined,
        locale: LOCALES[0],
      });
      const questionAggregates = [
        createFakeQuestionAggregate(),
        createFakeQuestionAggregate(),
      ];
      mocks.models.question.aggregate.mockResolvedValueOnce(questionAggregates);
      const expectedQuestions = [
        createFakeQuestion(),
        createFakeQuestion(),
      ];

      mocks.mappers.question.createQuestionFromAggregate
        .mockReturnValueOnce(expectedQuestions[0])
        .mockReturnValueOnce(expectedQuestions[1]);

      const actualQuestions = await repositories.question.findRandom(options);

      expect(actualQuestions).toStrictEqual(expectedQuestions);
    });

    it("should shuffle the mapped questions when called.", async() => {
      const options = createFakeFindRandomQuestionsOptions({
        limit: 2,
        excludedIds: undefined,
        categories: undefined,
        cognitiveDifficulties: undefined,
        themeIds: undefined,
        isAdultContent: undefined,
        locale: LOCALES[0],
      });
      const questionAggregates = [
        createFakeQuestionAggregate(),
        createFakeQuestionAggregate(),
      ];
      mocks.models.question.aggregate.mockResolvedValueOnce(questionAggregates);
      const mappedQuestions = [
        createFakeQuestion({ id: "618c1f4b3a2f0000000000a1" }),
        createFakeQuestion({ id: "618c1f4b3a2f0000000000a2" }),
      ];
      const shuffledQuestions = [
        createFakeQuestion({ id: "618c1f4b3a2f0000000000a3" }),
        createFakeQuestion({ id: "618c1f4b3a2f0000000000a4" }),
      ];

      mocks.mappers.question.createQuestionFromAggregate
        .mockReturnValueOnce(mappedQuestions[0])
        .mockReturnValueOnce(mappedQuestions[1]);
      vi.mocked(arrayHelpers.shuffleArray).mockReturnValueOnce(shuffledQuestions);

      const actualQuestions = await repositories.question.findRandom(options);

      expect(actualQuestions).toStrictEqual(shuffledQuestions);
    });

    it("should call shuffleArray with the mapped questions when called.", async() => {
      const options = createFakeFindRandomQuestionsOptions({
        limit: 2,
        excludedIds: undefined,
        categories: undefined,
        cognitiveDifficulties: undefined,
        themeIds: undefined,
        isAdultContent: undefined,
        locale: LOCALES[0],
      });
      const questionAggregates = [
        createFakeQuestionAggregate(),
        createFakeQuestionAggregate(),
      ];
      mocks.models.question.aggregate.mockResolvedValueOnce(questionAggregates);
      const mappedQuestions = [
        createFakeQuestion({ id: "618c1f4b3a2f0000000000b1" }),
        createFakeQuestion({ id: "618c1f4b3a2f0000000000b2" }),
      ];

      mocks.mappers.question.createQuestionFromAggregate
        .mockReturnValueOnce(mappedQuestions[0])
        .mockReturnValueOnce(mappedQuestions[1]);

      await repositories.question.findRandom(options);

      expect(vi.mocked(arrayHelpers.shuffleArray)).toHaveBeenCalledExactlyOnceWith(mappedQuestions);
    });
  });

  describe(QuestionMongooseRepository.prototype.countLiveByThemeId, () => {
    it("should return count of live questions when referencing a theme.", async() => {
      const themeId = "618c1f4b3a2f000000000038";
      const expectedCount = 2;
      mocks.models.question.countDocuments.mockResolvedValueOnce(expectedCount);

      const actual = await repositories.question.countLiveByThemeId(themeId);

      expect(actual).toBe(expectedCount);
    });

    it("should return 0 when no live questions reference the theme.", async() => {
      const themeId = "618c1f4b3a2f000000000039";
      mocks.models.question.countDocuments.mockResolvedValueOnce(0);

      const actual = await repositories.question.countLiveByThemeId(themeId);

      expect(actual).toBe(0);
    });

    it("should call countDocuments with correct query parameters when called.", async() => {
      const themeId = "618c1f4b3a2f00000000003a";
      mocks.models.question.countDocuments.mockResolvedValueOnce(0);

      await repositories.question.countLiveByThemeId(themeId);

      expect(mocks.models.question.countDocuments).toHaveBeenCalledExactlyOnceWith({
        themes: {
          $elemMatch: {
            themeId: new Types.ObjectId(themeId),
          },
        },
        status: {
          $in: [QUESTION_STATUS_PENDING, QUESTION_STATUS_ACTIVE],
        },
      });
    });
  });

  describe(QuestionMongooseRepository.prototype.getStats, () => {
    const facetResult: QuestionStatsAggregationResult = {
      totalStage: [{ count: 5 }],
      byStatusStage: [{ active: 3, pending: 2 }],
      byCategoryStage: [{ trivia: 5 }],
      byCognitiveDifficultyStage: [{ medium: 5 }],
      byAuthorRoleStage: [{ admin: 5 }],
      byRejectionTypeStage: [{ "duplicate-question": 1 }],
      fullyTranslatedCountStage: [{ count: 4 }],
      incompleteTranslationCountStage: [{ count: 1 }],
    };

    it("should call aggregate with the stats pipeline when invoked.", async() => {
      mocks.models.question.aggregate.mockResolvedValueOnce([facetResult]);
      await repositories.question.getStats();

      expect(mocks.models.question.aggregate).toHaveBeenCalledExactlyOnceWith(QUESTION_STATS_MONGOOSE_REPOSITORY_PIPELINE);
    });

    it("should return total from the $facet result when called.", async() => {
      mocks.models.question.aggregate.mockResolvedValueOnce([facetResult]);
      const result = await repositories.question.getStats();

      expect(result.total).toBe(5);
    });

    it("should return total as 0 when totalStage is empty.", async() => {
      mocks.models.question.aggregate.mockResolvedValueOnce([{ ...facetResult, totalStage: [] }]);
      const result = await repositories.question.getStats();

      expect(result.total).toBe(0);
    });

    it("should return partial record for byStatus when aggregation rows are provided.", async() => {
      mocks.models.question.aggregate.mockResolvedValueOnce([facetResult]);
      const result = await repositories.question.getStats();

      expect(result.byStatus).toStrictEqual({ active: 3, pending: 2 });
    });

    it("should return partial record for byCategory when aggregation rows are provided.", async() => {
      mocks.models.question.aggregate.mockResolvedValueOnce([facetResult]);
      const result = await repositories.question.getStats();

      expect(result.byCategory).toStrictEqual({ trivia: 5 });
    });

    it("should return partial record for byCognitiveDifficulty when aggregation rows are provided.", async() => {
      mocks.models.question.aggregate.mockResolvedValueOnce([facetResult]);
      const result = await repositories.question.getStats();

      expect(result.byCognitiveDifficulty).toStrictEqual({ medium: 5 });
    });

    it("should return partial record for byAuthorRole when aggregation rows are provided.", async() => {
      mocks.models.question.aggregate.mockResolvedValueOnce([facetResult]);
      const result = await repositories.question.getStats();

      expect(result.byAuthorRole).toStrictEqual({ admin: 5 });
    });

    it("should return partial record for byRejectionType when aggregation rows are provided.", async() => {
      mocks.models.question.aggregate.mockResolvedValueOnce([facetResult]);
      const result = await repositories.question.getStats();

      expect(result.byRejectionType).toStrictEqual({ "duplicate-question": 1 });
    });

    it("should populate non-zero status counts from the aggregation when called.", async() => {
      mocks.models.question.aggregate.mockResolvedValueOnce([facetResult]);
      const result = await repositories.question.getStats();

      expect(result.byStatus.active).toBe(3);
    });

    it("should return empty record for byStatus when byStatusStage is empty.", async() => {
      mocks.models.question.aggregate.mockResolvedValueOnce([{ ...facetResult, byStatusStage: [] }]);
      const result = await repositories.question.getStats();

      expect(result.byStatus).toStrictEqual({});
    });

    it("should return empty record for byCategory when byCategoryStage is empty.", async() => {
      mocks.models.question.aggregate.mockResolvedValueOnce([{ ...facetResult, byCategoryStage: [] }]);
      const result = await repositories.question.getStats();

      expect(result.byCategory).toStrictEqual({});
    });

    it("should return empty record for byCognitiveDifficulty when byCognitiveDifficultyStage is empty.", async() => {
      mocks.models.question.aggregate.mockResolvedValueOnce([{ ...facetResult, byCognitiveDifficultyStage: [] }]);
      const result = await repositories.question.getStats();

      expect(result.byCognitiveDifficulty).toStrictEqual({});
    });

    it("should return empty record for byAuthorRole when byAuthorRoleStage is empty.", async() => {
      mocks.models.question.aggregate.mockResolvedValueOnce([{ ...facetResult, byAuthorRoleStage: [] }]);
      const result = await repositories.question.getStats();

      expect(result.byAuthorRole).toStrictEqual({});
    });

    it("should return empty record for byRejectionType when byRejectionTypeStage is empty.", async() => {
      mocks.models.question.aggregate.mockResolvedValueOnce([{ ...facetResult, byRejectionTypeStage: [] }]);
      const result = await repositories.question.getStats();

      expect(result.byRejectionType).toStrictEqual({});
    });

    it("should return fullyTranslated count from the $facet result when called.", async() => {
      mocks.models.question.aggregate.mockResolvedValueOnce([facetResult]);
      const result = await repositories.question.getStats();

      expect(result.byTranslationCompleteness.fullyTranslated).toBe(4);
    });

    it("should return incomplete count from the $facet result when called.", async() => {
      mocks.models.question.aggregate.mockResolvedValueOnce([facetResult]);
      const result = await repositories.question.getStats();

      expect(result.byTranslationCompleteness.incomplete).toBe(1);
    });

    it("should return zero for fullyTranslated and incomplete when translation count stages are empty.", async() => {
      mocks.models.question.aggregate.mockResolvedValueOnce([
        {
          ...facetResult,
          fullyTranslatedCountStage: [],
          incompleteTranslationCountStage: [],
        },
      ]);
      const result = await repositories.question.getStats();

      expect(result.byTranslationCompleteness).toStrictEqual({ fullyTranslated: 0, incomplete: 0 });
    });
  });
});