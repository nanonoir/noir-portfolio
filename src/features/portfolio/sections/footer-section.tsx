"use client";

import type { MouseEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Container } from "@/components/layout/container";
import { Icon, type IconName } from "@/components/ui";
import { Button } from "@/components/ui/raw/button";
import { Highlight } from "@/components/ui/raw/highlight";
import { assets, contactLinks, projects, type ProjectId } from "@/data/content";
import { scrollToHash } from "@/features/portfolio/navigation/portfolio-navigation";
import type { Locale } from "@/i18n/locales";

const FOOTER_NAV_LINKS = [
  { key: "home", href: "#top" },
  { key: "projects", href: "#projects" },
  { key: "about", href: "#about" },
  { key: "hackathons", href: "#community" },
  { key: "stack", href: "#stack" },
  { key: "contact", href: "#contact" },
] as const;

const FOOTER_SOCIAL_LINKS: ReadonlyArray<{
  label: string;
  href: string;
  icon: IconName;
  external: boolean;
}> = [
  { label: "LinkedIn", href: contactLinks.linkedIn, icon: "linkedIn", external: true },
  { label: "GitHub", href: contactLinks.github, icon: "github", external: true },
  { label: "WhatsApp", href: contactLinks.whatsApp, icon: "whatsapp", external: true },
  { label: "Email", href: contactLinks.email, icon: "email", external: false },
];

const FOOTER_LINK_CLASS =
  "footer-link inline-block text-[0.95rem] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

const FOOTER_HEADING_CLASS = "mono text-xs font-medium tracking-[0.16em] text-foreground uppercase";

function HighlightedTagline({ text, fragment }: { text: string; fragment: string }) {
  const start = text.indexOf(fragment);
  if (!fragment || start === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, start)}
      <Highlight as="span">{fragment}</Highlight>
      {text.slice(start + fragment.length)}
    </>
  );
}

export function PortfolioFooter() {
  const t = useTranslations("footer");
  const locale = useLocale() as Locale;

  function handleSectionLink(event: MouseEvent<HTMLAnchorElement>, href: string) {
    event.preventDefault();
    scrollToHash(href);
  }

  function handleProjectLink(event: MouseEvent<HTMLAnchorElement>, id: ProjectId) {
    event.preventDefault();
    window.dispatchEvent(new CustomEvent("portfolio:select-project", { detail: { id } }));
    scrollToHash("#projects");
  }

  return (
    <footer className="footer-paper relative overflow-x-clip text-foreground">
      <Container className="relative pt-20 pb-12 lg:pt-28 lg:pb-14" size="wide">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <p className="text-xl font-semibold tracking-[-0.03em] text-foreground">{t("name")}</p>
            <p className="mono mt-3 text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
              {t("role")}
            </p>
            <p className="mt-6 max-w-sm text-lg leading-8 text-muted-foreground">
              <HighlightedTagline fragment={t("taglineHighlight")} text={t("tagline")} />
            </p>
            <ul aria-label={t("socialLabel")} className="mt-8 flex flex-wrap items-center gap-3">
              {FOOTER_SOCIAL_LINKS.map((item) => (
                <li key={item.label}>
                  <Button
                    aria-label={item.label}
                    nativeButton={false}
                    render={
                      <a
                        href={item.href}
                        rel={item.external ? "noreferrer" : undefined}
                        target={item.external ? "_blank" : undefined}
                      />
                    }
                    role="link"
                    size="icon"
                    variant="outline"
                  >
                    <Icon className="size-4" icon={item.icon} size={18} />
                  </Button>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-labelledby="footer-nav-heading" className="lg:col-span-2">
            <h2 className={FOOTER_HEADING_CLASS} id="footer-nav-heading">
              {t("navigationHeading")}
            </h2>
            <ul className="mt-6 space-y-3">
              {FOOTER_NAV_LINKS.map((item) => (
                <li key={item.key}>
                  <a
                    className={FOOTER_LINK_CLASS}
                    data-ink-ring=""
                    href={item.href}
                    onClick={(event) => handleSectionLink(event, item.href)}
                  >
                    {t(`navigation.${item.key}`)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-projects-heading" className="lg:col-span-2">
            <h2 className={FOOTER_HEADING_CLASS} id="footer-projects-heading">
              {t("projectsHeading")}
            </h2>
            <ul className="mt-6 space-y-3">
              {projects.map((project) => (
                <li key={project.id}>
                  <a
                    className={FOOTER_LINK_CLASS}
                    data-ink-ring=""
                    href="#projects"
                    onClick={(event) => handleProjectLink(event, project.id)}
                  >
                    {project.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <h2 className={FOOTER_HEADING_CLASS} id="footer-contact-heading">
              {t("contactHeading")}
            </h2>
            <ul aria-labelledby="footer-contact-heading" className="mt-6 space-y-3">
              <li>
                <a className={FOOTER_LINK_CLASS} data-ink-ring="" href={contactLinks.email}>
                  {t("contact.email")}
                </a>
              </li>
              <li>
                <a
                  className={FOOTER_LINK_CLASS}
                  data-ink-ring=""
                  href={contactLinks.whatsApp}
                  rel="noreferrer"
                  target="_blank"
                >
                  {t("contact.whatsApp")}
                </a>
              </li>
              <li className="pt-3">
                <Button nativeButton={false} render={<a download href={assets.resume[locale]} />} role="link">
                  <span>{t("contact.downloadResume")}</span>
                </Button>
              </li>
            </ul>
          </div>
        </div>
      </Container>

      <Container className="relative" size="wide">
        <div className="footer-dashed-t flex flex-col gap-4 py-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="mono text-xs leading-6 tracking-[0.06em] text-muted-foreground">{t("stack")}</p>
            <p className="mono text-xs tracking-[0.06em] text-muted-foreground">{t("copyright")}</p>
          </div>
          <p aria-hidden="true" className="footer-wordmark text-foreground">
            noir<span className="footer-wordmark-dot">.</span>
          </p>
        </div>
      </Container>
    </footer>
  );
}
