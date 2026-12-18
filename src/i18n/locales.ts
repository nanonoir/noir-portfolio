export const SUPPORTED_LOCALES = ["es", "en"] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "es";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

export const HTML_LANG: Record<Locale, string> = {
  es: "es-AR",
  en: "en",
};

export const HREFLANG: Record<Locale, string> = {
  es: "es",
  en: "en",
};

export const OG_LOCALE: Record<Locale, string> = {
  es: "es_AR",
  en: "en_US",
};

export const OG_ALTERNATE_LOCALE: Record<Locale, string[]> = {
  es: ["en_US"],
  en: ["es_AR"],
};
