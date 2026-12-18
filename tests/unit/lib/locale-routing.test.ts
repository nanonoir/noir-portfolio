import { describe, expect, it } from "vitest";
import {
  LANGUAGE_COOKIE,
  SEO_ORIGIN,
  languageAlternates,
  localeUrl,
  selectRequestLanguage,
  shouldRedirectHomeToEnglish,
} from "@/lib/locale-routing";

describe("locale routing and Googlebot-safe negotiation", () => {
  it("never redirects without Accept-Language (Googlebot, curl, monitors)", () => {
    expect(
      shouldRedirectHomeToEnglish({
        acceptLanguage: null,
        cookieLocale: undefined,
        method: "GET",
        isPrefetchOrRsc: false,
      }),
    ).toBe(false);
  });

  it("redirects to English on first document GET/HEAD only when English q is strictly above Spanish", () => {
    expect(
      shouldRedirectHomeToEnglish({
        acceptLanguage: "en-US,en;q=0.9",
        cookieLocale: undefined,
        method: "GET",
        isPrefetchOrRsc: false,
      }),
    ).toBe(true);

    expect(
      shouldRedirectHomeToEnglish({
        acceptLanguage: "en-GB;q=0.9,es-AR;q=0.7",
        cookieLocale: undefined,
        method: "HEAD",
        isPrefetchOrRsc: false,
      }),
    ).toBe(true);
  });

  it("never redirects on wildcard, tie, q=0, malformed header, or order alone", () => {
    for (const header of [
      "*",
      "*;q=1",
      "en-US;q=0.8,es-AR;q=0.8",
      "en,es",
      "en;q=0",
      "en-US;q=bad",
      "fr-FR,fr;q=0.9",
      "es-AR,es;q=0.9,en;q=0.8",
    ]) {
      expect(
        shouldRedirectHomeToEnglish({
          acceptLanguage: header,
          cookieLocale: undefined,
          method: "GET",
          isPrefetchOrRsc: false,
        }),
        `header="${header}"`,
      ).toBe(false);
    }
  });

  it("suppresses negotiation when NEXT_LOCALE cookie is present or on prefetch/RSC/POST", () => {
    expect(
      shouldRedirectHomeToEnglish({
        acceptLanguage: "en-US,en;q=0.9",
        cookieLocale: "es",
        method: "GET",
        isPrefetchOrRsc: false,
      }),
    ).toBe(false);

    // Even a cookie value of `en` suppresses auto-redirect on `/`.
    expect(
      shouldRedirectHomeToEnglish({
        acceptLanguage: "en-US,en;q=0.9",
        cookieLocale: "en",
        method: "GET",
        isPrefetchOrRsc: false,
      }),
    ).toBe(false);

    expect(
      shouldRedirectHomeToEnglish({
        acceptLanguage: "en-US,en;q=0.9",
        cookieLocale: undefined,
        method: "POST",
        isPrefetchOrRsc: false,
      }),
    ).toBe(false);

    expect(
      shouldRedirectHomeToEnglish({
        acceptLanguage: "en-US,en;q=0.9",
        cookieLocale: undefined,
        method: "GET",
        isPrefetchOrRsc: true,
      }),
    ).toBe(false);
  });

  it("defaults selectRequestLanguage to Spanish when unsupported or missing", () => {
    expect(selectRequestLanguage("es", "en-US,en;q=0.9")).toBe("es");
    expect(selectRequestLanguage(undefined, "fr-FR;q=1,es-AR;q=0.8,en;q=0.6")).toBe("es");
    expect(selectRequestLanguage("fr", "fr-FR;q=bad,es;q=0,en-US;q=0.7")).toBe("en");
    expect(selectRequestLanguage(undefined, "de-DE,de;q=0.9")).toBe("es");
    expect(selectRequestLanguage(undefined, null)).toBe("es");
  });

  it("builds immutable production URLs and reciprocal alternates", () => {
    expect(LANGUAGE_COOKIE).toBe("NEXT_LOCALE");
    expect(localeUrl("es").toString()).toBe(`${SEO_ORIGIN}/`);
    expect(localeUrl("en").toString()).toBe(`${SEO_ORIGIN}/en`);
    expect(languageAlternates()).toEqual({
      en: `${SEO_ORIGIN}/en`,
      es: `${SEO_ORIGIN}/`,
      "x-default": `${SEO_ORIGIN}/`,
    });
  });
});
