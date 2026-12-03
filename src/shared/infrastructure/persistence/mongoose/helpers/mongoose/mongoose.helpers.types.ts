/**
 * MongoDB's numeric sort direction: `1` sorts ascending and `-1` sorts descending.
 */
type MongoSortDirection = 1 | -1;

type CrushDataRecursionOptions = {
  parentKey?: string;
  result?: Record<string, unknown>;
};

export type {
  CrushDataRecursionOptions,
  MongoSortDirection,
};