"use client";

import { type CSSProperties, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Container } from "@/components/layout/container";
import { Grid } from "@/components/layout/grid";
import { Section } from "@/components/layout/section";
import { Cluster } from "@/components/layout/cluster";
import { Icon, PdfModal, SectionLabel, SectionTitle } from "@/components/ui";
import { InteractiveCharacter } from "@/components/ui/interactive-character/interactive-character";
import { Reveal } from "@/components/ui/reveal";
import type { DocumentConfig } from "@/components/ui/pdf-modal";
import { Button } from "@/components/ui/raw/button";
import { assets } from "@/data/content";
import type { Locale } from "@/i18n/locales";

const ACTIONS_DELAY = { "--enter-delay": "140ms" } as CSSProperties;

export function AboutSection() {
  const t = useTranslations("about");
  const tModals = useTranslations("modals");
  const locale = useLocale() as Locale;
  const paragraphs = t.raw("paragraphs") as string[];
  const capabilities = t.raw("capabilities") as string[];
  const [openDocument, setOpenDocument] = useState<"diploma" | "resume" | null>(null);
  const resumeConfig: DocumentConfig = {
    title: tModals("resumeTitle"),
    hideTitle: true,
    previewSrc: locale === "es" ? assets.documentPreviews.resumeEs : assets.documentPreviews.resumeEn,
    downloadHref: assets.resume[locale],
    downloadLabel: tModals("resumeDownloadLabel"),
    openLabel: tModals("resumeOpenLabel"),
  };
  const diplomaConfig: DocumentConfig = {
    title: tModals("diplomaTitle"),
    previewSrc: assets.documentPreviews.diploma,
    pdfSrc: assets.diploma,
  };

  return (
    <Section className="scroll-mt-[var(--scroll-header-offset)] py-28 lg:py-40" id="about" spacing="none">
      <Container>
        <Grid className="items-start gap-12 lg:grid-cols-[2fr_1fr] lg:gap-16" gap="none">
          <div>
            <Reveal effect="group">
              <SectionLabel>{t("label")}</SectionLabel>
              <SectionTitle title={t("title")} />
            </Reveal>
            <Reveal delay={320}>
              <h3 className="mt-10 max-w-[32ch] text-2xl leading-[1.25] font-semibold tracking-[-0.025em] text-balance text-foreground lg:text-[1.75rem]">
                {t("introHeading")}
              </h3>
              <div className="mt-6 max-w-[60ch] space-y-4 text-lg leading-8 text-muted-foreground">
                {paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </Reveal>
            <Reveal effect="group">
              <div className="enter mt-8 max-w-[60ch] space-y-1">
                <p className="text-sm font-medium text-foreground">{t("educationHeading")}</p>
                <p className="mono text-xs leading-5 text-muted-foreground">
                  {t("educationInstitution")} · {t("educationDetail")}
                </p>
              </div>
              <Cluster className="enter mt-5" gap="sm" style={ACTIONS_DELAY}>
                <Button type="button" variant="outline" onClick={() => setOpenDocument("diploma")}>
                  <span>{t("diplomaCta")}</span>
                  <Icon className="size-4" icon="diploma" />
                </Button>
                <Button type="button" variant="outline" onClick={() => setOpenDocument("resume")}>
                  <span>{t("resumeCta")}</span>
                  <Icon className="size-4" icon="view" />
                </Button>
              </Cluster>
            </Reveal>
            <Reveal className="mt-8">
              <p className="mono mb-4 text-xs tracking-[0.2em] text-muted-foreground uppercase">{t("capabilitiesLabel")}</p>
              <ul className="slash-list max-w-[60ch] text-body-foreground">
                {capabilities.map((capability) => (
                  <li key={capability}>{capability}</li>
                ))}
              </ul>
            </Reveal>
          </div>
          <Reveal className="lg:flex lg:self-center lg:justify-center" delay={200}>
            <InteractiveCharacter
              className="mx-auto max-w-[22rem] lg:max-w-[26rem]"
              label={t("characterLabel")}
              reactionLabel={t("characterReactionLabel")}
            />
          </Reveal>
        </Grid>
      </Container>
      <PdfModal
        closeLabel={tModals("closeLabel")}
        config={diplomaConfig}
        isOpen={openDocument === "diploma"}
        onClose={() => setOpenDocument(null)}
      />
      <PdfModal
        closeLabel={tModals("closeLabel")}
        config={resumeConfig}
        isOpen={openDocument === "resume"}
        onClose={() => setOpenDocument(null)}
      />
    </Section>
  );
}
