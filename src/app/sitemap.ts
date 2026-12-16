import type { MetadataRoute } from "next";
import { SUPPORTED_LOCALES } from "@/i18n/locales";
import { PUBLIC_ROUTES, localizedUrl } from "@/i18n/routes";

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_ROUTES.flatMap((route) =>
    SUPPORTED_LOCALES.map((locale) => ({
      url: localizedUrl(route, locale).toString(),
    })),
  );
}
