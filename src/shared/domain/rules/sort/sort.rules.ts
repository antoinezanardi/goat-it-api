import { SORT_ORDERS } from "@shared/domain/constants/sort/sort.constants";
import { isOneOf } from "@shared/domain/rules/one-of/one-of.rules";

import type { SortOrder } from "@shared/domain/types/sort/sort.types";

/**
 * Narrows a raw value to a supported sort direction.
 *
 * The match is exact and case-sensitive: only `asc` and `desc` match, and non-string values never match.
 */
function isSortOrder(value: unknown): value is SortOrder {
  return isOneOf(SORT_ORDERS, value);
}

export { isSortOrder };