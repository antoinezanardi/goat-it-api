import { ZodError } from "zod";
import { faker } from "@faker-js/faker";

import { SORT_ORDERS } from "@shared/domain/constants/sort/sort.constants";
import { LIMIT_DEFAULT, LIMIT_MAXIMUM, LIMIT_MINIMUM, UNBOUNDED_LIMIT_DESCRIPTION } from "@shared/application/dto/zod/validators/limit/constants/limit.zod.validators.constants";
import { SORT_ORDER_DEFAULT, SORT_ORDER_DESCRIPTION } from "@shared/application/dto/zod/validators/sort/constants/sort.zod.validators.constants";

import { ADMIN_FIND_QUESTIONS_QUERY_DTO } from "@question/application/dto/admin-find-questions-query/admin-find-questions-query.dto.shape";
import { ADMIN_QUESTION_SORTABLE_FIELDS, QUESTION_AUTHOR_ROLES, QUESTION_CATEGORIES, QUESTION_COGNITIVE_DIFFICULTIES, QUESTION_STATUSES } from "@question/domain/constants/question.constants";
import { QUESTION_SORT_BY_DEFAULT, QUESTION_SORT_BY_DESCRIPTION } from "@question/application/dto/shared/constants/question-sort.dto.constants";

import type { QuestionAuthorRole, QuestionCategory, QuestionCognitiveDifficulty, QuestionStatus } from "@question/domain/types/question.value-objects";
import type { AdminFindQuestionsQueryDto } from "@question/application/dto/admin-find-questions-query/admin-find-questions-query.dto.shape";
import type { z } from "zod";
import type { QuestionSortableField } from "@question/domain/types/question.types";
import type { SortOrder } from "@shared/domain/types/sort/sort.types";

describe("Admin Find Questions Query DTO Shape", () => {
  let validDto: {
    "sort-by"?: string;
    "sort-order": string;
    "limit": number;
    "status"?: string;
    "category"?: string;
    "cognitive-difficulty"?: string;
    "author-role"?: string;
    "theme-ids"?: string | string[];
    "ids"?: string | string[];
    "is-fully-translated"?: string;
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
    expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(validDto)).not.toThrow();
  });

  it("should strip an unknown key when present.", () => {
    const dtoWithExtraKey = { ...validDto, extra: 1 };

    expect(ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithExtraKey)).not.toHaveProperty("extra");
  });

  describe("sort-by", () => {
    it.each<QuestionSortableField>(ADMIN_QUESTION_SORTABLE_FIELDS)("should pass validation when sort-by is '%s'.", sortBy => {
      const dto = { ...validDto, "sort-by": sortBy, "is-fully-translated": undefined };

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dto)).not.toThrow();
    });

    it("should throw zod error when sort-by is invalid.", () => {
      const dtoWithInvalidSortBy = { ...validDto, "sort-by": "invalid" };

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithInvalidSortBy)).toThrow(ZodError);
    });

    it("should use default value 'createdAt' when sort-by is not provided.", () => {
      const dtoWithoutSortBy = { "sort-order": "asc" };

      const result = ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithoutSortBy);

      expect(result["sort-by"]).toBe("createdAt");
    });

    it("should have correct metadata when accessing the metadata.", () => {
      const metadata = ADMIN_FIND_QUESTIONS_QUERY_DTO.shape["sort-by"].meta();
      const expectedMetadata = { description: QUESTION_SORT_BY_DESCRIPTION, example: QUESTION_SORT_BY_DEFAULT };

      expect(metadata).toStrictEqual<Record<string, unknown>>(expectedMetadata);
    });

    it("should have sort-by as optional when checking the input type.", () => {
      expectTypeOf<z.input<typeof ADMIN_FIND_QUESTIONS_QUERY_DTO>["sort-by"]>().toEqualTypeOf<AdminFindQuestionsQueryDto["sort-by"] | undefined>();
    });
  });

  describe("sort-order", () => {
    it.each<SortOrder>(SORT_ORDERS)("should pass validation when sort-order is '%s'.", sortOrder => {
      const dto = { ...validDto, "sort-order": sortOrder, "is-fully-translated": undefined };

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dto)).not.toThrow();
    });

    it("should throw zod error when sort-order is invalid.", () => {
      const dtoWithInvalidSortOrder = { ...validDto, "sort-order": "invalid" };

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithInvalidSortOrder)).toThrow(ZodError);
    });

    it("should use default value 'desc' when sort-order is not provided.", () => {
      const dtoWithoutSortOrder = { "sort-by": "createdAt" };

      const result = ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithoutSortOrder);

      expect(result["sort-order"]).toBe("desc");
    });

    it("should have correct metadata when accessing the metadata.", () => {
      const metadata = ADMIN_FIND_QUESTIONS_QUERY_DTO.shape["sort-order"].meta();
      const expectedMetadata = { description: SORT_ORDER_DESCRIPTION, example: SORT_ORDER_DEFAULT };

      expect(metadata).toStrictEqual<Record<string, unknown>>(expectedMetadata);
    });

    it("should have sort-order as optional when checking the input type.", () => {
      expectTypeOf<z.input<typeof ADMIN_FIND_QUESTIONS_QUERY_DTO>["sort-order"]>().toEqualTypeOf<AdminFindQuestionsQueryDto["sort-order"] | undefined>();
    });
  });

  describe("limit", () => {
    it.each<{ limit: number; expected: number }>([
      { limit: LIMIT_MINIMUM, expected: LIMIT_MINIMUM },
      { limit: LIMIT_DEFAULT, expected: LIMIT_DEFAULT },
      { limit: LIMIT_MAXIMUM, expected: LIMIT_MAXIMUM },
      { limit: LIMIT_MAXIMUM + 1, expected: LIMIT_MAXIMUM },
      { limit: 1000, expected: LIMIT_MAXIMUM },
    ])("should resolve limit $limit to $expected when parsed.", ({ limit, expected }) => {
      const dto = { ...validDto, limit, "is-fully-translated": undefined };
      const result = ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dto);

      expect(result.limit).toBe(expected);
    });

    it.each<unknown>([-1, 1.5, "string", "", " ".repeat(3)])("should throw zod error when limit is '%s'.", limit => {
      const dtoWithInvalidLimit = { ...validDto, limit };

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithInvalidLimit)).toThrow(ZodError);
    });

    it("should use default value 50 when limit is not provided.", () => {
      const dtoWithoutLimit = { "sort-by": "createdAt" };

      const result = ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithoutLimit);

      expect(result.limit).toBe(LIMIT_DEFAULT);
    });

    it("should have correct metadata when accessing the metadata.", () => {
      const metadata = ADMIN_FIND_QUESTIONS_QUERY_DTO.shape.limit.meta();
      const expectedMetadata = { description: UNBOUNDED_LIMIT_DESCRIPTION, example: LIMIT_DEFAULT };

      expect(metadata).toStrictEqual<Record<string, unknown>>(expectedMetadata);
    });

    it("should accept any coercible value when checking the input type.", () => {
      expectTypeOf<z.input<typeof ADMIN_FIND_QUESTIONS_QUERY_DTO>["limit"]>().toEqualTypeOf<unknown>();
    });
  });

  describe("status", () => {
    it.each<QuestionStatus>(QUESTION_STATUSES)("should pass validation when status is '%s'.", status => {
      const dto = { ...validDto, status, "is-fully-translated": undefined };

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dto)).not.toThrow();
    });

    it("should throw zod error when status is invalid.", () => {
      const dtoWithInvalidStatus = { ...validDto, status: "invalid" };

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithInvalidStatus)).toThrow(ZodError);
    });

    it("should pass validation when status is not provided.", () => {
      const { status: _status, ...dtoWithoutStatus } = validDto;

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithoutStatus)).not.toThrow();
    });
  });

  describe("category", () => {
    it.each<QuestionCategory>(QUESTION_CATEGORIES)("should pass validation when category is '%s'.", category => {
      const dto = { ...validDto, category, "is-fully-translated": undefined };

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dto)).not.toThrow();
    });

    it("should throw zod error when category is invalid.", () => {
      const dtoWithInvalidCategory = { ...validDto, category: "invalid" };

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithInvalidCategory)).toThrow(ZodError);
    });

    it("should pass validation when category is not provided.", () => {
      const { category: _category, ...dtoWithoutCategory } = validDto;

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithoutCategory)).not.toThrow();
    });
  });

  describe("cognitive-difficulty", () => {
    it.each<QuestionCognitiveDifficulty>(QUESTION_COGNITIVE_DIFFICULTIES)("should pass validation when cognitive-difficulty is '%s'.", cognitiveDifficulty => {
      const dto = { ...validDto, "cognitive-difficulty": cognitiveDifficulty, "is-fully-translated": undefined };

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dto)).not.toThrow();
    });

    it("should throw zod error when cognitive-difficulty is invalid.", () => {
      const dtoWithInvalidDifficulty = { ...validDto, "cognitive-difficulty": "invalid" };

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithInvalidDifficulty)).toThrow(ZodError);
    });

    it("should pass validation when cognitive-difficulty is not provided.", () => {
      const { "cognitive-difficulty": _difficulty, ...dtoWithoutDifficulty } = validDto;

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithoutDifficulty)).not.toThrow();
    });
  });

  describe("author-role", () => {
    it.each<QuestionAuthorRole>(QUESTION_AUTHOR_ROLES)("should pass validation when author-role is '%s'.", authorRole => {
      const dto = { ...validDto, "author-role": authorRole, "is-fully-translated": undefined };

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dto)).not.toThrow();
    });

    it("should throw zod error when author-role is invalid.", () => {
      const dtoWithInvalidAuthorRole = { ...validDto, "author-role": "invalid" };

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithInvalidAuthorRole)).toThrow(ZodError);
    });

    it("should pass validation when author-role is not provided.", () => {
      const { "author-role": _authorRole, ...dtoWithoutAuthorRole } = validDto;

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithoutAuthorRole)).not.toThrow();
    });
  });

  describe("theme-ids", () => {
    it("should pass validation when theme-ids is a valid array of mongo IDs.", () => {
      const dto = { ...validDto, "theme-ids": ["60af924f4f1a2563f8e8b456", "60af924f4f1a2563f8e8b457"], "is-fully-translated": undefined };

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dto)).not.toThrow();
    });

    it("should throw zod error when theme-ids contains invalid values.", () => {
      const dtoWithInvalidThemeIds = { ...validDto, "theme-ids": ["not-a-valid-id"] };

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithInvalidThemeIds)).toThrow(ZodError);
    });

    it("should pass validation when theme-ids is not provided.", () => {
      const { "theme-ids": _themeIds, ...dtoWithoutThemeIds } = validDto;

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithoutThemeIds)).not.toThrow();
    });

    it("should pass validation when theme-ids is a single string value.", () => {
      const dtoWithSingleThemeId = { ...validDto, "theme-ids": "60af924f4f1a2563f8e8b456" };

      const result = ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithSingleThemeId);

      expect(result["theme-ids"]).toStrictEqual([dtoWithSingleThemeId["theme-ids"]]);
    });

    it("should throw zod error when theme-ids is an empty array.", () => {
      const dtoWithEmptyThemeIds = { ...validDto, "theme-ids": [] };

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithEmptyThemeIds)).toThrow(ZodError);
    });
  });

  describe("ids", () => {
    it("should pass validation when ids is a valid array of mongo IDs.", () => {
      const dto = { ...validDto, ids: ["60af924f4f1a2563f8e8b456", "60af924f4f1a2563f8e8b457"] };

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dto)).not.toThrow();
    });

    it("should throw zod error when ids contains invalid values.", () => {
      const dtoWithInvalidIds = { ...validDto, ids: ["not-a-mongo-id"] };

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithInvalidIds)).toThrow(ZodError);
    });

    it("should pass validation when ids is not provided.", () => {
      const { ids: _, ...dtoWithoutIds } = validDto;

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithoutIds)).not.toThrow();
    });

    it("should pass validation when ids is a single string value.", () => {
      const dtoWithSingleId = { ...validDto, ids: "60af924f4f1a2563f8e8b456" };

      const result = ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithSingleId);

      expect(result.ids).toStrictEqual([dtoWithSingleId.ids]);
    });

    it("should throw zod error when ids is an empty array.", () => {
      const dtoWithEmptyIds = { ...validDto, ids: [] };

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithEmptyIds)).toThrow(ZodError);
    });

    it("should throw zod error when ids is a comma-separated string of invalid values.", () => {
      const dtoWithCommaSeparatedInvalidIds = { ...validDto, ids: "not-a-mongo-id,also-invalid" };

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithCommaSeparatedInvalidIds)).toThrow(ZodError);
    });

    it("should throw zod error when ids exceeds the maximum of 100 items.", () => {
      const dtoWithTooManyIds = {
        ...validDto,
        ids: Array.from({ length: 101 }, () => faker.database.mongodbObjectId()),
      };

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithTooManyIds)).toThrow(ZodError);
    });

    it("should throw zod error when ids contains duplicate values.", () => {
      const dtoWithDuplicateIds = { ...validDto, ids: ["60af924f4f1a2563f8e8b456", "60af924f4f1a2563f8e8b456"] };

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithDuplicateIds)).toThrow(ZodError);
    });
  });

  describe("is-fully-translated", () => {
    it.each<string>(["true", "false"])("should pass validation when is-fully-translated is '%s'.", isFullyTranslated => {
      const dto = { ...validDto, "is-fully-translated": isFullyTranslated };

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dto)).not.toThrow();
    });

    it("should parse is-fully-translated to a boolean when value is a valid boolean string.", () => {
      const dto = { ...validDto, "is-fully-translated": "true" };

      const result = ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dto);

      expect(result["is-fully-translated"]).toBe(true);
    });

    it("should throw zod error when is-fully-translated is invalid.", () => {
      const dtoWithInvalidValue = { ...validDto, "is-fully-translated": "maybe" };

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithInvalidValue)).toThrow(ZodError);
    });

    it("should pass validation when is-fully-translated is not provided.", () => {
      const dtoWithoutIsFullyTranslated: Record<string, unknown> = { ...validDto };
      delete dtoWithoutIsFullyTranslated["is-fully-translated"];

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithoutIsFullyTranslated)).not.toThrow();
    });

    it("should have is-fully-translated as optional when checking the input type.", () => {
      expectTypeOf<z.input<typeof ADMIN_FIND_QUESTIONS_QUERY_DTO>["is-fully-translated"]>().toEqualTypeOf<string | undefined>();
    });
  });

  describe("is-adult-content", () => {
    it.each<string>(["true", "false"])("should pass validation when is-adult-content is '%s'.", isAdultContent => {
      const dto = { ...validDto, "is-adult-content": isAdultContent };

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dto)).not.toThrow();
    });

    it("should parse is-adult-content to the boolean false when the value is 'false'.", () => {
      const dto = { ...validDto, "is-adult-content": "false" };

      const result = ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dto);

      expect(result["is-adult-content"]).toBe(false);
    });

    it("should parse is-adult-content case-insensitively when the value is 'TRUE'.", () => {
      const dto = { ...validDto, "is-adult-content": "TRUE" };

      const result = ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dto);

      expect(result["is-adult-content"]).toBe(true);
    });

    it("should throw zod error when is-adult-content is invalid.", () => {
      const dtoWithInvalidValue = { ...validDto, "is-adult-content": "maybe" };

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithInvalidValue)).toThrow(ZodError);
    });

    it("should pass validation when is-adult-content is not provided.", () => {
      const dtoWithoutIsAdultContent: Record<string, unknown> = { ...validDto };
      delete dtoWithoutIsAdultContent["is-adult-content"];

      expect(() => ADMIN_FIND_QUESTIONS_QUERY_DTO.parse(dtoWithoutIsAdultContent)).not.toThrow();
    });

    it("should have is-adult-content as optional when checking the input type.", () => {
      expectTypeOf<z.input<typeof ADMIN_FIND_QUESTIONS_QUERY_DTO>["is-adult-content"]>().toEqualTypeOf<string | undefined>();
    });
  });

  it("should use both defaults when no fields are provided.", () => {
    const result = ADMIN_FIND_QUESTIONS_QUERY_DTO.parse({});

    expect(result).toStrictEqual<AdminFindQuestionsQueryDto>({ "sort-by": "createdAt", "sort-order": "desc", "limit": LIMIT_DEFAULT });
  });
});