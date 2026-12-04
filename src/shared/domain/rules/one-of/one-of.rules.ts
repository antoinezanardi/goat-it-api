/**
 * Narrows a raw value to one of the allowed string values.
 *
 * The match is exact and case-sensitive, and non-string values never match.
 */
function isOneOf<T extends string>(values: readonly T[], value: unknown): value is T {
  const allowedValues: readonly string[] = values;

  return typeof value === "string" && allowedValues.includes(value);
}

export { isOneOf };