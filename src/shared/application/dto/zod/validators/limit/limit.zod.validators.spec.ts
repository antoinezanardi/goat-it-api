import { z } from "zod";

import {
  LIMIT_DEFAULT,
  LIMIT_DESCRIPTION,
  LIMIT_MAXIMUM,
  LIMIT_MINIMUM,
  UNBOUNDED_LIMIT_DESCRIPTION,
} from "@shared/application/dto/zod/validators/limit/constants/limit.zod.validators.constants";
import { zLimit, zUnboundedZeroLimit } from "@shared/application/dto/zod/validators/limit/limit.zod.validators";

describe(zLimit, () => {
  it.each<{ limit: number; expected: number }>([
    { limit: LIMIT_MINIMUM, expected: LIMIT_MAXIMUM },
    { limit: 1, expected: 1 },
    { limit: LIMIT_DEFAULT, expected: LIMIT_DEFAULT },
    { limit: 100, expected: 100 },
    { limit: LIMIT_MAXIMUM, expected: LIMIT_MAXIMUM },
    { limit: LIMIT_MAXIMUM + 1, expected: LIMIT_MAXIMUM },
    { limit: 1000, expected: LIMIT_MAXIMUM },
  ])("should resolve limit $limit to $expected when parsed.", ({ limit, expected }) => {
    const schema = zLimit();
    const result = schema.parse(limit);

    expect(result).toBe(expected);
  });

  it.each<unknown>([-1, 1.5, "string", "", " ".repeat(3)])("should throw zod error when limit is '%s'.", (invalidLimit: unknown) => {
    const schema = zLimit();

    expect(() => schema.parse(invalidLimit)).toThrow(z.ZodError);
  });

  it("should coerce to a number when limit is a numeric string.", () => {
    const schema = zLimit();
    const result = schema.parse("50");

    expect(result).toBe(50);
  });

  it("should coerce to a number when limit is a whitespace-padded numeric string.", () => {
    const schema = zLimit();
    const result = schema.parse(" 50 ");

    expect(result).toBe(50);
  });

  it("should use default value 50 when limit is not provided.", () => {
    const schema = zLimit();
    const result = schema.parse(undefined);

    expect(result).toBe(LIMIT_DEFAULT);
  });

  it("should keep the default value in the input JSON schema when generating it.", () => {
    const jsonSchema = z.toJSONSchema(zLimit(), { io: "input" });

    expect(jsonSchema).toHaveProperty("default", LIMIT_DEFAULT);
  });

  it("should have correct metadata when accessing the metadata.", () => {
    const schema = zLimit();
    const metadata = schema.meta();

    expect(metadata).toStrictEqual<Record<string, unknown>>({
      description: LIMIT_DESCRIPTION,
      example: LIMIT_DEFAULT,
    });
  });

  it("should accept any coercible value when checking the input type.", () => {
    expectTypeOf<z.input<ReturnType<typeof zLimit>>>().toEqualTypeOf<unknown>();
  });
});

describe(zUnboundedZeroLimit, () => {
  it.each<{ limit: number; expected: number }>([
    { limit: LIMIT_MINIMUM, expected: LIMIT_MINIMUM },
    { limit: 1, expected: 1 },
    { limit: LIMIT_DEFAULT, expected: LIMIT_DEFAULT },
    { limit: 100, expected: 100 },
    { limit: LIMIT_MAXIMUM, expected: LIMIT_MAXIMUM },
    { limit: LIMIT_MAXIMUM + 1, expected: LIMIT_MAXIMUM },
    { limit: 1000, expected: LIMIT_MAXIMUM },
  ])("should resolve limit $limit to $expected when parsed.", ({ limit, expected }) => {
    const schema = zUnboundedZeroLimit();
    const result = schema.parse(limit);

    expect(result).toBe(expected);
  });

  it.each<unknown>([-1, 1.5, "string", "", " ".repeat(3)])("should throw zod error when limit is '%s'.", (invalidLimit: unknown) => {
    const schema = zUnboundedZeroLimit();

    expect(() => schema.parse(invalidLimit)).toThrow(z.ZodError);
  });

  it("should coerce to a number when limit is a numeric string.", () => {
    const schema = zUnboundedZeroLimit();
    const result = schema.parse("50");

    expect(result).toBe(50);
  });

  it("should use default value 50 when limit is not provided.", () => {
    const schema = zUnboundedZeroLimit();
    const result = schema.parse(undefined);

    expect(result).toBe(LIMIT_DEFAULT);
  });

  it("should have correct metadata when accessing the metadata.", () => {
    const schema = zUnboundedZeroLimit();
    const metadata = schema.meta();

    expect(metadata).toStrictEqual<Record<string, unknown>>({
      description: UNBOUNDED_LIMIT_DESCRIPTION,
      example: LIMIT_DEFAULT,
    });
  });

  it("should accept any coercible value when checking the input type.", () => {
    expectTypeOf<z.input<ReturnType<typeof zUnboundedZeroLimit>>>().toEqualTypeOf<unknown>();
  });
});