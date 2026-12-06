import { isObject } from "radashi";

function isRecord(value: unknown): value is Record<string, unknown> {
  return isObject(value);
}

export { isRecord };