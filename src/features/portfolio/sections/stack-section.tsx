"use client";

import { useLanguage } from "@/components/providers/language-provider";
import { Container } from "@/components/layout/container";
import { Grid } from "@/components/layout/grid";
import { Section } from "@/components/layout/section";
import { Cluster } from "@/components/layout/cluster";
import { SectionHeading } from "@/components/ui";
import { Badge } from "@/components/ui/raw/badge";
import { Reveal } from "@/components/ui/reveal";
import { Card } from "@/components/ui/raw/card";
import { stackCategories } from "@/data/content";
import { PortfolioTechnologyIcon } from "./portfolio-technology-icon";

export function StackSection() {
  const { dictionary, language } = useLanguage();
  const stack = dictionary.stack;

  return (
    <Section className="hairline-b scroll-mt-[var(--scroll-header-offset)] py-28 lg:py-40" id="stack" spacing="none">
      <Container>
        <SectionHeading
          description={stack.description}
          label={stack.label}
          title={stack.title}
          titleItalic={stack.titleItalic}
        />
        <Grid className="gap-3 sm:grid-cols-2" gap="none">
          {stackCategories.map((category, index) => (
            <Reveal className="grid" delay={(index % 2) * 110} key={category.id}>
            <Card>
              <div className="mb-6 flex items-center justify-between gap-4">
                <h3 className="text-lg font-semibold tracking-[-0.02em] text-foreground">
                  {category.title[language]}
                </h3>
                <span className="mono text-xs text-muted-foreground">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <Cluster gap="sm">
                {category.tools.map((tool) => (
                  <Badge
                    className="stack-tech-chip font-mono"
                    key={`${category.id}-${tool.name}`}
                    variant="outline"
                  >
                    <PortfolioTechnologyIcon
                      className="size-3.5 text-foreground"
                      name={tool.name}
                      size={14}
                    />
                    {tool.name}
                  </Badge>
                ))}
              </Cluster>
            </Card>
            </Reveal>
          ))}
        </Grid>
      </Container>
    </Section>
  );
}
