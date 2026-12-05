import { isOneOf } from "@shared/domain/rules/one-of/one-of.rules";
import { LOCALES } from "@shared/domain/value-objects/locale/locale.constants";

import type { Locale } from "@shared/domain/value-objects/locale/locale.types";

/**
 * Narrows a raw value to a supported locale.
 *
 * The match is exact and case-sensitive: `"EN"`, `"en-US"`, an empty string and non-string values are rejected, because only the `LOCALES` values are accepted.
 */
function isValidLocale(locale: unknown): locale is Locale {
  return isOneOf(LOCALES, locale);
}

export {
  isValidLocale,
};