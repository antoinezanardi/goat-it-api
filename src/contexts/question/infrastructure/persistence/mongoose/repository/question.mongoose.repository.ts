import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Types } from "mongoose";
import { shake } from "radashi";

import { addArrayFilterIfNonEmpty, buildMongooseAggregationSortStages, getCrushedDataForMongoPatchUpdate, getDefinedFieldsForMongoArrayElementUpdate } from "@shared/infrastructure/persistence/mongoose/helpers/mongoose/mongoose.helpers";
import { buildIsFullyTranslatedForLocaleMatchCondition } from "@shared/infrastructure/persistence/mongoose/helpers/translation-completeness/translation-completeness.mongoose.helpers";
import { hasLimit } from "@shared/domain/rules/limit/limit.rules";

import { QUESTION_THEME_USAGE_PERSISTENCE_FIELDS } from "@question/contracts/persistence/question.persistence.contracts.constants";
import { shuffleArray } from "@question/infrastructure/persistence/mongoose/repository/helpers/array/array.helpers";
import { buildIsApplicableForLocaleMatchCondition, buildQuestionAggregationFilterStages } from "@question/infrastructure/persistence/mongoose/repository/helpers/question-filter/question-filter.mongoose.helpers";
import {
  composeQuestionThemeAssignmentModificationFilter,
  composeQuestionThemeAssignmentPrimaryPromotionPipeline,
  composeQuestionThemeAssignmentPrimaryPushPipeline,
  composeQuestionThemeAssignmentPushFilter,
  composeQuestionThemeAssignmentRemovalFilter,
} from "@question/infrastructure/persistence/mongoose/repository/helpers/question-theme-assignment/question-theme-assignment.mongoose.helpers";
import { QUESTION_SEMANTIC_SORT_ORDERS, QUESTION_TRANSLATION_COMPLETENESS_FIELD_SPECS } from "@question/infrastructure/persistence/mongoose/constants/question.mongoose.constants";
import { QUESTION_STATUS_ACTIVE, QUESTION_STATUS_ARCHIVED, QUESTION_STATUS_PENDING } from "@question/domain/constants/question.constants";
import { findQuestionThemeAssignmentInQuestionByThemeId } from "@question/domain/rules/question.rules";
import { createQuestionFromAggregate, createQuestionMongooseInsertPayloadFromContract, createQuestionThemeAssignmentMongooseInsertPayloadFromContract } from "@question/infrastructure/persistence/mongoose/mappers/question.mongoose.mappers";
import { QUESTION_MONGOOSE_REPOSITORY_PIPELINE } from "@question/infrastructure/persistence/mongoose/repository/pipelines/question.mongoose.repository.pipeline";
import { QUESTION_STATS_MONGOOSE_REPOSITORY_PIPELINE } from "@question/infrastructure/persistence/mongoose/repository/pipelines/question-stats/question-stats.mongoose.repository.pipeline";
import { QuestionMongooseSchema } from "@question/infrastructure/persistence/mongoose/schemas/question.mongoose.schema";

import type { Question } from "@question/domain/types/question.entities";
import type { Model, UpdateQuery } from "mongoose";
import type { QuestionCreationContract, QuestionModificationContract, QuestionThemeAssignmentCreationContract, QuestionThemeAssignmentModificationContract } from "@question/domain/repositories/question.repository-contracts.types";
import type { QuestionRepository } from "@question/domain/repositories/question.repository.types";
import type { QuestionFilterOptions, QuestionSortableField, FindRandomQuestionsOptions, QuestionStats } from "@question/domain/types/question.types";
import type { QuestionAggregate, QuestionMongooseDocument, QuestionStatsAggregationResult } from "@question/infrastructure/persistence/mongoose/types/question.mongoose.types";
import type { FindAllOptions } from "@shared/domain/types/find/find.types";

/**
 * Mongoose adapter for `QuestionRepository`.
 *
 * Every read aggregates the question together with its theme assignments, resolved through a `$lookup` and ordered primary first.
 *
 * Theme assignment writes are conditional updates: the filter enforces the duplicate, count and primary guards, so a lost race cannot persist an invalid assignment.
 */
@Injectable()
export class QuestionMongooseRepository implements QuestionRepository {
  public constructor(@InjectModel(QuestionMongooseSchema.name) private readonly questionModel: Model<QuestionMongooseDocument>) {}

  private static composeFindRandomMatchStage(options: FindRandomQuestionsOptions): Record<string, unknown> {
    const matchStage: Record<string, unknown> = { status: QUESTION_STATUS_ACTIVE };

    addArrayFilterIfNonEmpty(options.excludedIds, matchStage, "_id", ids => ({ $nin: ids.map(id => new Types.ObjectId(id)) }));
    addArrayFilterIfNonEmpty(options.categories, matchStage, "category", categories => ({ $in: categories }));
    addArrayFilterIfNonEmpty(options.cognitiveDifficulties, matchStage, "cognitiveDifficulty", difficulties => ({ $in: difficulties }));
    addArrayFilterIfNonEmpty(options.themeIds, matchStage, QUESTION_THEME_USAGE_PERSISTENCE_FIELDS.themeId, ids => ({ $in: ids.map(id => new Types.ObjectId(id)) }));
    Object.assign(matchStage, shake({ isAdultContent: options.isAdultContent }));
    Object.assign(
      matchStage,
      buildIsApplicableForLocaleMatchCondition(options.locale),
      buildIsFullyTranslatedForLocaleMatchCondition(QUESTION_TRANSLATION_COMPLETENESS_FIELD_SPECS, options.locale),
    );

    return matchStage;
  }

  /**
   * Applies the filters, selects the page, then joins the theme assignments for that page only, so the theme `$lookup` cost scales
   * with the returned rows instead of the whole matching collection.
   *
   * The sort is re-applied after the theme `$group` because `$group` does not preserve document order. A missing or `0` limit keeps
   * the full filtered set and joins every matching question, as the unbounded admin list expects.
   */
  public async findAll(options: FindAllOptions<QuestionSortableField, QuestionFilterOptions>): Promise<Question[]> {
    const filterStages = buildQuestionAggregationFilterStages(options.filters);
    const sortStages = buildMongooseAggregationSortStages(options.sort, QUESTION_SEMANTIC_SORT_ORDERS);
    const paginationStages = hasLimit(options.limit) ? [...sortStages, { $limit: options.limit }] : [];
    const questionWithThemes = await this.questionModel.aggregate<QuestionAggregate>([
      ...filterStages,
      ...paginationStages,
      ...QUESTION_MONGOOSE_REPOSITORY_PIPELINE,
      ...sortStages,
    ]);

    return questionWithThemes.map(createQuestionFromAggregate);
  }

  /**
   * Returns `undefined` when no document matches the id; unlike `FindQuestionByIdUseCase`, it does not throw.
   */
  public async findById(id: string): Promise<Question | undefined> {
    const questions = await this.questionModel.aggregate<QuestionAggregate>([
      { $match: { _id: new Types.ObjectId(id) } },
      ...QUESTION_MONGOOSE_REPOSITORY_PIPELINE,
    ]);

    if (questions.length === 0) {
      return undefined;
    }
    return createQuestionFromAggregate(questions[0]);
  }

  /**
   * Inserts the document, then re-reads it through the aggregation, so the result carries the theme assignments or is `undefined` when the read-back fails.
   */
  public async create(questionCreationContract: QuestionCreationContract): Promise<Question | undefined> {
    const questionCreationDocument = createQuestionMongooseInsertPayloadFromContract(questionCreationContract);
    const createdQuestionDocument = await this.questionModel.create(questionCreationDocument);

    return this.findById(createdQuestionDocument._id.toString());
  }

  /**
   * Sets the archived status and returns the re-read question, or `undefined` when the question does not exist.
   */
  public async archive(id: string): Promise<Question | undefined> {
    const update: UpdateQuery<QuestionMongooseDocument> = {
      status: QUESTION_STATUS_ARCHIVED,
    };
    await this.questionModel.findByIdAndUpdate(id, update);

    return this.findById(id);
  }

  /**
   * Appends the assignment only when the question exists, the theme is not already assigned and the question holds fewer than
   * `QUESTION_THEME_ASSIGNMENTS_MAX_ITEMS` assignments. A primary assignment demotes the current primary theme in the same atomic
   * update pipeline, so a reader never observes zero or two primary themes.
   *
   * Returns `undefined` when the conditional write matches no document.
   */
  public async assignTheme(questionId: string, questionThemeAssignmentCreationContract: QuestionThemeAssignmentCreationContract): Promise<Question | undefined> {
    const insertPayload = createQuestionThemeAssignmentMongooseInsertPayloadFromContract(questionThemeAssignmentCreationContract);
    const pushFilter = composeQuestionThemeAssignmentPushFilter(questionId, insertPayload.themeId);
    const { isPrimary } = questionThemeAssignmentCreationContract;
    const update = isPrimary ? composeQuestionThemeAssignmentPrimaryPushPipeline(insertPayload) : { $push: { themes: insertPayload } };
    const { matchedCount } = await this.questionModel.updateOne(pushFilter, update, { updatePipeline: isPrimary });

    return this.readAfterConditionalWrite(questionId, matchedCount);
  }

  /**
   * Updates an existing assignment. A primary promotion demotes every other assignment in the same atomic pipeline, and a non-primary update writes only the defined fields.
   *
   * Returns `undefined` when the conditional write matches no document, and an empty modification also returns `undefined` when the re-read question no longer holds the assignment.
   */
  public async modifyThemeAssignment(questionId: string, themeId: string, contract: QuestionThemeAssignmentModificationContract): Promise<Question | undefined> {
    if (contract.isPrimary) {
      const { matchedCount } = await this.questionModel.updateOne(
        composeQuestionThemeAssignmentModificationFilter(questionId, themeId),
        composeQuestionThemeAssignmentPrimaryPromotionPipeline(themeId, contract),
        { updatePipeline: true },
      );

      return this.readAfterConditionalWrite(questionId, matchedCount);
    }
    const fieldsToSet = getDefinedFieldsForMongoArrayElementUpdate(contract, "themes.$[elem]");
    if (Object.keys(fieldsToSet).length === 0) {
      const question = await this.findById(questionId);
      const hasAssignment = question !== undefined && findQuestionThemeAssignmentInQuestionByThemeId(question, themeId) !== undefined;

      return hasAssignment ? question : undefined;
    }
    const themeObjectId = new Types.ObjectId(themeId);
    const { matchedCount } = await this.questionModel.updateOne(
      composeQuestionThemeAssignmentModificationFilter(questionId, themeId),
      { $set: fieldsToSet },
      { arrayFilters: [{ "elem.themeId": themeObjectId }] },
    );

    return this.readAfterConditionalWrite(questionId, matchedCount);
  }

  /**
   * Applies only the fields present in the contract as a `$set` patch, then returns the re-read question.
   */
  public async modify(id: string, contract: QuestionModificationContract): Promise<Question | undefined> {
    const questionUpdateData = getCrushedDataForMongoPatchUpdate(contract);
    const updateQuery: UpdateQuery<QuestionMongooseDocument> = { $set: questionUpdateData };
    await this.questionModel.findByIdAndUpdate(id, updateQuery);

    return this.findById(id);
  }

  /**
   * Pulls the assignment only when the question exists, still holds more than `QUESTION_THEME_ASSIGNMENTS_MIN_ITEMS` assignments
   * and the target assignment exists and is not primary.
   *
   * Returns `undefined` when the conditional write matches no document.
   */
  public async removeTheme(questionId: string, themeId: string): Promise<Question | undefined> {
    const themeObjectId = new Types.ObjectId(themeId);
    const { matchedCount } = await this.questionModel.updateOne(
      composeQuestionThemeAssignmentRemovalFilter(questionId, themeObjectId),
      { $pull: { themes: { themeId: themeObjectId } } },
    );

    return this.readAfterConditionalWrite(questionId, matchedCount);
  }

  public async countLiveByThemeId(themeId: string): Promise<number> {
    return this.questionModel.countDocuments({
      themes: {
        $elemMatch: {
          themeId: new Types.ObjectId(themeId),
        },
      },
      status: {
        $in: [
          QUESTION_STATUS_PENDING,
          QUESTION_STATUS_ACTIVE,
        ],
      },
    });
  }

  /**
   * Samples up to `options.limit` active questions with `$sample`, then shuffles them again in memory, so the returned order is
   * not the database order and is not stable between calls.
   */
  public async findRandom(options: FindRandomQuestionsOptions): Promise<Question[]> {
    const matchStage = QuestionMongooseRepository.composeFindRandomMatchStage(options);

    const questionWithThemes = await this.questionModel.aggregate<QuestionAggregate>([
      { $match: matchStage },
      { $sample: { size: options.limit } },
      ...QUESTION_MONGOOSE_REPOSITORY_PIPELINE,
    ]);

    return shuffleArray(questionWithThemes.map(createQuestionFromAggregate));
  }

  /**
   * Returns the aggregation counts with zero fallbacks, so a missing row yields `0` or an empty breakdown instead of `undefined`.
   */
  public async getStats(): Promise<QuestionStats> {
    const [result] = await this.questionModel.aggregate<QuestionStatsAggregationResult>(QUESTION_STATS_MONGOOSE_REPOSITORY_PIPELINE);

    return {
      total: result.totalStage[0]?.count ?? 0,
      byStatus: result.byStatusStage[0] ?? {},
      byCategory: result.byCategoryStage[0] ?? {},
      byCognitiveDifficulty: result.byCognitiveDifficultyStage[0] ?? {},
      byAuthorRole: result.byAuthorRoleStage[0] ?? {},
      byRejectionType: result.byRejectionTypeStage[0] ?? {},
      byTranslationCompleteness: {
        fullyTranslated: result.fullyTranslatedCountStage[0]?.count ?? 0,
        incomplete: result.incompleteTranslationCountStage[0]?.count ?? 0,
      },
    };
  }

  private async readAfterConditionalWrite(questionId: string, matchedCount: number): Promise<Question | undefined> {
    return matchedCount === 0 ? undefined : this.findById(questionId);
  }
}