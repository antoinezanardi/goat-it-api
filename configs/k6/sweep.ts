import http from "k6/http";

import {
  API_KEY_HEADER_NAME,
  CAPACITY_RESULT_PREFIX,
  CONTENT_TYPE_HEADER_NAME,
  DEFAULT_BASE_URL,
  DEFAULT_DURATION,
  DEFAULT_RATE,
  DROPPED_ITERATIONS_METRIC_NAME,
  ENDPOINT_LIST,
  ENDPOINT_RANDOM,
  EXEC_FUNCTION_NAME,
  HTTP_REQ_DURATION_METRIC_NAME,
  HTTP_REQ_FAILED_METRIC_NAME,
  HTTP_REQS_METRIC_NAME,
  JSON_CONTENT_TYPE,
  MAX_VUS_CEILING,
  MAX_VUS_MINIMUM,
  MAX_VUS_MULTIPLIER,
  METRIC_VALUE_COUNT,
  METRIC_VALUE_MAX,
  METRIC_VALUE_MEDIAN,
  METRIC_VALUE_P95,
  METRIC_VALUE_P99,
  METRIC_VALUE_RATE,
  PRE_ALLOCATED_VUS_MAXIMUM,
  PRE_ALLOCATED_VUS_MINIMUM,
  QUESTION_LIMIT,
  QUESTIONS_PATH,
  RANDOM_QUESTIONS_PATH,
  RATE_MINIMUM,
  RESULT_STDOUT_KEY,
  SCENARIO_NAME,
  SUMMARY_TREND_STATS,
  TIME_UNIT,
} from "./sweep.constants.ts";

import type { Options } from "k6/options";
import type { Endpoint, MetricValues, SummaryData } from "./sweep.types.ts";

function readEnvironmentVariable(variableName: string): string | undefined {
  return __ENV[variableName];
}

function readRequiredEnvironmentVariable(variableName: string): string {
  const value = readEnvironmentVariable(variableName);

  if (value === undefined || value === "") {
    throw new Error(`${variableName} is required`);
  }
  return value;
}

function readPositiveInteger(variableName: string, fallbackValue: number): number {
  const rawValue = readEnvironmentVariable(variableName);

  if (rawValue === undefined || rawValue === "") {
    return fallbackValue;
  }

  const parsedValue = Math.trunc(Number(rawValue));

  if (!Number.isSafeInteger(parsedValue) || parsedValue < RATE_MINIMUM) {
    return fallbackValue;
  }
  return parsedValue;
}

function readEndpoint(): Endpoint {
  return readEnvironmentVariable("ENDPOINT") === ENDPOINT_RANDOM ? ENDPOINT_RANDOM : ENDPOINT_LIST;
}

function buildRequestHeaders(hasJsonBody: boolean): Record<string, string> {
  const headers: Record<string, string> = { [API_KEY_HEADER_NAME]: GAME_API_KEY };

  if (hasJsonBody) {
    headers[CONTENT_TYPE_HEADER_NAME] = JSON_CONTENT_TYPE;
  }
  return headers;
}

function buildUrl(): string {
  if (ENDPOINT === ENDPOINT_RANDOM) {
    return `${BASE_URL}${RANDOM_QUESTIONS_PATH}`;
  }
  return `${BASE_URL}${QUESTIONS_PATH}?limit=${QUESTION_LIMIT}`;
}

function hitEndpoint(): void {
  if (ENDPOINT === ENDPOINT_RANDOM) {
    http.post(buildUrl(), JSON.stringify({ limit: QUESTION_LIMIT }), { headers: buildRequestHeaders(true) });

    return;
  }

  http.get(buildUrl(), { headers: buildRequestHeaders(false) });
}

function readMetricValues(data: SummaryData, metricName: string): MetricValues {
  return data.metrics[metricName]?.values ?? {};
}

function formatMetricValue(values: MetricValues, metricKey: string): string {
  return String(values[metricKey] ?? 0);
}

function buildResultLine(data: SummaryData): string {
  const latencyValues = readMetricValues(data, HTTP_REQ_DURATION_METRIC_NAME);
  const failedValues = readMetricValues(data, HTTP_REQ_FAILED_METRIC_NAME);
  const requestValues = readMetricValues(data, HTTP_REQS_METRIC_NAME);
  const droppedValues = readMetricValues(data, DROPPED_ITERATIONS_METRIC_NAME);

  return [
    CAPACITY_RESULT_PREFIX,
    `endpoint=${ENDPOINT}`,
    `targetRate=${RATE}`,
    `actualRps=${formatMetricValue(requestValues, METRIC_VALUE_RATE)}`,
    `p50=${formatMetricValue(latencyValues, METRIC_VALUE_MEDIAN)}`,
    `p95=${formatMetricValue(latencyValues, METRIC_VALUE_P95)}`,
    `p99=${formatMetricValue(latencyValues, METRIC_VALUE_P99)}`,
    `max=${formatMetricValue(latencyValues, METRIC_VALUE_MAX)}`,
    `errorRate=${formatMetricValue(failedValues, METRIC_VALUE_RATE)}`,
    `dropped=${formatMetricValue(droppedValues, METRIC_VALUE_COUNT)}`,
    `requests=${formatMetricValue(requestValues, METRIC_VALUE_COUNT)}`,
  ].join(" ");
}

function handleSummary(data: SummaryData): Record<string, string> {
  return { [RESULT_STDOUT_KEY]: `${buildResultLine(data)}\n` };
}

const ENDPOINT = readEndpoint();

const RATE = readPositiveInteger("RATE", DEFAULT_RATE);

const DURATION = readEnvironmentVariable("DURATION") ?? DEFAULT_DURATION;

const BASE_URL = readEnvironmentVariable("BASE_URL") ?? DEFAULT_BASE_URL;

const GAME_API_KEY = readRequiredEnvironmentVariable("GAME_API_KEY");

const PRE_ALLOCATED_VUS = Math.max(PRE_ALLOCATED_VUS_MINIMUM, Math.min(RATE, PRE_ALLOCATED_VUS_MAXIMUM));

const MAX_VUS = Math.min(MAX_VUS_CEILING, Math.max(MAX_VUS_MINIMUM, RATE * MAX_VUS_MULTIPLIER));

const OPTIONS: Options = {
  discardResponseBodies: true,
  summaryTrendStats: [...SUMMARY_TREND_STATS],
  scenarios: {
    // Acceptable as k6 receives the plain scenario configuration at runtime
    // oxlint-disable-next-line typescript/no-unsafe-class-instance-assignment
    [SCENARIO_NAME]: {
      executor: "constant-arrival-rate",
      rate: RATE,
      timeUnit: TIME_UNIT,
      duration: DURATION,
      preAllocatedVUs: PRE_ALLOCATED_VUS,
      maxVUs: MAX_VUS,
      exec: EXEC_FUNCTION_NAME,
      tags: { endpoint: ENDPOINT },
    },
  },
};

export {
  OPTIONS as options,
  handleSummary,
  hitEndpoint,
};