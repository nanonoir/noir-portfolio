import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { fontVariables } from "@/app/fonts";
import { LanguageProvider } from "@/components/providers/language-provider";
import { PersonWebSiteJsonLd } from "@/components/seo/json-ld";
import { PortfolioToaster } from "@/components/portfolio-toaster";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ThemeScript } from "@/components/providers/theme-script";
import { HTML_LANG, type Locale } from "@/i18n/locales";
import "@/app/globals.css";

type PortfolioDocumentProps = {
  children: ReactNode;
  language: Locale;
};

export function PortfolioDocument({ children, language }: PortfolioDocumentProps) {
  return (
    <html
      lang={HTML_LANG[language]}
      suppressHydrationWarning
      className={`${fontVariables} h-full antialiased`}
    >
      <body
        className="flex min-h-full flex-col bg-background text-foreground"
        data-style="raw"
        data-shape="irregular"
        data-interaction="expressive"
      >
        <ThemeScript />
        <ThemeProvider>
          <NextIntlClientProvider locale={language} messages={null}>
            <LanguageProvider initialLanguage={language}>{children}</LanguageProvider>
          </NextIntlClientProvider>
          <PortfolioToaster />
          <PersonWebSiteJsonLd locale={language} />
        </ThemeProvider>
      </body>
    </html>
  );
}
