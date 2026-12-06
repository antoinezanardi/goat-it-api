import { hasLimit } from "@shared/domain/rules/limit/limit.rules";

describe(hasLimit, () => {
  it.each<{ test: string; limit: number | undefined; expected: boolean }>([
    { test: "should return false when limit is undefined.", limit: undefined, expected: false },
    { test: "should return false when limit is 0.", limit: 0, expected: false },
    { test: "should return true when limit is 1.", limit: 1, expected: true },
    { test: "should return true when limit is 50.", limit: 50, expected: true },
    { test: "should return true when limit is 100.", limit: 100, expected: true },
  ])("$test", ({ limit, expected }) => {
    const isLimited = hasLimit(limit);

    expect(isLimited).toBe(expected);
  });
});