import type { ENDPOINT_LIST, ENDPOINT_RANDOM } from "./sweep.constants.ts";

type Endpoint = typeof ENDPOINT_LIST | typeof ENDPOINT_RANDOM;

type MetricValues = Record<string, number | undefined>;

type MetricSnapshot = {
  values: MetricValues;
};

type SummaryData = {
  metrics: Record<string, MetricSnapshot | undefined>;
};

export type {
  Endpoint,
  MetricSnapshot,
  MetricValues,
  SummaryData,
};