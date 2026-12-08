"use client";

import type { CSSProperties } from "react";
import { useLanguage } from "@/components/providers/language-provider";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { PaperScrap, type PaperShape, SectionHeading } from "@/components/ui";
import { Reveal } from "@/components/ui/reveal";
import { stackCategories, type StackCategory } from "@/data/content";

// Milliseconds between one scrap being laid down and the next.
const SCRAP_STAGGER = 90;

// The one scrap on contrasting paper; the other three share the main surface.
const CONTRAST_CATEGORY: StackCategory["id"] = "backend-data";

/**
 * One scrap of the collage. Its size, angle and place come from `data-scrap`
 * in theme.css.
 */
function ToolboxScrap({ category, index, title }: { category: StackCategory; index: number; title: string }) {
  return (
    <PaperScrap
      as="li"
      className="toolbox-scrap"
      data-scrap={index + 1}
      shape={`sheet-${index + 1}` as PaperShape}
      style={{ "--enter-delay": `${index * SCRAP_STAGGER}ms` } as CSSProperties}
      tone={category.id === CONTRAST_CATEGORY ? "contrast" : "paper"}
    >
      <div className="toolbox-scrap-body">
        <p className="toolbox-scrap-number">{String(index + 1).padStart(2, "0")}</p>
        <h3 className="toolbox-scrap-title">{title}</h3>
        <ul className="slash-list toolbox-scrap-tools">
          {category.tools.map((tool) => (
            <li key={tool.name}>{tool.name}</li>
          ))}
        </ul>
      </div>
    </PaperScrap>
  );
}

export function StackSection() {
  const { dictionary, language } = useLanguage();
  const stack = dictionary.stack;

  return (
    <Section className="toolbox hairline-b scroll-mt-[var(--scroll-header-offset)] py-28 lg:py-40" id="stack" spacing="none">
      <Container>
        <SectionHeading description={stack.description} label={stack.label} title={stack.title} />
        <Reveal effect="group">
          <ul className="toolbox-collage">
            {stackCategories.map((category, index) => (
              <ToolboxScrap category={category} index={index} key={category.id} title={category.title[language]} />
            ))}
          </ul>
        </Reveal>
      </Container>
    </Section>
  );
}
