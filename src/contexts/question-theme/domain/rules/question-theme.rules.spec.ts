import {
  ensureNoLiveQuestionsReferenceTheme,
  findArchivedQuestionTheme,
  isQuestionThemeArchived,
  isQuestionThemeStatus,
} from "@question-theme/domain/rules/question-theme.rules";
import { DEFAULT_QUESTION_THEME_STATUS, QUESTION_THEME_STATUS_ARCHIVED, QUESTION_THEME_STATUSES } from "@question-theme/domain/constants/question-theme.constants";
import { QuestionThemeReferencedByLiveQuestionsError } from "@question-theme/domain/errors/question-theme-referenced-by-live-questions/question-theme-referenced-by-live-questions.error";

import { createFakeQuestionTheme } from "@faketories/contexts/question-theme/entity/question-theme.entity.faketory";

import type { QuestionTheme } from "@question-theme/domain/types/question-theme.entities";
import type { QuestionThemeStatus } from "@question-theme/domain/types/question-theme.value-objects";

describe(isQuestionThemeArchived, () => {
  it("should return true when question theme status is archived.", () => {
    const theme = createFakeQuestionTheme({ status: QUESTION_THEME_STATUS_ARCHIVED });

    const isArchived = isQuestionThemeArchived(theme);

    expect(isArchived).toBeTruthy();
  });

  it("should return false when question theme status is not archived.", () => {
    const theme = createFakeQuestionTheme({ status: DEFAULT_QUESTION_THEME_STATUS });

    const isArchived = isQuestionThemeArchived(theme);

    expect(isArchived).toBeFalsy();
  });
});

describe(ensureNoLiveQuestionsReferenceTheme, () => {
  it("should not throw when no live questions reference the theme.", () => {
    expect(() => {
      ensureNoLiveQuestionsReferenceTheme(0, "themeId");
    }).not.toThrow();
  });

  it("should throw QuestionThemeReferencedByLiveQuestionsError when live question count > 0.", () => {
    expect(() => {
      ensureNoLiveQuestionsReferenceTheme(5, "themeId");
    }).toThrow(QuestionThemeReferencedByLiveQuestionsError);
  });
});

describe(findArchivedQuestionTheme, () => {
  it("should return the archived theme when at least one theme is archived.", () => {
    const themes: QuestionTheme[] = [
      createFakeQuestionTheme({ status: DEFAULT_QUESTION_THEME_STATUS }),
      createFakeQuestionTheme({ status: QUESTION_THEME_STATUS_ARCHIVED }),
    ];

    const result = findArchivedQuestionTheme(themes);

    expect(result).toStrictEqual(themes[1]);
  });

  it("should return undefined when none of the themes are archived.", () => {
    const themes: QuestionTheme[] = [
      createFakeQuestionTheme({ status: DEFAULT_QUESTION_THEME_STATUS }),
      createFakeQuestionTheme({ status: DEFAULT_QUESTION_THEME_STATUS }),
    ];

    const result = findArchivedQuestionTheme(themes);

    expect(result).toBeUndefined();
  });

  it("should return undefined when given an empty array.", () => {
    const themes: QuestionTheme[] = [];

    const result = findArchivedQuestionTheme(themes);

    expect(result).toBeUndefined();
  });
});

describe(isQuestionThemeStatus, () => {
  it.each<QuestionThemeStatus>(QUESTION_THEME_STATUSES)("should return true when value is '%s'.", value => {
    expect(isQuestionThemeStatus(value)).toBe(true);
  });

  it.each<unknown>(["unknown", "Active", " active ", "", undefined, null, 1, {}])("should return false when value is %j.", value => {
    expect(isQuestionThemeStatus(value)).toBe(false);
  });
});