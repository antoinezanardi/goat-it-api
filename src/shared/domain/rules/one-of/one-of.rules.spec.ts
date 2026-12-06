import { isOneOf } from "@shared/domain/rules/one-of/one-of.rules";

const ALLOWED_VALUES = ["alpha", "beta", "gamma"] as const;

describe(isOneOf, () => {
  it.each<string>(ALLOWED_VALUES)("should return true when value is '%s'.", value => {
    expect(isOneOf(ALLOWED_VALUES, value)).toBe(true);
  });

  it.each<unknown>(["delta", "Alpha", " alpha ", ""])("should return false when value is %j.", value => {
    expect(isOneOf(ALLOWED_VALUES, value)).toBe(false);
  });

  it.each<unknown>([undefined, null, 1, true, {}, [[]]])("should return false when value is the non-string %j.", value => {
    expect(isOneOf(ALLOWED_VALUES, value)).toBe(false);
  });
});