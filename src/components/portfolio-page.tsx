import { NextIntlClientProvider } from "next-intl";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { InkTrail } from "@/components/ui/ink-trail/ink-trail";
import { PortfolioNavigation } from "@/features/portfolio/navigation/portfolio-navigation";
import { AboutSection } from "@/features/portfolio/sections/about-section";
import { ContactSection } from "@/features/portfolio/sections/contact-section";
import { PortfolioFooter } from "@/features/portfolio/sections/footer-section";
import { Hero } from "@/features/portfolio/sections/hero";
import { ProjectsSection } from "@/features/portfolio/sections/projects-section";
import { CommunitySection } from "@/features/portfolio/sections/community-section";
import { StackSection } from "@/features/portfolio/sections/stack-section";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/locales";
import { getMessagesForLocale, pickClientMessages } from "@/i18n/messages";

export function PortfolioPage({ locale = DEFAULT_LOCALE }: { locale?: Locale }) {
  const messages = getMessagesForLocale(locale);

  return (
    <>
      <main>
        <SmoothScroll />
        <InkTrail />
        <NextIntlClientProvider
          locale={locale}
          messages={pickClientMessages(messages, ["navigation", "modals"])}
        >
          <PortfolioNavigation siteName={messages.meta.siteName} />
        </NextIntlClientProvider>
        <NextIntlClientProvider locale={locale} messages={pickClientMessages(messages, ["hero"])}>
          <Hero />
        </NextIntlClientProvider>
        <NextIntlClientProvider locale={locale} messages={pickClientMessages(messages, ["projects"])}>
          <ProjectsSection />
        </NextIntlClientProvider>
        <NextIntlClientProvider
          locale={locale}
          messages={pickClientMessages(messages, ["about", "modals"])}
        >
          <AboutSection />
        </NextIntlClientProvider>
        <NextIntlClientProvider
          locale={locale}
          messages={pickClientMessages(messages, ["community"])}
        >
          <CommunitySection />
        </NextIntlClientProvider>
        <NextIntlClientProvider locale={locale} messages={pickClientMessages(messages, ["stack"])}>
          <StackSection />
        </NextIntlClientProvider>
        <NextIntlClientProvider
          locale={locale}
          messages={pickClientMessages(messages, ["contact", "forms", "meeting", "modals"])}
        >
          <ContactSection />
        </NextIntlClientProvider>
      </main>
      <NextIntlClientProvider locale={locale} messages={pickClientMessages(messages, ["footer"])}>
        <PortfolioFooter />
      </NextIntlClientProvider>
    </>
  );
}
