/**
 * A readonly tuple type that enforces all members of a string union are present exactly once.
 * Generates a union of all valid permutations, preventing both missing values and duplicates at compile time.
 */
type ExhaustiveTuple<Union extends string> =
  [Union] extends [never] ?
    readonly [] :
    { [K in Union]: readonly [K, ...ExhaustiveTuple<Exclude<Union, K>>] }[Union];

/**
 * Extracts the union of the members of a readonly tuple type, or `never` when the type is not a tuple.
 *
 * @template ArrayType - The readonly tuple type to convert.
 *
 * @example
 * ```ts
 * const COLORS = ["red", "green"] as const;
 * type Color = TupleToUnion<typeof COLORS>;
 * // "red" | "green"
 * ```
 */
type TupleToUnion<ArrayType> = ArrayType extends readonly unknown[] ? ArrayType[number] : never;

export type {
  ExhaustiveTuple,
  TupleToUnion,
};