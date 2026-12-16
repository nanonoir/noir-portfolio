import { notFound } from "next/navigation";
import { PortfolioPage } from "@/components/portfolio-page";
import { isLocale } from "@/i18n/locales";

export default async function LocaleHome({
  params,
}: Readonly<{ params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  return <PortfolioPage locale={locale} />;
}
