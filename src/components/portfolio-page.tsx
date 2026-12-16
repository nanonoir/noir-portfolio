import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { InkTrail } from "@/components/ui/ink-trail/ink-trail";
import { PortfolioNavigation } from "@/features/portfolio/navigation/portfolio-navigation";
import { AboutSection } from "@/features/portfolio/sections/about-section";
import { ContactSection } from "@/features/portfolio/sections/contact-section";
import { PortfolioFooter } from "@/features/portfolio/sections/footer-section";
import { Hero } from "@/features/portfolio/sections/hero";
import { ProjectsSection } from "@/features/portfolio/sections/projects-section";
import { CommunitySection } from "@/features/portfolio/sections/community-section";
import { StackSection } from "@/features/portfolio/sections/stack-section";

export function PortfolioPage() {
  return (
    <main>
      <SmoothScroll />
      <InkTrail />
      <PortfolioNavigation />
      <Hero />
      <ProjectsSection />
      <AboutSection />
      <CommunitySection />
      <StackSection />
      <ContactSection />
      <PortfolioFooter />
    </main>
  );
}
