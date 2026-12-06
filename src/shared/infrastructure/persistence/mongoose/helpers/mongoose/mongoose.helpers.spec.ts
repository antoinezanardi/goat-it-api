import { buildMongooseAggregationSortStages, getCrushedDataForMongoPatchUpdate, getDefinedFieldsForMongoArrayElementUpdate, getMongoSortDirectionFromSortOrder } from "@shared/infrastructure/persistence/mongoose/helpers/mongoose/mongoose.helpers";

import type { MongoSortDirection } from "@shared/infrastructure/persistence/mongoose/helpers/mongoose/mongoose.helpers.types";
import type { SortOptions, SortOrder } from "@shared/domain/types/sort/sort.types";

describe(getCrushedDataForMongoPatchUpdate, () => {
  it.each<{
    test: string;
    input: Record<string, unknown>;
    expected: Record<string, unknown>;
  }>([
    {
      test: "should flatten nested objects when called.",
      input: {
        name: "Sample Name",
        details: {
          age: 30,
          address: {
            street: "123 Main St",
            city: "Anytown",
          },
        },
      },
      expected: {
        "name": "Sample Name",
        "details.age": 30,
        "details.address.street": "123 Main St",
        "details.address.city": "Anytown",
      },
    },
    {
      test: "should not flatten array items when called.",
      input: {
        name: "Sample Name",
        tags: ["tag1", "tag2", "tag3"],
        attributes: {
          colors: ["red", "blue"],
          sizes: ["S", "M", "L"],
        },
      },
      expected: {
        "name": "Sample Name",
        "tags": ["tag1", "tag2", "tag3"],
        "attributes.colors": ["red", "blue"],
        "attributes.sizes": ["S", "M", "L"],
      },
    },
    {
      test: "should drop empty objects and keep empty arrays when called.",
      input: {
        emptyObject: {},
        emptyArray: [],
        nested: {
          emptyObj: {},
          emptyArr: [],
        },
      },
      expected: {
        "emptyArray": [],
        "nested.emptyArr": [],
      },
    },
    {
      test: "should drop an empty nested object while keeping sibling leaves when called.",
      input: {
        content: {},
        category: "trivia",
        applicableLocales: [],
      },
      expected: {
        category: "trivia",
        applicableLocales: [],
      },
    },
    {
      test: "should return an empty object when given an empty object when called.",
      input: {},
      expected: {},
    },
    {
      test: "should drop nested empty objects when called.",
      input: {
        level1: {
          level2: {
            level3: {},
          },
        },
      },
      expected: {},
    },
    {
      test: "should handle nested arrays in objects correctly when called.",
      input: {
        level1: {
          level2: [
            { item1: "value1" },
            { item2: "value2" },
          ],
        },
      },
      expected: {
        "level1.level2": [
          { item1: "value1" },
          { item2: "value2" },
        ],
      },
    },
    {
      test: "should preserve null values when called.",
      input: {
        name: "Sample",
        deletedAt: null,
        nested: {
          value: null,
        },
      },
      expected: {
        "name": "Sample",
        "deletedAt": null,
        "nested.value": null,
      },
    },
    {
      test: "should preserve Date objects when called.",
      input: {
        createdAt: new Date("2024-01-01"),
        meta: {
          updatedAt: new Date("2024-01-02"),
        },
      },
      expected: {
        "createdAt": new Date("2024-01-01"),
        "meta.updatedAt": new Date("2024-01-02"),
      },
    },
  ])("$test", ({ input, expected }) => {
    const result = getCrushedDataForMongoPatchUpdate(input);

    expect(result).toStrictEqual(expected);
  });
});

describe(getDefinedFieldsForMongoArrayElementUpdate, () => {
  it.each<{
    test: string;
    data: Record<string, unknown>;
    arrayPath: string;
    expected: Record<string, unknown>;
  }>([
    {
      test: "should prefix all defined keys with array path when all fields are defined.",
      data: { isPrimary: true, isHint: false },
      arrayPath: "themes.$[elem]",
      expected: {
        "themes.$[elem].isPrimary": true,
        "themes.$[elem].isHint": false,
      },
    },
    {
      test: "should strip undefined values and prefix remaining keys when some fields are undefined.",
      data: { isPrimary: true, isHint: undefined },
      arrayPath: "themes.$[elem]",
      expected: {
        "themes.$[elem].isPrimary": true,
      },
    },
    {
      test: "should return an empty object when all fields are undefined.",
      data: { isPrimary: undefined, isHint: undefined },
      arrayPath: "themes.$[elem]",
      expected: {},
    },
    {
      test: "should return an empty object when given an empty object.",
      data: {},
      arrayPath: "themes.$[elem]",
      expected: {},
    },
    {
      test: "should handle a single defined field when called.",
      data: { isHint: true },
      arrayPath: "items.$[i]",
      expected: {
        "items.$[i].isHint": true,
      },
    },
  ])("$test", ({ data, arrayPath, expected }) => {
    const result = getDefinedFieldsForMongoArrayElementUpdate(data, arrayPath);

    expect(result).toStrictEqual(expected);
  });
});

describe(getMongoSortDirectionFromSortOrder, () => {
  it.each<{ test: string; sortOrder: SortOrder; expected: MongoSortDirection }>([
    { test: "should return 1 when sort order is asc.", sortOrder: "asc", expected: 1 },
    { test: "should return -1 when sort order is desc.", sortOrder: "desc", expected: -1 },
  ])("$test", ({ sortOrder, expected }) => {
    const result = getMongoSortDirectionFromSortOrder(sortOrder);

    expect(result).toBe(expected);
  });
});

describe(buildMongooseAggregationSortStages, () => {
  const semanticSortOrders = {
    status: ["pending", "active", "rejected", "archived"] as const,
  };

  it.each<{
    test: string;
    sortOptions: SortOptions<"createdAt">;
    expected: ReturnType<typeof buildMongooseAggregationSortStages>;
  }>([
    {
      test: "should return a simple $sort stage with ascending direction when sort field has no semantic order and sort order is asc.",
      sortOptions: { sortBy: "createdAt", sortOrder: "asc" },
      expected: [{ $sort: { createdAt: 1, _id: 1 } }],
    },
    {
      test: "should return a simple $sort stage with descending direction when sort field has no semantic order and sort order is desc.",
      sortOptions: { sortBy: "createdAt", sortOrder: "desc" },
      expected: [{ $sort: { createdAt: -1, _id: -1 } }],
    },
  ])("$test", ({ sortOptions, expected }) => {
    const result = buildMongooseAggregationSortStages(sortOptions);

    expect(result).toStrictEqual(expected);
  });

  it.each<{
    test: string;
    sortOptions: SortOptions<"status">;
    expected: ReturnType<typeof buildMongooseAggregationSortStages>;
  }>([
    {
      test: "should return $addFields, $sort, and $unset stages with ascending direction when sort field has a semantic order and sort order is asc.",
      sortOptions: { sortBy: "status", sortOrder: "asc" },
      expected: [
        { $addFields: { _sortPriority: { $indexOfArray: [["pending", "active", "rejected", "archived"], "$status"] } } },
        { $sort: { _sortPriority: 1, _id: 1 } },
        { $unset: "_sortPriority" },
      ],
    },
    {
      test: "should return $addFields, $sort, and $unset stages with descending direction when sort field has a semantic order and sort order is desc.",
      sortOptions: { sortBy: "status", sortOrder: "desc" },
      expected: [
        { $addFields: { _sortPriority: { $indexOfArray: [["pending", "active", "rejected", "archived"], "$status"] } } },
        { $sort: { _sortPriority: -1, _id: -1 } },
        { $unset: "_sortPriority" },
      ],
    },
  ])("$test", ({ sortOptions, expected }) => {
    const result = buildMongooseAggregationSortStages(sortOptions, semanticSortOrders);

    expect(result).toStrictEqual(expected);
  });

  it("should return a simple $sort stage when sort field is not in the semantic orders map.", () => {
    const sortOptions: SortOptions<"createdAt" | "status"> = { sortBy: "createdAt", sortOrder: "asc" };

    const result = buildMongooseAggregationSortStages(sortOptions, semanticSortOrders);

    expect(result).toStrictEqual([{ $sort: { createdAt: 1, _id: 1 } }]);
  });
});