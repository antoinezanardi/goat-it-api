function ensureStepValueIsOneOf<T extends string>(value: string, isValueAllowed: (value: unknown) => value is T, label: string): asserts value is T {
  if (!isValueAllowed(value)) {
    throw new Error(`Invalid ${label} provided in step definition: "${value}"`);
  }
}

export { ensureStepValueIsOneOf };