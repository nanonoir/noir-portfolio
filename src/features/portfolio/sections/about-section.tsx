"use client";

import { type CSSProperties, useState } from "react";
import { useLanguage } from "@/components/providers/language-provider";
import { Container } from "@/components/layout/container";
import { Grid } from "@/components/layout/grid";
import { Section } from "@/components/layout/section";
import { Cluster } from "@/components/layout/cluster";
import { Icon, PaperScrap, PdfModal, SectionLabel, SectionTitle } from "@/components/ui";
import { InteractiveCharacter } from "@/components/ui/interactive-character/interactive-character";
import { Reveal } from "@/components/ui/reveal";
import type { DocumentConfig } from "@/components/ui/pdf-modal";
import { Button } from "@/components/ui/raw/button";
import { assets } from "@/data/content";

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
          <Reveal className="lg:flex lg:self-center lg:justify-center" delay={200}>
            <InteractiveCharacter className="mx-auto max-w-[22rem] lg:max-w-[26rem]" label={about.characterLabel} reactionLabel={about.characterReactionLabel} />
          </Reveal>
        </Grid>
      </Container>
      <PdfModal closeLabel={dictionary.modals.closeLabel} config={diplomaConfig} isOpen={openDocument === "diploma"} onClose={() => setOpenDocument(null)} />
      <PdfModal closeLabel={dictionary.modals.closeLabel} config={resumeConfig} isOpen={openDocument === "resume"} onClose={() => setOpenDocument(null)} />
    </Section>
  );
}
