import { z } from "zod";

import { QUESTION_THEME_ASSIGNMENTS_MAX_ITEMS, QUESTION_THEME_ASSIGNMENTS_MIN_ITEMS } from "@question/domain/constants/question.constants";
import { ADMIN_QUESTION_THEME_ASSIGNMENT_DTO } from "@question/application/dto/admin-question/admin-question-theme-assignment/admin-question-theme-assignment.dto.shape";
import { zQuestionApplicableLocales, zQuestionCategory, zQuestionCognitiveDifficulty, zQuestionCreatedAt, zQuestionId, zQuestionIsAdultContent, zQuestionSourceUrls, zQuestionStatus, zQuestionUpdatedAt } from "@question/application/dto/zod/validators/question/question.dto.zod.validators";
import { QUESTION_REJECTION_DTO } from "@question/application/dto/shared/question-rejection/question-rejection.dto.shape";
import { QUESTION_AUTHOR_DTO } from "@question/application/dto/shared/question-author/question-author.dto.shape";
import { ADMIN_QUESTION_CONTENT_DTO } from "@question/application/dto/admin-question/admin-question-content/admin-question-content.dto.shape";

/**
 * Validates a complete admin question: localized content and themes, author, status, timestamps and an optional rejection.
 */
const ADMIN_QUESTION_DTO = z.strictObject({
  id: zQuestionId(),
  category: zQuestionCategory(),
  themes: z.array(ADMIN_QUESTION_THEME_ASSIGNMENT_DTO)
    .min(QUESTION_THEME_ASSIGNMENTS_MIN_ITEMS)
    .max(QUESTION_THEME_ASSIGNMENTS_MAX_ITEMS)
    .describe("Question's themes"),
  content: ADMIN_QUESTION_CONTENT_DTO,
  cognitiveDifficulty: zQuestionCognitiveDifficulty(),
  isAdultContent: zQuestionIsAdultContent(),
  author: QUESTION_AUTHOR_DTO,
  status: zQuestionStatus(),
  rejection: QUESTION_REJECTION_DTO
    .optional()
    .describe("Question's rejection details, if applicable"),
  sourceUrls: zQuestionSourceUrls(),
  applicableLocales: zQuestionApplicableLocales(0)
    .describe("Subset of locales this question is relevant for, if restricted"),
  createdAt: zQuestionCreatedAt(),
  updatedAt: zQuestionUpdatedAt(),
});

/**
 * The admin question consumers receive: every translation and the applicable-locale restriction exposed for editing.
 */
export type AdminQuestionDto = z.infer<typeof ADMIN_QUESTION_DTO>;

export { ADMIN_QUESTION_DTO };