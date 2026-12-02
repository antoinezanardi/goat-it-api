import { ZodError } from "zod";

import { SORT_ORDERS } from "@shared/domain/constants/sort/sort.constants";
import { LIMIT_DESCRIPTION, LIMIT_DEFAULT, LIMIT_MAXIMUM, LIMIT_MINIMUM } from "@shared/application/dto/zod/validators/limit/constants/limit.zod.validators.constants";

import { FIND_QUESTION_THEMES_QUERY_DTO } from "@question-theme/application/dto/find-question-themes-query/find-question-themes-query.dto.shape";
import { QUESTION_THEME_SORTABLE_FIELDS } from "@question-theme/domain/constants/question-theme.constants";
import { QUESTION_THEME_SORT_BY_DEFAULT, QUESTION_THEME_SORT_BY_DESCRIPTION, QUESTION_THEME_SORT_ORDER_DEFAULT, QUESTION_THEME_SORT_ORDER_DESCRIPTION } from "@question-theme/application/dto/shared/constants/question-theme-sort.dto.constants";

import type { z } from "zod";
import type { FindQuestionThemesQueryDto } from "@question-theme/application/dto/find-question-themes-query/find-question-themes-query.dto.shape";
import type { SortOrder } from "@shared/domain/types/sort/sort.types";

describe("Find Question-Themes Query DTO Shape", () => {
  let validDto: { "sort-by"?: string; "sort-order"?: string; "limit": number };

  beforeEach(() => {
    validDto = {
      "sort-order": "asc",
      "limit": LIMIT_DEFAULT,
    };
  });

  it("should pass validation when a valid dto is provided.", () => {
    expect(() => FIND_QUESTION_THEMES_QUERY_DTO.parse(validDto)).not.toThrow();
  });

  it("should strip an unknown key when present.", () => {
    const dtoWithExtraKey = { ...validDto, extra: 1 };

    expect(FIND_QUESTION_THEMES_QUERY_DTO.parse(dtoWithExtraKey)).not.toHaveProperty("extra");
  });

  describe("sort-by", () => {
    it.each<(typeof QUESTION_THEME_SORTABLE_FIELDS)[number]>(QUESTION_THEME_SORTABLE_FIELDS)("should pass validation when sort-by is '%s'.", sortBy => {
      const dto = { ...validDto, "sort-by": sortBy };

      expect(() => FIND_QUESTION_THEMES_QUERY_DTO.parse(dto)).not.toThrow();
    });

    it("should throw zod error when sort-by is invalid.", () => {
      const dtoWithInvalidSortBy = { ...validDto, "sort-by": "invalid" };

      expect(() => FIND_QUESTION_THEMES_QUERY_DTO.parse(dtoWithInvalidSortBy)).toThrow(ZodError);
    });

    it("should throw zod error when sort-by is 'status' which is admin-only.", () => {
      const dtoWithStatusSortBy = { ...validDto, "sort-by": "status" };

      expect(() => FIND_QUESTION_THEMES_QUERY_DTO.parse(dtoWithStatusSortBy)).toThrow(ZodError);
    });

    it("should use default value 'slug' when sort-by is not provided.", () => {
      const dtoWithoutSortBy = { "sort-order": "asc" };

      const result = FIND_QUESTION_THEMES_QUERY_DTO.parse(dtoWithoutSortBy);

      expect(result["sort-by"]).toBe("slug");
    });

    it("should have correct metadata when accessing the metadata.", () => {
      const metadata = FIND_QUESTION_THEMES_QUERY_DTO.shape["sort-by"].meta();
      const expectedMetadata = { description: QUESTION_THEME_SORT_BY_DESCRIPTION, example: QUESTION_THEME_SORT_BY_DEFAULT };

      expect(metadata).toStrictEqual<Record<string, unknown>>(expectedMetadata);
    });

    it("should have sort-by as optional when checking the input type.", () => {
      expectTypeOf<z.input<typeof FIND_QUESTION_THEMES_QUERY_DTO>["sort-by"]>().toEqualTypeOf<FindQuestionThemesQueryDto["sort-by"] | undefined>();
    });
  });

  describe("sort-order", () => {
    it.each<SortOrder>(SORT_ORDERS)("should pass validation when sort-order is '%s'.", sortOrder => {
      const dto = { ...validDto, "sort-order": sortOrder };

      expect(() => FIND_QUESTION_THEMES_QUERY_DTO.parse(dto)).not.toThrow();
    });

    it("should throw zod error when sort-order is invalid.", () => {
      const dtoWithInvalidSortOrder = { ...validDto, "sort-order": "invalid" };

      expect(() => FIND_QUESTION_THEMES_QUERY_DTO.parse(dtoWithInvalidSortOrder)).toThrow(ZodError);
    });

    it("should use default value 'asc' when sort-order is not provided.", () => {
      const dtoWithoutSortOrder = { "sort-by": "slug" };

      const result = FIND_QUESTION_THEMES_QUERY_DTO.parse(dtoWithoutSortOrder);

      expect(result["sort-order"]).toBe("asc");
    });

    it("should have correct metadata when accessing the metadata.", () => {
      const metadata = FIND_QUESTION_THEMES_QUERY_DTO.shape["sort-order"].meta();
      const expectedMetadata = { description: QUESTION_THEME_SORT_ORDER_DESCRIPTION, example: QUESTION_THEME_SORT_ORDER_DEFAULT };

      expect(metadata).toStrictEqual<Record<string, unknown>>(expectedMetadata);
    });

    it("should have sort-order as optional when checking the input type.", () => {
      expectTypeOf<z.input<typeof FIND_QUESTION_THEMES_QUERY_DTO>["sort-order"]>().toEqualTypeOf<FindQuestionThemesQueryDto["sort-order"] | undefined>();
    });
  });

  describe("limit", () => {
    it.each<{ limit: number; expected: number }>([
      { limit: LIMIT_MINIMUM, expected: LIMIT_MAXIMUM },
      { limit: 1, expected: 1 },
      { limit: LIMIT_DEFAULT, expected: LIMIT_DEFAULT },
      { limit: LIMIT_MAXIMUM, expected: LIMIT_MAXIMUM },
      { limit: LIMIT_MAXIMUM + 1, expected: LIMIT_MAXIMUM },
      { limit: 1000, expected: LIMIT_MAXIMUM },
    ])("should resolve limit $limit to $expected when parsed.", ({ limit, expected }) => {
      const dto = { ...validDto, limit };
      const result = FIND_QUESTION_THEMES_QUERY_DTO.parse(dto);

      expect(result.limit).toBe(expected);
    });

    it.each<unknown>([-1, 1.5, "string", "", " ".repeat(3)])("should throw zod error when limit is '%s'.", limit => {
      const dtoWithInvalidLimit = { ...validDto, limit };

      expect(() => FIND_QUESTION_THEMES_QUERY_DTO.parse(dtoWithInvalidLimit)).toThrow(ZodError);
    });

    it("should use default value 50 when limit is not provided.", () => {
      const dtoWithoutLimit = { "sort-by": "slug" };

      const result = FIND_QUESTION_THEMES_QUERY_DTO.parse(dtoWithoutLimit);

      expect(result.limit).toBe(LIMIT_DEFAULT);
    });

    it("should have correct metadata when accessing the metadata.", () => {
      const metadata = FIND_QUESTION_THEMES_QUERY_DTO.shape.limit.meta();
      const expectedMetadata = { description: LIMIT_DESCRIPTION, example: LIMIT_DEFAULT };

      expect(metadata).toStrictEqual<Record<string, unknown>>(expectedMetadata);
    });

    it("should accept any coercible value when checking the input type.", () => {
      expectTypeOf<z.input<typeof FIND_QUESTION_THEMES_QUERY_DTO>["limit"]>().toEqualTypeOf<unknown>();
    });
  });

  it("should use both defaults when no fields are provided.", () => {
    const result = FIND_QUESTION_THEMES_QUERY_DTO.parse({});

    expect(result).toStrictEqual<FindQuestionThemesQueryDto>({ "sort-by": "slug", "sort-order": "asc", "limit": LIMIT_DEFAULT });
  });
});