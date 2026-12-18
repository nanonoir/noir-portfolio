import { DEFAULT_LOCALE, HREFLANG, SUPPORTED_LOCALES, type Locale } from "@/i18n/locales";

export const SEO_ORIGIN = "https://noirnahuel.com";

export type RouteRef = { kind: "home" };

export const HOME_ROUTE: RouteRef = { kind: "home" };

export const PUBLIC_ROUTES: readonly RouteRef[] = [HOME_ROUTE];

export const PRIVATE_PATH_PREFIXES = ["/api", "/meetings"] as const;

export function localizedPath(route: RouteRef, locale: Locale): string {
  switch (route.kind) {
    case "home":
      return locale === DEFAULT_LOCALE ? "/" : `/${locale}`;
  }
}

export function localizedUrl(route: RouteRef, locale: Locale): URL {
  return new URL(localizedPath(route, locale), SEO_ORIGIN);
}

export function resolvePublicPath(pathname: string): { route: RouteRef; locale: Locale } | null {
  if (pathname === "/") {
    return { route: HOME_ROUTE, locale: "es" };
  }

  if (pathname === "/en") {
    return { route: HOME_ROUTE, locale: "en" };
  }

  return null;
}

export function alternateUrls(route: RouteRef): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of SUPPORTED_LOCALES) {
    languages[HREFLANG[locale]] = localizedUrl(route, locale).toString();
  }
  languages["x-default"] = localizedUrl(route, DEFAULT_LOCALE).toString();
  return languages;
}

export function ogImagePath(locale: Locale): string {
  return `/og/${locale}.png`;
}

export function llmsPath(locale: Locale): string {
  return locale === DEFAULT_LOCALE ? "/llms.txt" : `/${locale}/llms.txt`;
}
