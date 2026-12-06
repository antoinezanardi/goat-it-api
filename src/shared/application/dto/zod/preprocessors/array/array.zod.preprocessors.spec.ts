import { normalizeToArray } from "@shared/application/dto/zod/preprocessors/array/array.zod.preprocessors";

describe(normalizeToArray, () => {
  it("should return an array containing the string when value is a string.", () => {
    const result = normalizeToArray("hello");

    expect(result).toStrictEqual(["hello"]);
  });

  it.each<{ test: string; value: unknown }>([
    { test: "should return the value unchanged when value is an array.", value: ["a", "b"] },
    { test: "should return the value unchanged when value is undefined.", value: undefined },
    { test: "should return the value unchanged when value is a number.", value: 42 },
    { test: "should return the value unchanged when value is null.", value: null },
  ])("$test", ({ value }) => {
    const result = normalizeToArray(value);

    expect(result).toBe(value);
  });
});