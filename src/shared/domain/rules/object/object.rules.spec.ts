import { pickDefinedValues } from "@shared/domain/rules/object/object.rules";

describe(pickDefinedValues, () => {
  it.each<{ test: string; input: Record<string, unknown>; expected: Record<string, unknown> | undefined }>([
    {
      test: "should return only the defined values when input contains defined and undefined values.",
      input: { name: "hello", age: undefined, score: 42 },
      expected: { name: "hello", score: 42 },
    },
    {
      test: "should return undefined when input contains only undefined values.",
      input: { name: undefined, age: undefined },
      expected: undefined,
    },
    {
      test: "should return undefined when input is empty.",
      input: {},
      expected: undefined,
    },
    {
      test: "should return all values when input contains only defined values.",
      input: { name: "x", age: 1, isActive: true },
      expected: { name: "x", age: 1, isActive: true },
    },
    {
      test: "should return falsy but defined values when input contains falsy values.",
      input: { count: 0, label: "", isActive: false, data: null },
      expected: { count: 0, label: "", isActive: false, data: null },
    },
  ])("$test", ({ input, expected }) => {
    const result = pickDefinedValues(input);

    expect(result).toStrictEqual(expected);
  });
});