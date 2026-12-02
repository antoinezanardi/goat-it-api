import { z } from "zod";

import { areValuesUniqueByKey, hasExactlyOneByKey } from "@shared/application/dto/zod/refinements/array/array.zod.refinements";

import { QUESTION_THEME_ASSIGNMENTS_MAX_ITEMS, QUESTION_THEME_ASSIGNMENTS_MIN_ITEMS } from "@question/domain/constants/question.constants";
import { QUESTION_AUTHOR_CREATION_DTO } from "@question/application/dto/question-creation/question-author-creation/question-author-creation.dto.shape";
import { QUESTION_CONTENT_CREATION_DTO } from "@question/application/dto/question-creation/question-content-creation/question-content-creation.dto.shape";
import { QUESTION_THEME_ASSIGNMENT_CREATION_DTO } from "@question/application/dto/question-creation/question-theme-assignment-creation/question-theme-assignment-creation.dto.shape";
import { zQuestionApplicableLocales, zQuestionCategory, zQuestionCognitiveDifficulty, zQuestionIsAdultContent, zQuestionSourceUrls } from "@question/application/dto/zod/validators/question/question.dto.zod.validators";

/**
 * Validates a question-creation payload, including the unique-theme-id and single-primary-theme rules enforced by the array refinements.
 */
const QUESTION_CREATION_DTO = z.object({
  category: zQuestionCategory(),
  themes: z.array(QUESTION_THEME_ASSIGNMENT_CREATION_DTO)
    .min(QUESTION_THEME_ASSIGNMENTS_MIN_ITEMS)
    .max(QUESTION_THEME_ASSIGNMENTS_MAX_ITEMS)
    .refine(themes => areValuesUniqueByKey(themes, "themeId"), { error: "Theme IDs must be unique" })
    .refine(themes => hasExactlyOneByKey(themes, "isPrimary", true), { error: "There must be exactly one primary theme" })
    .describe("Question's themes"),
  content: QUESTION_CONTENT_CREATION_DTO,
  cognitiveDifficulty: zQuestionCognitiveDifficulty(),
  isAdultContent: zQuestionIsAdultContent(),
  author: QUESTION_AUTHOR_CREATION_DTO,
  sourceUrls: zQuestionSourceUrls(),
  applicableLocales: zQuestionApplicableLocales(),
});

/**
 * The validated creation payload consumers receive, ready to be mapped into a creation command.
 */
export type QuestionCreationDto = z.infer<typeof QUESTION_CREATION_DTO>;

export { QUESTION_CREATION_DTO };