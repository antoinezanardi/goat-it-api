import { QuestionPrimaryThemeAssignmentNotRemovableError } from "@question/domain/errors/question-primary-theme-assignment-not-removable/question-primary-theme-assignment-not-removable.error";
import { QuestionThemeAssignmentAbsentError } from "@question/domain/errors/question-theme-assignment-absent/question-theme-assignment-absent.error";
import { QuestionMaximumThemesError } from "@question/domain/errors/question-maximum-themes/question-maximum-themes.error";
import {
  QUESTION_AUTHOR_ROLES,
  QUESTION_CATEGORIES,
  QUESTION_COGNITIVE_DIFFICULTIES,
  QUESTION_CREATION_AUTHOR_ROLES,
  QUESTION_CREATION_STATUSES,
  QUESTION_REJECTION_TYPES,
  QUESTION_STATUSES,
} from "@question/domain/constants/question.constants";
import {
  computeQuestionStatusFromAuthorRole,
  ensureQuestionThemeAssignmentIsModifiable,
  ensureQuestionThemeAssignmentIsRemovable,
  ensureQuestionThemeAssignmentsLimit,
  findQuestionThemeAssignmentInQuestionByThemeId,
  isQuestionAuthorRole,
  isQuestionCategory,
  isQuestionCognitiveDifficulty,
  isQuestionCreationAuthorRole,
  isQuestionCreationStatus,
  isQuestionRejectionType,
  isQuestionStatus,
} from "@question/domain/rules/question.rules";

import { createFakeQuestion, createFakeQuestionThemeAssignment } from "@faketories/contexts/question/entity/question.entity.faketory";
import { createFakeQuestionTheme } from "@faketories/contexts/question-theme/entity/question-theme.entity.faketory";

import type {
  QuestionAuthorRole,
  QuestionCategory,
  QuestionCognitiveDifficulty,
  QuestionCreationAuthorRole,
  QuestionCreationStatus,
  QuestionRejectionType,
  QuestionStatus,
} from "@question/domain/types/question.value-objects";

describe(computeQuestionStatusFromAuthorRole, () => {
  it.each<{
    test: string;
    input: QuestionCreationAuthorRole;
    expected: QuestionCreationStatus;
  }>([
    {
      test: "should return active when author role is admin.",
      input: "admin",
      expected: "active",
    },
    {
      test: "should return pending when author role is ai.",
      input: "ai",
      expected: "pending",
    },
  ])("$test", ({ input, expected }) => {
    const status = computeQuestionStatusFromAuthorRole(input);

    expect(status).toBe(expected);
  });
});

describe(findQuestionThemeAssignmentInQuestionByThemeId, () => {
  it("should return the question theme assignment when it exists in the question.", () => {
    const question = createFakeQuestion();
    const expected = question.themes[0];

    const actual = findQuestionThemeAssignmentInQuestionByThemeId(question, expected.theme.id);

    expect(actual).toStrictEqual(expected);
  });

  it("should return undefined when the question theme assignment does not exist.", () => {
    const question = createFakeQuestion();

    const actual = findQuestionThemeAssignmentInQuestionByThemeId(question, "non-existent-id");

    expect(actual).toBeUndefined();
  });
});

describe(ensureQuestionThemeAssignmentIsRemovable, () => {
  it("should not throw when the theme assignment is not primary.", () => {
    const question = createFakeQuestion({
      themes: [
        createFakeQuestionThemeAssignment({ theme: createFakeQuestionTheme({ id: "theme-1" }), isPrimary: false }),
        createFakeQuestionThemeAssignment({ theme: createFakeQuestionTheme({ id: "theme-2" }), isPrimary: true }),
      ],
    });

    expect(() => ensureQuestionThemeAssignmentIsRemovable(question, "theme-1")).not.toThrow();
  });

  it("should throw QuestionThemeAssignmentAbsentError when the theme is not assigned to the question.", () => {
    const question = createFakeQuestion({
      themes: [createFakeQuestionThemeAssignment({ theme: createFakeQuestionTheme({ id: "theme-1" }), isPrimary: false })],
    });

    expect(() => ensureQuestionThemeAssignmentIsRemovable(question, "missing-theme")).toThrow(QuestionThemeAssignmentAbsentError);
  });

  it("should throw QuestionPrimaryThemeAssignmentNotRemovableError when the theme assignment is primary.", () => {
    const question = createFakeQuestion({
      themes: [
        createFakeQuestionThemeAssignment({ theme: createFakeQuestionTheme({ id: "theme-1" }), isPrimary: true }),
        createFakeQuestionThemeAssignment({ theme: createFakeQuestionTheme({ id: "theme-2" }), isPrimary: false }),
      ],
    });

    expect(() => ensureQuestionThemeAssignmentIsRemovable(question, "theme-1")).toThrow(QuestionPrimaryThemeAssignmentNotRemovableError);
  });
});

describe(ensureQuestionThemeAssignmentIsModifiable, () => {
  it("should not throw when the theme is assigned to the question.", () => {
    const question = createFakeQuestion({
      themes: [createFakeQuestionThemeAssignment({ theme: createFakeQuestionTheme({ id: "theme-1" }) })],
    });

    expect(() => ensureQuestionThemeAssignmentIsModifiable(question, "theme-1")).not.toThrow();
  });

  it("should throw QuestionThemeAssignmentAbsentError when the theme is not assigned to the question.", () => {
    const question = createFakeQuestion({
      themes: [createFakeQuestionThemeAssignment({ theme: createFakeQuestionTheme({ id: "theme-1" }) })],
    });

    expect(() => ensureQuestionThemeAssignmentIsModifiable(question, "missing-theme")).toThrow(QuestionThemeAssignmentAbsentError);
  });
});

describe(ensureQuestionThemeAssignmentsLimit, () => {
  it("should not throw when the question has fewer than the maximum number of themes.", () => {
    const question = createFakeQuestion({
      themes: [
        createFakeQuestionThemeAssignment(),
        createFakeQuestionThemeAssignment(),
      ],
    });

    expect(() => ensureQuestionThemeAssignmentsLimit(question)).not.toThrow();
  });

  it("should throw QuestionMaximumThemesError when the question already has the maximum number of themes.", () => {
    const question = createFakeQuestion({
      themes: [
        createFakeQuestionThemeAssignment(),
        createFakeQuestionThemeAssignment(),
        createFakeQuestionThemeAssignment(),
      ],
    });

    expect(() => ensureQuestionThemeAssignmentsLimit(question)).toThrow(QuestionMaximumThemesError);
  });
});

describe(isQuestionAuthorRole, () => {
  it.each<QuestionAuthorRole>(QUESTION_AUTHOR_ROLES)("should return true when value is '%s'.", value => {
    expect(isQuestionAuthorRole(value)).toBe(true);
  });

  it.each<unknown>(["unknown", "Admin", " admin ", "", undefined, null, 1, {}])("should return false when value is %j.", value => {
    expect(isQuestionAuthorRole(value)).toBe(false);
  });
});

describe(isQuestionCreationAuthorRole, () => {
  it.each<QuestionCreationAuthorRole>(QUESTION_CREATION_AUTHOR_ROLES)("should return true when value is '%s'.", value => {
    expect(isQuestionCreationAuthorRole(value)).toBe(true);
  });

  it.each<unknown>(["game", "unknown", "Admin", " admin ", "", undefined, null, 1, {}])("should return false when value is %j.", value => {
    expect(isQuestionCreationAuthorRole(value)).toBe(false);
  });
});

describe(isQuestionCategory, () => {
  it.each<QuestionCategory>(QUESTION_CATEGORIES)("should return true when value is '%s'.", value => {
    expect(isQuestionCategory(value)).toBe(true);
  });

  it.each<unknown>(["unknown", "Trivia", " trivia ", "", undefined, null, 1, {}])("should return false when value is %j.", value => {
    expect(isQuestionCategory(value)).toBe(false);
  });
});

describe(isQuestionCognitiveDifficulty, () => {
  it.each<QuestionCognitiveDifficulty>(QUESTION_COGNITIVE_DIFFICULTIES)("should return true when value is '%s'.", value => {
    expect(isQuestionCognitiveDifficulty(value)).toBe(true);
  });

  it.each<unknown>(["unknown", "Easy", " easy ", "", undefined, null, 1, {}])("should return false when value is %j.", value => {
    expect(isQuestionCognitiveDifficulty(value)).toBe(false);
  });
});

describe(isQuestionCreationStatus, () => {
  it.each<QuestionCreationStatus>(QUESTION_CREATION_STATUSES)("should return true when value is '%s'.", value => {
    expect(isQuestionCreationStatus(value)).toBe(true);
  });

  it.each<unknown>(["archived", "rejected", "unknown", "Active", " active ", "", undefined, null, 1, {}])("should return false when value is %j.", value => {
    expect(isQuestionCreationStatus(value)).toBe(false);
  });
});

describe(isQuestionRejectionType, () => {
  it.each<QuestionRejectionType>(QUESTION_REJECTION_TYPES)("should return true when value is '%s'.", value => {
    expect(isQuestionRejectionType(value)).toBe(true);
  });

  it.each<unknown>(["unknown", "Other", " other ", "", undefined, null, 1, {}])("should return false when value is %j.", value => {
    expect(isQuestionRejectionType(value)).toBe(false);
  });
});

describe(isQuestionStatus, () => {
  it.each<QuestionStatus>(QUESTION_STATUSES)("should return true when value is '%s'.", value => {
    expect(isQuestionStatus(value)).toBe(true);
  });

  it.each<unknown>(["unknown", "Active", " active ", "", undefined, null, 1, {}])("should return false when value is %j.", value => {
    expect(isQuestionStatus(value)).toBe(false);
  });
});