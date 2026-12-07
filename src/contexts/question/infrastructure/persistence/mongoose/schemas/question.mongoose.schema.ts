import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";

import { DEFAULT_MONGOOSE_SCHEMA_OPTIONS } from "@shared/infrastructure/persistence/mongoose/constants/mongoose.constants";
import { createMongooseArrayLengthValidator } from "@shared/infrastructure/persistence/mongoose/helpers/array-length/array-length.mongoose.helpers";
import { LOCALES } from "@shared/domain/value-objects/locale/locale.constants";

import { QUESTION_MONGOOSE_COLLECTION_NAME, QUESTION_THEME_USAGE_PERSISTENCE_FIELDS } from "@question/contracts/persistence/question.persistence.contracts.constants";
import { QUESTION_CATEGORIES, QUESTION_THEME_ASSIGNMENTS_MAX_ITEMS, QUESTION_THEME_ASSIGNMENTS_MIN_ITEMS, QUESTION_SOURCE_URLS_MAX_ITEMS, QUESTION_SOURCE_URLS_MIN_ITEMS, QUESTION_COGNITIVE_DIFFICULTIES, QUESTION_STATUSES } from "@question/domain/constants/question.constants";
import { QUESTION_REJECTION_MONGOOSE_SCHEMA } from "@question/infrastructure/persistence/mongoose/schemas/question-rejection/question-rejection.mongoose.schema";
import { QUESTION_THEME_ASSIGNMENT_MONGOOSE_SCHEMA } from "@question/infrastructure/persistence/mongoose/schemas/question-theme-assignment/question-theme-assignment.mongoose.schema";
import { QUESTION_AUTHOR_MONGOOSE_SCHEMA } from "@question/infrastructure/persistence/mongoose/schemas/question-author/question-author.mongoose.schema";
import { QUESTION_CONTENT_MONGOOSE_SCHEMA } from "@question/infrastructure/persistence/mongoose/schemas/question-content/question-content.mongoose.schema";

import type { QuestionRejectionMongooseSchema } from "@question/infrastructure/persistence/mongoose/schemas/question-rejection/question-rejection.mongoose.schema";
import type { QuestionThemeAssignmentMongooseSchema } from "@question/infrastructure/persistence/mongoose/schemas/question-theme-assignment/question-theme-assignment.mongoose.schema";
import type { QuestionAuthorMongooseSchema } from "@question/infrastructure/persistence/mongoose/schemas/question-author/question-author.mongoose.schema";
import type { QuestionContentMongooseSchema } from "@question/infrastructure/persistence/mongoose/schemas/question-content/question-content.mongoose.schema";
import type { QuestionCategory, QuestionCognitiveDifficulty, QuestionStatus } from "@question/domain/types/question.value-objects";
import type { Locale } from "@shared/domain/value-objects/locale/locale.types";

@Schema({
  ...DEFAULT_MONGOOSE_SCHEMA_OPTIONS,
  collection: QUESTION_MONGOOSE_COLLECTION_NAME,
})
class QuestionMongooseSchema {
  @Prop({
    required: true,
    type: [QUESTION_THEME_ASSIGNMENT_MONGOOSE_SCHEMA],
    validate: createMongooseArrayLengthValidator(QUESTION_THEME_ASSIGNMENTS_MIN_ITEMS, QUESTION_THEME_ASSIGNMENTS_MAX_ITEMS, "themes"),
  })
  public themes!: QuestionThemeAssignmentMongooseSchema[];

  @Prop({
    required: true,
    type: QUESTION_CONTENT_MONGOOSE_SCHEMA,
  })
  public content!: QuestionContentMongooseSchema;

  @Prop({
    required: true,
    type: String,
    enum: QUESTION_CATEGORIES,
  })
  public category!: QuestionCategory;

  @Prop({
    required: true,
    type: String,
    enum: QUESTION_COGNITIVE_DIFFICULTIES,
  })
  public cognitiveDifficulty!: QuestionCognitiveDifficulty;

  @Prop({
    required: true,
    type: Boolean,
  })
  public isAdultContent!: boolean;

  @Prop({
    required: true,
    type: QUESTION_AUTHOR_MONGOOSE_SCHEMA,
  })
  public author!: QuestionAuthorMongooseSchema;

  @Prop({
    required: true,
    type: String,
    enum: QUESTION_STATUSES,
  })
  public status!: QuestionStatus;

  @Prop({
    required: true,
    type: [String],
    validate: createMongooseArrayLengthValidator(QUESTION_SOURCE_URLS_MIN_ITEMS, QUESTION_SOURCE_URLS_MAX_ITEMS, "sourceUrls"),
  })
  public sourceUrls!: string[];

  @Prop({
    required: false,
    type: [String],
    enum: LOCALES,
    default: undefined,
  })
  public applicableLocales?: Locale[];

  @Prop({
    required: false,
    type: QUESTION_REJECTION_MONGOOSE_SCHEMA,
  })
  public rejection?: QuestionRejectionMongooseSchema;

  public createdAt!: Date;

  public updatedAt!: Date;
}

const QUESTION_MONGOOSE_SCHEMA = SchemaFactory.createForClass(QuestionMongooseSchema);

QUESTION_MONGOOSE_SCHEMA.index({
  [QUESTION_THEME_USAGE_PERSISTENCE_FIELDS.themeId]: 1,
  [QUESTION_THEME_USAGE_PERSISTENCE_FIELDS.status]: 1,
});

QUESTION_MONGOOSE_SCHEMA.index({ createdAt: -1, _id: -1 });

QUESTION_MONGOOSE_SCHEMA.index({ updatedAt: -1, _id: -1 });

QUESTION_MONGOOSE_SCHEMA.index({ category: 1, _id: 1 });

export {
  QuestionMongooseSchema,
  QUESTION_MONGOOSE_SCHEMA,
};