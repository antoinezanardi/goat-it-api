import { Error as MongooseError, model } from "mongoose";

import { QUESTION_SOURCE_URLS_MAX_ITEMS, QUESTION_THEME_ASSIGNMENTS_MAX_ITEMS } from "@question/domain/constants/question.constants";
import { QUESTION_MONGOOSE_SCHEMA, QuestionMongooseSchema } from "@question/infrastructure/persistence/mongoose/schemas/question.mongoose.schema";

import { createFakeQuestionDocument, createFakeQuestionThemeAssignmentDocument } from "@faketories/contexts/question/mongoose/mongoose-document/question.mongoose-document.faketory";

import type { QuestionMongooseDocumentStub } from "@mocks/contexts/question/infrastructure/persistence/mongoose/question.mongoose.types.mock";

const QUESTION_VALIDATION_MODEL_NAME = "QuestionMongooseSchemaValidation";

const QUESTION_VALIDATION_MODEL = model<QuestionMongooseSchema>(QUESTION_VALIDATION_MODEL_NAME, QUESTION_MONGOOSE_SCHEMA);

describe(QuestionMongooseSchema, () => {
  it("should declare the compound theme usage index when the schema is built.", () => {
    const indexEntryLists = QUESTION_MONGOOSE_SCHEMA.indexes().map(([fields]) => Object.entries(fields));

    expect(indexEntryLists).toContainEqual([["themes.themeId", 1], ["status", 1]]);
  });

  it("should not declare a standalone theme id index when the schema is built.", () => {
    const indexFields = QUESTION_MONGOOSE_SCHEMA.indexes().map(([fields]) => fields);

    expect(indexFields).not.toContainEqual({ "themes.themeId": 1 });
  });

  it.each<{ test: string; expectedIndexEntries: [string, 1 | -1][] }>([
    {
      test: "should declare the createdAt page sort index when the schema is built.",
      expectedIndexEntries: [["createdAt", -1], ["_id", -1]],
    },
    {
      test: "should declare the updatedAt page sort index when the schema is built.",
      expectedIndexEntries: [["updatedAt", -1], ["_id", -1]],
    },
    {
      test: "should declare the category page sort index when the schema is built.",
      expectedIndexEntries: [["category", 1], ["_id", 1]],
    },
  ])("$test", ({ expectedIndexEntries }) => {
    const indexEntryLists = QUESTION_MONGOOSE_SCHEMA.indexes().map(([fields]) => Object.entries(fields));

    expect(indexEntryLists).toContainEqual(expectedIndexEntries);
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

  it.each<{
    test: string;
    documentOverrides: Partial<QuestionMongooseDocumentStub>;
  }>([
    {
      test: "should reject a question with no theme when validated.",
      documentOverrides: { themes: [] },
    },
    {
      test: "should reject a question with more themes than the maximum when validated.",
      documentOverrides: { themes: Array.from({ length: QUESTION_THEME_ASSIGNMENTS_MAX_ITEMS + 1 }, () => createFakeQuestionThemeAssignmentDocument()) },
    },
    {
      test: "should reject a question with no source URL when validated.",
      documentOverrides: { sourceUrls: [] },
    },
    {
      test: "should reject a question with more source URLs than the maximum when validated.",
      documentOverrides: { sourceUrls: Array.from({ length: QUESTION_SOURCE_URLS_MAX_ITEMS + 1 }, (_, index) => `https://example.com/source-${index}`) },
    },
  ])("$test", async({ documentOverrides }) => {
    const questionDocument = new QUESTION_VALIDATION_MODEL(createFakeQuestionDocument(documentOverrides));

    await expect(questionDocument.validate()).rejects.toThrow(MongooseError.ValidationError);
  });
});