import { createMongooseArrayLengthValidator } from "@shared/infrastructure/persistence/mongoose/helpers/array-length/array-length.mongoose.helpers";

describe(createMongooseArrayLengthValidator, () => {
  it.each<{
    test: string;
    length: number;
    expected: boolean;
  }>([
    {
      test: "should accept the minimum length when called.",
      length: 1,
      expected: true,
    },
    {
      test: "should accept a length between the bounds when called.",
      length: 2,
      expected: true,
    },
    {
      test: "should accept the maximum length when called.",
      length: 3,
      expected: true,
    },
    {
      test: "should reject a length below the minimum when called.",
      length: 0,
      expected: false,
    },
    {
      test: "should reject a length above the maximum when called.",
      length: 4,
      expected: false,
    },
  ])("$test", ({ length, expected }) => {
    const validator = createMongooseArrayLengthValidator(1, 3, "themes");

    expect(validator.validator(Array.from({ length }, () => "item"))).toBe(expected);
  });

  it("should build the message from the label and bounds when called.", () => {
    expect(createMongooseArrayLengthValidator(1, 5, "sourceUrls").message).toBe("sourceUrls must contain between 1 and 5 items");
  });
});