import { Error as MongooseError, model } from "mongoose";

import { QUESTION_MONGOOSE_SCHEMA, QuestionMongooseSchema } from "@question/infrastructure/persistence/mongoose/schemas/question.mongoose.schema";

import { createFakeQuestionDocument, createFakeQuestionThemeAssignmentDocument } from "@faketories/contexts/question/mongoose/mongoose-document/question.mongoose-document.faketory";

const QUESTION_VALIDATION_MODEL_NAME = "QuestionMongooseSchemaValidation";

const QUESTION_VALIDATION_MODEL = model<QuestionMongooseSchema>(QUESTION_VALIDATION_MODEL_NAME, QUESTION_MONGOOSE_SCHEMA);

describe(QuestionMongooseSchema, () => {
  it("should declare the compound theme usage index when the schema is built.", () => {
    const indexFields = QUESTION_MONGOOSE_SCHEMA.indexes().map(([fields]) => fields);

    expect(indexFields).toContainEqual({ "themes.themeId": 1, "status": 1 });
  });

  it("should not declare a standalone theme id index when the schema is built.", () => {
    const indexFields = QUESTION_MONGOOSE_SCHEMA.indexes().map(([fields]) => fields);

    expect(indexFields).not.toContainEqual({ "themes.themeId": 1 });
  });

  it("should enable the startup index build through the default schema options when the schema is built.", () => {
    expect(QUESTION_MONGOOSE_SCHEMA.options.autoIndex).toBe(true);
  });

  it("should validate a question with the minimum theme and source URL counts when validated.", async() => {
    const questionDocument = new QUESTION_VALIDATION_MODEL(createFakeQuestionDocument({
      themes: [createFakeQuestionThemeAssignmentDocument()],
      sourceUrls: ["https://example.com"],
    }));

    await expect(questionDocument.validate()).resolves.toBeUndefined();
  });

  it("should reject a question with no theme when validated.", async() => {
    const questionDocument = new QUESTION_VALIDATION_MODEL(createFakeQuestionDocument({ themes: [] }));

    await expect(questionDocument.validate()).rejects.toThrow(MongooseError.ValidationError);
  });

  it("should reject a question with more themes than the maximum when validated.", async() => {
    const questionDocument = new QUESTION_VALIDATION_MODEL(createFakeQuestionDocument({
      themes: Array.from({ length: 4 }, () => createFakeQuestionThemeAssignmentDocument()),
    }));

    await expect(questionDocument.validate()).rejects.toThrow(MongooseError.ValidationError);
  });

  it("should reject a question with no source URL when validated.", async() => {
    const questionDocument = new QUESTION_VALIDATION_MODEL(createFakeQuestionDocument({ sourceUrls: [] }));

    await expect(questionDocument.validate()).rejects.toThrow(MongooseError.ValidationError);
  });

  it("should reject a question with more source URLs than the maximum when validated.", async() => {
    const questionDocument = new QUESTION_VALIDATION_MODEL(createFakeQuestionDocument({
      sourceUrls: Array.from({ length: 6 }, (_, index) => `https://example.com/source-${index}`),
    }));

    await expect(questionDocument.validate()).rejects.toThrow(MongooseError.ValidationError);
  });
});