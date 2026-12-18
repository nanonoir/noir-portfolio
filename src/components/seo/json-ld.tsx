import { DEFAULT_LOCALE, HTML_LANG, type Locale } from "@/i18n/locales";
import { getMessagesForLocale } from "@/i18n/messages";
import { HOME_ROUTE, SEO_ORIGIN, localizedUrl } from "@/i18n/routes";

const personId = `${SEO_ORIGIN}/#person`;

export function PersonWebSiteJsonLd({ locale = DEFAULT_LOCALE }: { locale?: Locale }) {
  const meta = getMessagesForLocale(locale).meta;
  const pageUrl = localizedUrl(HOME_ROUTE, locale).toString();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@id": personId,
        "@type": "Person",
        alternateName: "Nahuel Noir",
        availableLanguage: ["es", "en"],
        jobTitle: meta.role,
        knowsAbout: [
          "Next.js",
          "React",
          "TypeScript",
          "Node.js",
          "NestJS",
          "Python",
          "PostgreSQL",
          "pgvector",
          "LangGraph",
          "RAG",
          "AI Agents",
          "Docker",
          "AWS",
        ],
        name: meta.siteName,
        sameAs: ["https://www.linkedin.com/in/nahuelnicolasnoir/", "https://github.com/nanonoir"],
        url: localizedUrl(HOME_ROUTE, "es").toString(),
      },
      {
        "@id": `${SEO_ORIGIN}/#website`,
        "@type": "WebSite",
        inLanguage: HTML_LANG[locale],
        name: meta.siteName,
        publisher: { "@id": personId },
        url: pageUrl,
      },
    ],
  };

  return <script dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} type="application/ld+json" />;
}
