import { z } from "zod";

const OPENAPI_BASELINE_URL = new URL("../../features/app/openapi/openapi-contract.baseline.json", import.meta.url);

const OPENAPI_DOCUMENT_SCHEMA = z.record(z.string(), z.unknown());

export {
  OPENAPI_BASELINE_URL,
  OPENAPI_DOCUMENT_SCHEMA,
};