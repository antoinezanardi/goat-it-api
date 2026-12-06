import { ZodError } from "zod";

import { HEX_COLOR_EXAMPLE } from "@shared/application/dto/zod/validators/string/constants/string.zod.validators.constants";

import { QUESTION_THEME_MODIFICATION_DTO } from "@question-theme/application/dto/question-theme-modification/question-theme-modification.dto.shape";

describe("Question Theme Modification DTO Shape", () => {
  let validQuestionThemeModificationDto: {
    slug?: string;
    label?: Record<string, string>;
    aliases?: Record<string, string[]>;
    description?: Record<string, string>;
    color?: string;
  };

  beforeEach(() => {
    validQuestionThemeModificationDto = {
      slug: "general-knowledge",
      label: { en: "General Knowledge" },
      aliases: { en: ["gk", "general"] },
      description: { en: "A theme for general knowledge questions" },
      color: "#FF5733",
    };
  });

  it("should pass validation when assigned valid values.", () => {
    expect(() => QUESTION_THEME_MODIFICATION_DTO.parse(validQuestionThemeModificationDto)).not.toThrow();
  });

  it("should strip an unknown key when present.", () => {
    const dtoWithExtraKey = { ...validQuestionThemeModificationDto, extra: 1 };

    expect(QUESTION_THEME_MODIFICATION_DTO.parse(dtoWithExtraKey)).not.toHaveProperty("extra");
  });

  it("should pass validation when assigned empty object.", () => {
    const validEmptyDto: Record<string, unknown> = {};

    expect(() => QUESTION_THEME_MODIFICATION_DTO.parse(validEmptyDto)).not.toThrow();
  });

  describe("slug", () => {
    it("should throw a zod error when assigned a non-string value.", () => {
      const invalidDto = { ...validQuestionThemeModificationDto, slug: 123 };

      expect(() => QUESTION_THEME_MODIFICATION_DTO.parse(invalidDto)).toThrow(ZodError);
    });

    it("should have correct description when accessing the description.", () => {
      expect(QUESTION_THEME_MODIFICATION_DTO.shape.slug.unwrap().description).toBe("Question Theme's unique slug in kebab-case");
    });

    it("should have correct metadata when accessing the meta.", () => {
      const expectedMetadata = {
        description: "Question Theme's unique slug in kebab-case",
        example: "general-knowledge",
      };

      expect(QUESTION_THEME_MODIFICATION_DTO.shape.slug.unwrap().meta()).toStrictEqual<Record<string, unknown>>(expectedMetadata);
    });
  });

  describe("label", () => {
    it("should throw a zod error when assigned a non-object localized text.", () => {
      const invalidDto = { ...validQuestionThemeModificationDto, label: "not-localized" };

      expect(() => QUESTION_THEME_MODIFICATION_DTO.parse(invalidDto)).toThrow(ZodError);
    });

    it("should have correct description when accessing the description.", () => {
      expect(QUESTION_THEME_MODIFICATION_DTO.shape.label.unwrap().description).toBe("Question Theme's label");
    });
  });

  describe("aliases", () => {
    it("should throw a zod error when assigned a non-object localized texts.", () => {
      const invalidDto = { ...validQuestionThemeModificationDto, aliases: "not-localized" };

      expect(() => QUESTION_THEME_MODIFICATION_DTO.parse(invalidDto)).toThrow(ZodError);
    });

    it("should have correct description when accessing the description.", () => {
      expect(QUESTION_THEME_MODIFICATION_DTO.shape.aliases.unwrap().description).toBe("Question Theme's aliases");
    });
  });

  describe("description", () => {
    it("should throw a zod error when assigned a non-object localized text.", () => {
      const invalidDto = { ...validQuestionThemeModificationDto, description: 456 };

      expect(() => QUESTION_THEME_MODIFICATION_DTO.parse(invalidDto)).toThrow(ZodError);
    });

    it("should have correct description when accessing the description.", () => {
      expect(QUESTION_THEME_MODIFICATION_DTO.shape.description.unwrap().description).toBe("Question Theme's description");
    });
  });

  describe("color", () => {
    it("should pass validation when assigned valid hex color.", () => {
      const dtoWithColor = { ...validQuestionThemeModificationDto, color: "#00AA00" };

      expect(() => QUESTION_THEME_MODIFICATION_DTO.parse(dtoWithColor)).not.toThrow();
    });

    it("should pass validation when color is omitted (optional).", () => {
      const dtoWithoutColor = { ...validQuestionThemeModificationDto, color: undefined };

      expect(() => QUESTION_THEME_MODIFICATION_DTO.parse(dtoWithoutColor)).not.toThrow();
    });

    it("should throw a zod error when assigned invalid hex color format.", () => {
      const invalidDto = { ...validQuestionThemeModificationDto, color: "FF5733" };

      expect(() => QUESTION_THEME_MODIFICATION_DTO.parse(invalidDto)).toThrow(ZodError);
    });

    it("should have correct description when accessing the description.", () => {
      expect(QUESTION_THEME_MODIFICATION_DTO.shape.color.unwrap().description).toBe("Question Theme's hex color");
    });

    it("should have correct metadata when accessing the metadata.", () => {
      const expectedMetadata = {
        description: "Question Theme's hex color",
        example: HEX_COLOR_EXAMPLE,
      };

      expect(QUESTION_THEME_MODIFICATION_DTO.shape.color.unwrap().meta()).toStrictEqual<Record<string, unknown>>(expectedMetadata);
    });
  });
});