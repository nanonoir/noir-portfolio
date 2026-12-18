import type { Metadata } from "next";
import { OG_ALTERNATE_LOCALE, OG_LOCALE, type Locale } from "@/i18n/locales";
import { getMessagesForLocale } from "@/i18n/messages";
import { HOME_ROUTE, SEO_ORIGIN, alternateUrls, localizedUrl, ogImagePath } from "@/i18n/routes";

export function generatePortfolioMetadata(locale: Locale): Metadata {
  const meta = getMessagesForLocale(locale).meta;
  const title = `${meta.siteName} — ${meta.role}`;
  const canonicalUrl = localizedUrl(HOME_ROUTE, locale);
  const ogImage = ogImagePath(locale);

  return {
    metadataBase: new URL(SEO_ORIGIN),
    title,
    description: meta.description,
    authors: [{ name: meta.siteName }],
    creator: meta.siteName,
    alternates: {
      canonical: canonicalUrl.toString(),
      languages: alternateUrls(HOME_ROUTE),
    },
    openGraph: {
      type: "website",
      title,
      description: meta.description,
      url: canonicalUrl.toString(),
      siteName: meta.siteName,
      locale: OG_LOCALE[locale],
      alternateLocale: OG_ALTERNATE_LOCALE[locale],
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: meta.description,
      images: [ogImage],
    },
  };
}
