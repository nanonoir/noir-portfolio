"use client";

import Image from "next/image";
import { useLanguage } from "@/components/providers/language-provider";
import { Container } from "@/components/layout/container";
import { Grid } from "@/components/layout/grid";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/ui";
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
      className="hairline-t hairline-b scroll-mt-[var(--scroll-header-offset)] py-24 lg:py-32"
      id="community"
      spacing="none"
    >
      <Container>
        <SectionHeading
          description={<Highlight as="span">{community.recognition}</Highlight>}
          title={community.title}
        />
        <Grid columns={3} gap="md">
          {PHOTOS.map((photo) => (
            <Card key={photo.src}>
              <Image
                alt={community.photos[photo.altKey]}
                height={photo.height}
                sizes="(min-width: 1024px) 22rem, (min-width: 768px) 50vw, 100vw"
                src={photo.src}
                style={{ height: "auto", width: "100%" }}
                width={photo.width}
              />
            </Card>
          ))}
        </Grid>
      </Container>
    </Section>
  );
}
