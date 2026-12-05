import { AssignThemeToQuestionUseCase } from "@question/application/use-cases/question-theme-assignment/assign-theme-to-question/assign-theme-to-question.use-case";
import { CountLiveQuestionsByThemeIdUseCase } from "@question/application/use-cases/count-live-questions-by-theme-id/count-live-questions-by-theme-id.use-case";
import { CreateQuestionUseCase } from "@question/application/use-cases/create-question/create-question.use-case";
import { FindQuestionByIdUseCase } from "@question/application/use-cases/find-question-by-id/find-question-by-id.use-case";

import { ArchiveQuestionThemeUseCase } from "@question-theme/application/use-cases/archive-question-theme/archive-question-theme.use-case";
import { FindQuestionThemeByIdUseCase } from "@question-theme/application/use-cases/find-question-theme-by-id/find-question-theme-by-id.use-case";
import { GetQuestionThemesByIdsOrThrowUseCase } from "@question-theme/application/use-cases/get-question-themes-by-ids-or-throw/get-question-themes-by-ids-or-throw.use-case";
import { QuestionThemeAlreadyArchivedError } from "@question-theme/domain/errors/question-theme-already-archived/question-theme-already-archived.error";
import { QuestionThemeNotFoundError } from "@question-theme/domain/errors/question-theme-not-found/question-theme-not-found.error";
import { QuestionThemeReferencedByLiveQuestionsError } from "@question-theme/domain/errors/question-theme-referenced-by-live-questions/question-theme-referenced-by-live-questions.error";

import { createMockedFindQuestionByIdUseCase } from "@mocks/contexts/question/application/use-cases/find-question-by-id.use-case.mock";
import { createMockedFindQuestionThemeByIdUseCase } from "@mocks/contexts/question-theme/application/use-cases/find-question-theme-by-id.use-case.mock";
import { createMockedGetQuestionThemesByIdsOrThrowUseCase } from "@mocks/contexts/question-theme/application/use-cases/get-question-themes-by-ids-or-throw.use-case.mock";
import { createMockedQuestionRepository } from "@mocks/contexts/question/domain/repositories/question.repository.mock";
import { createMockedQuestionThemeRepository } from "@mocks/contexts/question-theme/domain/repositories/question-theme.repository.mock";
import { createMockedCountLiveQuestionsByThemeIdUseCase } from "@mocks/contexts/question/application/use-cases/count-live-questions-by-theme-id.use-case.mock";

import { createFakeQuestionCreationCommand } from "@faketories/contexts/question/commands/question.commands.faketory";
import { createFakeQuestionThemeAssignmentCreationCommand } from "@faketories/contexts/question/commands/question-theme-assignment/commands/question-theme-assignment.commands.faketory";
import { createFakeQuestion, createFakeQuestionThemeAssignment } from "@faketories/contexts/question/entity/question.entity.faketory";
import { createFakeQuestionCreationContract } from "@faketories/contexts/question/repository-contracts/question.repository-contracts.faketory";
import { createFakeQuestionThemeAssignmentCreationContract } from "@faketories/contexts/question/repository-contracts/question-theme-assignment/question-theme-assignment.repository-contracts.faketory";
import { createFakeQuestionTheme } from "@faketories/contexts/question-theme/entity/question-theme.entity.faketory";

import type { Question } from "@question/domain/types/question.entities";
import type { QuestionThemeAssignment } from "@question/domain/types/question.value-objects";
import type { QuestionTheme } from "@question-theme/domain/types/question-theme.entities";

describe(ArchiveQuestionThemeUseCase, () => {
  let archiveQuestionThemeUseCase: ArchiveQuestionThemeUseCase;
  let mocks: {
    repositories: {
      questionTheme: ReturnType<typeof createMockedQuestionThemeRepository>;
    };
    useCases: {
      countLiveQuestionsByThemeId: ReturnType<typeof createMockedCountLiveQuestionsByThemeIdUseCase>;
    };
  };

  beforeEach(() => {
    mocks = {
      repositories: {
        questionTheme: createMockedQuestionThemeRepository(),
      },
      useCases: {
        countLiveQuestionsByThemeId: createMockedCountLiveQuestionsByThemeIdUseCase(),
      },
    };

    archiveQuestionThemeUseCase = new ArchiveQuestionThemeUseCase(
      mocks.repositories.questionTheme,
      mocks.useCases.countLiveQuestionsByThemeId as unknown as CountLiveQuestionsByThemeIdUseCase,
    );
  });

  describe(ArchiveQuestionThemeUseCase.prototype.archive, () => {
    beforeEach(() => {
      mocks.repositories.questionTheme.findById.mockResolvedValue(createFakeQuestionTheme({
        status: "active",
      }));
      mocks.useCases.countLiveQuestionsByThemeId.execute.mockResolvedValue(0);
    });

    it("should archive a question theme from repository when called.", async() => {
      const questionThemeId = "question-theme-id-1";
      await archiveQuestionThemeUseCase.archive(questionThemeId);

      expect(mocks.repositories.questionTheme.archive).toHaveBeenCalledExactlyOnceWith(questionThemeId);
    });

    it("should throw an error when question theme to archive is not found after archived.", async() => {
      const questionThemeId = "question-theme-id-1";
      mocks.repositories.questionTheme.archive.mockResolvedValueOnce(undefined);
      const expectedError = new QuestionThemeNotFoundError(questionThemeId);

      await expect(archiveQuestionThemeUseCase.archive(questionThemeId)).rejects.toThrow(expectedError);
    });

    it("should return the archived question theme when called.", async() => {
      const questionThemeId = "question-theme-id-1";
      const archivedQuestionTheme = createFakeQuestionTheme({
        id: questionThemeId,
        status: "archived",
      });
      mocks.repositories.questionTheme.archive.mockResolvedValueOnce(archivedQuestionTheme);
      const result = await archiveQuestionThemeUseCase.archive(questionThemeId);

      expect(result).toStrictEqual(archivedQuestionTheme);
    });
  });

  describe("throwIfQuestionThemeNotArchivable", () => {
    it("should throw an error when question theme to archive is not found.", async() => {
      const questionThemeId = "question-theme-id-1";
      mocks.repositories.questionTheme.findById.mockResolvedValueOnce(undefined);
      const expectedError = new QuestionThemeNotFoundError(questionThemeId);

      await expect(archiveQuestionThemeUseCase["throwIfQuestionThemeNotArchivable"](questionThemeId)).rejects.toThrow(expectedError);
    });

    it("should throw an error when question theme to archive is already archived.", async() => {
      const questionThemeId = "question-theme-id-1";
      const foundQuestionTheme = createFakeQuestionTheme({
        id: questionThemeId,
        status: "archived",
      });
      mocks.repositories.questionTheme.findById.mockResolvedValueOnce(foundQuestionTheme);
      const expectedError = new QuestionThemeAlreadyArchivedError(questionThemeId);

      await expect(archiveQuestionThemeUseCase["throwIfQuestionThemeNotArchivable"](questionThemeId)).rejects.toThrow(expectedError);
    });

    it("should not throw any error when question theme to archive is found and active.", async() => {
      const questionThemeId = "question-theme-id-1";
      const foundQuestionTheme = createFakeQuestionTheme({
        id: questionThemeId,
        status: "active",
      });
      mocks.repositories.questionTheme.findById.mockResolvedValueOnce(foundQuestionTheme);

      await expect(archiveQuestionThemeUseCase["throwIfQuestionThemeNotArchivable"](questionThemeId)).resolves.toBeUndefined();
    });
  });

  describe("throwIfLiveQuestionsReferenceTheme", () => {
    it("should call countLiveQuestionsByThemeId.execute with the theme id when called.", async() => {
      const questionThemeId = "question-theme-id-1";
      mocks.useCases.countLiveQuestionsByThemeId.execute.mockResolvedValueOnce(0);

      await archiveQuestionThemeUseCase["throwIfLiveQuestionsReferenceTheme"](questionThemeId);

      expect(mocks.useCases.countLiveQuestionsByThemeId.execute).toHaveBeenCalledExactlyOnceWith(questionThemeId);
    });

    it("should not throw when theme has no live questions referencing it.", async() => {
      const questionThemeId = "question-theme-id-1";
      mocks.useCases.countLiveQuestionsByThemeId.execute.mockResolvedValueOnce(0);

      await expect(archiveQuestionThemeUseCase["throwIfLiveQuestionsReferenceTheme"](questionThemeId)).resolves.toBeUndefined();
    });

    it("should throw QuestionThemeReferencedByLiveQuestionsError when live questions reference the theme.", async() => {
      const questionThemeId = "question-theme-id-1";
      mocks.useCases.countLiveQuestionsByThemeId.execute.mockResolvedValueOnce(3);
      const expectedError = new QuestionThemeReferencedByLiveQuestionsError(questionThemeId, 3);

      await expect(archiveQuestionThemeUseCase["throwIfLiveQuestionsReferenceTheme"](questionThemeId)).rejects.toThrow(expectedError);
    });
  });

  describe("best-effort theme archive races", () => {
    const questionThemeId = "question-theme-race";
    let activeQuestionTheme: QuestionTheme;
    let liveQuestions: Question[];
    let countLiveQuestionsByThemeIdUseCase: CountLiveQuestionsByThemeIdUseCase;
    let raceArchiveQuestionThemeUseCase: ArchiveQuestionThemeUseCase;
    let findQuestionByIdUseCase: ReturnType<typeof createMockedFindQuestionByIdUseCase>;
    let findQuestionThemeByIdUseCase: ReturnType<typeof createMockedFindQuestionThemeByIdUseCase>;
    let questionRepository: ReturnType<typeof createMockedQuestionRepository>;

    const countLiveQuestionsReferencingTheme = (themeId: string): number => liveQuestions.filter(
      (question): boolean => (question.status === "active" || question.status === "pending") && question.themes.some((assignment): boolean => assignment.theme.id === themeId),
    ).length;

    beforeEach(() => {
      activeQuestionTheme = createFakeQuestionTheme({ id: questionThemeId, status: "active" });
      liveQuestions = [];
      questionRepository = createMockedQuestionRepository();
      questionRepository.countLiveByThemeId.mockImplementation(async(themeId: string): Promise<number> => {
        await Promise.resolve();

        return countLiveQuestionsReferencingTheme(themeId);
      });
      findQuestionByIdUseCase = createMockedFindQuestionByIdUseCase();
      findQuestionThemeByIdUseCase = createMockedFindQuestionThemeByIdUseCase();
      countLiveQuestionsByThemeIdUseCase = new CountLiveQuestionsByThemeIdUseCase(questionRepository);
      raceArchiveQuestionThemeUseCase = new ArchiveQuestionThemeUseCase(mocks.repositories.questionTheme, countLiveQuestionsByThemeIdUseCase);
    });

    it("should archive a theme made live by a concurrent assignment when the live count was read first, pinning the best-effort archive-vs-assign race.", async() => {
      const archivedQuestionTheme = createFakeQuestionTheme({ id: questionThemeId, status: "archived" });
      const questionBeforeAssignment = createFakeQuestion({
        id: "question-race",
        status: "active",
        themes: [createFakeQuestionThemeAssignment({ theme: createFakeQuestionTheme({ id: "other-theme" }) })],
      });
      liveQuestions = [questionBeforeAssignment];
      const archiveWrite = Promise.withResolvers<QuestionTheme | undefined>();
      let liveCountCallsBeforeArchive = 0;
      mocks.repositories.questionTheme.findById.mockResolvedValue(activeQuestionTheme);
      mocks.repositories.questionTheme.archive.mockImplementation(async(): Promise<QuestionTheme | undefined> => {
        liveCountCallsBeforeArchive = questionRepository.countLiveByThemeId.mock.calls.length;

        return archiveWrite.promise;
      });
      questionRepository.assignTheme.mockImplementation(async(_questionId: string, contract): Promise<Question | undefined> => {
        await Promise.resolve();
        questionBeforeAssignment.themes.push(createFakeQuestionThemeAssignment({ theme: activeQuestionTheme, isPrimary: contract.isPrimary, isHint: contract.isHint }));

        return questionBeforeAssignment;
      });
      findQuestionByIdUseCase.getById.mockResolvedValue(questionBeforeAssignment);
      findQuestionThemeByIdUseCase.getById.mockResolvedValue(activeQuestionTheme);
      const assignThemeToQuestionUseCase = new AssignThemeToQuestionUseCase(
        questionRepository,
        findQuestionThemeByIdUseCase as unknown as FindQuestionThemeByIdUseCase,
        findQuestionByIdUseCase as unknown as FindQuestionByIdUseCase,
      );
      const archivePromise = raceArchiveQuestionThemeUseCase.archive(questionThemeId);
      await vi.waitUntil(() => mocks.repositories.questionTheme.archive.mock.calls.length === 1);
      await assignThemeToQuestionUseCase.assign(createFakeQuestionThemeAssignmentCreationCommand({
        questionId: "question-race",
        payload: createFakeQuestionThemeAssignmentCreationContract({ themeId: questionThemeId }),
      }));
      archiveWrite.resolve(archivedQuestionTheme);
      const archivedTheme = await archivePromise;

      expect({
        themeStatus: archivedTheme.status,
        liveCountCallsBeforeArchive,
        liveQuestionCountAfterConcurrentWrite: await countLiveQuestionsByThemeIdUseCase.execute(questionThemeId),
      }).toStrictEqual({
        themeStatus: "archived",
        liveCountCallsBeforeArchive: 1,
        liveQuestionCountAfterConcurrentWrite: 1,
      });
    });

    it("should archive a theme made live by a concurrent creation when the live count was read first, pinning the best-effort archive-vs-create race.", async() => {
      const archivedQuestionTheme = createFakeQuestionTheme({ id: questionThemeId, status: "archived" });
      const getQuestionThemesByIdsOrThrowUseCase = createMockedGetQuestionThemesByIdsOrThrowUseCase();
      getQuestionThemesByIdsOrThrowUseCase.getByIdsOrThrow.mockResolvedValue([activeQuestionTheme]);
      const archiveWrite = Promise.withResolvers<QuestionTheme | undefined>();
      let liveCountCallsBeforeArchive = 0;
      mocks.repositories.questionTheme.findById.mockResolvedValue(activeQuestionTheme);
      mocks.repositories.questionTheme.archive.mockImplementation(async(): Promise<QuestionTheme | undefined> => {
        liveCountCallsBeforeArchive = questionRepository.countLiveByThemeId.mock.calls.length;

        return archiveWrite.promise;
      });
      questionRepository.create.mockImplementation(async(contract): Promise<Question | undefined> => {
        await Promise.resolve();
        const createdQuestion = createFakeQuestion({
          status: contract.status,
          themes: contract.themes.map((themeAssignment): QuestionThemeAssignment => createFakeQuestionThemeAssignment({
            theme: activeQuestionTheme,
            isPrimary: themeAssignment.isPrimary,
            isHint: themeAssignment.isHint,
          })),
        });
        liveQuestions.push(createdQuestion);

        return createdQuestion;
      });
      const createQuestionUseCase = new CreateQuestionUseCase(
        questionRepository,
        getQuestionThemesByIdsOrThrowUseCase as unknown as GetQuestionThemesByIdsOrThrowUseCase,
      );
      const archivePromise = raceArchiveQuestionThemeUseCase.archive(questionThemeId);
      await vi.waitUntil(() => mocks.repositories.questionTheme.archive.mock.calls.length === 1);
      await createQuestionUseCase.create(createFakeQuestionCreationCommand({
        payload: createFakeQuestionCreationContract({
          status: "active",
          themes: [createFakeQuestionThemeAssignmentCreationContract({ themeId: questionThemeId })],
        }),
      }));
      archiveWrite.resolve(archivedQuestionTheme);
      const archivedTheme = await archivePromise;

      expect({
        themeStatus: archivedTheme.status,
        liveCountCallsBeforeArchive,
        liveQuestionCountAfterConcurrentWrite: await countLiveQuestionsByThemeIdUseCase.execute(questionThemeId),
      }).toStrictEqual({
        themeStatus: "archived",
        liveCountCallsBeforeArchive: 1,
        liveQuestionCountAfterConcurrentWrite: 1,
      });
    });
  });
});