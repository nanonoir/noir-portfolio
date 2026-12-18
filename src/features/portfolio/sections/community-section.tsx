"use client";

import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionTitle } from "@/components/ui";
import { Reveal } from "@/components/ui/reveal";
import { CommunityCarousel } from "./community-carousel";

export function CommunitySection() {
  const t = useTranslations("community");
  const title = t("title");

  return (
    <Section
      className="hairline-t hairline-b scroll-mt-[var(--scroll-header-offset)] py-28 lg:py-40"
      id="community"
      spacing="none"
    >
      <Container>
        <Reveal as="header" className="mb-12 lg:mb-16" effect="group">
          <div className="flex items-end gap-6">
            <SectionTitle title={title} titleHighlight={title} />
            <span
              aria-hidden="true"
              className="enter mb-3 hidden h-px min-w-12 flex-1 bg-border sm:block"
              style={{ "--enter-delay": "420ms" } as CSSProperties}
            />
          </div>
          <p
            className="enter mt-6 text-lg leading-8 text-muted-foreground"
            style={{ "--enter-delay": "480ms" } as CSSProperties}
          >
            {t("description")}
          </p>
        </Reveal>
        <Reveal delay={200}>
          <CommunityCarousel />
        </Reveal>
      </Container>
    </Section>
  );
}
