import { readFile, rename, rm, writeFile } from "node:fs/promises";

import { prettyJsonStringify } from "@test-helpers/json/json.helpers";
import { isRecord } from "@test-helpers/object/object.helpers";

import { OPENAPI_BASELINE_URL } from "@acceptance-support/constants/openapi.constants";

function compareJsonKeys([leftKey]: [string, unknown], [rightKey]: [string, unknown]): number {
  if (leftKey === rightKey) {
    return 0;
  }
  return leftKey < rightKey ? -1 : 1;
}

function sortJsonObject(value: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(value)
    .toSorted(compareJsonKeys)
    .map(([key, entryValue]) => [key, sortJsonValue(entryValue)]));
}

function sortJsonValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortJsonValue);
  }
  if (isRecord(value)) {
    return sortJsonObject(value);
  }
  return value;
}

function normalizeOpenApiDocument(document: Record<string, unknown>): Record<string, unknown> {
  const { info } = document;
  const infoWithoutVersion = isRecord(info) ? { ...info } : info;

  if (isRecord(infoWithoutVersion)) {
    Reflect.deleteProperty(infoWithoutVersion, "version");
  }
  return sortJsonObject({ ...document, info: infoWithoutVersion });
}

function isOpenApiDocument(document: Record<string, unknown>): boolean {
  return typeof document.openapi === "string" && isRecord(document.paths);
}

async function readOpenApiBaseline(): Promise<Record<string, unknown>> {
  const rawBaseline: unknown = JSON.parse(await readFile(OPENAPI_BASELINE_URL, "utf8"));

  if (!isRecord(rawBaseline)) {
    throw new Error(`The OpenAPI baseline at ${OPENAPI_BASELINE_URL.pathname} is not a JSON object.`);
  }
  return normalizeOpenApiDocument(rawBaseline);
}

async function writeOpenApiBaseline(document: Record<string, unknown>): Promise<void> {
  if (!isOpenApiDocument(document)) {
    throw new Error("Refusing to write an OpenAPI baseline from a non-OpenAPI document.");
  }
  const temporaryBaselineUrl = new URL(`${OPENAPI_BASELINE_URL.href}.tmp`);
  const serializedBaseline = `${prettyJsonStringify(normalizeOpenApiDocument(document))}\n`;

  try {
    await writeFile(temporaryBaselineUrl, serializedBaseline);
    await rename(temporaryBaselineUrl, OPENAPI_BASELINE_URL);
  } catch(error: unknown) {
    await rm(temporaryBaselineUrl, { force: true });
    throw error;
  }
}

export {
  normalizeOpenApiDocument,
  readOpenApiBaseline,
  writeOpenApiBaseline,
};