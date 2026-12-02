import { ZodError } from "zod";
import { faker } from "@faker-js/faker";

import { SORT_ORDERS } from "@shared/domain/constants/sort/sort.constants";
import { LIMIT_DESCRIPTION, LIMIT_DEFAULT, LIMIT_MAXIMUM, LIMIT_MINIMUM } from "@shared/application/dto/zod/validators/limit/constants/limit.zod.validators.constants";
import { SORT_ORDER_DEFAULT, SORT_ORDER_DESCRIPTION } from "@shared/application/dto/zod/validators/sort/constants/sort.zod.validators.constants";

import { FIND_QUESTIONS_QUERY_DTO } from "@question/application/dto/find-questions-query/find-questions-query.dto.shape";
import { QUESTION_AUTHOR_ROLES, QUESTION_CATEGORIES, QUESTION_COGNITIVE_DIFFICULTIES, QUESTION_SORTABLE_FIELDS } from "@question/domain/constants/question.constants";
import { QUESTION_SORT_BY_DEFAULT, QUESTION_SORT_BY_DESCRIPTION } from "@question/application/dto/shared/constants/question-sort.dto.constants";

import type { FindQuestionsQueryDto } from "@question/application/dto/find-questions-query/find-questions-query.dto.shape";
import type { QuestionAuthorRole, QuestionCategory, QuestionCognitiveDifficulty } from "@question/domain/types/question.value-objects";
import type { z } from "zod";
import type { SortOrder } from "@shared/domain/types/sort/sort.types";

describe("Find Questions Query DTO Shape", () => {
  let validDto: {
    "sort-by"?: string;
    "sort-order": string;
    "limit": number;
    "category"?: string;
    "cognitive-difficulty"?: string;
    "author-role"?: string;
    "theme-ids"?: string | string[];
    "ids"?: string | string[];
    "is-adult-content"?: string;
  };

  beforeEach(() => {
    validDto = {
      "sort-order": "desc",
      "limit": LIMIT_DEFAULT,
      "theme-ids": ["60af924f4f1a2563f8e8b456"],
      "ids": ["60af924f4f1a2563f8e8b456"],
    };
  });

  it("should pass validation when a valid dto is provided.", () => {
    expect(() => FIND_QUESTIONS_QUERY_DTO.parse(validDto)).not.toThrow();
  });

  it("should strip an unknown key when present.", () => {
    const dtoWithExtraKey = { ...validDto, extra: 1 };

    expect(FIND_QUESTIONS_QUERY_DTO.parse(dtoWithExtraKey)).not.toHaveProperty("extra");
  });

  describe("sort-by", () => {
    it.each<(typeof QUESTION_SORTABLE_FIELDS)[number]>(QUESTION_SORTABLE_FIELDS)("should pass validation when sort-by is '%s'.", sortBy => {
      const dto = { ...validDto, "sort-by": sortBy };

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dto)).not.toThrow();
    });

    it("should throw zod error when sort-by is invalid.", () => {
      const dtoWithInvalidSortBy = { ...validDto, "sort-by": "invalid" };

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dtoWithInvalidSortBy)).toThrow(ZodError);
    });

    it("should throw zod error when sort-by is 'status' which is admin-only.", () => {
      const dtoWithStatusSortBy = { ...validDto, "sort-by": "status" };

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dtoWithStatusSortBy)).toThrow(ZodError);
    });

    it("should use default value 'createdAt' when sort-by is not provided.", () => {
      const dtoWithoutSortBy = { "sort-order": "asc" };

      const result = FIND_QUESTIONS_QUERY_DTO.parse(dtoWithoutSortBy);

      expect(result["sort-by"]).toBe("createdAt");
    });

    it("should have correct metadata when accessing the metadata.", () => {
      const metadata = FIND_QUESTIONS_QUERY_DTO.shape["sort-by"].meta();
      const expectedMetadata = { description: QUESTION_SORT_BY_DESCRIPTION, example: QUESTION_SORT_BY_DEFAULT };

      expect(metadata).toStrictEqual<Record<string, unknown>>(expectedMetadata);
    });

    it("should have sort-by as optional when checking the input type.", () => {
      expectTypeOf<z.input<typeof FIND_QUESTIONS_QUERY_DTO>["sort-by"]>().toEqualTypeOf<FindQuestionsQueryDto["sort-by"] | undefined>();
    });
  });

  describe("sort-order", () => {
    it.each<SortOrder>(SORT_ORDERS)("should pass validation when sort-order is '%s'.", sortOrder => {
      const dto = { ...validDto, "sort-order": sortOrder };

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dto)).not.toThrow();
    });

    it("should throw zod error when sort-order is invalid.", () => {
      const dtoWithInvalidSortOrder = { ...validDto, "sort-order": "invalid" };

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dtoWithInvalidSortOrder)).toThrow(ZodError);
    });

    it("should use default value 'desc' when sort-order is not provided.", () => {
      const dtoWithoutSortOrder = { "sort-by": "createdAt" };

      const result = FIND_QUESTIONS_QUERY_DTO.parse(dtoWithoutSortOrder);

      expect(result["sort-order"]).toBe("desc");
    });

    it("should have correct metadata when accessing the metadata.", () => {
      const metadata = FIND_QUESTIONS_QUERY_DTO.shape["sort-order"].meta();
      const expectedMetadata = { description: SORT_ORDER_DESCRIPTION, example: SORT_ORDER_DEFAULT };

      expect(metadata).toStrictEqual<Record<string, unknown>>(expectedMetadata);
    });

    it("should have sort-order as optional when checking the input type.", () => {
      expectTypeOf<z.input<typeof FIND_QUESTIONS_QUERY_DTO>["sort-order"]>().toEqualTypeOf<FindQuestionsQueryDto["sort-order"] | undefined>();
    });
  });

  describe("limit", () => {
    it.each<{ limit: number; expected: number }>([
      { limit: LIMIT_MINIMUM, expected: LIMIT_MAXIMUM },
      { limit: LIMIT_DEFAULT, expected: LIMIT_DEFAULT },
      { limit: LIMIT_MAXIMUM, expected: LIMIT_MAXIMUM },
      { limit: LIMIT_MAXIMUM + 1, expected: LIMIT_MAXIMUM },
      { limit: 1000, expected: LIMIT_MAXIMUM },
    ])("should resolve limit $limit to $expected when parsed.", ({ limit, expected }) => {
      const dto = { ...validDto, limit };
      const result = FIND_QUESTIONS_QUERY_DTO.parse(dto);

      expect(result.limit).toBe(expected);
    });

    it.each<unknown>([-1, 1.5, "string", "", " ".repeat(3)])("should throw zod error when limit is '%s'.", limit => {
      const dtoWithInvalidLimit = { ...validDto, limit };

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dtoWithInvalidLimit)).toThrow(ZodError);
    });

    it("should use default value 50 when limit is not provided.", () => {
      const dtoWithoutLimit = { "sort-by": "createdAt" };

      const result = FIND_QUESTIONS_QUERY_DTO.parse(dtoWithoutLimit);

      expect(result.limit).toBe(LIMIT_DEFAULT);
    });

    it("should have correct metadata when accessing the metadata.", () => {
      const metadata = FIND_QUESTIONS_QUERY_DTO.shape.limit.meta();
      const expectedMetadata = { description: LIMIT_DESCRIPTION, example: LIMIT_DEFAULT };

      expect(metadata).toStrictEqual<Record<string, unknown>>(expectedMetadata);
    });

    it("should accept any coercible value when checking the input type.", () => {
      expectTypeOf<z.input<typeof FIND_QUESTIONS_QUERY_DTO>["limit"]>().toEqualTypeOf<unknown>();
    });
  });

  describe("category", () => {
    it.each<QuestionCategory>(QUESTION_CATEGORIES)("should pass validation when category is '%s'.", category => {
      const dto = { ...validDto, category };

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dto)).not.toThrow();
    });

    it("should throw zod error when category is invalid.", () => {
      const dtoWithInvalidCategory = { ...validDto, category: "invalid" };

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dtoWithInvalidCategory)).toThrow(ZodError);
    });

    it("should pass validation when category is not provided.", () => {
      const { category: _, ...dtoWithoutCategory } = validDto;

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dtoWithoutCategory)).not.toThrow();
    });
  });

  describe("cognitive-difficulty", () => {
    it.each<QuestionCognitiveDifficulty>(QUESTION_COGNITIVE_DIFFICULTIES)("should pass validation when cognitive-difficulty is '%s'.", cognitiveDifficulty => {
      const dto = { ...validDto, "cognitive-difficulty": cognitiveDifficulty };

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dto)).not.toThrow();
    });

    it("should throw zod error when cognitive-difficulty is invalid.", () => {
      const dtoWithInvalidDifficulty = { ...validDto, "cognitive-difficulty": "invalid" };

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dtoWithInvalidDifficulty)).toThrow(ZodError);
    });

    it("should pass validation when cognitive-difficulty is not provided.", () => {
      const { "cognitive-difficulty": _, ...dtoWithoutDifficulty } = validDto;

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dtoWithoutDifficulty)).not.toThrow();
    });
  });

  describe("author-role", () => {
    it.each<QuestionAuthorRole>(QUESTION_AUTHOR_ROLES)("should pass validation when author-role is '%s'.", authorRole => {
      const dto = { ...validDto, "author-role": authorRole };

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dto)).not.toThrow();
    });

    it("should throw zod error when author-role is invalid.", () => {
      const dtoWithInvalidAuthorRole = { ...validDto, "author-role": "invalid" };

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dtoWithInvalidAuthorRole)).toThrow(ZodError);
    });

    it("should pass validation when author-role is not provided.", () => {
      const { "author-role": _, ...dtoWithoutAuthorRole } = validDto;

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dtoWithoutAuthorRole)).not.toThrow();
    });
  });

  describe("theme-ids", () => {
    it("should pass validation when theme-ids is a valid array of mongo IDs.", () => {
      const dto = { ...validDto, "theme-ids": ["60af924f4f1a2563f8e8b456", "60af924f4f1a2563f8e8b457"] };

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dto)).not.toThrow();
    });

    it("should throw zod error when theme-ids contains invalid values.", () => {
      const dtoWithInvalidThemeIds = { ...validDto, "theme-ids": ["not-a-mongo-id"] };

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dtoWithInvalidThemeIds)).toThrow(ZodError);
    });

    it("should pass validation when theme-ids is not provided.", () => {
      const { "theme-ids": _, ...dtoWithoutThemeIds } = validDto;

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dtoWithoutThemeIds)).not.toThrow();
    });

    it("should pass validation when theme-ids is a single string value.", () => {
      const dtoWithSingleThemeId = { ...validDto, "theme-ids": "60af924f4f1a2563f8e8b456" };

      const result = FIND_QUESTIONS_QUERY_DTO.parse(dtoWithSingleThemeId);

      expect(result["theme-ids"]).toStrictEqual([dtoWithSingleThemeId["theme-ids"]]);
    });

    it("should throw zod error when theme-ids is an empty array.", () => {
      const dtoWithEmptyThemeIds = { ...validDto, "theme-ids": [] };

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dtoWithEmptyThemeIds)).toThrow(ZodError);
    });
  });

  describe("ids", () => {
    it("should pass validation when ids is a valid array of mongo IDs.", () => {
      const dto = { ...validDto, ids: ["60af924f4f1a2563f8e8b456", "60af924f4f1a2563f8e8b457"] };

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dto)).not.toThrow();
    });

    it("should throw zod error when ids contains invalid values.", () => {
      const dtoWithInvalidIds = { ...validDto, ids: ["not-a-mongo-id"] };

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dtoWithInvalidIds)).toThrow(ZodError);
    });

    it("should pass validation when ids is not provided.", () => {
      const { ids: _, ...dtoWithoutIds } = validDto;

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dtoWithoutIds)).not.toThrow();
    });

    it("should pass validation when ids is a single string value.", () => {
      const dtoWithSingleId = { ...validDto, ids: "60af924f4f1a2563f8e8b456" };

      const result = FIND_QUESTIONS_QUERY_DTO.parse(dtoWithSingleId);

      expect(result.ids).toStrictEqual([dtoWithSingleId.ids]);
    });

    it("should throw zod error when ids is an empty array.", () => {
      const dtoWithEmptyIds = { ...validDto, ids: [] };

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dtoWithEmptyIds)).toThrow(ZodError);
    });

    it("should throw zod error when ids is a comma-separated string of invalid values.", () => {
      const dtoWithCommaSeparatedInvalidIds = { ...validDto, ids: "not-a-mongo-id,also-invalid" };

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dtoWithCommaSeparatedInvalidIds)).toThrow(ZodError);
    });

    it("should throw zod error when ids exceeds the maximum of 100 items.", () => {
      const dtoWithTooManyIds = {
        ...validDto,
        ids: Array.from({ length: 101 }, () => faker.database.mongodbObjectId()),
      };

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dtoWithTooManyIds)).toThrow(ZodError);
    });

    it("should throw zod error when ids contains duplicate values.", () => {
      const dtoWithDuplicateIds = { ...validDto, ids: ["60af924f4f1a2563f8e8b456", "60af924f4f1a2563f8e8b456"] };

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dtoWithDuplicateIds)).toThrow(ZodError);
    });
  });

  describe("is-adult-content", () => {
    it.each<string>(["true", "false"])("should pass validation when is-adult-content is '%s'.", isAdultContent => {
      const dto = { ...validDto, "is-adult-content": isAdultContent };

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dto)).not.toThrow();
    });

    it("should parse is-adult-content to the boolean false when the value is 'false'.", () => {
      const dto = { ...validDto, "is-adult-content": "false" };

      const result = FIND_QUESTIONS_QUERY_DTO.parse(dto);

      expect(result["is-adult-content"]).toBe(false);
    });

    it("should parse is-adult-content case-insensitively when the value is 'TRUE'.", () => {
      const dto = { ...validDto, "is-adult-content": "TRUE" };

      const result = FIND_QUESTIONS_QUERY_DTO.parse(dto);

      expect(result["is-adult-content"]).toBe(true);
    });

    it("should throw zod error when is-adult-content is invalid.", () => {
      const dtoWithInvalidValue = { ...validDto, "is-adult-content": "maybe" };

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dtoWithInvalidValue)).toThrow(ZodError);
    });

    it("should pass validation when is-adult-content is not provided.", () => {
      const dtoWithoutIsAdultContent: Record<string, unknown> = { ...validDto };
      delete dtoWithoutIsAdultContent["is-adult-content"];

      expect(() => FIND_QUESTIONS_QUERY_DTO.parse(dtoWithoutIsAdultContent)).not.toThrow();
    });

    it("should have is-adult-content as optional when checking the input type.", () => {
      expectTypeOf<z.input<typeof FIND_QUESTIONS_QUERY_DTO>["is-adult-content"]>().toEqualTypeOf<string | undefined>();
    });
  });

  it("should use both defaults when no fields are provided.", () => {
    const result = FIND_QUESTIONS_QUERY_DTO.parse({});

    expect(result).toStrictEqual<FindQuestionsQueryDto>({ "sort-by": "createdAt", "sort-order": "desc", "limit": LIMIT_DEFAULT });
  });
});