import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { PortfolioDocument } from "@/components/portfolio-document";
import type { Locale } from "@/i18n/locales";
import { routing } from "@/i18n/routing";
import { generatePortfolioMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type LocaleLayoutProps = Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>;

async function resolveLocale(params: LocaleLayoutProps["params"]): Promise<Locale> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  return locale;
}

export async function generateMetadata({ params }: LocaleLayoutProps): Promise<Metadata> {
  return generatePortfolioMetadata(await resolveLocale(params));
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);

  return <PortfolioDocument language={locale}>{children}</PortfolioDocument>;
}
