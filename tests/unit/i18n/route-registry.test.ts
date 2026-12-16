import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: () => {}, replace: () => {} }),
  useParams: () => ({}),
  redirect: () => {},
  permanentRedirect: () => {},
}));

import { HTML_LANG, HREFLANG, OG_LOCALE, isLocale } from "@/i18n/locales";
import { getPathname } from "@/i18n/navigation";
import {
  HOME_ROUTE,
  SEO_ORIGIN,
  alternateUrls,
  llmsPath,
  localizedPath,
  localizedUrl,
  ogImagePath,
  resolvePublicPath,
} from "@/i18n/routes";

describe("i18n route registry and locales", () => {
  it("validates supported locales strictly", () => {
    expect(isLocale("es")).toBe(true);
    expect(isLocale("en")).toBe(true);
    expect(isLocale("fr")).toBe(false);
    expect(isLocale(undefined)).toBe(false);
    expect(HTML_LANG).toEqual({ es: "es-AR", en: "en" });
    expect(HREFLANG).toEqual({ es: "es", en: "en" });
    expect(OG_LOCALE).toEqual({ es: "es_AR", en: "en_US" });
  });

  it("round-trips the home route with next-intl getPathname", () => {
    expect(localizedPath(HOME_ROUTE, "es")).toBe("/");
    expect(localizedPath(HOME_ROUTE, "en")).toBe("/en");

    expect(getPathname({ href: "/", locale: "es" })).toBe("/");
    expect(getPathname({ href: "/", locale: "en" })).toBe("/en");

    expect(resolvePublicPath("/")).toEqual({ route: HOME_ROUTE, locale: "es" });
    expect(resolvePublicPath("/en")).toEqual({ route: HOME_ROUTE, locale: "en" });
    expect(resolvePublicPath("/es")).toBeNull();
    expect(resolvePublicPath("/fr")).toBeNull();
  });

  it("builds absolute reciprocal alternates, OG paths, and llms paths", () => {
    expect(localizedUrl(HOME_ROUTE, "es").toString()).toBe(`${SEO_ORIGIN}/`);
    expect(localizedUrl(HOME_ROUTE, "en").toString()).toBe(`${SEO_ORIGIN}/en`);
    expect(alternateUrls(HOME_ROUTE)).toEqual({
      es: `${SEO_ORIGIN}/`,
      en: `${SEO_ORIGIN}/en`,
      "x-default": `${SEO_ORIGIN}/`,
    });
    expect(ogImagePath("es")).toBe("/og/es.png");
    expect(ogImagePath("en")).toBe("/og/en.png");
    expect(llmsPath("es")).toBe("/llms.txt");
    expect(llmsPath("en")).toBe("/en/llms.txt");
  });
});
