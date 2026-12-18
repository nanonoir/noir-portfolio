import type { MetadataRoute } from "next";
import { PRIVATE_PATH_PREFIXES, SEO_ORIGIN } from "@/i18n/routes";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/en", "/es", "/og/", "/llms.txt", "/en/llms.txt"],
      disallow: [...PRIVATE_PATH_PREFIXES],
    },
    sitemap: `${SEO_ORIGIN}/sitemap.xml`,
  };
}
