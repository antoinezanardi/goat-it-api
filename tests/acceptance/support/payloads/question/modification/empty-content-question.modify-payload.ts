import { createFakeQuestionModificationDto } from "@faketories/contexts/question/dto/question-modification/question-modification.dto.faketory";

import type { QuestionModificationDto } from "@question/application/dto/question-modification/question-modification.dto.shape";

function buildEmptyContentQuestionModificationPayload(): QuestionModificationDto {
  return createFakeQuestionModificationDto({
    category: undefined,
    cognitiveDifficulty: undefined,
    isAdultContent: undefined,
    sourceUrls: undefined,
    applicableLocales: undefined,
    content: {},
  });
}

const EMPTY_CONTENT_QUESTION_MODIFICATION_PAYLOAD = Object.freeze(buildEmptyContentQuestionModificationPayload());

export {
  EMPTY_CONTENT_QUESTION_MODIFICATION_PAYLOAD,
  buildEmptyContentQuestionModificationPayload,
};