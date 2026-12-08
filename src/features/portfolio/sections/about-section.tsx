"use client";

import Image from "next/image";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/providers/language-provider";
import { Container } from "@/components/layout/container";
import { Grid } from "@/components/layout/grid";
import { Section } from "@/components/layout/section";
import { Cluster } from "@/components/layout/cluster";
import { Icon, PaperScrap, PdfModal, SectionLabel, SectionTitle } from "@/components/ui";
import { Reveal } from "@/components/ui/reveal";
import type { DocumentConfig } from "@/components/ui/pdf-modal";
import { Badge } from "@/components/ui/raw/badge";
import { Button } from "@/components/ui/raw/button";
import { Card } from "@/components/ui/raw/card";
import { aboutOrbitTech, assets } from "@/data/content";
import { PortfolioTechnologyIcon } from "./portfolio-technology-icon";

const OUTER_RING = aboutOrbitTech.slice(0, 4);
const INNER_RING = aboutOrbitTech.slice(4);

function AboutDesktopIllustration({ profileAlt }: { profileAlt: string }) {
  const orbitRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = orbitRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        el.dataset.orbitVisible = entry.isIntersecting ? "true" : "false";
      },
      { threshold: 0.1 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className="about-orbit relative mx-auto hidden aspect-square w-full max-w-sm lg:block"
      ref={orbitRef}
    >
      <div className="absolute inset-0 rounded-full border border-border/50" />
      <div className="absolute inset-[16%] rounded-full border border-border/50" />
      <div className="absolute inset-[32%] overflow-hidden rounded-full">
        <Image alt={profileAlt} className="h-full w-full object-cover grayscale" height={240} src={assets.profile} width={240} />
      </div>
      <div className="orbit-ring-outer orbit-ring absolute inset-0">
        {OUTER_RING.map((tech, index) => {
          const angle = (index / OUTER_RING.length) * 360;

          return (
            <span
              aria-label={tech.name}
              className="absolute top-1/2 left-1/2"
              key={tech.name}
              role="img"
              style={{ transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-50cqmin)` }}
            >
              <span className="orbit-icon-cw block">
                <span className="block" style={{ transform: `rotate(${-angle}deg)` }}>
                  <PortfolioTechnologyIcon className="size-5 text-foreground" name={tech.name} size={20} />
                </span>
              </span>
            </span>
          );
        })}
      </div>
      <div className="orbit-ring-inner orbit-ring absolute inset-[16%]">
        {INNER_RING.map((tech, index) => {
          const angle = (index / INNER_RING.length) * 360;

          return (
            <span aria-label={tech.name} className="absolute top-1/2 left-1/2" key={tech.name} role="img" style={{ transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-50cqmin)` }}>
              <span className="orbit-icon-ccw block">
                <span className="block" style={{ transform: `rotate(${-angle}deg)` }}>
                  <PortfolioTechnologyIcon className="size-5 text-foreground" name={tech.name} size={20} />
                </span>
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

function AboutResponsiveCard({ profileAlt }: { profileAlt: string }) {
  return (
    <div className="about-static lg:hidden">
      <Card>
        <div className="flex flex-wrap items-center gap-5">
          <div className="size-28 shrink-0 overflow-hidden rounded-full border border-border">
            <Image alt={profileAlt} className="h-full w-full object-cover grayscale" height={112} src={assets.profile} width={112} />
          </div>
          <Cluster className="min-w-0 flex-1" gap="sm">
            {aboutOrbitTech.map((tech) => (
              <Badge className="font-mono" key={tech.name} variant="outline">
                <PortfolioTechnologyIcon className="size-3.5 text-foreground" name={tech.name} size={14} />
                {tech.name}
              </Badge>
            ))}
          </Cluster>
        </div>
      </Card>
    </div>
  );
}

// The document buttons follow the education scrap being laid down.
const ACTIONS_DELAY = { "--enter-delay": "140ms" } as CSSProperties;

export function AboutSection() {
  const { dictionary, language } = useLanguage();
  const about = dictionary.about;
  const [openDocument, setOpenDocument] = useState<"diploma" | "resume" | null>(null);
  const resumeConfig: DocumentConfig = {
    title: dictionary.modals.resumeTitle,
    hideTitle: true,
    previewSrc: language === "es" ? assets.documentPreviews.resumeEs : assets.documentPreviews.resumeEn,
    downloadHref: assets.resume[language],
    downloadLabel: dictionary.modals.resumeDownloadLabel,
    openLabel: dictionary.modals.resumeOpenLabel,
  };
  const diplomaConfig: DocumentConfig = {
    title: dictionary.modals.diplomaTitle,
    previewSrc: assets.documentPreviews.diploma,
    pdfSrc: assets.diploma,
  };

  return (
    <Section className="scroll-mt-[var(--scroll-header-offset)] py-28 lg:py-40" id="about" spacing="none">
      <Container>
        <Grid className="items-start gap-12 lg:grid-cols-[2fr_1fr] lg:gap-16" gap="none">
          <div>
            <Reveal effect="group">
              <SectionLabel>{about.label}</SectionLabel>
              <SectionTitle title={about.title} />
            </Reveal>
            <Reveal delay={320}>
            {/* Lead sentence at reading-display size, then the body in a narrower measure. */}
            <h3 className="mt-10 max-w-[32ch] text-2xl leading-[1.25] font-semibold tracking-[-0.025em] text-balance text-foreground lg:text-[1.75rem]">{about.introHeading}</h3>
            <div className="mt-6 max-w-[60ch] space-y-4 text-lg leading-8 text-muted-foreground">
              {about.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
            </Reveal>
            <Reveal effect="group">
            <PaperScrap className="about-education mt-10" shape="card">
              <div className="flex items-start gap-4">
                <span className="grid size-10 shrink-0 place-items-center border border-current"><Icon className="size-5 shrink-0" icon="education" size={24} /></span>
                <div>
                  <h3 className="text-lg font-semibold tracking-[-0.02em] text-foreground">{about.educationHeading}</h3>
                  <p className="mt-3 text-sm leading-6 text-body-foreground">{about.educationInstitution}</p>
                  <p className="mono mt-1 text-xs text-muted-foreground">{about.educationDetail}</p>
                </div>
              </div>
            </PaperScrap>
            <Cluster className="enter mt-6" gap="sm" style={ACTIONS_DELAY}>
              <Button type="button" variant="outline" onClick={() => setOpenDocument("diploma")}>
                <span>{about.diplomaCta}</span>
                <Icon className="size-4" icon="diploma" />
              </Button>
              <Button type="button" variant="outline" onClick={() => setOpenDocument("resume")}>
                <span>{about.resumeCta}</span>
                <Icon className="size-4" icon="view" />
              </Button>
            </Cluster>
            </Reveal>
            <Reveal className="mt-8">
              <p className="mono mb-4 text-xs tracking-[0.2em] text-muted-foreground uppercase">{about.capabilitiesLabel}</p>
              <ul className="slash-list max-w-[60ch] text-body-foreground">{about.capabilities.map((capability) => <li key={capability}>{capability}</li>)}</ul>
            </Reveal>
          </div>
          <Reveal className="lg:flex lg:self-center lg:justify-center" delay={200}><AboutDesktopIllustration profileAlt={about.profileAlt} /><AboutResponsiveCard profileAlt={about.profileAlt} /></Reveal>
        </Grid>
      </Container>
      <PdfModal closeLabel={dictionary.modals.closeLabel} config={diplomaConfig} isOpen={openDocument === "diploma"} onClose={() => setOpenDocument(null)} />
      <PdfModal closeLabel={dictionary.modals.closeLabel} config={resumeConfig} isOpen={openDocument === "resume"} onClose={() => setOpenDocument(null)} />
    </Section>
  );
}
