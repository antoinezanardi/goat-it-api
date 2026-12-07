import { ZodError } from "zod";

import { ISO_DATE_TIME_EXAMPLE } from "@shared/application/dto/zod/validators/string/constants/string.zod.validators.constants";

import { ADMIN_QUESTION_DTO } from "@question/application/dto/admin-question/admin-question.dto.shape";

describe("Admin Question DTO Shape", () => {
  let validAdminQuestionDto: {
    id: string;
    category: string;
    themes: { theme: Record<string, unknown>; isPrimary: boolean; isHint: boolean }[];
    content: { statement: { en: string }; answer: { en: string } };
    cognitiveDifficulty: string;
    isAdultContent: boolean;
    author: { role: string; gameId?: string; name?: string };
    status: string;
    rejection?: { type: string; comment?: string };
    sourceUrls: string[];
    applicableLocales?: string[];
    createdAt: string;
    updatedAt: string;
  };

  beforeEach(() => {
    validAdminQuestionDto = {
      id: "60af924f4f1a2563f8e8b456",
      category: "trivia",
      themes: [
        {
          theme: {
            id: "60af924f4f1a2563f8e8b457",
            slug: "general-knowledge",
            label: { en: "General Knowledge" },
            aliases: { en: ["gk", "trivia"] },
            description: { en: "General knowledge questions" },
            color: "#FF5733",
            status: "active",
            updatedAt: "2026-04-14T00:00:00.000Z",
            createdAt: "2026-04-14T00:00:00.000Z",
          },
          isPrimary: true,
          isHint: false,
        },
      ],
      content: { statement: { en: "What is the capital of France?" }, answer: { en: "Paris" } },
      cognitiveDifficulty: "easy",
      isAdultContent: false,
      author: { role: "admin", name: "TestAuthor" },
      status: "active",
      sourceUrls: ["https://example.com/source1"],
      createdAt: "2026-04-14T00:00:00.000Z",
      updatedAt: "2026-04-14T00:00:00.000Z",
    };
  });

  it("should pass validation when a valid AdminQuestionDto is provided.", () => {
    expect(() => ADMIN_QUESTION_DTO.parse(validAdminQuestionDto)).not.toThrow();
  });

  it("should throw a zod error when an unknown key is present.", () => {
    const invalidDto = { ...validAdminQuestionDto, extra: 1 };

    expect(() => ADMIN_QUESTION_DTO.parse(invalidDto)).toThrow(ZodError);
  });

  describe("id", () => {
    it("should throw zod error when id is invalid.", () => {
      const dtoWithInvalidId = { ...validAdminQuestionDto, id: "invalid" };

      expect(() => ADMIN_QUESTION_DTO.parse(dtoWithInvalidId)).toThrow(ZodError);
    });

    it("should have correct metadata when accessing the metadata.", () => {
      const metadata = ADMIN_QUESTION_DTO.shape.id.meta();
      const expectedMetadata = {
        description: "Question's unique identifier",
        example: "60af924f4f1a2563f8e8b456",
      };

      expect(metadata).toStrictEqual<Record<string, unknown>>(expectedMetadata);
    });
  });

  describe("category", () => {
    it("should throw zod error when category is invalid.", () => {
      const dtoWithInvalidCategory = { ...validAdminQuestionDto, category: "invalid" };

      expect(() => ADMIN_QUESTION_DTO.parse(dtoWithInvalidCategory)).toThrow(ZodError);
    });
  });

  describe("themes", () => {
    it("should throw zod error when themes is empty.", () => {
      const dtoWithEmptyThemes = { ...validAdminQuestionDto, themes: [] };

      expect(() => ADMIN_QUESTION_DTO.parse(dtoWithEmptyThemes)).toThrow(ZodError);
    });

    it("should throw zod error when themes is invalid.", () => {
      const dtoWithInvalidThemes = { ...validAdminQuestionDto, themes: "invalid" };

      expect(() => ADMIN_QUESTION_DTO.parse(dtoWithInvalidThemes)).toThrow(ZodError);
    });

    it("should have correct metadata when accessing the metadata.", () => {
      const metadata = ADMIN_QUESTION_DTO.shape.themes.meta();
      const expectedMetadata = {
        description: "Question's themes",
      };

      expect(metadata).toStrictEqual<Record<string, unknown>>(expectedMetadata);
    });

    it("should throw zod error when themes exceed maximum items.", () => {
      const themes = [
        {
          theme: {
            id: "60af924f4f1a2563f8e8b457",
            slug: "general-knowledge",
            label: { en: "General Knowledge" },
            aliases: { en: ["gk", "trivia"] },
            description: { en: "General knowledge questions" },
            color: "#FF5733",
            status: "active",
            updatedAt: "2026-04-14T00:00:00.000Z",
            createdAt: "2026-04-14T00:00:00.000Z",
          },
          isPrimary: true,
          isHint: false,
        },
        {
          theme: {
            id: "60af924f4f1a2563f8e8b458",
            slug: "science",
            label: { en: "Science" },
            aliases: { en: ["sci", "nature"] },
            description: { en: "Science questions" },
            color: "#33FF57",
            status: "active",
            updatedAt: "2026-04-14T00:00:00.000Z",
            createdAt: "2026-04-14T00:00:00.000Z",
          },
          isPrimary: false,
          isHint: true,
        },
        {
          theme: {
            id: "60af924f4f1a2563f8e8b459",
            slug: "history",
            label: { en: "History" },
            aliases: { en: ["hist", "past"] },
            description: { en: "History questions" },
            color: "#3357FF",
            status: "active",
            updatedAt: "2026-04-14T00:00:00.000Z",
            createdAt: "2026-04-14T00:00:00.000Z",
          },
          isPrimary: false,
          isHint: false,
        },
        {
          theme: {
            id: "60af924f4f1a2563f8e8b460",
            slug: "geography",
            label: { en: "Geography" },
            aliases: { en: ["geo", "world"] },
            description: { en: "Geography questions" },
            color: "#FF33E6",
            status: "active",
            updatedAt: "2026-04-14T00:00:00.000Z",
            createdAt: "2026-04-14T00:00:00.000Z",
          },
          isPrimary: false,
          isHint: true,
        },
      ];
      const dtoWithTooManyThemes = { ...validAdminQuestionDto, themes };

      expect(() => ADMIN_QUESTION_DTO.parse(dtoWithTooManyThemes)).toThrow(ZodError);
    });
  });

  describe("content", () => {
    it("should throw zod error when content is invalid.", () => {
      const dtoWithInvalidContent = { ...validAdminQuestionDto, content: "invalid" };

      expect(() => ADMIN_QUESTION_DTO.parse(dtoWithInvalidContent)).toThrow(ZodError);
    });

    it("should have correct metadata when accessing the metadata.", () => {
      const metadata = ADMIN_QUESTION_DTO.shape.content.meta();
      const expectedMetadata = {
        description: "Question's content",
      };

      expect(metadata).toStrictEqual<Record<string, unknown>>(expectedMetadata);
    });
  });

  describe("cognitiveDifficulty", () => {
    it("should throw zod error when cognitiveDifficulty is invalid.", () => {
      const dtoWithInvalidCognitiveDifficulty = { ...validAdminQuestionDto, cognitiveDifficulty: "invalid" };

      expect(() => ADMIN_QUESTION_DTO.parse(dtoWithInvalidCognitiveDifficulty)).toThrow(ZodError);
    });

    it("should have correct metadata when accessing the metadata.", () => {
      const metadata = ADMIN_QUESTION_DTO.shape.cognitiveDifficulty.meta();
      const expectedMetadata = {
        description: "Question's cognitive difficulty level",
      };

      expect(metadata).toStrictEqual<Record<string, unknown>>(expectedMetadata);
    });
  });

  describe("author", () => {
    it("should throw zod error when author is invalid.", () => {
      const dtoWithInvalidAuthor = { ...validAdminQuestionDto, author: "invalid" };

      expect(() => ADMIN_QUESTION_DTO.parse(dtoWithInvalidAuthor)).toThrow(ZodError);
    });

    it("should have correct metadata when accessing the metadata.", () => {
      const metadata = ADMIN_QUESTION_DTO.shape.author.meta();
      const expectedMetadata = {
        description: "Question's author",
      };

      expect(metadata).toStrictEqual<Record<string, unknown>>(expectedMetadata);
    });
  });

  describe("status", () => {
    it("should throw zod error when status is invalid.", () => {
      const dtoWithInvalidStatus = { ...validAdminQuestionDto, status: "invalid" };

      expect(() => ADMIN_QUESTION_DTO.parse(dtoWithInvalidStatus)).toThrow(ZodError);
    });

    it("should have correct metadata when accessing the metadata.", () => {
      const metadata = ADMIN_QUESTION_DTO.shape.status.meta();
      const expectedMetadata = {
        description: "Question's status",
      };

      expect(metadata).toStrictEqual<Record<string, unknown>>(expectedMetadata);
    });
  });

  describe("rejection", () => {
    it("should throw zod error when rejection is invalid.", () => {
      const dtoWithInvalidRejection = { ...validAdminQuestionDto, rejection: "invalid" };

      expect(() => ADMIN_QUESTION_DTO.parse(dtoWithInvalidRejection)).toThrow(ZodError);
    });

    it("should pass validation when rejection is omitted.", () => {
      const dtoWithoutRejection = { ...validAdminQuestionDto, rejection: undefined };

      expect(() => ADMIN_QUESTION_DTO.parse(dtoWithoutRejection)).not.toThrow();
    });

    it("should have correct metadata when accessing the metadata.", () => {
      const metadata = ADMIN_QUESTION_DTO.shape.rejection.meta();
      const expectedMetadata = {
        description: "Question's rejection details, if applicable",
      };

      expect(metadata).toStrictEqual<Record<string, unknown>>(expectedMetadata);
    });
  });

  describe("sourceUrls", () => {
    it("should throw zod error when sourceUrls is invalid.", () => {
      const dtoWithInvalidSourceUrls = { ...validAdminQuestionDto, sourceUrls: "invalid" };

      expect(() => ADMIN_QUESTION_DTO.parse(dtoWithInvalidSourceUrls)).toThrow(ZodError);
    });

    it("should have correct metadata when accessing the metadata.", () => {
      const metadata = ADMIN_QUESTION_DTO.shape.sourceUrls.meta();
      const expectedMetadata = {
        description: "List of unique source URLs for the question",
        example: [
          "https://example.com/source1",
          "https://example.com/source2",
        ],
      };

      expect(metadata).toStrictEqual<Record<string, unknown>>(expectedMetadata);
    });
  });

  describe("createdAt", () => {
    it("should throw zod error when createdAt is invalid.", () => {
      const dtoWithInvalidCreatedAt = { ...validAdminQuestionDto, createdAt: "not-a-date" };

      expect(() => ADMIN_QUESTION_DTO.parse(dtoWithInvalidCreatedAt)).toThrow(ZodError);
    });

    it("should have correct metadata when accessing the metadata.", () => {
      const metadata = ADMIN_QUESTION_DTO.shape.createdAt.meta();
      const expectedMetadata = {
        description: "Question's creation date",
        example: ISO_DATE_TIME_EXAMPLE,
      };

      expect(metadata).toStrictEqual<Record<string, unknown>>(expectedMetadata);
    });
  });

  describe("updatedAt", () => {
    it("should throw zod error when updatedAt is invalid.", () => {
      const dtoWithInvalidUpdatedAt = { ...validAdminQuestionDto, updatedAt: 12_345 };

      expect(() => ADMIN_QUESTION_DTO.parse(dtoWithInvalidUpdatedAt)).toThrow(ZodError);
    });

    it("should have correct metadata when accessing the metadata.", () => {
      const metadata = ADMIN_QUESTION_DTO.shape.updatedAt.meta();
      const expectedMetadata = {
        description: "Question's last update date",
        example: ISO_DATE_TIME_EXAMPLE,
      };

      expect(metadata).toStrictEqual<Record<string, unknown>>(expectedMetadata);
    });
  });

  describe("applicableLocales", () => {
    it("should pass validation when a valid subset of locales is provided.", () => {
      const dtoWithApplicableLocales = { ...validAdminQuestionDto, applicableLocales: ["fr"] };

      expect(() => ADMIN_QUESTION_DTO.parse(dtoWithApplicableLocales)).not.toThrow();
    });

    it("should pass validation when applicableLocales is omitted.", () => {
      const dtoWithoutApplicableLocales = { ...validAdminQuestionDto };
      delete dtoWithoutApplicableLocales.applicableLocales;

      expect(() => ADMIN_QUESTION_DTO.parse(dtoWithoutApplicableLocales)).not.toThrow();
    });

    it("should pass validation when applicableLocales is an empty array.", () => {
      const dtoWithEmptyApplicableLocales = { ...validAdminQuestionDto, applicableLocales: [] };

      expect(() => ADMIN_QUESTION_DTO.parse(dtoWithEmptyApplicableLocales)).not.toThrow();
    });

    it("should throw zod error when applicableLocales contains an unsupported locale.", () => {
      const invalid = { ...validAdminQuestionDto, applicableLocales: ["jp"] };

      expect(() => ADMIN_QUESTION_DTO.parse(invalid)).toThrow(ZodError);
    });

    it("should have correct metadata when accessing the metadata.", () => {
      const metadata = ADMIN_QUESTION_DTO.shape.applicableLocales.meta();
      const expectedMetadata = {
        description: "Subset of locales this question is relevant for, if restricted",
      };

      expect(metadata).toStrictEqual<Record<string, unknown>>(expectedMetadata);
    });
  });

  describe("isAdultContent", () => {
    it.each<{ test: string; isAdultContent: boolean }>([
      { test: "should pass validation when isAdultContent is true.", isAdultContent: true },
      { test: "should pass validation when isAdultContent is false.", isAdultContent: false },
    ])("$test", ({ isAdultContent }) => {
      const dto = { ...validAdminQuestionDto, isAdultContent };

      expect(() => ADMIN_QUESTION_DTO.parse(dto)).not.toThrow();
    });

    it("should throw zod error when isAdultContent is omitted.", () => {
      const dtoWithoutIsAdultContent: Partial<typeof validAdminQuestionDto> = { ...validAdminQuestionDto };

      delete dtoWithoutIsAdultContent.isAdultContent;

      expect(() => ADMIN_QUESTION_DTO.parse(dtoWithoutIsAdultContent)).toThrow(ZodError);
    });

    it("should throw zod error when isAdultContent is not a boolean.", () => {
      const dtoWithInvalidIsAdultContent = { ...validAdminQuestionDto, isAdultContent: "true" };

      expect(() => ADMIN_QUESTION_DTO.parse(dtoWithInvalidIsAdultContent)).toThrow(ZodError);
    });

    it("should have correct metadata when accessing the metadata.", () => {
      const metadata = ADMIN_QUESTION_DTO.shape.isAdultContent.meta();
      const expectedMetadata = {
        description: "Whether the question contains adult content",
      };

      expect(metadata).toStrictEqual<Record<string, unknown>>(expectedMetadata);
    });
  });
});