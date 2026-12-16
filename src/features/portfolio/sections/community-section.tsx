"use client";

import type { CSSProperties } from "react";
import { useLanguage } from "@/components/providers/language-provider";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionTitle } from "@/components/ui";
import { Reveal } from "@/components/ui/reveal";
import { CommunityCarousel } from "./community-carousel";

export function CommunitySection() {
  const { dictionary } = useLanguage();
  const community = dictionary.community;

  return (
    <Section
      className="hairline-t hairline-b scroll-mt-[var(--scroll-header-offset)] py-28 lg:py-40"
      id="community"
      spacing="none"
    >
      <Container>
        {/* Title, then a rule that runs to the edge of the column; the membership line sits under them. */}
        <Reveal as="header" className="mb-12 lg:mb-16" effect="group">
          <div className="flex items-end gap-6">
            <SectionTitle title={community.title} titleHighlight={community.title} />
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
            {community.description}
          </p>
        </Reveal>
        <Reveal delay={200}>
          <CommunityCarousel />
        </Reveal>
      </Container>
    </Section>
  );
}
