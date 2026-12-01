import { readFile, writeFile } from "node:fs/promises";

import { isObject } from "radashi";
import { z } from "zod";

const OPENAPI_BASELINE_URL = new URL("../../features/app/openapi-contract.baseline.json", import.meta.url);

const OPENAPI_DOCUMENT_SCHEMA = z.record(z.string(), z.unknown());

const JSON_INDENTATION = 2;

function isRecord(value: unknown): value is Record<string, unknown> {
  return isObject(value);
}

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
  const serializedBaseline = JSON.stringify(normalizeOpenApiDocument(document), undefined, JSON_INDENTATION);

  await writeFile(OPENAPI_BASELINE_URL, `${serializedBaseline}\n`);
}

export {
  normalizeOpenApiDocument,
  OPENAPI_DOCUMENT_SCHEMA,
  readOpenApiBaseline,
  writeOpenApiBaseline,
};