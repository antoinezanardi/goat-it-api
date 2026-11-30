import type { LOCALES } from "@shared/domain/value-objects/locale/locale.constants";
import type { TupleToUnion } from "@shared/types/tuple.types";
import type { TupleToEnum } from "@shared/types/enum.types";

type Locale = TupleToUnion<typeof LOCALES>;

type LocaleEnum = TupleToEnum<typeof LOCALES>;

type LocalizationOptions = {
  locale: Locale;
  fallbackLocale: Locale;
};

type LocalizedText = Record<Locale, string>;

type LocalizedTexts = Record<Locale, string[]>;

export type {
  Locale,
  LocaleEnum,
  LocalizationOptions,
  LocalizedText,
  LocalizedTexts,
};