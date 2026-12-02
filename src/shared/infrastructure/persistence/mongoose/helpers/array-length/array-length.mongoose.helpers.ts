import type { MongooseArrayLengthValidator } from "@shared/infrastructure/persistence/mongoose/helpers/array-length/array-length.mongoose.helpers.types";

/**
 * Builds a Mongoose validator that rejects an array whose length is outside the inclusive bounds.
 *
 * The message names the path and the bounds so a failed `validate()` is actionable.
 *
 * @param min - Inclusive minimum length.
 * @param max - Inclusive maximum length.
 * @param label - Path name used in the validation message.
 */
function createMongooseArrayLengthValidator(min: number, max: number, label: string): MongooseArrayLengthValidator {
  return {
    validator: (value: readonly unknown[]): boolean => value.length >= min && value.length <= max,
    message: `${label} must contain between ${min} and ${max} items`,
  };
}

export { createMongooseArrayLengthValidator };