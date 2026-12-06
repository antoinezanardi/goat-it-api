import { ZodError } from "zod";
import { faker } from "@faker-js/faker";

import { ISO_DATE_TIME_EXAMPLE } from "@shared/application/dto/zod/validators/string/constants/string.zod.validators.constants";

import { zQuestionAuthorRole, zQuestionCognitiveDifficulty, zQuestionStatus, zQuestionCategory, zQuestionApplicableLocales, zQuestionSourceUrls, zQuestionThemeIdsFilter, zQuestionIdsFilter, zQuestionIsAdultContentFilter, zQuestionIsAdultContentBooleanFilter, zQuestionId, zQuestionCreatedAt, zQuestionUpdatedAt, zQuestionIsAdultContent, zQuestionExcludedIdsFilter, zQuestionCategoriesFilter, zQuestionCognitiveDifficultiesFilter } from "@question/application/dto/zod/validators/question/question.dto.zod.validators";

describe("Question DTO Zod Validators", () => {
  describe(zQuestionAuthorRole, () => {
    it.each<{
      test: string;
      value: string;
      expected: boolean;
    }>([
      {
        test: "should return true when author role is 'admin'.",
        value: "admin",
        expected: true,
      },
      {
        test: "should return true when author role is 'game'.",
        value: "game",
        expected: true,
      },
      {
        test: "should return true when author role is 'ai'.",
        value: "ai",
        expected: true,
      },
      {
        test: "should return false when author role is 'unknown'.",
        value: "unknown",
        expected: false,
      },
    ])("$test", ({ value, expected }) => {
      const result = zQuestionAuthorRole().safeParse(value);

      expect(result.success).toBe(expected);
    });

    it("should have the correct description when called.", () => {
      const schema = zQuestionAuthorRole();

      expect(schema.description).toBe("Question author's role");
    });
  });

  describe(zQuestionCognitiveDifficulty, () => {
    it.each<{
      test: string;
      value: string;
      expected: boolean;
    }>([
      {
        test: "should return true when cognitive difficulty is 'easy'.",
        value: "easy",
        expected: true,
      },
      {
        test: "should return true when cognitive difficulty is 'medium'.",
        value: "medium",
        expected: true,
      },
      {
        test: "should return true when cognitive difficulty is 'hard'.",
        value: "hard",
        expected: true,
      },
      {
        test: "should return false when cognitive difficulty is 'extreme'.",
        value: "extreme",
        expected: false,
      },
    ])("$test", ({ value, expected }) => {
      const result = zQuestionCognitiveDifficulty().safeParse(value);

      expect(result.success).toBe(expected);
    });

    it("should have the correct description when called.", () => {
      const schema = zQuestionCognitiveDifficulty();

      expect(schema.description).toBe("Question's cognitive difficulty level");
    });
  });

  describe(zQuestionStatus, () => {
    it.each<{
      test: string;
      value: string;
      expected: boolean;
    }>([
      {
        test: "should return true when status is 'pending'.",
        value: "pending",
        expected: true,
      },
      {
        test: "should return true when status is 'active'.",
        value: "active",
        expected: true,
      },
      {
        test: "should return true when status is 'rejected'.",
        value: "rejected",
        expected: true,
      },
      {
        test: "should return true when status is 'archived'.",
        value: "archived",
        expected: true,
      },
      {
        test: "should return false when status is 'deleted'.",
        value: "deleted",
        expected: false,
      },
    ])("$test", ({ value, expected }) => {
      const result = zQuestionStatus().safeParse(value);

      expect(result.success).toBe(expected);
    });

    it("should have the correct description when called.", () => {
      const schema = zQuestionStatus();

      expect(schema.description).toBe("Question's status");
    });
  });

  describe(zQuestionCategory, () => {
    it.each<{
      test: string;
      value: string;
      expected: boolean;
    }>([
      {
        test: "should return true when category is 'trivia'.",
        value: "trivia",
        expected: true,
      },
      {
        test: "should return true when category is 'lexicon'.",
        value: "lexicon",
        expected: true,
      },
      {
        test: "should return true when category is 'riddle'.",
        value: "riddle",
        expected: true,
      },
      {
        test: "should return true when category is 'explanation'.",
        value: "explanation",
        expected: true,
      },
      {
        test: "should return false when category is 'unknown'.",
        value: "unknown",
        expected: false,
      },
    ])("$test", ({ value, expected }) => {
      const result = zQuestionCategory().safeParse(value);

      expect(result.success).toBe(expected);
    });

    it("should have the correct description when called.", () => {
      const schema = zQuestionCategory();

      expect(schema.description).toBe("Question's category");
    });
  });

  describe(zQuestionSourceUrls, () => {
    it.each<{
      test: string;
      value: unknown;
      expected: boolean;
    }>([
      {
        test: "should return true when array of valid URLs is provided.",
        value: ["https://example.com/source1", "https://example.com/source2"],
        expected: true,
      },
      {
        test: "should return false when array is empty.",
        value: [],
        expected: false,
      },
      {
        test: "should return false when array exceeds maximum items.",
        value: [
          "https://example.com/source1",
          "https://example.com/source2",
          "https://example.com/source3",
          "https://example.com/source4",
          "https://example.com/source5",
          "https://example.com/source6",
        ],
        expected: false,
      },
      {
        test: "should return false when array contains an invalid URL.",
        value: ["https://example.com/source1", "invalid-url"],
        expected: false,
      },
      {
        test: "should return false when array contains a source URL with the javascript scheme.",
        // Acceptable as the test intentionally exercises a rejected JavaScript: source URL
        // oxlint-disable-next-line eslint/no-script-url
        value: ["javascript:alert(1)"],
        expected: false,
      },
      {
        test: "should return false when array contains a source URL with the data scheme.",
        value: ["data:text/html,<script>alert(1)</script>"],
        expected: false,
      },
      {
        test: "should return false when array contains a source URL with the file scheme.",
        value: ["file:///tmp/source.txt"],
        expected: false,
      },
      {
        test: "should return true when array contains an http URL on localhost.",
        value: ["http://localhost:3000/source"],
        expected: true,
      },
      {
        test: "should return false when array contains a source URL whose scheme only ends with https.",
        value: ["xhttps://example.com/source"],
        expected: false,
      },
      {
        test: "should return false when array contains a source URL whose scheme only starts with https.",
        value: ["httpsx://example.com/source"],
        expected: false,
      },
      {
        test: "should return false when array contains duplicate URLs.",
        value: ["https://example.com/source1", "https://example.com/source1"],
        expected: false,
      },
    ])("$test", ({ value, expected }) => {
      const result = zQuestionSourceUrls().safeParse(value);

      expect(result.success).toBe(expected);
    });

    it("should have the correct metadata when accessed.", () => {
      const schema = zQuestionSourceUrls();
      const expectedMeta = {
        description: "List of unique source URLs for the question",
        example: ["https://example.com/source1", "https://example.com/source2"],
      };

      expect(schema.meta()).toStrictEqual<Record<string, unknown>>(expectedMeta);
    });

    it("should have the correct refinement message for uniqueness when duplicates are present.", () => {
      const schema = zQuestionSourceUrls();
      const notUniqueTestValue = ["https://example.com/source1", "https://example.com/source1"];
      const result = schema.safeParse(notUniqueTestValue);

      expect(result.error?.issues[0].message).toBe("Source URLs must be unique");
    });
  });

  describe(zQuestionThemeIdsFilter, () => {
    it.each<{
      test: string;
      value: unknown;
      expected: boolean;
    }>([
      {
        test: "should return true when an array with a valid MongoDB ObjectId is provided.",
        value: ["60af924f4f1a2563f8e8b456"],
        expected: true,
      },
      {
        test: "should return true when an array with multiple valid MongoDB ObjectIds is provided.",
        value: ["60af924f4f1a2563f8e8b456", "507f1f77bcf86cd799439011"],
        expected: true,
      },
      {
        test: "should return true when a single string MongoDB ObjectId is provided.",
        value: "60af924f4f1a2563f8e8b456",
        expected: true,
      },
      {
        test: "should return true when value is undefined.",
        value: undefined,
        expected: true,
      },
      {
        test: "should return false when an empty array is provided.",
        value: [],
        expected: false,
      },
      {
        test: "should return false when an array with an invalid ObjectId is provided.",
        value: ["not-a-valid-id"],
        expected: false,
      },
    ])("$test", ({ value, expected }) => {
      const result = zQuestionThemeIdsFilter().safeParse(value);

      expect(result.success).toBe(expected);
    });

    it("should normalize a single string value to an array when parsed.", () => {
      const result = zQuestionThemeIdsFilter().safeParse("60af924f4f1a2563f8e8b456");

      expect(result.data).toStrictEqual(["60af924f4f1a2563f8e8b456"]);
    });

    it("should have the correct description when called.", () => {
      const schema = zQuestionThemeIdsFilter();

      expect(schema.description).toBe("List of theme IDs to filter questions by (OR logic)");
    });

    it("should have the correct inner element description when called.", () => {
      const schema = zQuestionThemeIdsFilter();

      type PreprocessDefinition = { _zod: { def: { out: { _zod: { def: { element: { description: string } } } } } } };

      // Acceptable as Zod internal _zod structure must be accessed to verify nested schema descriptions
      // oxlint-disable-next-line eslint/no-underscore-dangle
      const innerElementDescription = (schema.unwrap() as PreprocessDefinition)._zod.def.out._zod.def.element.description;

      expect(innerElementDescription).toBe("Theme ID to filter questions by");
    });
  });

  describe(zQuestionIdsFilter, () => {
    it.each<{
      test: string;
      value: unknown;
      expected: boolean;
    }>([
      {
        test: "should return true when an array with a valid MongoDB ObjectId is provided.",
        value: ["60af924f4f1a2563f8e8b456"],
        expected: true,
      },
      {
        test: "should return true when an array with multiple valid MongoDB ObjectIds is provided.",
        value: ["60af924f4f1a2563f8e8b456", "507f1f77bcf86cd799439011"],
        expected: true,
      },
      {
        test: "should return true when a single string MongoDB ObjectId is provided.",
        value: "60af924f4f1a2563f8e8b456",
        expected: true,
      },
      {
        test: "should return true when value is undefined.",
        value: undefined,
        expected: true,
      },
      {
        test: "should return false when an empty array is provided.",
        value: [],
        expected: false,
      },
      {
        test: "should return false when an array with an invalid ObjectId is provided.",
        value: ["not-a-valid-id"],
        expected: false,
      },
      {
        test: "should return false when an array exceeds the maximum allowed items.",
        value: Array.from({ length: 101 }, () => faker.database.mongodbObjectId()),
        expected: false,
      },
      {
        test: "should return false when an array contains duplicate ObjectIds.",
        value: ["60af924f4f1a2563f8e8b456", "60af924f4f1a2563f8e8b456"],
        expected: false,
      },
    ])("$test", ({ value, expected }) => {
      const result = zQuestionIdsFilter().safeParse(value);

      expect(result.success).toBe(expected);
    });

    it("should normalize a single string value to an array when parsed.", () => {
      const result = zQuestionIdsFilter().safeParse("60af924f4f1a2563f8e8b456");

      expect(result.data).toStrictEqual(["60af924f4f1a2563f8e8b456"]);
    });

    it("should have the correct description when called.", () => {
      const schema = zQuestionIdsFilter();

      expect(schema.description).toBe("List of question IDs to filter by (OR logic)");
    });

    it("should have the correct inner element description when called.", () => {
      const schema = zQuestionIdsFilter();

      type PreprocessDefinition = { _zod: { def: { out: { _zod: { def: { element: { description: string } } } } } } };

      // Acceptable as Zod internal _zod structure must be accessed to verify nested schema descriptions
      // oxlint-disable-next-line eslint/no-underscore-dangle
      const innerElementDescription = (schema.unwrap() as PreprocessDefinition)._zod.def.out._zod.def.element.description;

      expect(innerElementDescription).toBe("Question ID to filter by");
    });

    it("should have the correct refinement message for uniqueness when duplicates are present.", () => {
      const schema = zQuestionIdsFilter();
      const notUniqueTestValue = ["60af924f4f1a2563f8e8b456", "60af924f4f1a2563f8e8b456"];
      const result = schema.safeParse(notUniqueTestValue);

      expect(result.error?.issues[0].message).toBe("IDs must be unique");
    });
  });

  describe(zQuestionId, () => {
    it.each<{
      test: string;
      value: unknown;
      expected: boolean;
    }>([
      {
        test: "should return true when a valid MongoDB ObjectId is provided.",
        value: "60af924f4f1a2563f8e8b456",
        expected: true,
      },
      {
        test: "should return false when an invalid ObjectId is provided.",
        value: "not-a-valid-id",
        expected: false,
      },
    ])("$test", ({ value, expected }) => {
      const result = zQuestionId().safeParse(value);

      expect(result.success).toBe(expected);
    });

    it("should have the correct metadata when called.", () => {
      const schema = zQuestionId();
      const expectedMeta = {
        description: "Question's unique identifier",
        example: "60af924f4f1a2563f8e8b456",
      };

      expect(schema.meta()).toStrictEqual<Record<string, unknown>>(expectedMeta);
    });
  });

  describe(zQuestionCreatedAt, () => {
    it.each<{
      test: string;
      value: unknown;
      expected: boolean;
    }>([
      {
        test: "should return true when a valid ISO datetime is provided.",
        value: "2026-04-14T00:00:00.000Z",
        expected: true,
      },
      {
        test: "should return false when an invalid datetime is provided.",
        value: "not-a-date",
        expected: false,
      },
    ])("$test", ({ value, expected }) => {
      const result = zQuestionCreatedAt().safeParse(value);

      expect(result.success).toBe(expected);
    });

    it("should have the correct metadata when called.", () => {
      const schema = zQuestionCreatedAt();
      const expectedMeta = {
        description: "Question's creation date",
        example: ISO_DATE_TIME_EXAMPLE,
      };

      expect(schema.meta()).toStrictEqual<Record<string, unknown>>(expectedMeta);
    });
  });

  describe(zQuestionUpdatedAt, () => {
    it.each<{
      test: string;
      value: unknown;
      expected: boolean;
    }>([
      {
        test: "should return true when a valid ISO datetime is provided.",
        value: "2026-04-14T00:00:00.000Z",
        expected: true,
      },
      {
        test: "should return false when an invalid datetime is provided.",
        value: "not-a-date",
        expected: false,
      },
    ])("$test", ({ value, expected }) => {
      const result = zQuestionUpdatedAt().safeParse(value);

      expect(result.success).toBe(expected);
    });

    it("should have the correct metadata when called.", () => {
      const schema = zQuestionUpdatedAt();
      const expectedMeta = {
        description: "Question's last update date",
        example: ISO_DATE_TIME_EXAMPLE,
      };

      expect(schema.meta()).toStrictEqual<Record<string, unknown>>(expectedMeta);
    });
  });

  describe(zQuestionExcludedIdsFilter, () => {
    it.each<{
      test: string;
      value: unknown;
      expected: boolean;
    }>([
      {
        test: "should return true when an array with a valid MongoDB ObjectId is provided.",
        value: ["60af924f4f1a2563f8e8b456"],
        expected: true,
      },
      {
        test: "should return true when an array with multiple valid MongoDB ObjectIds is provided.",
        value: ["60af924f4f1a2563f8e8b456", "507f1f77bcf86cd799439011"],
        expected: true,
      },
      {
        test: "should return true when a single string MongoDB ObjectId is provided.",
        value: "60af924f4f1a2563f8e8b456",
        expected: true,
      },
      {
        test: "should return true when value is undefined.",
        value: undefined,
        expected: true,
      },
      {
        test: "should return false when an empty array is provided.",
        value: [],
        expected: false,
      },
      {
        test: "should return false when an array with an invalid ObjectId is provided.",
        value: ["not-a-valid-id"],
        expected: false,
      },
      {
        test: "should return false when an array exceeds the maximum allowed items.",
        value: Array.from({ length: 201 }, (_, index) => `60af924f4f1a2563f8e8b${index.toString().padStart(2, "0")}`),
        expected: false,
      },
      {
        test: "should return false when an array contains duplicate ObjectIds.",
        value: ["60af924f4f1a2563f8e8b456", "60af924f4f1a2563f8e8b456"],
        expected: false,
      },
    ])("$test", ({ value, expected }) => {
      const result = zQuestionExcludedIdsFilter().safeParse(value);

      expect(result.success).toBe(expected);
    });

    it("should normalize a single string value to an array when parsed.", () => {
      const result = zQuestionExcludedIdsFilter().safeParse("60af924f4f1a2563f8e8b456");

      expect(result.data).toStrictEqual(["60af924f4f1a2563f8e8b456"]);
    });

    it("should have the correct description when called.", () => {
      const schema = zQuestionExcludedIdsFilter();

      expect(schema.description).toBe("List of question IDs to exclude from the random pool");
    });

    it("should have the correct inner element description when called.", () => {
      const schema = zQuestionExcludedIdsFilter();

      type PreprocessDefinition = { _zod: { def: { out: { _zod: { def: { element: { description: string } } } } } } };

      // Acceptable as Zod internal _zod structure must be accessed to verify nested schema descriptions
      // oxlint-disable-next-line eslint/no-underscore-dangle
      const innerElementDescription = (schema.unwrap() as PreprocessDefinition)._zod.def.out._zod.def.element.description;

      expect(innerElementDescription).toBe("Question ID to exclude");
    });

    it("should have the correct refinement message for uniqueness when duplicates are present.", () => {
      const schema = zQuestionExcludedIdsFilter();
      const notUniqueTestValue = ["60af924f4f1a2563f8e8b456", "60af924f4f1a2563f8e8b456"];
      const result = schema.safeParse(notUniqueTestValue);

      expect(result.error?.issues[0].message).toBe("Excluded IDs must be unique");
    });
  });

  describe(zQuestionCategoriesFilter, () => {
    it.each<{
      test: string;
      value: unknown;
      expected: boolean;
    }>([
      {
        test: "should return true when an array with a valid category is provided.",
        value: ["trivia"],
        expected: true,
      },
      {
        test: "should return true when an array with multiple valid categories is provided.",
        value: ["trivia", "riddle"],
        expected: true,
      },
      {
        test: "should return true when a single string category is provided.",
        value: "trivia",
        expected: true,
      },
      {
        test: "should return true when value is undefined.",
        value: undefined,
        expected: true,
      },
      {
        test: "should return false when an empty array is provided.",
        value: [],
        expected: false,
      },
      {
        test: "should return false when an array contains an invalid category.",
        value: ["unknown"],
        expected: false,
      },
      {
        test: "should return false when an array contains duplicate categories.",
        value: ["trivia", "trivia"],
        expected: false,
      },
    ])("$test", ({ value, expected }) => {
      const result = zQuestionCategoriesFilter().safeParse(value);

      expect(result.success).toBe(expected);
    });

    it("should normalize a single string value to an array when parsed.", () => {
      const result = zQuestionCategoriesFilter().safeParse("trivia");

      expect(result.data).toStrictEqual(["trivia"]);
    });

    it("should have the correct description when called.", () => {
      const schema = zQuestionCategoriesFilter();

      expect(schema.description).toBe("List of categories to include (OR logic)");
    });

    it("should have the correct refinement message for uniqueness when duplicates are present.", () => {
      const schema = zQuestionCategoriesFilter();
      const notUniqueTestValue = ["trivia", "trivia"];
      const result = schema.safeParse(notUniqueTestValue);

      expect(result.error?.issues[0].message).toBe("Categories must be unique");
    });
  });

  describe(zQuestionCognitiveDifficultiesFilter, () => {
    it.each<{
      test: string;
      value: unknown;
      expected: boolean;
    }>([
      {
        test: "should return true when an array with a valid cognitive difficulty is provided.",
        value: ["easy"],
        expected: true,
      },
      {
        test: "should return true when an array with multiple valid cognitive difficulties is provided.",
        value: ["easy", "hard"],
        expected: true,
      },
      {
        test: "should return true when a single string cognitive difficulty is provided.",
        value: "easy",
        expected: true,
      },
      {
        test: "should return true when value is undefined.",
        value: undefined,
        expected: true,
      },
      {
        test: "should return false when an empty array is provided.",
        value: [],
        expected: false,
      },
      {
        test: "should return false when an array contains an invalid cognitive difficulty.",
        value: ["extreme"],
        expected: false,
      },
      {
        test: "should return false when an array contains duplicate cognitive difficulties.",
        value: ["easy", "easy"],
        expected: false,
      },
    ])("$test", ({ value, expected }) => {
      const result = zQuestionCognitiveDifficultiesFilter().safeParse(value);

      expect(result.success).toBe(expected);
    });

    it("should normalize a single string value to an array when parsed.", () => {
      const result = zQuestionCognitiveDifficultiesFilter().safeParse("easy");

      expect(result.data).toStrictEqual(["easy"]);
    });

    it("should have the correct description when called.", () => {
      const schema = zQuestionCognitiveDifficultiesFilter();

      expect(schema.description).toBe("List of cognitive difficulties to include (OR logic)");
    });

    it("should have the correct refinement message for uniqueness when duplicates are present.", () => {
      const schema = zQuestionCognitiveDifficultiesFilter();
      const notUniqueTestValue = ["easy", "easy"];
      const result = schema.safeParse(notUniqueTestValue);

      expect(result.error?.issues[0].message).toBe("Cognitive difficulties must be unique");
    });
  });

  describe(zQuestionApplicableLocales, () => {
    it.each<{
      test: string;
      value: unknown;
      minItems: number;
      expected: boolean;
    }>([
      {
        test: "should return true when a valid subset of locales is provided.",
        value: ["fr"],
        minItems: 1,
        expected: true,
      },
      {
        test: "should return true when all locales are provided.",
        value: ["en", "fr", "es", "de", "it", "pt"],
        minItems: 1,
        expected: true,
      },
      {
        test: "should return true when value is undefined.",
        value: undefined,
        minItems: 1,
        expected: true,
      },
      {
        test: "should return false when an empty array is provided with default minItems.",
        value: [],
        minItems: 1,
        expected: false,
      },
      {
        test: "should return true when an empty array is provided with minItems 0.",
        value: [],
        minItems: 0,
        expected: true,
      },
      {
        test: "should return false when duplicate locales are provided.",
        value: ["fr", "fr"],
        minItems: 1,
        expected: false,
      },
      {
        test: "should return false when an invalid locale is provided.",
        value: ["fr", "jp"],
        minItems: 1,
        expected: false,
      },
      {
        test: "should return false when more than the maximum number of locales is provided.",
        value: ["en", "fr", "es", "de", "it", "pt", "en"],
        minItems: 1,
        expected: false,
      },
    ])("$test", ({ value, minItems, expected }) => {
      const result = zQuestionApplicableLocales(minItems).safeParse(value);

      expect(result.success).toBe(expected);
    });

    it("should have the correct description when called.", () => {
      const schema = zQuestionApplicableLocales();

      expect(schema.description).toBe("Subset of locales this question is relevant for; omit if relevant for all locales");
    });

    it("should have the correct refinement message for uniqueness when duplicates are present.", () => {
      const schema = zQuestionApplicableLocales();
      const result = schema.safeParse(["fr", "fr"]);

      expect(result.error?.issues[0].message).toBe("Locales must be unique");
    });
  });

  describe(zQuestionIsAdultContent, () => {
    it.each<{
      test: string;
      value: unknown;
      expected: boolean;
    }>([
      {
        test: "should return true when a boolean true is provided.",
        value: true,
        expected: true,
      },
      {
        test: "should return true when a boolean false is provided.",
        value: false,
        expected: true,
      },
      {
        test: "should return false when a string is provided.",
        value: "true",
        expected: false,
      },
    ])("$test", ({ value, expected }) => {
      const result = zQuestionIsAdultContent().safeParse(value);

      expect(result.success).toBe(expected);
    });

    it("should have the correct description when called.", () => {
      const schema = zQuestionIsAdultContent();

      expect(schema.description).toBe("Whether the question contains adult content");
    });
  });

  describe(zQuestionIsAdultContentFilter, () => {
    it.each<{ input: string; expected: boolean }>([
      { input: "true", expected: true },
      { input: "TRUE", expected: true },
      { input: "false", expected: false },
      { input: "FALSE", expected: false },
    ])("should parse '$input' to $expected when the input is a valid boolean string.", ({ input, expected }) => {
      const isAdultContent = zQuestionIsAdultContentFilter().parse(input);

      expect(isAdultContent).toBe(expected);
    });

    it("should return undefined when input is undefined.", () => {
      const isAdultContent = zQuestionIsAdultContentFilter().parse(undefined);

      expect(isAdultContent).toBeUndefined();
    });

    it.each<unknown>(["maybe", "yes", "no", ""])("should throw a zod error when the input is '%s'.", input => {
      expect(() => zQuestionIsAdultContentFilter().parse(input)).toThrow(ZodError);
    });

    it("should have the correct description when called.", () => {
      const schema = zQuestionIsAdultContentFilter();

      expect(schema.description).toBe("Filters questions by adult content");
    });
  });

  describe(zQuestionIsAdultContentBooleanFilter, () => {
    it.each<{ input: boolean; expected: boolean }>([
      { input: true, expected: true },
      { input: false, expected: false },
    ])("should parse '$input' to $expected when the input is a valid boolean.", ({ input, expected }) => {
      const isAdultContent = zQuestionIsAdultContentBooleanFilter().parse(input);

      expect(isAdultContent).toBe(expected);
    });

    it("should return undefined when input is undefined.", () => {
      const isAdultContent = zQuestionIsAdultContentBooleanFilter().parse(undefined);

      expect(isAdultContent).toBeUndefined();
    });

    it.each<unknown>(["true", "false", 1, 0])("should throw a zod error when the input is '%s'.", input => {
      expect(() => zQuestionIsAdultContentBooleanFilter().parse(input)).toThrow(ZodError);
    });

    it("should have the correct description when called.", () => {
      const schema = zQuestionIsAdultContentBooleanFilter();

      expect(schema.description).toBe("Filters questions by adult content");
    });
  });
});