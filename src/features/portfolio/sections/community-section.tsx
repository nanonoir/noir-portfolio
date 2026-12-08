"use client";

import Image from "next/image";
import { useLanguage } from "@/components/providers/language-provider";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/ui";
import { Reveal } from "@/components/ui/reveal";
import { Card } from "@/components/ui/raw/card";
import { Highlight } from "@/components/ui/raw/highlight";

const PHOTOS = [
  {
    altKey: "speaking",
    height: 1402,
    src: "/community/speaking-at-tech-event.png",
    width: 1122,
  },
  {
    altKey: "presentation",
    height: 917,
    src: "/community/hackathon-presentation.jpg",
    width: 1375,
  },
  {
    altKey: "trophy",
    height: 1067,
    src: "/community/hackathon-trophy.jpg",
    width: 800,
  },
] as const;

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
        <SectionHeading
          description={<Highlight as="span">{community.recognition}</Highlight>}
          title={community.title}
          titleItalic={community.titleItalic}
        />
        {/*
          One row of equal height from sm up: the landscape photo takes the wide middle column, so no card is
          left with empty space under its picture. Below sm the photos stack at their own ratio.
        */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-[1fr_1.8fr_1fr]">
          {PHOTOS.map((photo, index) => (
            <Reveal className={index === 2 ? "grid sm:col-span-2 lg:col-span-1" : "grid"} delay={index * 110} key={photo.src}>
            <Card>
              <Image
                alt={community.photos[photo.altKey]}
                className="enter-clip h-auto w-full sm:h-80 sm:object-cover lg:h-[22.5rem]"
                height={photo.height}
                sizes="(min-width: 1024px) 36rem, (min-width: 640px) 50vw, 100vw"
                src={photo.src}
                width={photo.width}
              />
            </Card>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
