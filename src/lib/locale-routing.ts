import { DEFAULT_LOCALE, isLocale, type Locale } from "@/i18n/locales";
import { HOME_ROUTE, SEO_ORIGIN, alternateUrls, localizedUrl } from "@/i18n/routes";

export { SEO_ORIGIN };

export const LANGUAGE_COOKIE = "NEXT_LOCALE";
export const SWITCH_QUERY_PARAM = "lang_switch";

const ACCEPT_LANGUAGE_PATTERN =
  /^([a-z]{1,8})(?:-[a-z0-9]{1,8})*(?:\s*;\s*q\s*=\s*(0(?:\.\d{0,3})?|1(?:\.0{0,3})?))?$/i;

function bestQualityByFamily(header: string | null): Record<Locale, number> {
  const best: Record<Locale, number> = { es: 0, en: 0 };
  if (!header) {
    return best;
  }

  for (const part of header.split(",")) {
    const trimmed = part.trim();
    if (!trimmed || trimmed.startsWith("*")) {
      continue;
    }

    const match = trimmed.match(ACCEPT_LANGUAGE_PATTERN);
    if (!match) {
      continue;
    }

    const family = match[1].toLowerCase();
    if (!isLocale(family)) {
      continue;
    }

    const quality = match[2] === undefined ? 1 : Number(match[2]);
    if (Number.isNaN(quality) || quality <= 0) {
      continue;
    }

    if (quality > best[family]) {
      best[family] = quality;
    }
  }

  return best;
}

export type HomeNegotiationInput = {
  acceptLanguage: string | null;
  cookieLocale: string | undefined;
  method: string;
  isPrefetchOrRsc: boolean;
};

/**
 * Googlebot-safe first-visit negotiation for `/`:
 * - Only document GET/HEAD requests (never prefetch, RSC/Flight, or POST).
 * - Suppressed whenever a valid `NEXT_LOCALE` cookie already exists (even `en`).
 * - Redirects to `/en` ONLY when English has an explicit quality strictly above Spanish.
 * - Missing headers, wildcards, ties, `q=0`, and malformed headers always stay on Spanish (`/`).
 */
export function shouldRedirectHomeToEnglish({
  acceptLanguage,
  cookieLocale,
  method,
  isPrefetchOrRsc,
}: HomeNegotiationInput): boolean {
  if (method !== "GET" && method !== "HEAD") {
    return false;
  }

  if (isPrefetchOrRsc) {
    return false;
  }

  if (isLocale(cookieLocale)) {
    return false;
  }

  const qualities = bestQualityByFamily(acceptLanguage);
  return qualities.en > 0 && qualities.en > qualities.es;
}

export function selectRequestLanguage(cookie: string | undefined, acceptLanguage: string | null): Locale {
  if (isLocale(cookie)) {
    return cookie;
  }

  const qualities = bestQualityByFamily(acceptLanguage);
  if (qualities.en > 0 && qualities.en > qualities.es) {
    return "en";
  }

  return DEFAULT_LOCALE;
}

export function localeUrl(locale: Locale): URL {
  return localizedUrl(HOME_ROUTE, locale);
}

export function languageAlternates(): Record<string, string> {
  return alternateUrls(HOME_ROUTE);
}
