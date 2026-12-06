import { normalizeBlankLimitToNaN } from "@shared/application/dto/zod/preprocessors/limit/limit.zod.preprocessors";

describe(normalizeBlankLimitToNaN, () => {
  it.each<unknown>(["", " ".repeat(3), "\t", "\n", "\u{A0}"])("should return NaN when the value is a blank string like '%s'.", (value: unknown) => {
    expect(normalizeBlankLimitToNaN(value)).toBeNaN();
  });

  it.each<{ test: string; value: unknown }>([
    { test: "should return the value unchanged when the value is a numeric string.", value: "50" },
    { test: "should return the value unchanged when the value is a whitespace-padded numeric string.", value: " 50 " },
    { test: "should return the value unchanged when the value is a non-numeric string.", value: "abc" },
    { test: "should return the value unchanged when the value is the number 0.", value: 0 },
    { test: "should return the value unchanged when the value is a number.", value: 50 },
    { test: "should return the value unchanged when the value is undefined.", value: undefined },
    { test: "should return the value unchanged when the value is null.", value: null },
    { test: "should return the value unchanged when the value is an array.", value: ["a"] },
  ])("$test", ({ value }) => {
    expect(normalizeBlankLimitToNaN(value)).toBe(value);
  });
});