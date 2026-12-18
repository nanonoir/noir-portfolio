import { SUPPORTED_LOCALES, isLocale, type Locale } from "@/i18n/locales";
import { MESSAGE_CATALOGS, type AppMessages } from "@/i18n/messages";

export const SUPPORTED_LANGUAGES = SUPPORTED_LOCALES;

export type Language = Locale;

export type LocalizedString = Record<Language, string>;

export type Dictionary = AppMessages;

export type MeetingDictionary = Pick<Dictionary, "meeting" | "forms" | "modals">;

export const dictionaries: Record<Language, Dictionary> = MESSAGE_CATALOGS;

export const DEFAULT_LANGUAGE: Language = "en";
export const LANGUAGE_STORAGE_KEY = "nn-lang";
export const LANGUAGE_CHANGE_EVENT = "nn-lang-change";

export function isLanguage(value: string | null | undefined): value is Language {
  return isLocale(value);
}

export function normalizeLanguage(value: string | null | undefined): Language {
  if (!value) {
    return DEFAULT_LANGUAGE;
  }

  const baseLanguage = value.toLowerCase().split("-")[0];

  return isLanguage(baseLanguage) ? baseLanguage : DEFAULT_LANGUAGE;
}

export function detectBrowserLanguage(navigatorLanguage?: string): Language {
  return normalizeLanguage(navigatorLanguage);
}

export function getDictionary(language: Language): Dictionary {
  return dictionaries[language];
}
