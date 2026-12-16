"use client";

import type { MouseEvent } from "react";
import { useLanguage } from "@/components/providers/language-provider";
import { Container } from "@/components/layout/container";
import { Icon, type IconName } from "@/components/ui";
import { assets, contactLinks, projects, type ProjectId } from "@/data/content";
import { scrollToHash } from "@/features/portfolio/navigation/portfolio-navigation";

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
  "inline-block text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

export function PortfolioFooter() {
  const { dictionary, language } = useLanguage();
  const footer = dictionary.footer;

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
    <footer className="hairline-t overflow-x-clip bg-background text-foreground">
      <Container className="pt-16 pb-10 lg:pt-20 lg:pb-12" size="wide">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <p className="text-lg font-semibold tracking-[-0.02em] text-foreground">{footer.name}</p>
            <p className="mono mt-1.5 text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
              {footer.role}
            </p>
            <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">{footer.tagline}</p>
            <ul aria-label={footer.socialLabel} className="mt-6 flex flex-wrap items-center gap-3">
              {FOOTER_SOCIAL_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    aria-label={item.label}
                    className="footer-social-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                    href={item.href}
                    rel={item.external ? "noreferrer" : undefined}
                    target={item.external ? "_blank" : undefined}
                  >
                    <Icon className="size-4" icon={item.icon} size={18} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-labelledby="footer-nav-heading" className="lg:col-span-2">
            <h2 className="text-sm font-semibold tracking-[-0.01em] text-foreground" id="footer-nav-heading">
              {footer.navigationHeading}
            </h2>
            <ul className="mt-4 space-y-3">
              {FOOTER_NAV_LINKS.map((item) => (
                <li key={item.key}>
                  <a
                    className={FOOTER_LINK_CLASS}
                    href={item.href}
                    onClick={(event) => handleSectionLink(event, item.href)}
                  >
                    {footer.navigation[item.key]}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-projects-heading" className="lg:col-span-2">
            <h2 className="text-sm font-semibold tracking-[-0.01em] text-foreground" id="footer-projects-heading">
              {footer.projectsHeading}
            </h2>
            <ul className="mt-4 space-y-3">
              {projects.map((project) => (
                <li key={project.id}>
                  <a
                    className={FOOTER_LINK_CLASS}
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
            <h2 className="text-sm font-semibold tracking-[-0.01em] text-foreground" id="footer-contact-heading">
              {footer.contactHeading}
            </h2>
            <ul aria-labelledby="footer-contact-heading" className="mt-4 space-y-3">
              <li>
                <a className={FOOTER_LINK_CLASS} href={contactLinks.email}>
                  {footer.contact.email}
                </a>
              </li>
              <li>
                <a
                  className={FOOTER_LINK_CLASS}
                  href={contactLinks.whatsApp}
                  rel="noreferrer"
                  target="_blank"
                >
                  {footer.contact.whatsApp}
                </a>
              </li>
              <li className="pt-1">
                <a
                  className="footer-accent-link inline-flex items-center text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                  download
                  href={assets.resume[language]}
                >
                  {footer.contact.downloadResume}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </Container>

      <Container size="wide">
        <div className="hairline-t py-5">
          <p className="mono text-xs leading-6 tracking-[0.04em] text-muted-foreground">{footer.stack}</p>
        </div>
      </Container>

      <div aria-hidden="true" className="overflow-hidden px-4 pt-2 sm:px-6 lg:px-8">
        <p className="footer-wordmark mx-auto -mb-[0.08em] max-w-7xl text-center text-foreground">
          noir<span className="footer-wordmark-dot">.</span>
        </p>
      </div>

      <div className="hairline-t">
        <Container className="py-6" size="wide">
          <p className="text-xs text-muted-foreground">{footer.copyright}</p>
        </Container>
      </div>
    </footer>
  );
}
