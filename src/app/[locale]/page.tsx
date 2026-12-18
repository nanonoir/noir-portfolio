import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { PortfolioPage } from "@/components/portfolio-page";
import { routing } from "@/i18n/routing";

export default async function LocaleHome({
  params,
}: Readonly<{ params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return <PortfolioPage locale={locale} />;
}
