import { z } from "zod";

import { normalizeBlankLimitToNaN } from "@shared/application/dto/zod/preprocessors/limit/limit.zod.preprocessors";
import { LIMIT_DEFAULT, LIMIT_DESCRIPTION, LIMIT_MAXIMUM, LIMIT_MINIMUM, UNBOUNDED_LIMIT_DESCRIPTION } from "@shared/application/dto/zod/validators/limit/constants/limit.zod.validators.constants";

import type { ZodType } from "zod";

function clampLimit(limit: number, isZeroUnbounded: boolean): number {
  if (limit === 0) {
    return isZeroUnbounded ? 0 : LIMIT_MAXIMUM;
  }
  return Math.min(limit, LIMIT_MAXIMUM);
}

function createLimitSchema(isZeroUnbounded: boolean, description: string): ZodType<number> {
  return z.preprocess(
    normalizeBlankLimitToNaN,
    z.coerce.number()
      .int()
      .min(LIMIT_MINIMUM)
      .optional()
      .default(LIMIT_DEFAULT)
      .transform((limit: number): number => clampLimit(limit, isZeroUnbounded)),
  )
    .describe(description)
    .meta({ example: LIMIT_DEFAULT });
}

/**
 * Validates a list limit, resolving `0` and values above `LIMIT_MAXIMUM` to the server maximum.
 */
function zLimit(): ZodType<number> {
  return createLimitSchema(false, LIMIT_DESCRIPTION);
}

/**
 * Validates an admin list limit where `0` keeps "return everything" while positive values stay capped at `LIMIT_MAXIMUM`.
 */
function zUnboundedZeroLimit(): ZodType<number> {
  return createLimitSchema(true, UNBOUNDED_LIMIT_DESCRIPTION);
}

export { zLimit, zUnboundedZeroLimit };