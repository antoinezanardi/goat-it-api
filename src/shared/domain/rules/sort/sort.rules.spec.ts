import { isSortOrder } from "@shared/domain/rules/sort/sort.rules";

import type { SortOrder } from "@shared/domain/types/sort/sort.types";

describe(isSortOrder, () => {
  it.each<SortOrder>(["asc", "desc"])("should return true when value is '%s'.", value => {
    expect(isSortOrder(value)).toBe(true);
  });

  it.each<unknown>(["ASC", "ascending", "", undefined, null, 1, {}])("should return false when value is %j.", value => {
    expect(isSortOrder(value)).toBe(false);
  });
});